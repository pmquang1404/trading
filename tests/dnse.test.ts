import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import {
  normalizeDnseBars,
  closedDnseCandles,
  dnseIndexQuote,
} from '../apps/web/src/lib/domain/dnse';
import { fetchDnseHistory } from '../apps/web/src/lib/server/providers/dnse';
import { instrumentById } from '../config/instruments';
const daily = JSON.parse(
  await readFile(new URL('./fixtures/dnse/vnindex-daily.json', import.meta.url), 'utf8'),
);
const minute = JSON.parse(
  await readFile(new URL('./fixtures/dnse/vnindex-minute.json', import.meta.url), 'utf8'),
);
const now = Date.parse('2026-11-23T01:12:48Z');
test('DNSE actual VNINDEX response preserves index points and lacks turnover instead of fabricating it', () => {
  const bars = normalizeDnseBars(daily, '1d', now),
    candles = closedDnseCandles(bars, now);
  assert.equal(bars.length, 272);
  assert.equal(candles.at(-1)?.close, '1688.79');
  assert.equal(candles.at(-1)?.quoteVolume, null);
  assert.equal(new Date(candles.at(-1)!.time * 1000).toISOString(), '2026-11-20T02:00:00.000Z');
  assert.equal(new Date(candles.at(-1)!.closeTime).toISOString(), '2026-11-20T08:00:00.000Z');
});
test('daily observations before conservative session end and forming minute bars never enter closed-candle analytics', () => {
  const bars = normalizeDnseBars(daily, '1d', now);
  assert.equal(
    closedDnseCandles(bars, Date.parse('2026-11-20T07:44:00Z')).at(-1)?.time,
    Date.parse('2026-11-19T02:00:00Z') / 1000,
  );
  assert.equal(
    closedDnseCandles(bars, Date.parse('2026-11-20T08:01:01Z')).at(-1)?.close,
    '1688.79',
  );
  const minutes = normalizeDnseBars(minute, '1m', now),
    last = minutes.at(-1)!;
  assert.ok(
    closedDnseCandles(minutes, last.time * 1000 + 30_000).every((bar) => bar.time < last.time),
  );
  assert.ok(
    closedDnseCandles(minutes, last.closeTime + 60_000).every((bar) => bar.time < last.time),
  );
  assert.equal(closedDnseCandles(minutes, last.closeTime + 60_001).at(-1)?.time, last.time);
});
test('bad DNSE arrays, order, price ranges, future timestamps and non-finite values are rejected', () => {
  for (const mutate of [
    (x: any) => {
      x.c.pop();
    },
    (x: any) => {
      x.t[1] = x.t[0];
    },
    (x: any) => {
      x.l[0] = x.h[0] + 1;
    },
    (x: any) => {
      x.c[0] = 0;
    },
    (x: any) => {
      x.c[0] = NaN;
    },
    (x: any) => {
      x.t[x.t.length - 1] = now / 1000 + 3600;
    },
  ]) {
    const raw = structuredClone(daily);
    mutate(raw);
    assert.throws(() => normalizeDnseBars(raw, '1d', now));
  }
});
test('latest-minute quote keeps original bar time, unknown session and unverified latency, including unchanged source across new receipts', async () => {
  const bars = normalizeDnseBars(minute, '1m', now),
    instrument = instrumentById('HOSE:VNINDEX')!;
  const q = dnseIndexQuote(bars, instrument, new Date(now).toISOString()),
    next = dnseIndexQuote(bars, instrument, new Date(now + 20000).toISOString());
  assert.equal(q.price, '1688.79');
  assert.equal(q.currency, 'POINT');
  assert.equal(q.freshness, 'DELAYED');
  assert.equal(q.session, 'UNKNOWN');
  assert.equal(q.changePct, null);
  assert.equal(q.volume, null);
  assert.equal(q.quoteVolume, null);
  assert.equal(q.asOf, '2026-11-20T07:45:00.000Z');
  assert.equal(next.asOf, q.asOf);
  assert.notEqual(next.receivedAt, q.receivedAt);
  assert.throws(() => dnseIndexQuote(bars, { ...instrument, currency: 'VND' }, q.receivedAt));
  const ajv = new Ajv2020({ strict: false });
  addFormats(ajv);
  const validate = ajv.compile(
    JSON.parse(
      await readFile(new URL('../contracts/market-data.schema.json', import.meta.url), 'utf8'),
    ),
  );
  assert.equal(validate(q), true, JSON.stringify(validate.errors));
});
test('DNSE opt-in disabled never reaches fetch, including when a cached result might exist', async () => {
  const before = process.env.DNSE_EXPERIMENTAL_ENABLED,
    original = globalThis.fetch;
  process.env.DNSE_EXPERIMENTAL_ENABLED = 'false';
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    throw new Error('must not fetch');
  };
  try {
    await assert.rejects(fetchDnseHistory('1m'), /đang tắt/);
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = original;
    if (before === undefined) delete process.env.DNSE_EXPERIMENTAL_ENABLED;
    else process.env.DNSE_EXPERIMENTAL_ENABLED = before;
  }
});

test('full available daily history is retained beyond 300 bars; bad source OHLC is disclosed rather than repaired', async () => {
  for (const [symbol, expected, omitted, first] of [
    ['SSI', 3663, 1, '2012-03-20'],
    ['VNINDEX', 6341, 29, '2000-07-28'],
  ] as const) {
    const raw = JSON.parse(
        await readFile(new URL(`./fixtures/dnse/history-${symbol}.json`, import.meta.url), 'utf8'),
      ),
      rejected: number[] = [];
    assert.throws(() => normalizeDnseBars(raw, '1d', Date.parse('2026-11-24T00:00:00Z')));
    const bars = normalizeDnseBars(
      raw,
      '1d',
      Date.parse('2026-11-24T00:00:00Z'),
      symbol === 'SSI' ? '1000' : '1',
      (time) => rejected.push(time),
    );
    const full = closedDnseCandles(bars, Date.parse('2026-11-24T00:00:00Z'), 20000);
    assert.equal(full.length, expected);
    assert.equal(rejected.length, omitted);
    assert.equal(new Date(full[0].time * 1000).toISOString().slice(0, 10), first);
    assert.ok(full.length > 300);
    if (symbol === 'SSI')
      assert.equal(
        full.find((b) => new Date(b.time * 1000).toISOString().startsWith('2026-11-20'))?.close,
        '20000',
      );
  }
});
test('stock units are normalized exactly to VND without scaling index points or rewriting volume', async () => {
  const checkedAt = Date.parse('2026-11-24T00:00:00Z');
  for (const [symbol, expected] of [
    ['FPT', '45000'],
    ['VCI', '18700'],
  ] as const) {
    const raw = JSON.parse(
      await readFile(new URL(`./fixtures/dnse/history-${symbol}.json`, import.meta.url), 'utf8'),
    );
    const bars = normalizeDnseBars(raw, '1d', checkedAt, '1000', () => {}),
      bar = bars.find((b) => new Date(b.time * 1000).toISOString().startsWith('2026-11-20'))!;
    assert.equal(bar.close, expected);
    const position = raw.t.indexOf(bar.time);
    assert.equal(bar.volume, String(raw.v[position]));
    const quote = dnseIndexQuote(
      bars,
      instrumentById(`HOSE:${symbol}`)!,
      new Date(checkedAt).toISOString(),
    );
    assert.equal(quote.currency, 'VND');
    assert.equal(quote.price, bars.at(-1)!.close);
  }
});
