import { z } from 'zod';
import Decimal from 'decimal.js';
import type { Candle, Quote } from '@project/contracts/domain';
import type { Instrument } from '@project/config/instruments';
import { marketDataConfig } from '@project/config/market-data';
import { unavailableQuote } from './quotes';
const config = marketDataConfig.dnse;
export type DnseInterval = '1m' | '1d';
export type DnseBar = {
  time: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  closeTime: number;
};
const price = z.number().finite().positive(),
  volume = z.number().finite().nonnegative();
const payloadSchema = z.object({
  t: z.array(z.number().int().nonnegative()).max(config.maxRows),
  o: z.array(price).max(config.maxRows),
  h: z.array(price).max(config.maxRows),
  l: z.array(price).max(config.maxRows),
  c: z.array(price).max(config.maxRows),
  v: z.array(volume).max(config.maxRows),
  nextTime: z.number().finite().nullable().optional(),
});
/** Conservative end of the daily session, not an exchange last-trade timestamp. */
export function dnseCloseTime(time: number, interval: DnseInterval) {
  if (interval === '1m') return time * 1000 + 60_000;
  const localDay = Math.floor((time + config.utcOffsetMinutes * 60) / 86400);
  return (localDay * 86400 + (config.dailyCloseMinutes - config.utcOffsetMinutes) * 60) * 1000;
}
export function normalizeDnseBars(
  raw: unknown,
  interval: DnseInterval,
  now: number,
  priceMultiplier = '1',
  onInvalidHistoricalBar?: (time: number) => void,
): DnseBar[] {
  const d = payloadSchema.parse(raw),
    keys = ['o', 'h', 'l', 'c', 'v'] as const;
  if (!keys.every((k) => d[k].length === d.t.length))
    throw new Error('DNSE: độ dài mảng OHLCV không khớp.');
  return d.t
    .map((time, i) => {
      if (
        (i > 0 && time <= d.t[i - 1]) ||
        time * 1000 > now + marketDataConfig.futureTimestampToleranceMs
      )
        throw new Error('DNSE: nến sai thứ tự hoặc thời gian.');
      if (
        d.l[i] > Math.min(d.o[i], d.c[i]) ||
        d.h[i] < Math.max(d.o[i], d.c[i]) ||
        d.l[i] > d.h[i]
      ) {
        if (onInvalidHistoricalBar) {
          onInvalidHistoricalBar(time);
          return null;
        }
        throw new Error('DNSE: OHLC không hợp lệ.');
      }
      return {
        time,
        open: new Decimal(d.o[i]).mul(priceMultiplier).toFixed(),
        high: new Decimal(d.h[i]).mul(priceMultiplier).toFixed(),
        low: new Decimal(d.l[i]).mul(priceMultiplier).toFixed(),
        close: new Decimal(d.c[i]).mul(priceMultiplier).toFixed(),
        volume: String(d.v[i]),
        closeTime: dnseCloseTime(time, interval),
      };
    })
    .filter((bar): bar is DnseBar => bar !== null);
}
export function closedDnseCandles(
  bars: DnseBar[],
  now: number,
  limit = config.historyLimit,
): Candle[] {
  return bars
    .filter((bar) => bar.closeTime + config.closeDelayMs < now)
    .slice(-limit)
    .map((bar) => ({ ...bar, quoteVolume: null, closed: true }));
}
export function dnseIndexQuote(bars: DnseBar[], instrument: Instrument, receivedAt: string): Quote {
  const mapping = config.instruments[instrument.id as keyof typeof config.instruments];
  if (
    !mapping ||
    instrument.providerSymbol !== mapping.symbol ||
    instrument.currency !== mapping.currency ||
    instrument.market !== 'stocks-vn' ||
    instrument.exchange !== instrument.id.split(':')[0]
  )
    throw new Error('DNSE: mapping mã hoặc sàn không hợp lệ.');
  const quote = unavailableQuote(instrument, config.id),
    last = bars.at(-1);
  if (!last) return { ...quote, receivedAt };
  return {
    ...quote,
    price: last.close,
    asOf: new Date(last.time * 1000).toISOString(),
    receivedAt,
    freshness: 'DELAYED',
    session: 'UNKNOWN',
  };
}
