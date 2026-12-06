import 'server-only';
import type {
  VietnamStock,
  VietnamCatalogResponse,
  StockTradingResponse,
} from '@project/contracts/domain';
import { vietnamDataConfig as config } from '@project/config/vietnam-data';
import { instrumentById } from '@project/config/instruments';
import {
  parseVietnamCatalogPage,
  searchVietnamStocks,
  normalizeStockTrading,
  normalizeDnseStockTrading,
  emptyStockTrading,
} from '../domain/vietnam-data';
import { RequestCache } from './cache';
import { requestBoundedJSON, ProviderError } from './http';
type Catalog = { items: VietnamStock[]; upstreamTotal: number; receivedAt: string };
const catalogCache = new RequestCache<Catalog>();
const tradingCache = new RequestCache<StockTradingResponse>();
const failed = new Map<string, number>();
const enabled = (name: string) => process.env[name] === 'true';
async function loadCatalog(): Promise<Catalog> {
  if (!enabled(config.catalog.enabledEnv)) throw new ProviderError('Danh mục đang tắt.');
  return catalogCache.get('vn', config.catalog.ttlMs, async () => {
    if ((failed.get('catalog') || 0) > Date.now())
      throw new ProviderError('Danh mục đang chờ thử lại.');
    try {
      const items: VietnamStock[] = [],
        ids = new Set<string>();
      let total: number | null = null,
        offset = 0;
      do {
        const url = new URL(config.catalog.path, config.catalog.baseUrl);
        url.search = new URLSearchParams({
          _start: String(offset),
          _end: String(offset + config.catalog.pageSize),
          include_delisted_stock: 'false',
        }).toString();
        const page = parseVietnamCatalogPage(
          await requestBoundedJSON(url, config.catalog.maxPageBytes),
        );
        if (
          page.from !== offset ||
          (total !== null && page.total !== total) ||
          page.data.length !== Math.min(config.catalog.pageSize, page.total - offset)
        )
          throw new Error('Incomplete catalog');
        total = page.total;
        for (const item of page.items) {
          if (ids.has(item.id)) throw new Error('Duplicate stock');
          ids.add(item.id);
          items.push(item);
        }
        offset += page.data.length;
      } while (offset < total!);
      failed.delete('catalog');
      return { items, upstreamTotal: total!, receivedAt: new Date().toISOString() };
    } catch (error) {
      failed.set('catalog', Date.now() + config.catalog.failureMs);
      throw error;
    }
  });
}
export async function getVietnamCatalog(
  query = '',
  offset = 0,
  limit = 20,
  exchange?: string,
): Promise<VietnamCatalogResponse> {
  const base: VietnamCatalogResponse = {
    status: 'disabled',
    source: config.catalog.source,
    receivedAt: null,
    items: [],
    total: 0,
    upstreamTotal: null,
    offset,
    limit,
    message: null,
  };
  if (!enabled(config.catalog.enabledEnv)) return base;
  try {
    const data = await loadCatalog(),
      matches = searchVietnamStocks(data.items, query, exchange);
    return {
      ...base,
      status: 'ok',
      receivedAt: data.receivedAt,
      items: matches.slice(offset, offset + limit),
      total: matches.length,
      upstreamTotal: data.upstreamTotal,
    };
  } catch {
    return {
      ...base,
      status: 'unavailable',
      message: 'Chưa tải được danh mục cổ phiếu. Vui lòng thử lại sau.',
    };
  }
}
export async function getStockTrading(id: string): Promise<StockTradingResponse> {
  const provider = process.env[config.trading.providerEnv] || config.trading.defaultProvider;
  const empty = (
    status: StockTradingResponse['status'],
    message: string | null = null,
  ): StockTradingResponse => ({
    ...emptyStockTrading(id, status, message),
    source:
      provider === 'dnse' || provider === 'cafef'
        ? config.trading[provider].source
        : 'unconfigured:vn-trading',
  });
  if (!enabled(config.trading.enabledEnv)) return empty('disabled');
  if (provider !== 'dnse' && provider !== 'cafef')
    return empty('unavailable', 'Cấu hình nguồn giao dịch chưa hợp lệ.');
  const key = `${provider}:${id}`;
  try {
    const known = instrumentById(id);
    const valid =
      (known?.market === 'stocks-vn' && known.kind === 'stock') ||
      (enabled(config.catalog.enabledEnv) && (await loadCatalog()).items.some((i) => i.id === id));
    if (!valid) return empty('unavailable', 'Mã chưa được xác nhận trong danh mục cổ phiếu.');
    return await tradingCache.get(key, config.trading.ttlMs, async () => {
      if ((failed.get(key) || 0) > Date.now()) throw new ProviderError('Đang chờ thử lại.');
      const source = config.trading[provider];
      const url = new URL(source.path, source.baseUrl);
      let result: StockTradingResponse;
      if (provider === 'dnse') {
        const query = `{ GetKrxStockInfoBySymbols(symbols: ${JSON.stringify([id.split(':')[1]])}, board: ${config.trading.dnse.board}) { si { symbol referencePrice matchPrice totalVolumeTraded tradingTime openPrice highestPrice lowestPrice } } }`;
        result = normalizeDnseStockTrading(
          await requestBoundedJSON(url, config.trading.maxBytes, { query, variables: {} }),
          id,
          Date.now(),
        );
      } else {
        url.search = new URLSearchParams({ symbols: id.split(':')[1] }).toString();
        result = normalizeStockTrading(
          await requestBoundedJSON(url, config.trading.maxBytes),
          id,
          Date.now(),
        );
      }
      failed.delete(key);
      return result;
    });
  } catch {
    if ((failed.get(key) || 0) <= Date.now())
      failed.set(key, Date.now() + config.trading.failureMs);
    const old = tradingCache.peek(key)?.value;
    if (old?.receivedAt && Date.now() - Date.parse(old.receivedAt) <= config.trading.staleMs)
      return { ...old, status: 'stale', message: 'Chưa cập nhật được bản tin mới.' };
    return empty('unavailable', 'Chưa tải được dữ liệu giao dịch.');
  }
}
