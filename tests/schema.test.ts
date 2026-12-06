import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { normalizeTicker } from '../apps/web/src/lib/server/providers/binance';
import { instruments } from '../config/instruments';
const schema = JSON.parse(
  await readFile(new URL('../contracts/market-data.schema.json', import.meta.url), 'utf8'),
);
const raw = JSON.parse(
  await readFile(new URL('./fixtures/binance-ticker-BTCUSDT.json', import.meta.url), 'utf8'),
);
const validator = new Ajv2020({ strict: false, allErrors: true });
addFormats(validator);
const validate = validator.compile(schema);
test('normalized provider quote matches machine-readable schema; price 0 and fake LIVE fail', () => {
  const quote = normalizeTicker(
    raw,
    instruments.find((i) => i.id === 'BINANCE:BTCUSDT')!,
    new Date(raw.closeTime + 1000).toISOString(),
  );
  assert.equal(validate(quote), true, JSON.stringify(validate.errors));
  assert.equal(validate({ ...quote, price: '0' }), false);
  assert.equal(validate({ ...quote, mode: 'demo', freshness: 'LIVE' }), false);
  assert.equal(
    validate({ ...quote, price: null, changePct: null, freshness: 'UNAVAILABLE', asOf: null }),
    true,
    JSON.stringify(validate.errors),
  );
});
