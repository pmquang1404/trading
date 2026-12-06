import { z } from 'zod';
import Decimal from 'decimal.js';
import type { StockTradingResponse, VietnamStock } from '@project/contracts/domain';
import { instrumentById } from '@project/config/instruments';
import { vietnamDataConfig as config } from '@project/config/vietnam-data';
const pageSchema = z.object({
  data: z.array(z.unknown()).max(config.catalog.pageSize),
  from: z.number().int().nonnegative(),
  to: z.number().int().nonnegative(),
  total: z.number().int().nonnegative().max(config.catalog.maxRows),
});
const recordSchema = z.object({
  symbol: z.string(),
  floor: z.string(),
  type: z.string(),
  isListed: z.boolean(),
  name: z.string(),
  listedDate: z.string().nullable().optional(),
});
export function parseVietnamCatalogPage(raw: unknown) {
  const page = pageSchema.parse(raw);
  const items: VietnamStock[] = [];
  for (const rawItem of page.data) {
    const item = recordSchema.parse(rawItem);
    if (item.type !== 'STOCK' || !item.isListed) continue;
    if (!['HOSE', 'HNX', 'UPCOM'].includes(item.floor)) continue;
    if (!/^[A-Z0-9]{1,12}$/.test(item.symbol)) throw new Error('Invalid stock symbol');
    const id = `${item.floor}:${item.symbol}`;
    const date = item.listedDate;
    const listedDate =
      date &&
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      Number.isFinite(Date.parse(date)) &&
      new Date(date).toISOString().slice(0, 10) === date
        ? date
        : null;
    items.push({
      id,
      symbol: item.symbol,
      name: item.name.trim() || item.symbol,
      exchange: item.floor as VietnamStock['exchange'],
      kind: 'stock',
      currency: 'VND',
      listed: true,
      listedDate,
      chartSupported: !!instrumentById(id)?.apiHistory,
    });
  }
  return { ...page, items };
}
export const normalizeSearch = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim();
export function searchVietnamStocks(items: VietnamStock[], query: string, exchange?: string) {
  const q = normalizeSearch(query);
  const score = (i: VietnamStock) =>
    normalizeSearch(i.symbol) === q ? 0 : normalizeSearch(i.symbol).startsWith(q) ? 1 : 2;
  return items
    .filter(
      (i) =>
        (!exchange || i.exchange === exchange) &&
        normalizeSearch(`${i.symbol} ${i.name}`).includes(q),
    )
    .sort((a, b) => score(a) - score(b) || a.symbol.localeCompare(b.symbol));
}
export function emptyStockTrading(
  id: string,
  status: StockTradingResponse['status'],
  message: string | null = null,
): StockTradingResponse {
  return {
    instrumentId: id,
    source: config.trading.source,
    status,
    currency: 'VND',
    price: null,
    referencePrice: null,
    changePct: null,
    open: null,
    high: null,
    low: null,
    volume: null,
    volumeUnit: 'share',
    volumePeriod: 'reported-session',
    volumeScope: 'source-reported',
    asOf: null,
    receivedAt: null,
    observationTime: 'unknown',
    message,
  };
}
const stockPayload = z.object({
  Symbol: z.string(),
  Price: z.unknown().optional(),
  RefPrice: z.unknown().optional(),
  OpenPrice: z.unknown().optional(),
  HighPrice: z.unknown().optional(),
  LowPrice: z.unknown().optional(),
  Volume: z.unknown().optional(),
  LastTradeDate: z.unknown().optional(),
});
const scaledPrice = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) && value > 0
    ? new Decimal(value).mul(1000).toFixed()
    : null;
