import test from 'node:test';
import assert from 'node:assert/strict';
import type { Quote } from '../contracts/domain';
import { valuePositions, multiply } from '../apps/web/src/lib/domain/money';
import { formatDecimal } from '../apps/web/src/lib/domain/format';
import { filterQuotes } from '../apps/web/src/lib/domain/screener';
import { personalDataSchema } from '../apps/web/src/lib/domain/validation';
const q: Quote = {
  instrumentId: 'BINANCE:BTCUSDT',
  symbol: 'BTCUSDT',
  exchange: 'BINANCE',
  currency: 'USDT',
  price: '0.2',
  referencePrice: '0.1',
  changePct: 1,
  volume: '1.5',
  quoteVolume: '0.3',
  volumePeriod: '24h',
  volumeUnit: 'base',
  changePeriod: '24h',
  rvol: null,
  technicalScore: null,
  analysisAsOf: null,
  mode: 'live',
  freshness: 'LIVE',
  session: 'OPEN',
  feed: 'test-only',
  asOf: '2026-11-20T00:00:00.000Z',
  receivedAt: '2026-11-20T00:00:01.000Z',
};
const position = {
  id: 'test-position',
  instrumentId: q.instrumentId,
  quantity: '0.1',
  remainingCost: '0.01',
  currency: 'USDT',
};
test('valuation stays exact and never treats missing quote or currency mismatch as zero', () => {
  assert.equal(multiply('0.1', '0.2'), '0.02');
  assert.equal(multiply('9007199254740993', '1.01'), '9097271247288402.93');
  const priced = valuePositions([position], [q], '0.1', 'USDT');
  assert.equal(priced.nav, '0.12');
  assert.equal(priced.pnl, '0.01');
  assert.equal(valuePositions([position], [], '0.1', 'USDT').nav, null);
  assert.equal(valuePositions([position], [{ ...q, currency: 'USD' }], '0.1', 'USDT').nav, null);
  assert.deepEqual(valuePositions([position], [{ ...q, freshness: 'STALE' }], '0', 'USDT').stale, [
    q.instrumentId,
  ]);
  assert.equal(formatDecimal('9007199254740993.01', 2), '9.007.199.254.740.993,01');
});
test('screener excludes unknown/stale numeric signals and handles fractional base volume', () => {
  const base = { id: 'test', label: 'Test', description: 'Test only', allowStale: false };
  assert.equal(
    filterQuotes([q], { ...base, rules: [{ field: 'rvol', operator: 'gte', value: 0 }] }).length,
    0,
  );
  assert.equal(
    filterQuotes([q], { ...base, rules: [{ field: 'volume', operator: 'gte', value: 1.2 }] })
      .length,
    1,
  );
  assert.equal(filterQuotes([{ ...q, freshness: 'STALE' }], { ...base, rules: [] }).length, 0);
  assert.equal(
    filterQuotes([{ ...q, price: null, freshness: 'UNAVAILABLE' }], {
      ...base,
      allowStale: true,
      rules: [{ field: 'freshness', operator: 'in', value: ['UNAVAILABLE'] }],
    }).length,
    1,
  );
});
test('local personal storage rejects malformed money instead of overwriting it', () => {
  assert.equal(
    personalDataSchema.safeParse({ version: 2, positions: [position], cash: { USDT: '0' } })
      .success,
    true,
  );
  assert.equal(
    personalDataSchema.safeParse({
      version: 2,
      positions: [{ ...position, quantity: '-1' }],
      cash: { USDT: '0' },
    }).success,
    false,
  );
  assert.equal(
    personalDataSchema.safeParse({ version: 2, positions: [], cash: { VND: 'NaN' } }).success,
    false,
  );
});
