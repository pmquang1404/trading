import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { normalizeCafeFValuation, retainedValuation } from '../apps/web/src/lib/domain/valuation';
import { ValuationCache } from '../apps/web/src/lib/server/valuation-cache';
import { valuationConfig as config } from '../config/valuation';
const raw = JSON.parse(
  await readFile(new URL('./fixtures/cafef/vnindex-valuation.json', import.meta.url), 'utf8'),
);
const received = Date.parse('2026-11-24T06:11:25.515Z');

test('actual CafeF subset preserves ratios/VND and never turns receipt or PE date into metric asOf', () => {
  const data = normalizeCafeFValuation(raw, received);
  assert.equal(data.pe, '13.63');
  assert.equal(data.pb, '1.85');
  assert.equal(data.marketCap, '8176699330000000');
  assert.equal(data.marketCapCurrency, 'VND');
  assert.equal(data.referenceDate, '2026-11-23');
  assert.equal(data.receivedAt, '2026-11-24T06:11:25.515Z');
  assert.equal(data.asOf, null);
  assert.equal(data.observationTime, 'unknown');
  assert.equal(data.freshness, 'DELAYED');
  assert.equal(data.methodology, 'unknown');
  assert.equal('roe' in data, false);
  assert.equal('historyPb' in data, false);
});
test('missing/nonpositive ratios and unsafe capitalization stay null, not zero or approximate money', () => {
  const input = structuredClone(raw);
  input.Data.NowDataFinance.PE = null;
  input.Data.NowDataFinance.PB = 0;
  let data = normalizeCafeFValuation(input, received);
  assert.equal(data.pe, null);
  assert.equal(data.pb, null);
  input.Data.NowDataFinance.PB = 1.85;
  input.Data.NowDataFinance.MaketCap = Number.MAX_SAFE_INTEGER + 1;
  data = normalizeCafeFValuation(input, received);
  assert.equal(data.marketCap, null);
  input.Data.NowDataFinance.PB = -1;
  assert.throws(() => normalizeCafeFValuation(input, received), /EMPTY_VALUATION/);
});
test('schema changes/errors fail closed; ambiguous/future PE dates do not become source observation times', () => {
  for (const input of [
    { Success: false, Data: raw.Data },
    { Success: true, Data: {} },
    { ...raw, Data: { ...raw.Data, NowDataFinance: { ...raw.Data.NowDataFinance, PE: '13.63' } } },
  ]) {
    assert.throws(() => normalizeCafeFValuation(input, received));
  }
  for (const Time of ['/Date(1480006800000)/', '/Date(9999999999999999)/', 'bad']) {
    const input = structuredClone(raw);
    input.Data.DataChart[0].Time = Time;
    const data = normalizeCafeFValuation(input, received);
    assert.equal(data.referenceDate, null);
    assert.equal(data.asOf, null);
    assert.equal(data.pb, '1.85');
  }
  const future = normalizeCafeFValuation(raw, Date.parse('2026-11-22T00:00:00Z'));
  assert.equal(future.referenceDate, null);
});
test('disabled feed never invokes upstream; cache coalesces and does not renew receipt time', async () => {
  let enabled = false,
    calls = 0,
    clock = received;
  const value = normalizeCafeFValuation(raw, received);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const cache = new ValuationCache(
    async () => {
      calls++;
      await gate;
      return value;
    },
    () => enabled,
    () => clock,
  );
  assert.equal((await cache.get()).status, 'disabled');
  assert.equal(calls, 0);
  enabled = true;
  const first = cache.get(),
    second = cache.get();
  assert.equal(calls, 1);
  release();
  assert.deepEqual(await first, await second);
  clock += config.ttlMs - 1;
  assert.equal((await cache.get()).receivedAt, value.receivedAt);
  assert.equal(calls, 1);
});
test('failure respects Retry-After, expires stale values during cooldown and later recovers', async () => {
  let clock = received,
    failing = false,
    calls = 0;
  const cache = new ValuationCache(
    async () => {
      calls++;
      if (failing)
        throw { retryAt: new Date(received + config.staleMaxAgeMs + 60_000).toISOString() };
      return normalizeCafeFValuation(raw, clock);
    },
    () => true,
    () => clock,
  );
  const first = await cache.get();
  clock += config.ttlMs + 1;
  failing = true;
  const stale = await cache.get();
  assert.equal(stale.status, 'stale');
  assert.equal(stale.receivedAt, first.receivedAt);
  assert.equal(stale.asOf, null);
  clock = received + config.staleMaxAgeMs + 1;
  const expired = await cache.get();
  assert.equal(expired.status, 'unavailable');
  assert.equal(expired.pe, null);
  assert.equal(calls, 2);
  clock = received + config.staleMaxAgeMs + 60_001;
  failing = false;
  const recovered = await cache.get();
  assert.equal(recovered.status, 'ok');
  assert.equal(recovered.receivedAt, new Date(clock).toISOString());
  assert.equal(calls, 3);
});
test('unavailable without successful cache never fabricates fields and failure cooldown limits requests', async () => {
  let calls = 0;
  const cache = new ValuationCache(
    async () => {
      calls++;
      throw new Error('OFFLINE');
    },
    () => true,
    () => received,
  );
  const data = await cache.get();
  assert.equal(data.status, 'unavailable');
  assert.equal(data.pe, null);
  assert.equal(data.pb, null);
  assert.equal(data.marketCap, null);
  assert.equal(data.receivedAt, null);
  await cache.get();
  assert.equal(calls, 1);
  assert.equal(
    retainedValuation(normalizeCafeFValuation(raw, received), received - 1).status,
    'unavailable',
  );
});
