import test from 'node:test';
import assert from 'node:assert/strict';
import { instrumentById } from '../config/instruments';
import {
  fetchLongCryptoHistory,
  fetchLongOilHistory,
} from '../apps/web/src/lib/server/providers/long-history';
import { overviewRange, overviewSummary } from '../apps/web/src/lib/domain/market-overview';
const day = 86400000,
  origin = 1700000000000;
const bar = (i: number) => [
  origin + i * day,
  '100',
  '105',
  '95',
  '102',
  '10',
  origin + (i + 1) * day - 1,
  '1020',
];
test('long crypto history paginates beyond 120 bars, advances exclusive cursor and omits forming candles', async () => {
  const starts: string[] = [];
  const points = await fetchLongCryptoHistory(
    instrumentById('BINANCE:BTCUSDT')!,
    origin + 1001.5 * day,
    async (url) => {
      assert.equal(url.searchParams.get('interval'), '1d');
      assert.equal(url.searchParams.get('limit'), '1000');
      starts.push(url.searchParams.get('startTime')!);
      return starts.length === 1
        ? Array.from({ length: 1000 }, (_, i) => bar(i))
        : [bar(1000), bar(1001)];
    },
  );
  assert.equal(points.length, 1001);
  assert.deepEqual(starts, ['0', String(origin + 999 * day + 1)]);
  assert.equal(points[0].time, origin / 1000);
  assert.equal(points.at(-1)!.value, '102');
});
test('long history refuses repeated pages and does not return a silent partial result on later failure', async () => {
  let page = 0;
  await assert.rejects(() =>
    fetchLongCryptoHistory(instrumentById('BINANCE:BTCUSDT')!, origin + 1200 * day, async () => {
      page++;
      return Array.from({ length: 1000 }, (_, i) => bar(i));
    }),
  );
  assert.equal(page, 2);
  page = 0;
  await assert.rejects(() =>
    fetchLongCryptoHistory(instrumentById('BINANCE:BTCUSDT')!, origin + 1200 * day, async () => {
      if (page++) throw new Error('offline');
      return Array.from({ length: 1000 }, (_, i) => bar(i));
    }),
  );
});
test('oil daily observations preserve negative prices, omit null and reject duplicate/mismatched source dates', async () => {
  const rows = [
    { series: 'RWTC', period: '2020-04-22', value: '13.64', units: '$/BBL' },
    { series: 'RWTC', period: '2020-04-21', value: null, units: '$/BBL' },
    { series: 'RWTC', period: '2020-04-20', value: '-36.98', units: '$/BBL' },
  ];
  const response = (data: unknown[]) => ({ response: { frequency: 'daily', data } });
  const result = await fetchLongOilHistory(
    instrumentById('EIA:WTI')!,
    async () => response(rows),
    Date.parse('2026-01-01'),
  );
  assert.equal(result.length, 2);
  assert.equal(result[0].value, '-36.98');
  assert.ok(result[0].time < result[1].time);
  await assert.rejects(() =>
    fetchLongOilHistory(instrumentById('EIA:WTI')!, async () => response([rows[0], rows[0]])),
  );
  await assert.rejects(() =>
    fetchLongOilHistory(instrumentById('EIA:BRENT')!, async () => response(rows)),
  );
});
test('overview ranges use actual dated observations and never turn absent or nonpositive baselines into fake percent', () => {
  const points = [
    { time: 100, value: '100' },
    { time: 100 + 100 * 86400, value: '120' },
    { time: 100 + 200 * 86400, value: '150' },
  ];
  assert.equal(overviewRange(points, null).length, 3);
  assert.equal(overviewRange(points, 90).length, 1);
  assert.equal(overviewSummary(points)!.change, 50);
  assert.equal(overviewSummary(points)!.min, '100');
  assert.equal(overviewSummary([]), null);
  assert.equal(overviewSummary([points[0]])!.change, null);
  assert.equal(
    overviewSummary([
      { time: 1, value: '-36.98' },
      { time: 2, value: '10' },
    ])!.change,
    null,
  );
});
