import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { normalizeGold, normalizeOil } from '../apps/web/src/lib/server/providers/global';
import { disconnectedSnapshot } from '../apps/web/src/lib/domain/snapshot-freshness';
import { instruments } from '../config/instruments';
const gold = JSON.parse(
  await readFile(new URL('./fixtures/gold-price-XAU.json', import.meta.url), 'utf8'),
);
const oil = JSON.parse(
  await readFile(new URL('./fixtures/eia-oil-daily.json', import.meta.url), 'utf8'),
);
const goldInstrument = instruments.find((i) => i.provider === 'gold-api')!;
const oilInstruments = instruments.filter((i) => i.provider === 'eia');
const time = '2026-11-22T13:32:00.000Z';
const ajv = new Ajv2020({ strict: false });
addFormats(ajv);
const validate = ajv.compile(
  JSON.parse(
    await readFile(new URL('../contracts/market-data.schema.json', import.meta.url), 'utf8'),
  ),
);
test('gold preserves source timestamp, USD/oz semantics and genuinely missing change/volume', () => {
  const quote = normalizeGold(gold, goldInstrument, time);
  assert.equal(quote.price, '3539');
  assert.equal(quote.currency, 'USD');
  assert.equal(quote.asOf, gold.updatedAt);
  assert.equal(quote.freshness, 'DELAYED');
  assert.equal(quote.volume, null);
  assert.equal(quote.changePct, null);
  assert.equal(quote.changePeriod, null);
  assert.equal(validate(quote), true, JSON.stringify(validate.errors));
  assert.throws(() => normalizeGold({ ...gold, currency: 'EUR' }, goldInstrument, time));
  assert.throws(() => normalizeGold({ ...gold, price: 0 }, goldInstrument, time));
  assert.throws(() =>
    normalizeGold({ ...gold, updatedAt: '2027-01-01T00:00:00Z' }, goldInstrument, time),
  );
});
test('oil uses actual observation date, exact daily price and previous observation, never synthetic OHLC', () => {
  const quotes = normalizeOil(oil, oilInstruments, time);
  const wti = quotes.find((q) => q.instrumentId === 'EIA:WTI')!;
  const brent = quotes.find((q) => q.instrumentId === 'EIA:BRENT')!;
  assert.equal(wti.price, '89.53');
  assert.equal(wti.referencePrice, '89.24');
  assert.equal(brent.price, '92.94');
  assert.equal(wti.asOf, '2026-11-17T00:00:00.000Z');
  assert.equal(wti.freshness, 'EOD');
  assert.equal(wti.changePeriod, 'previous-observation');
  assert.equal(wti.volume, null);
  assert.equal(wti.session, 'UNKNOWN');
  assert.ok(Math.abs(wti.changePct! - 0.324966382788) < 1e-9);
  quotes.forEach((q) => assert.equal(validate(q), true, JSON.stringify(validate.errors)));
  const invalid = structuredClone(oil);
  invalid.response.data[0].units = 'USD';
  assert.throws(() => normalizeOil(invalid, oilInstruments, time));
  const duplicate = structuredClone(oil);
  duplicate.response.data.push(duplicate.response.data[0]);
  assert.throws(() => normalizeOil(duplicate, oilInstruments, time));
  const missing = structuredClone(oil);
  missing.response.data = missing.response.data.filter(
    (r: { series: string }) => r.series !== 'RWTC',
  );
  assert.throws(() => normalizeOil(missing, oilInstruments, time));
});
test('daily oil cached beyond five minutes remains valid for provider TTL but expires after retention', () => {
  const quotes = normalizeOil(oil, oilInstruments, time);
  const snapshot = {
    quotes,
    signals: {},
    providers: [],
    generatedAt: time,
    coverage: { total: 2, available: 2, unavailable: 0 },
  };
  const stale = disconnectedSnapshot(snapshot, Date.parse(time) + 600_000);
  assert.equal(stale.quotes[0].freshness, 'STALE');
  assert.notEqual(stale.quotes[0].price, null);
  const expired = disconnectedSnapshot(snapshot, Date.parse(time) + 7 * 3600000);
  assert.equal(expired.quotes[0].price, null);
});
