import 'server-only';
import type {
  Candle,
  CandleResponse,
  MarketSnapshot,
  Quote,
  TechnicalSignal,
} from '@project/contracts/domain';
import { instruments, instrumentById, type Instrument } from '@project/config/instruments';
import { marketDataConfig as config, type ChartInterval } from '@project/config/market-data';
import { fetchBinanceCandles, fetchBinanceTickers, fetchBinanceTime } from './providers/binance';
import { ProviderError } from './http';
import { RequestCache } from './cache';
import { fetchGold, fetchOil } from './providers/global';
import { dnseEnabled, fetchDnseQuote, fetchDnseCandles } from './providers/dnse';
import { unavailableQuote as unavailable, quoteRetentionMs } from '../domain/quotes';
import { technicalSignal } from '../domain/indicators';
const snapshots = new RequestCache<Quote[]>(),
  history = new RequestCache<Candle[]>(),
  clock = new RequestCache<number>();
let lastAttempt = 0,
  lastSnapshot: MarketSnapshot | null = null;
async function candles(instrument: Instrument, interval: ChartInterval) {
  if (instrument.provider === config.dnse.id)
    return (await fetchDnseCandles(interval === '1m' ? '1m' : '1d', instrument.id)).candles;
  return history.get(`${instrument.id}:${interval}`, config.candlesTtlMs, async () => {
    const offset = await clock.get(
      'binance-offset',
      config.candlesTtlMs,
      async () => (await fetchBinanceTime()) - Date.now(),
    );
    return fetchBinanceCandles(instrument, interval, Date.now() + offset);
  });
}
let snapshotPending: Promise<MarketSnapshot> | null = null;
export async function getMarketSnapshot(): Promise<MarketSnapshot> {
  if (lastSnapshot && Date.now() - lastAttempt < config.snapshotTtlMs) return lastSnapshot;
  if (snapshotPending) return snapshotPending;
  snapshotPending = loadSnapshot().finally(() => {
    snapshotPending = null;
  });
  return snapshotPending;
}
const failedAttempts = new Map<string, { at: number; error: unknown }>();
async function loadSnapshot(): Promise<MarketSnapshot> {
  lastAttempt = Date.now();
  const signals: Record<string, TechnicalSignal> = {};
  const definitions = [
    ...(dnseEnabled()
      ? [
          {
            id: config.dnse.id,
            ttl: config.dnse.quoteTtlMs,
            message:
              'DNSE chart thử nghiệm · cổ phiếu bằng VND, VN-Index bằng điểm · giá close nến phút, chưa xác minh realtime.',
            load: fetchDnseQuote,
          },
        ]
      : []),
    {
      id: config.binance.id,
      ttl: config.snapshotTtlMs,
      message: 'Binance spot · cửa sổ 24h · USDT.',
      load: (items: Instrument[]) => fetchBinanceTickers(items),
    },
    {
      id: config.gold.id,
      ttl: config.gold.ttlMs,
      message:
        'Gold API · vàng spot USD/troy oz · cập nhật nguồn khoảng 30 giây, không có volume hoặc thay đổi 24h.',
      load: (items: Instrument[]) => fetchGold(items[0]),
    },
    {
      id: config.eia.id,
      ttl: config.eia.ttlMs,
      message:
        'U.S. Energy Information Administration · WTI/Brent spot USD/thùng theo ngày, công bố trễ; không phải giá futures/CFD.',
      load: fetchOil,
    },
  ];
  const results = await Promise.all(
    definitions.map(async (provider) => {
      const items = instruments.filter((i) => i.provider === provider.id);
      let quotes: Quote[],
        error: unknown = null;
      try {
        const failed = failedAttempts.get(provider.id);
        const failureTtl =
          provider.id === config.dnse.id ? config.dnse.retryMs : config.eia.failureTtlMs;
        if (failed && Date.now() - failed.at < failureTtl) throw failed.error;
        quotes = await snapshots.get(provider.id, provider.ttl, () => provider.load(items));
        if (
          provider.id === config.dnse.id &&
          quotes.some((q) => q.price === null || q.freshness === 'STALE')
        )
          error = new ProviderError(
            'Một số mã DNSE chưa tải được. Mã có dữ liệu vẫn hiển thị; giá giữ lại được gắn nhãn cũ.',
          );
        failedAttempts.delete(provider.id);
      } catch (cause) {
        error = cause;
        if (
          !failedAttempts.has(provider.id) ||
          Date.now() - failedAttempts.get(provider.id)!.at >=
            (provider.id === config.dnse.id ? config.dnse.retryMs : config.eia.failureTtlMs)
        )
          failedAttempts.set(provider.id, { at: Date.now(), error: cause });
        const old = snapshots.peek(provider.id);
        quotes =
          old &&
          old.value.every((q) => Date.now() - Date.parse(q.receivedAt) <= quoteRetentionMs(q))
            ? old.value.map((q) => ({
                ...q,
                freshness: 'STALE' as const,
                rvol: null,
                technicalScore: null,
                analysisAsOf: null,
              }))
            : items.map((i) => unavailable(i, provider.id));
      }
      if (!error && (provider.id === config.binance.id || provider.id === config.dnse.id)) {
        await Promise.all(
          items
            .filter((instrument) => instrument.kind !== 'index')
            .map(async (instrument) => {
              try {
                signals[instrument.id] = technicalSignal(
                  instrument.id,
                  await candles(instrument, '1d'),
                );
              } catch {
                /* Missing history does not invalidate a current quote. */
              }
            }),
        );
        quotes = quotes.map((q) => ({
          ...q,
          rvol: signals[q.instrumentId]?.rvol ?? null,
          technicalScore: signals[q.instrumentId]?.score ?? null,
          analysisAsOf: signals[q.instrumentId]?.asOf || null,
        }));
      }
      const providerError = error instanceof ProviderError ? error : null;
      return {
        quotes,
        status: {
          id: provider.id,
          status: error
            ? providerError?.kind === 'rate-limited'
              ? ('rate-limited' as const)
              : ('error' as const)
            : ('ok' as const),
          message: error
            ? providerError?.message || 'Nguồn chưa khả dụng; không có dữ liệu thay thế.'
            : provider.message,
          lastSuccessAt: snapshots.peek(provider.id)
            ? new Date(snapshots.peek(provider.id)!.at).toISOString()
            : null,
          retryAt: providerError?.retryAt ?? null,
        },
      };
    }),
  );
  const byId = new Map(
    results.flatMap((result) => result.quotes).map((quote) => [quote.instrumentId, quote]),
  );
  const quotes = instruments
    .filter((i) => !i.chartOnly)
    .map(
      (instrument) =>
        byId.get(instrument.id) ||
        unavailable(
          instrument,
          instrument.market === 'stocks-vn'
            ? 'unconfigured:stocks-vn'
            : 'unconfigured:global-index',
        ),
    );
  const snapshot: MarketSnapshot = {
    quotes,
    signals,
    generatedAt: new Date().toISOString(),
    providers: [
      ...results.map((result) => result.status),
      {
        id: 'stocks-vn',
        status: 'not-configured',
        message: dnseEnabled()
          ? '10 mã Việt Nam trong catalog có nguồn DNSE thử nghiệm. Chưa phủ toàn thị trường.'
          : 'Feed VN thử nghiệm đang tắt (DNSE_EXPERIMENTAL_ENABLED). Chưa có nguồn khác thay thế.',
        lastSuccessAt: null,
        retryAt: null,
      },
      {
        id: 'global-index',
        status: 'not-configured',
        message:
          'Dow Jones theo dõi bằng TradingView; chưa có API chỉ số tiền mặt để dùng trong ứng dụng.',
        lastSuccessAt: null,
        retryAt: null,
      },
    ],
    coverage: {
      total: quotes.length,
      available: quotes.filter((q) => q.price !== null).length,
      unavailable: quotes.filter((q) => q.price === null).length,
    },
  };
  lastSnapshot = snapshot;
  return snapshot;
}
export async function getCandleResponse(
  id: string,
  interval: ChartInterval,
): Promise<CandleResponse> {
  const instrument = instrumentById(id);
  if (!instrument) throw new Error('UNKNOWN_INSTRUMENT');
  if (!instrument.apiHistory)
    return {
      instrumentId: id,
      interval,
      candles: [],
      source:
        instrument.provider ||
        (instrument.market === 'stocks-vn'
          ? 'unconfigured:stocks-vn'
          : 'unconfigured:global-index'),
      asOf: null,
      status: 'unavailable',
      message: instrument.provider
        ? 'Nguồn hiện tại chỉ cấp báo giá, chưa có API OHLC miễn phí không cần khóa. Có thể xem chart TradingView với nguồn riêng.'
        : 'Mã chưa có nguồn lịch sử API công khai được xác minh. Xem lựa chọn TradingView hoặc liên kết bên ngoài.',
    };
  try {
    if (instrument.provider === config.dnse.id) {
      if (interval !== '1m' && interval !== '1d')
        throw new ProviderError('VN-Index hiện chỉ hỗ trợ khung 1M và 1D.');
      const data = await fetchDnseCandles(interval, id);
      return {
        instrumentId: id,
        interval,
        ...data,
        source: config.dnse.id,
        asOf: data.candles.length ? new Date(data.candles.at(-1)!.closeTime).toISOString() : null,
        status: data.candles.length ? 'ok' : 'unavailable',
        message:
          'Nến đã đóng; đóng ngày xác định bảo thủ sau 15:00 giờ Việt Nam và khoảng đệm. Giá trị giao dịch không được nguồn cung cấp.',
      };
    }
    const data = await candles(instrument, interval);
    return {
      instrumentId: id,
      interval,
      candles: data,
      source: instrument.provider || config.binance.id,
      asOf: data.length ? new Date(data.at(-1)!.closeTime).toISOString() : null,
      status: 'ok',
      message: null,
    };
  } catch (error) {
    return {
      instrumentId: id,
      interval,
      candles: [],
      source: instrument.provider || config.binance.id,
      asOf: null,
      status: 'unavailable',
      message: error instanceof ProviderError ? error.message : 'Chưa tải được lịch sử giá.',
    };
  }
}
