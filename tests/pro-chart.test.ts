import test from 'node:test';
import assert from 'node:assert/strict';
import type { CandleResponse } from '../contracts/domain';
import {
  proHistory,
  candleCSV,
  readProChartState,
  chartLevelSchema,
  emptyProChartState,
} from '../apps/web/src/lib/domain/pro-chart';
const payload: CandleResponse = {
  instrumentId: 'HOSE:SSI',
  interval: '1d',
  source: 'dnse-chart-experimental',
  asOf: null,
  status: 'ok',
  message: null,
  candles: [1700000000, 1700086400].map((time, index) => ({
    time,
    open: String(20000 + index),
    high: '21000',
    low: '19000',
    close: '20500',
    volume: '125000',
    quoteVolume: null,
    closeTime: time * 1000 + 60000,
    closed: true,
  })),
};
test('Pro adapter converts seconds once, preserves normalized VND/volume and slices exclusive end', () => {
  const bars = proHistory(payload);
  assert.equal(bars[0].timestamp, 1700000000000);
  assert.equal(bars[0].close, 20500);
  assert.equal(bars[0].volume, 125000);
  assert.equal(proHistory(payload, bars[0].timestamp, bars[1].timestamp).length, 1);
  assert.equal(proHistory(payload, bars[1].timestamp + 1).length, 0);
  const index = proHistory({
    ...payload,
    instrumentId: 'HOSE:VNINDEX',
    candles: payload.candles.map((c) => ({
      ...c,
      open: '1700',
      high: '1710',
      low: '1690',
      close: '1705.25',
    })),
  });
  assert.equal(index[0].close, 1705.25);
});
test('Pro adapter rejects unavailable, duplicate, malformed and nonfinite bars without fallback', () => {
  assert.throws(() => proHistory({ ...payload, status: 'unavailable', candles: [] }));
  for (const candles of [
    [payload.candles[0], payload.candles[0]],
    [{ ...payload.candles[0], close: 'Infinity' }],
    [{ ...payload.candles[0], low: '23000' }],
    [{ ...payload.candles[0], volume: '-1' }],
  ])
    assert.throws(() => proHistory({ ...payload, candles }));
});
test('Pro storage validates version, bounds and drawing identity while keeping missing and corrupt distinct', () => {
  assert.deepEqual(readProChartState(null), emptyProChartState());
  assert.throws(() => readProChartState('{bad'));
  assert.throws(() => readProChartState(JSON.stringify({ ...emptyProChartState(), version: 2 })));
  const overlay = {
    id: 'line-1',
    name: 'straightLine',
    lock: false,
    visible: true,
    mode: 'normal',
    points: [
      { timestamp: 1700000000000, value: 20000 },
      { timestamp: 1700086400000, value: 21000 },
    ],
  };
  assert.equal(
    readProChartState(JSON.stringify({ ...emptyProChartState(), drawings: [overlay] })).drawings
      .length,
    1,
  );
  assert.throws(() =>
    readProChartState(JSON.stringify({ ...emptyProChartState(), drawings: [overlay, overlay] })),
  );
  for (const price of [0, -1, Infinity, NaN])
    assert.equal(chartLevelSchema.safeParse({ id: 'one', kind: 'target', price }).success, false);
});
test('CSV uses explicit UTC and normalized public OHLCV; no portfolio or fake turnover columns', () => {
  const csv = candleCSV(payload);
  assert.equal(csv.split('\r\n').length, 3);
  assert.match(csv, /^time_utc,open,high,low,close,volume\r\n/);
  assert.match(csv, /Z,20000,21000,19000,20500,125000/);
  assert.doesNotMatch(csv, /cost|basis|turnover/i);
});
