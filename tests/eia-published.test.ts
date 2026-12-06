import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { utils, write } from 'xlsx';
import { normalizePublishedOil } from '../apps/web/src/lib/domain/eia-published';
import { normalizePublishedOilQuote } from '../apps/web/src/lib/server/providers/global';
import { requestBytes, requestJSON, ProviderError } from '../apps/web/src/lib/server/http';
import { instrumentById } from '../config/instruments';
const fixture = JSON.parse(
  await readFile(new URL('./fixtures/eia/published-oil-subset.json', import.meta.url), 'utf8'),
);
const now = Date.parse('2026-11-24T00:00:00Z');
function file(
  series: 'RWTC' | 'RBRTE',
  mutate: (rows: unknown[][]) => void = () => {},
  date1904 = false,
) {
  const data = fixture.series[series];
  const rows = structuredClone([...data.headers, ...data.rows]);
  mutate(rows);
  const book = utils.book_new();
  utils.book_append_sheet(book, utils.aoa_to_sheet(rows), 'Data 1');
  if (date1904) book.Workbook = { WBProps: { date1904: true } };
  return new Uint8Array(write(book, { type: 'buffer', bookType: 'biff8' }));
}

test('published EIA workbook preserves source dates, exact series, units and the negative 2020 WTI observation', () => {
  const points = normalizePublishedOil(file('RWTC'), 'RWTC', now);
  assert.equal(new Date(points[0].time * 1000).toISOString(), '1986-01-02T00:00:00.000Z');
  assert.deepEqual(
    points.find((p) => p.value === '-36.98'),
    { time: Date.parse('2020-04-20T00:00:00Z') / 1000, value: '-36.98' },
  );
  assert.deepEqual(points.at(-1), {
    time: Date.parse('2026-11-17T00:00:00Z') / 1000,
    value: '89.53',
  });
  const brent = normalizePublishedOil(file('RBRTE'), 'RBRTE', now);
  assert.equal(new Date(brent[0].time * 1000).toISOString(), '1987-05-20T00:00:00.000Z');
  assert.equal(brent.at(-1)!.value, '92.94');
});
test('published EIA rejects HTML, swapped series, wrong units/calendar, duplicate, future or invalid dates/values', () => {
  assert.throws(() =>
    normalizePublishedOil(new TextEncoder().encode('<html>error</html>'), 'RWTC', now),
  );
  assert.throws(() => normalizePublishedOil(file('RBRTE'), 'RWTC', now));
  assert.throws(() =>
    normalizePublishedOil(
      file('RWTC', (r) => {
        r[2][1] = 'USD / gallon';
      }),
      'RWTC',
      now,
    ),
  );
  assert.throws(() =>
    normalizePublishedOil(
      file('RWTC', () => {}, true),
      'RWTC',
      now,
    ),
  );
  for (const mutate of [
    (r: unknown[][]) => {
      r[4][0] = r[3][0];
    },
    (r: unknown[][]) => {
      r[3][0] = 60;
    },
    (r: unknown[][]) => {
      r[3][0] = 31414.5;
    },
    (r: unknown[][]) => {
      r[3][1] = 'N/A';
    },
    (r: unknown[][]) => {
      r[r.length - 1][0] = 60000;
    },
  ])
    assert.throws(() => normalizePublishedOil(file('RWTC', mutate), 'RWTC', now));
});
test('published EIA missing values are omitted without converting them to zero or fabricating observations', () => {
  const points = normalizePublishedOil(
    file('RWTC', (r) => {
      r[3][1] = null;
      r[4][1] = 0;
    }),
    'RWTC',
    now,
  );
  assert.equal(points.length, fixture.series.RWTC.rows.length - 1);
  assert.equal(points[0].value, '0');
  assert.ok(points[0].time > Date.parse('1986-01-02') / 1000);
});
test('daily EIA quote uses actual latest/previous observation and preserves workbook receipt through cache', () => {
  const points = normalizePublishedOil(file('RWTC'), 'RWTC', now),
    receivedAt = new Date(now).toISOString();
  const instrument = instrumentById('EIA:WTI')!;
  const quote = normalizePublishedOilQuote({ points, receivedAt }, instrument);
  assert.equal(quote.price, '89.53');
  assert.equal(quote.referencePrice, '89.24');
  assert.ok(Math.abs(quote.changePct! - 0.3249663828) < 0.0000001);
  assert.equal(quote.changePeriod, 'previous-observation');
  assert.equal(quote.freshness, 'EOD');
  assert.equal(quote.asOf, '2026-11-17T00:00:00.000Z');
  assert.equal(quote.receivedAt, receivedAt);
  assert.equal(quote.volume, null);
  assert.equal(
    normalizePublishedOilQuote({ points: [points.at(-1)!], receivedAt }, instrument).changePct,
    null,
  );
  assert.throws(() =>
    normalizePublishedOilQuote({ points, receivedAt }, instrumentById('GOLD:XAUUSD')!),
  );
  assert.throws(() =>
    normalizePublishedOilQuote({ points: points.slice(0, 3), receivedAt }, instrument),
  ); // Negative latest value not a positive-price quote.
});
test('bounded binary HTTP rejects oversized/HTML-status errors and shares Retry-After cooldown with JSON', async (t) => {
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async (_url: unknown, init?: RequestInit) => {
    calls++;
    assert.match(new Headers(init?.headers).get('Accept') || '', /application\/vnd.ms-excel/);
    return new Response(new Uint8Array(9));
  });
  await assert.rejects(requestBytes(new URL('https://binary-size.example/test'), 8), ProviderError);
  t.mock.method(globalThis, 'fetch', async () => {
    calls++;
    return new Response('blocked', { status: 429, headers: { 'Retry-After': '60' } });
  });
  await assert.rejects(requestBytes(new URL('https://binary-rate.example/test'), 8), ProviderError);
  const previous = calls;
  await assert.rejects(requestJSON(new URL('https://binary-rate.example/another')), ProviderError);
  assert.equal(calls, previous);
});
