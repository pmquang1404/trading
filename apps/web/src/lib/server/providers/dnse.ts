import { marketDataConfig } from '@project/config/market-data';
import { instrumentById, type Instrument } from '@project/config/instruments';
import {
  normalizeDnseBars,
  closedDnseCandles,
  dnseIndexQuote,
  type DnseInterval,
  type DnseBar,
} from '../../domain/dnse';
import { ProviderError, requestJSON } from '../http';
import { RequestCache } from '../cache';
import { unavailableQuote, quoteRetentionMs } from '../../domain/quotes';
const config = marketDataConfig.dnse;
export const dnseEnabled = () => process.env[config.enabledEnv] === 'true';
const cache = new RequestCache<{ bars: DnseBar[]; receivedAt: string; rejectedTimes: number[] }>();
const defaultId = 'HOSE:VNINDEX';
export async function fetchDnseHistory(interval: DnseInterval, instrumentId = defaultId) {
  if (!dnseEnabled())
    throw new ProviderError(
      'Nguồn chứng khoán Việt Nam thử nghiệm đang tắt. Bật DNSE_EXPERIMENTAL_ENABLED=true trên server để thử.',
    );
  const instrument = instrumentById(instrumentId),
    mapping = config.instruments[instrumentId as keyof typeof config.instruments];
  if (
    !mapping ||
    instrument?.providerSymbol !== mapping.symbol ||
    instrument.currency !== mapping.currency
  )
    throw new ProviderError('Mapping DNSE chưa được hỗ trợ.', 'invalid-data');
  const ttl = interval === '1m' ? config.minuteTtlMs : config.dailyTtlMs;
  return cache.get(`${instrumentId}:${interval}`, ttl, async () => {
    const now = Date.now(),
      url = new URL(mapping.kind === 'stock' ? config.stockPath : config.indexPath, config.baseUrl);
    url.search = new URLSearchParams({
      symbol: mapping.symbol,
      resolution: config.resolutions[interval],
      from: String(
        interval === '1d'
          ? config.dailyHistoryFrom
          : Math.floor(now / 1000) - config.minuteLookbackDays * 86400,
      ),
      to: String(Math.floor(now / 1000)),
    }).toString();
    const raw = await requestJSON(url),
      receivedAt = new Date().toISOString();
    try {
      const rejectedTimes: number[] = [];
      return {
        bars: normalizeDnseBars(
          raw,
          interval,
          Date.parse(receivedAt),
          mapping.priceMultiplier,
          interval === '1d' ? (time) => rejectedTimes.push(time) : undefined,
        ),
        receivedAt,
        rejectedTimes,
      };
    } catch {
      throw new ProviderError(
        `DNSE trả nến ${mapping.symbol} không hợp lệ. Không có dữ liệu thay thế.`,
        'invalid-data',
      );
    }
  });
}
export async function fetchDnseQuote(items: Instrument[]) {
  return Promise.all(
    items.map(async (instrument) => {
      try {
        const data = await fetchDnseHistory('1m', instrument.id);
        if (!data.bars.length)
          throw new ProviderError(`DNSE chưa có nến phút ${instrument.symbol}.`);
        return dnseIndexQuote(data.bars, instrument, data.receivedAt);
      } catch {
        const old = cache.peek(`${instrument.id}:1m`)?.value;
        if (old?.bars.length) {
          const quote = dnseIndexQuote(old.bars, instrument, old.receivedAt);
          if (Date.now() - Date.parse(old.receivedAt) <= quoteRetentionMs(quote))
            return { ...quote, freshness: 'STALE' as const };
        }
        return unavailableQuote(instrument, config.id);
      }
    }),
  );
}
export async function fetchDnseCandles(interval: DnseInterval, instrumentId = defaultId) {
  const data = await fetchDnseHistory(interval, instrumentId),
    candles = closedDnseCandles(
      data.bars,
      Date.now(),
      interval === '1d' ? config.maxRows : config.historyLimit,
    );
  return {
    candles,
    receivedAt: data.receivedAt,
    history: {
      range: interval === '1d' ? ('available-history' as const) : ('recent' as const),
      firstAvailableAt: candles.length ? new Date(candles[0].time * 1000).toISOString() : null,
      lastAvailableAt: candles.length ? new Date(candles.at(-1)!.time * 1000).toISOString() : null,
      count: candles.length,
      adjustment: 'unknown' as const,
      omittedBars: data.rejectedTimes.length,
      omittedDates: data.rejectedTimes.map((time) => new Date(time * 1000).toISOString()),
    },
  };
}
