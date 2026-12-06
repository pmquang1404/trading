import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  bollingerPoints,
  rsiPoints,
  fibonacciLevels,
  measurePoints,
  chartDrawingSchema,
  chartToolsSchema,
} from '../apps/web/src/lib/domain/chart-tools';
import { chartPreferencesSchema } from '../apps/web/src/lib/domain/chart-preferences';
import { chartConfig } from '../config/chart';
import { technicalSignal } from '../apps/web/src/lib/domain/indicators';
import {
  normalizeDnseBars,
  closedDnseCandles,
  dnseIndexQuote,
} from '../apps/web/src/lib/domain/dnse';
import { instrumentById } from '../config/instruments';
import { filterQuotes } from '../apps/web/src/lib/domain/screener';
import type { Candle } from '../contracts/domain';
const candles = (values: number[]): Candle[] =>
  values.map((price, i) => ({
    time: 1000 + i * 86400,
    open: String(price),
    high: String(price),
    low: String(price),
    close: String(price),
    volume: '10',
    quoteVolume: null,
    closeTime: (1000 + i * 86400) * 1000 + 1,
    closed: true,
  }));
test('Bollinger uses population standard deviation and waits for the entire window', () => {
  const sample = candles([2, 4, 4, 4, 5, 5, 7, 9]);
  assert.equal(bollingerPoints(sample.slice(0, 7), 8, 2).length, 0);
  const last = bollingerPoints(sample, 8, 2)[0];
  assert.equal(last.middle, 5);
  assert.equal(last.upper, 9);
  assert.equal(last.lower, 1);
  assert.throws(() => bollingerPoints(sample, 0, 2));
});
test('Wilder RSI uses warm-up, handles flat/rising/falling prices and the reference example', () => {
  assert.equal(rsiPoints(candles([1, 2, 3]), 3).length, 0);
  assert.equal(rsiPoints(candles([1, 1, 1, 1]), 3)[0].value, 50);
  assert.equal(rsiPoints(candles([1, 2, 3, 4]), 3)[0].value, 100);
  assert.equal(rsiPoints(candles([4, 3, 2, 1]), 3)[0].value, 0);
  const result = rsiPoints(
    candles([
      44.34, 44.09, 44.15, 43.61, 44.33, 44.83, 45.1, 45.42, 45.84, 46.08, 45.89, 46.03, 45.61,
      46.28, 46.28,
    ]),
    14,
  );
  assert.ok(Math.abs(result[0].value - 70.464135) < 0.00001);
});
test('Fibonacci direction is explicit and measurement counts actual candles across market gaps', () => {
  const levels = fibonacciLevels(100, 200);
  assert.equal(levels[0].price, 200);
  assert.equal(levels.at(-1)!.price, 100);
  assert.equal(levels.find((l) => l.ratio === 0.618)!.price, 138.2);
  const bars = candles([100, 110, 120]);
  const measure = measurePoints(
    { time: bars[0].time, price: 100 },
    { time: bars[2].time, price: 120 },
    bars,
  );
  assert.deepEqual(measure, { delta: 20, percent: 20, bars: 2 });
  assert.equal(measurePoints({ time: 0, price: 0 }, { time: 1, price: 2 }, bars).percent, null);
});
test('drawing storage rejects unsafe coordinates, unsupported assets, duplicate IDs and invalid anchors', () => {
  const item = {
    id: 'test',
    instrumentId: 'HOSE:SSI',
    interval: '1d',
    type: 'trend',
    a: { time: 100, price: 100 },
    b: { time: 200, price: 200 },
  };
  assert.equal(chartDrawingSchema.safeParse(item).success, true);
  for (const changed of [
    { ...item, b: { time: 100, price: 200 } },
    { ...item, instrumentId: 'UNKNOWN' },
    { ...item, a: { time: 100, price: Infinity } },
    { ...item, type: 'fibonacci', b: { time: 200, price: 100 } },
  ])
    assert.equal(chartDrawingSchema.safeParse(changed).success, false);
  assert.equal(chartToolsSchema.safeParse({ version: 1, items: [item, item] }).success, false);
});
test('older chart preference documents gain new defaults without losing existing customizations', () => {
  const { bollinger, rsi, scaleMode, ...old } = chartConfig.defaults;
  const migrated = chartPreferencesSchema.parse({ ...old, emaFast: true });
  assert.equal(migrated.emaFast, true);
  assert.equal(migrated.bollinger, false);
  assert.equal(migrated.rsi, false);
  assert.equal(migrated.scaleMode, 'linear');
  assert.equal(chartPreferencesSchema.safeParse({ ...old, scaleMode: 'unknown' }).success, false);
});
test('VN filters consume daily stock analytics and exclude absent numeric fields instead of coercing null', async () => {
  const raw = JSON.parse(
      await readFile(new URL('./fixtures/dnse/history-SSI.json', import.meta.url), 'utf8'),
    ),
    now = Date.parse('2026-11-24T00:00:00Z');
  const bars = normalizeDnseBars(raw, '1d', now, '1000', () => {}),
    closed = closedDnseCandles(bars, now, 20000),
    signal = technicalSignal('HOSE:SSI', closed),
    quote = dnseIndexQuote(bars, instrumentById('HOSE:SSI')!, new Date(now).toISOString());
  assert.notEqual(signal.score, null);
  assert.notEqual(signal.rvol, null);
  const preset = {
    id: 'test',
    label: 'test',
    description: 'test',
    allowStale: false,
    rules: [{ field: 'technicalScore' as const, operator: 'gte' as const, value: 0 }],
  };
  assert.equal(filterQuotes([quote], preset).length, 0);
  assert.equal(filterQuotes([{ ...quote, technicalScore: signal.score }], preset).length, 1);
});

test('Advanced Charts history adapter uses UTC midnight for daily, milliseconds for minute, exclusive to and countBack priority', async () => {
  const { advancedChartHistory } = await import('../apps/web/src/lib/domain/tradingview-datafeed');
  const bars = candles([100, 110, 120]);
  const payload = {
    instrumentId: 'HOSE:SSI',
    interval: '1d' as const,
    candles: bars,
    source: 'test',
    asOf: null,
    status: 'ok' as const,
    message: null,
  };
  const full = advancedChartHistory(payload, { from: 0, to: 3 * 86400 });
  assert.equal(full.bars[0].time, 0);
  assert.equal(full.bars.length, 3);
  const clipped = advancedChartHistory(payload, { from: 86400, to: 2 * 86400 });
  assert.deepEqual(
    clipped.bars.map((b) => b.time),
    [86400000],
  );
  const count = advancedChartHistory(payload, { from: 86400 * 2, to: 3 * 86400, countBack: 2 });
  assert.equal(count.bars.length, 2);
  assert.equal(count.bars[0].time, 86400000);
  const minute = advancedChartHistory({ ...payload, interval: '1m' }, { from: 0, to: 3 * 86400 });
  assert.equal(minute.bars[0].time, bars[0].time * 1000);
  assert.throws(() =>
    advancedChartHistory({ ...payload, status: 'unavailable' }, { from: 0, to: 1 }),
  );
});