export function normalizeStockTrading(raw: unknown, id: string, now: number): StockTradingResponse {
  const symbol = id.split(':')[1];
  const payload = z.record(z.string(), z.unknown()).parse(raw);
  const d = stockPayload.parse(payload[symbol]);
  if (d.Symbol !== symbol || !Number.isFinite(now)) throw new Error('Wrong stock snapshot');
  const result = emptyStockTrading(id, 'ok');
  result.source = config.trading.cafef.source;
  result.price = scaledPrice(d.Price);
  result.referencePrice = scaledPrice(d.RefPrice);
  if (result.price && result.referencePrice)
    result.changePct = new Decimal(result.price)
      .div(result.referencePrice)
      .minus(1)
      .mul(100)
      .toNumber();
  result.open = scaledPrice(d.OpenPrice);
  result.high = scaledPrice(d.HighPrice);
  result.low = scaledPrice(d.LowPrice);
  if (
    result.high &&
    result.low &&
    (new Decimal(result.low).gt(result.high) ||
      [result.open, result.price].some(
        (p) => p && (new Decimal(p).lt(result.low!) || new Decimal(p).gt(result.high!)),
      ))
  ) {
    result.open = null;
    result.high = null;
    result.low = null;
  }
  result.volume =
    typeof d.Volume === 'number' && Number.isSafeInteger(d.Volume) && d.Volume >= 0
      ? String(d.Volume)
      : null;
  const match =
    typeof d.LastTradeDate === 'string' ? /^\/Date\((-?\d+)\)\/$/.exec(d.LastTradeDate) : null;
  const timestamp = match ? Number(match[1]) : NaN;
  if (
    Number.isSafeInteger(timestamp) &&
    timestamp >= Date.parse(config.trading.earliestTimestamp) &&
    timestamp <= now + 10_000
  ) {
    result.asOf = new Date(timestamp).toISOString();
    result.observationTime = 'known';
    if (now - timestamp > config.trading.staleMs) result.status = 'stale';
  }
  result.receivedAt = new Date(now).toISOString();
  if (result.price === null && result.volume === null) throw new Error('Empty stock snapshot');
  return result;
}

/** Website board 2 volume is tens of shares, cross-checked against share snapshots. */
export function normalizeDnseStockTrading(
  raw: unknown,
  id: string,
  now: number,
): StockTradingResponse {
  const payload = z
    .object({
      errors: z.array(z.unknown()).optional(),
      data: z.object({
        GetKrxStockInfoBySymbols: z.object({
          si: z
            .array(
              z.object({
                symbol: z.string(),
                referencePrice: z.unknown().optional(),
                matchPrice: z.unknown().optional(),
                totalVolumeTraded: z.unknown().optional(),
                tradingTime: z.unknown().optional(),
                openPrice: z.unknown().optional(),
                highestPrice: z.unknown().optional(),
                lowestPrice: z.unknown().optional(),
              }),
            )
            .max(1),
        }),
      }),
    })
    .parse(raw);
  if (payload.errors?.length) throw new Error('GraphQL errors');
  const d = payload.data.GetKrxStockInfoBySymbols.si[0],
    symbol = id.split(':')[1];
  if (!d || d.symbol !== symbol) throw new Error('Wrong stock snapshot');
  const timestamp =
    typeof d.tradingTime === 'string' && /Z$/.test(d.tradingTime) ? Date.parse(d.tradingTime) : NaN;
  const v = d.totalVolumeTraded;
  const shares =
    typeof v === 'number' &&
    Number.isSafeInteger(v) &&
    v >= 0 &&
    v <= Number.MAX_SAFE_INTEGER / config.trading.dnse.volumeMultiplier
      ? v * config.trading.dnse.volumeMultiplier
      : null;
  const result = normalizeStockTrading(
    {
      [symbol]: {
        Symbol: d.symbol,
        Price: d.matchPrice,
        RefPrice: d.referencePrice,
        Volume: shares,
        OpenPrice: d.openPrice,
        HighPrice: d.highestPrice,
        LowPrice: d.lowestPrice,
        LastTradeDate: Number.isFinite(timestamp) ? `/Date(${timestamp})/` : null,
      },
    },
    id,
    now,
  );
  result.source = config.trading.dnse.source;
  return result;
}
