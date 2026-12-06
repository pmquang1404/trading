import test from 'node:test';
import assert from 'node:assert/strict';
import type { Quote } from '../contracts/domain';
import type { Holding } from '../apps/web/src/lib/domain/validation';
import {
  portfolioOverview,
  editedBalanceCost,
  replaceOpeningBalance,
  sortPortfolioRows,
} from '../apps/web/src/lib/domain/portfolio-overview';
import { formatDecimalPercent } from '../apps/web/src/lib/domain/format';
// Synthetic balances/quotes for independent arithmetic tests only; never runtime data.
const holding = (
  id: string,
  instrumentId: string,
  quantity: string,
  remainingCost: string,
  currency = 'VND',
): Holding => ({ id, instrumentId, quantity, remainingCost, currency });
const quote = (
  instrumentId: string,
  price: string,
  currency = 'VND',
  freshness: Quote['freshness'] = 'DELAYED',
): Quote => ({
  instrumentId,
  price,
  currency,
  freshness,
  symbol: instrumentId,
  exchange: 'test',
  referencePrice: null,
  changePct: null,
  volume: null,
  quoteVolume: null,
  volumePeriod: null,
  volumeUnit: 'none',
  changePeriod: null,
  rvol: null,
  technicalScore: null,
  analysisAsOf: null,
  mode: 'live',
  session: 'UNKNOWN',
  feed: 'unit-test-only',
  asOf: null,
  receivedAt: '2026-12-05T00:00:00.000Z',
});
const positions = [
  holding('f1', 'HOSE:FPT', '100', '1000000'),
  holding('f2', 'HOSE:FPT', '50', '800000'),
  holding('s1', 'HOSE:SSI', '100', '1000000'),
  holding('btc', 'BINANCE:BTCUSDT', '0.1', '100', 'USDT'),
];
const quotes = [
  quote('HOSE:FPT', '16000'),
  quote('HOSE:SSI', '9000'),
  quote('BINANCE:BTCUSDT', '2000', 'USDT'),
];
test('portfolio groups lots without mutation, keeps currencies separate and weights include cash', () => {
  const before = structuredClone(positions),
    summary = portfolioOverview(positions, quotes, '700000', 'VND');
  assert.equal(summary.rows.length, 2);
  assert.equal(summary.rows[0].position.quantity, '150');
  assert.equal(summary.rows[0].averageCost, '12000');
  assert.equal(summary.investedCost, '2800000');
  assert.equal(summary.holdings, '3300000');
  assert.equal(summary.nav, '4000000');
  assert.equal(summary.pnl, '500000');
  assert.equal(summary.rows[0].pnl, '600000');
  assert.equal(summary.rows[1].pnlPercent, '-10');
  assert.deepEqual(
    summary.rows.map((r) => r.weight),
    ['60', '22.5'],
  );
  assert.equal(summary.cashWeight, '17.5');
  assert.deepEqual(positions, before);
  const crypto = portfolioOverview(positions, quotes, '50', 'USDT');
  assert.equal(crypto.nav, '250');
  assert.equal(crypto.pnl, '100');
  assert.equal(crypto.pnlPercent, '100');
});
test('partial valuations are explicit and unavailable old prices never make NAV complete', () => {
  const summary = portfolioOverview(
    positions,
    [quotes[0], { ...quotes[1], freshness: 'UNAVAILABLE' }],
    '700000',
    'VND',
  );
  assert.equal(summary.complete, false);
  assert.equal(summary.nav, null);
  assert.equal(summary.pnl, null);
  assert.equal(summary.knownHoldings, '2400000');
  assert.equal(summary.knownNav, '3100000');
  assert.equal(summary.knownPnl, '600000');
  assert.equal(summary.pricedCount, 1);
  assert.deepEqual(summary.missing, ['HOSE:SSI']);
  assert.equal(summary.rows[1].value, null);
  assert.equal(summary.rows[1].pnl, null);
  assert.equal(summary.cashWeight, null);
  assert.ok(summary.rows.every((r) => r.weight === null));
});
test('stale prices remain labeled, currency mismatch remains missing, and zero cost has no fabricated percent', () => {
  const summary = portfolioOverview(
    positions,
    [
      { ...quotes[0], freshness: 'STALE' },
      { ...quotes[1], currency: 'USD' },
    ],
    '0',
    'VND',
  );
  assert.deepEqual(summary.stale, ['HOSE:FPT']);
  assert.deepEqual(summary.missing, ['HOSE:SSI']);
  const free = portfolioOverview(
    [holding('free', 'TOKEN', '3', '0', 'USDT')],
    [quote('TOKEN', '2', 'USDT')],
    '0',
    'USDT',
  );
  assert.equal(free.pnl, '6');
  assert.equal(free.pnlPercent, null);
  assert.equal(free.rows[0].pnlPercent, null);
  assert.equal(free.rows[0].weight, '100');
  const empty = portfolioOverview([], [], '0', 'VND');
  assert.equal(empty.nav, '0');
  assert.equal(empty.cashWeight, null);
  const cashOnly = portfolioOverview([], [], '500', 'VND');
  assert.equal(cashOnly.nav, '500');
  assert.equal(cashOnly.cashWeight, '100');
  assert.equal(cashOnly.pnl, '0');
});
test('editing consolidated balances replaces the selected currency only and preserves stable identity', () => {
  const input = [...positions, holding('other', 'HOSE:FPT', '1', '2', 'USDT')];
  const replacement = holding('new-id', 'HOSE:FPT', '200', '2400000');
  const result = replaceOpeningBalance(input, replacement);
  assert.equal(result.length, 4);
  assert.deepEqual(result[0], { ...replacement, id: 'f1' });
  assert.ok(result.some((p) => p.id === 'other' && p.remainingCost === '2'));
  assert.equal(
    result.filter((p) => p.instrumentId === 'HOSE:FPT' && p.currency === 'VND').length,
    1,
  );
  assert.equal(input[0].quantity, '100');
});
test('saving a repeating average unchanged is idempotent and quantity changes use the stored cost ratio', () => {
  const old = holding('rational', 'A', '3', '100');
  const average = portfolioOverview([old], [], '0', 'VND').rows[0].averageCost;
  assert.equal(editedBalanceCost(old, '3', average), '100');
  assert.equal(editedBalanceCost(old, '6', average), '200');
  assert.equal(editedBalanceCost(old, '3', '34'), '102');
});
test('portfolio ranking keeps missing values last and formats decimal percent without Number conversion', () => {
  const summary = portfolioOverview(positions, [quotes[0]], '0', 'VND');
  assert.deepEqual(
    sortPortfolioRows(summary.rows, 'value').map((r) => r.position.instrumentId),
    ['HOSE:FPT', 'HOSE:SSI'],
  );
  assert.equal(formatDecimalPercent('9007199254740993.01', true), '+9.007.199.254.740.993,01%');
  const acrossVenues = portfolioOverview(
    [...positions, holding('pvs', 'HNX:PVS', '1', '1')],
    quotes,
    '0',
    'VND',
  );
  assert.deepEqual(
    sortPortfolioRows(acrossVenues.rows, 'name').map((r) => r.position.instrumentId),
    ['HOSE:FPT', 'HNX:PVS', 'HOSE:SSI'],
  );
  assert.equal(formatDecimalPercent(null), '—');
  assert.equal(formatDecimalPercent('-10', true), '−10%');
});
