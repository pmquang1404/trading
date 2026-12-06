import { z } from 'zod';
import Decimal from 'decimal.js';
import type { Candle, Quote } from '@project/contracts/domain';
import { marketDataConfig as config, type ChartInterval } from '@project/config/market-data';
import type { Instrument } from '@project/config/instruments';
import { decimal, positiveDecimal } from '../../domain/validation';
import { ProviderError, requestJSON } from '../http';
const tickerSchema = z.object({
  symbol: z.string(),
  lastPrice: positiveDecimal,
  openPrice: positiveDecimal,
  priceChangePercent: z.string(),
  volume: decimal,
  quoteVolume: decimal,
  closeTime: z.number().int().positive(),
});
const candleSchema = z
  .tuple([
    z.number().int().nonnegative(),
    positiveDecimal,
    positiveDecimal,
    positiveDecimal,
    positiveDecimal,
    decimal,
    z.number().int().positive(),
    decimal,
  ])
  .rest(z.unknown());
export function normalizeTicker(raw: unknown, instrument: Instrument, receivedAt: string): Quote {
  const data = tickerSchema.parse(raw),
    received = Date.parse(receivedAt);
  if (
    data.symbol !== instrument.providerSymbol ||
    !Number.isFinite(Number(data.priceChangePercent)) ||
    data.closeTime > received + config.futureTimestampToleranceMs
  )
    throw new ProviderError('Báo giá không khớp mã hoặc thời gian.', 'invalid-data');
  return {
    instrumentId: instrument.id,
    symbol: instrument.symbol,
    exchange: instrument.exchange,
    currency: instrument.currency,
    price: data.lastPrice,
    referencePrice: data.openPrice,
    changePct: Number(data.priceChangePercent),
    volume: data.volume,
    quoteVolume: data.quoteVolume,
    volumePeriod: '24h',
    changePeriod: '24h',
    volumeUnit: 'base',
    rvol: null,
    technicalScore: null,
    analysisAsOf: null,
    mode: 'live',
    freshness: received - data.closeTime > config.staleMaxAgeMs ? 'STALE' : 'LIVE',
    session: 'OPEN',
    feed: config.binance.id,
    asOf: new Date(data.closeTime).toISOString(),
    receivedAt,
  };
}
export function normalizeCandles(raw: unknown, serverTime: number): Candle[] {
  const data = z.array(candleSchema).parse(raw),
    output: Candle[] = [];
  let previous = -1;
  for (const item of data) {
    const [openTime, open, high, low, close, volume, closeTime, quoteVolume] = item;
    if (
      openTime <= previous ||
      closeTime < openTime ||
      new Decimal(low).gt(high) ||
      new Decimal(open).lt(low) ||
      new Decimal(open).gt(high) ||
      new Decimal(close).lt(low) ||
      new Decimal(close).gt(high)
    )
      throw new ProviderError('Nến sai thứ tự hoặc OHLC không hợp lệ.', 'invalid-data');
    previous = openTime;
    if (closeTime >= serverTime) continue;
    output.push({
      time: Math.floor(openTime / 1000),
      open,
      high,
      low,
      close,
      volume,
      quoteVolume,
      closeTime,
      closed: true,
    });
  }
  return output;
}
export async function fetchBinanceTickers(instruments: Instrument[]) {
  if (instruments.length > config.maxTrackedSymbols)
    throw new ProviderError('Vượt giới hạn tập mã cấu hình.', 'invalid-data');
  const url = new URL(config.binance.endpoints.tickers, config.binance.baseUrl);
  url.searchParams.set('symbols', JSON.stringify(instruments.map((i) => i.providerSymbol)));
  const body = await requestJSON(url),
    data = z.array(z.unknown()).parse(body),
    receivedAt = new Date().toISOString();
  return instruments.map((instrument) => {
    const raw = data.find(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        'symbol' in item &&
        item.symbol === instrument.providerSymbol,
    );
    return normalizeTicker(raw, instrument, receivedAt);
  });
}
export async function fetchBinanceCandles(
  instrument: Instrument,
  interval: ChartInterval,
  serverTime = Date.now(),
) {
  const url = new URL(config.binance.endpoints.candles, config.binance.baseUrl);
  url.searchParams.set('symbol', instrument.providerSymbol!);
  url.searchParams.set('interval', interval);
  url.searchParams.set('limit', String(config.historyLimit));
  return normalizeCandles(await requestJSON(url), serverTime);
}
export async function fetchBinanceTime() {
  const data = z
    .object({ serverTime: z.number().int().positive() })
    .parse(await requestJSON(new URL(config.binance.endpoints.time, config.binance.baseUrl)));
  return data.serverTime;
}
