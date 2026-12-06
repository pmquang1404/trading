import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { CandleResponse } from '../contracts/domain';
import { dailySessionRows } from '../apps/web/src/lib/domain/daily-sessions';
import { normalizeDnseBars, closedDnseCandles } from '../apps/web/src/lib/domain/dnse';
const payload = (closes: number[]): CandleResponse => ({
  instrumentId: 'HOSE:SSI',
  interval: '1d',
  source: 'dnse-chart-experimental',
  asOf: null,
  status: 'ok',
  message: null,
  candles: closes.map((close, i) => ({
    time: 100 + i * 86400,
    open: '100',
    high: String(Math.max(100, close)),
    low: String(Math.min(100, close)),
    close: String(close),
    volume: i % 2 ? '125' : '0',
    quoteVolume: null,
    closeTime: (101 + i * 86400) * 1000,
    closed: true,
  })),
});
test('ten sessions use the previous actual close outside the displayed window and preserve zero volume', () => {
  const input = payload([100, 110, 121, 133.1, 120, 118, 122, 128, 123, 125, 130, 135]);
  input.candles[11].time += 2 * 86400; // holiday/weekend gap, not a missing row to fill.
  const rows = dailySessionRows(input);
  assert.equal(rows.length, 10);
  assert.equal(rows[0].close, '135');
  assert.equal(rows[0].time, input.candles[11].time);
  assert.equal(rows.at(-1)!.changePct, 10); // 121 / 110, not 121 / its open100.
  assert.equal(rows.at(-1)!.volume, '0');
});
test('one observation has null comparison; unavailable never creates fallback rows', () => {
  assert.equal(dailySessionRows(payload([100]))[0].changePct, null);
  assert.deepEqual(dailySessionRows({ ...payload([100]), status: 'unavailable' }), []);
  assert.throws(() => dailySessionRows({ ...payload([100]), interval: '1m' }));
});
test('sessions reject bad OHLC or duplicates and exclude provisional rows', () => {
  const input = payload([100, 110]);
  assert.throws(() =>
    dailySessionRows({ ...input, candles: [input.candles[0], input.candles[0]] }),
  );
  assert.throws(() =>
    dailySessionRows({ ...input, candles: [{ ...input.candles[0], high: '90' }] }),
  );
  const provisional = {
    ...input.candles[1],
    closed: false,
  } as unknown as CandleResponse['candles'][number];
  assert.equal(dailySessionRows({ ...input, candles: [input.candles[0], provisional] }).length, 1);
});
test('actual short DNSE stock sample retains VND units without fabricating ten rows', async () => {
  const raw = JSON.parse(
    await readFile(new URL('./fixtures/dnse/history-FPT.json', import.meta.url), 'utf8'),
  );
  const now = Date.parse('2026-11-24T00:00:00Z');
  const candles = closedDnseCandles(
    normalizeDnseBars(raw, '1d', now, '1000', () => {}),
    now,
    20000,
  );
  const rows = dailySessionRows({ ...payload([]), instrumentId: 'HOSE:FPT', candles });
  assert.equal(rows.length, Math.min(10, candles.length));
  assert.equal(rows[0].close, candles.at(-1)!.close);
  assert.equal(rows[0].volume, candles.at(-1)!.volume);
  assert.ok(Number(rows[0].close) > 1000);
});
