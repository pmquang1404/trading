import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { instruments } from '../config/instruments';
import { normalizeTicker, normalizeCandles } from '../apps/web/src/lib/server/providers/binance';
import { technicalSignal } from '../apps/web/src/lib/domain/indicators';
import { RequestCache } from '../apps/web/src/lib/server/cache';
import type { Candle } from '../contracts/domain';
const ticker = JSON.parse(
  await readFile(new URL('./fixtures/binance-ticker-BTCUSDT.json', import.meta.url), 'utf8'),
);
const klines = JSON.parse(
  await readFile(new URL('./fixtures/binance-klines-BTCUSDT.json', import.meta.url), 'utf8'),
);
const instrument = instruments.find((i) => i.id === 'BINANCE:BTCUSDT')!;
test('normalizes actual captured provider payload without changing decimals or USDT', () => {
  const quote = normalizeTicker(
    ticker,
    instrument,
    new Date(ticker.closeTime + 1000).toISOString(),
  );
  assert.equal(quote.price, ticker.lastPrice);
  assert.equal(quote.volume, ticker.volume);
  assert.equal(quote.quoteVolume, ticker.quoteVolume);
  assert.equal(quote.currency, 'USDT');
  assert.equal(quote.volumePeriod, '24h');
  assert.equal(quote.freshness, 'LIVE');
  assert.equal(quote.mode, 'live');
  assert.equal(quote.referencePrice, ticker.openPrice);
  assert.equal(quote.analysisAsOf, null);
});
test('rejects wrong instruments, zero/NaN prices and future event stamps', () => {
  const time = new Date(ticker.closeTime + 1000).toISOString();
  assert.throws(() => normalizeTicker({ ...ticker, symbol: 'ETHUSDT' }, instrument, time));
  assert.throws(() => normalizeTicker({ ...ticker, lastPrice: '0' }, instrument, time));
  assert.throws(() => normalizeTicker({ ...ticker, lastPrice: 'NaN' }, instrument, time));
  assert.throws(() =>
    normalizeTicker({ ...ticker, priceChangePercent: 'not-a-number' }, instrument, time),
  );
  assert.throws(() =>
    normalizeTicker(ticker, instrument, new Date(ticker.closeTime - 60_000).toISOString()),
  );
});
test('drops the currently open candle and rejects duplicates/invalid OHLC', () => {
  const serverTime = klines.at(-1)[0] + 1000,
    closed = normalizeCandles(klines, serverTime);
  assert.equal(closed.length, klines.length - 1);
  assert.ok(closed.every((c) => c.closeTime < serverTime && c.closed));
  assert.equal(closed[0].open, klines[0][1]);
  assert.equal(closed[0].quoteVolume, klines[0][7]);
  assert.throws(() => normalizeCandles([klines[0], klines[0]], serverTime));
  const bad = structuredClone(klines);
  bad[0][2] = '0.01';
  assert.throws(() => normalizeCandles(bad, serverTime));
});
test('technical rules use completed daily bars and distinguish insufficient history', () => {
  const bars: Candle[] = Array.from({ length: 60 }, (_, i) => ({
    time: 1700000000 + i * 86400,
    open: '100',
    high: '101',
    low: '99',
    close: '100',
    volume: i === 59 ? '200' : '100',
    quoteVolume: '10000',
    closeTime: (1700000000 + (i + 1) * 86400) * 1000 - 1,
    closed: true,
  }));
  const result = technicalSignal(instrument.id, bars);
  assert.equal(result.rvol, 2);
  assert.equal(result.rsi, 50);
  assert.equal(result.score, 100);
  assert.equal(result.label, 'positive');
  assert.equal(technicalSignal(instrument.id, bars.slice(0, 49)).score, null);
});
test('concurrent market requests share one loader and a failed loader can recover', async () => {
  const cache = new RequestCache<number>();
  let calls = 0;
  const load = async () => {
    calls++;
    await Promise.resolve();
    return 42;
  };
  const result = await Promise.all([cache.get('same', 1000, load), cache.get('same', 1000, load)]);
  assert.deepEqual(result, [42, 42]);
  assert.equal(calls, 1);
  await assert.rejects(
    cache.get('failure', 1000, async () => {
      throw new Error('upstream');
    }),
  );
  assert.equal(await cache.get('failure', 1000, async () => 7), 7);
});
