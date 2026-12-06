import test from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyWatchlists,
  readWatchlists,
  changeWatchlists,
  watchlistDataSchema,
} from '../apps/web/src/lib/domain/watchlists';
import {
  costBasisForInstrument,
  decimalToChartNumber,
  emaPoints,
} from '../apps/web/src/lib/domain/chart-overlays';
import type { Holding } from '../apps/web/src/lib/domain/validation';
import { chartPreferencesSchema } from '../apps/web/src/lib/domain/chart-preferences';
import { mergeOpeningBalance } from '../apps/web/src/lib/domain/money';
import { chartConfig } from '../config/chart';
import type { Candle } from '../contracts/domain';
const btc = 'BINANCE:BTCUSDT',
  eth = 'BINANCE:ETHUSDT';
test('legacy favorites migrate without duplicates; a corrupt new document is not replaced by old data', () => {
  const legacy = JSON.stringify([btc, btc, eth, 'unknown']);
  const migrated = readWatchlists(null, legacy);
  assert.deepEqual(migrated.lists[0].instrumentIds, [btc, eth]);
  assert.equal(migrated.version, 3);
  assert.equal(readWatchlists(null, null).lists[0].instrumentIds.length, 0);
  assert.throws(() => readWatchlists('{broken', legacy));
  assert.throws(() => readWatchlists(JSON.stringify({ ...migrated, version: 4 }), legacy));
});
test('lists keep membership separate, preserve order, and refuse invalid destructive mutations', () => {
  let state = emptyWatchlists();
  state = changeWatchlists(state, { type: 'add', id: 'favorites', instrumentIds: [btc, eth] });
  state = changeWatchlists(state, { type: 'create', id: 'vn', name: '  Cổ phiếu VN  ' });
  state = changeWatchlists(state, { type: 'add', id: 'vn', instrumentIds: ['HOSE:SSI'] });
  assert.deepEqual(state.lists[0].instrumentIds, [btc, eth]);
  assert.deepEqual(state.lists[1].instrumentIds, ['HOSE:SSI']);
  assert.equal(state.lists[1].name, 'Cổ phiếu VN');
  state = changeWatchlists(state, {
    type: 'move',
    id: 'favorites',
    instrumentId: eth,
    direction: -1,
  });
  assert.deepEqual(state.lists[0].instrumentIds, [eth, btc]);
  state = changeWatchlists(state, { type: 'toggle', id: 'favorites', instrumentId: btc });
  assert.deepEqual(state.lists[0].instrumentIds, [eth]);
  state = changeWatchlists(state, { type: 'rename', id: 'vn', name: 'VN theo dõi' });
  assert.equal(state.lists[1].name, 'VN theo dõi');
  assert.throws(() => changeWatchlists(state, { type: 'create', id: 'vn', name: 'Trùng ID' }));
  assert.throws(() => changeWatchlists(state, { type: 'rename', id: 'vn', name: '  ' }));
  assert.throws(() => changeWatchlists(state, { type: 'delete', id: 'favorites' }));
  assert.throws(() =>
    changeWatchlists(state, { type: 'add', id: 'vn', instrumentIds: ['BAD:BTC'] }),
  );
  const original = structuredClone(state);
  const deleted = changeWatchlists(state, { type: 'delete', id: 'vn' });
  assert.equal(deleted.activeId, 'favorites');
  assert.equal(deleted.lists.length, 1);
  assert.deepEqual(state, original, 'pure operations must not mutate prior state');
  const restored = changeWatchlists(deleted, { type: 'restore' });
  assert.equal(restored.activeId, 'vn');
  assert.deepEqual(restored.lists, state.lists);
  assert.equal(restored.trash, null);
  assert.equal(watchlistDataSchema.safeParse({ ...state, activeId: 'missing' }).success, false);
});
test('average cost aggregates exact remaining capital/quantity and refuses cross-currency overlay', () => {
  const positions: Holding[] = [
    { id: '1', instrumentId: btc, quantity: '2', remainingCost: '200', currency: 'USDT' },
    { id: '2', instrumentId: btc, quantity: '3', remainingCost: '390', currency: 'USDT' },
    { id: '3', instrumentId: eth, quantity: '9', remainingCost: '99999', currency: 'USDT' },
  ];
  const result = costBasisForInstrument(positions, btc, 'USDT');
  assert.equal(result.status, 'ready');
  if (result.status === 'ready') {
    assert.equal(result.value.averageCost, '118');
    assert.equal(result.value.totalCost, '590');
    assert.equal(result.value.quantity, '5');
  }
  assert.equal(costBasisForInstrument(positions, btc, 'USD').status, 'currency-mismatch');
  assert.equal(costBasisForInstrument(positions, 'HOSE:SSI', 'VND').status, 'empty');
  const free = costBasisForInstrument([{ ...positions[0], remainingCost: '0' }], btc, 'USDT');
  assert.equal(free.status === 'ready' && free.value.averageCost, '0');
  const precise = costBasisForInstrument(
    [{ ...positions[0], quantity: '0.1', remainingCost: '9007199254740993.12345678' }],
    btc,
    'USDT',
  );
  assert.equal(
    precise.status === 'ready' && precise.value.averageCost,
    '90071992547409931.2345678',
  );
});
test('chart numeric conversion rejects overflow/underflow; EMA waits for warm-up', () => {
  assert.equal(decimalToChartNumber('0'), 0);
  assert.equal(decimalToChartNumber('118.25'), 118.25);
  assert.equal(decimalToChartNumber('1' + '0'.repeat(400)), null);
  assert.equal(decimalToChartNumber('0.' + '0'.repeat(400) + '1'), null);
  const bars: Candle[] = [1, 2, 3, 4, 5].map((price, i) => ({
    time: 100 + i,
    open: String(price),
    high: String(price),
    low: String(price),
    close: String(price),
    volume: '0',
    quoteVolume: '0',
    closeTime: 1000 + i,
    closed: true,
  }));
  assert.deepEqual(emaPoints(bars.slice(0, 2), 3), []);
  assert.deepEqual(emaPoints(bars, 3), [
    { time: 102, value: 2 },
    { time: 103, value: 3 },
    { time: 104, value: 4 },
  ]);
});

test('chart preferences reject broken or future documents instead of resetting silently', () => {
  assert.equal(chartPreferencesSchema.safeParse(chartConfig.defaults).success, true);
  assert.equal(
    chartPreferencesSchema.safeParse({ ...chartConfig.defaults, version: 2 }).success,
    false,
  );
  assert.equal(
    chartPreferencesSchema.safeParse({ ...chartConfig.defaults, costBasis: 'false' }).success,
    false,
  );
  assert.equal(
    chartPreferencesSchema.safeParse({ ...chartConfig.defaults, unknownKey: true }).success,
    false,
  );
});

test('adding/restoring an opening balance coalesces existing lots once without multiplying the addition', () => {
  const positions: Holding[] = [
    { id: 'a', instrumentId: btc, quantity: '2', remainingCost: '200', currency: 'USDT' },
    { id: 'b', instrumentId: btc, quantity: '3', remainingCost: '390', currency: 'USDT' },
  ];
  const saved = structuredClone(positions);
  const result = mergeOpeningBalance(positions, {
    id: 'c',
    instrumentId: btc,
    quantity: '1',
    remainingCost: '200',
    currency: 'USDT',
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].quantity, '6');
  assert.equal(result[0].remainingCost, '790');
  assert.equal(result[0].id, 'a');
  assert.deepEqual(positions, saved);
  assert.throws(() => mergeOpeningBalance(positions, { ...positions[0], currency: 'USD' }));
});
