import test from 'node:test';
import assert from 'node:assert/strict';
import {
  chartGroups,
  chartGroupForInstrument,
  chartGroupItems,
  chartRoute,
} from '../config/chart-groups';
import { instruments, instrumentById } from '../config/instruments';

test('chart categories are disjoint, cover every supported symbol and each default belongs to its category', () => {
  const ids = chartGroups.flatMap((g) => [...g.instrumentIds]);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...ids].sort(), instruments.map((i) => i.id).sort());
  for (const group of chartGroups) {
    assert.ok(group.instrumentIds.some((id) => id === group.defaultSymbol));
    assert.equal(chartGroupForInstrument(group.defaultSymbol)?.id, group.id);
    assert.equal(chartGroupItems(group.id).length, group.instrumentIds.length);
    for (const id of group.instrumentIds) assert.ok(instrumentById(id));
  }
  assert.equal(chartGroupForInstrument('DJ:DJI')?.id, 'us');
  assert.equal(chartGroupForInstrument('GOLD:XAUUSD')?.id, 'commodities');
});
test('navigation keeps symbol/list, repairs incompatible category, and preserves explicit favorites context', () => {
  for (const group of chartGroups) {
    const query = new URL(chartRoute(group.defaultSymbol, 'local list', 'invalid'), 'http://local')
      .searchParams;
    assert.equal(query.get('symbol'), group.defaultSymbol);
    assert.equal(query.get('list'), 'local list');
    assert.equal(query.get('group'), group.id);
  }
  assert.equal(
    new URL(chartRoute('HOSE:FPT', 'personal', 'crypto'), 'http://local').searchParams.get('group'),
    'vietnam',
  );
  assert.equal(
    new URL(chartRoute('OANDA:EURUSD', 'personal', 'favorites'), 'http://local').searchParams.get(
      'group',
    ),
    'favorites',
  );
});
test('US stock and FX catalog entries provide chart mappings without inventing connected quotes or candles', () => {
  const chartOnly = instruments.filter((i) => i.chartOnly);
  assert.equal(chartOnly.length, 6);
  for (const item of chartOnly) {
    assert.equal(item.provider, undefined);
    assert.equal(item.providerSymbol, null);
    assert.equal(item.apiHistory, undefined);
    assert.equal(item.widget, undefined); // Mapping is known; embedding not yet observed in browser.
    assert.equal(item.tradingViewSymbol, item.id);
  }
  assert.equal(instrumentById('OANDA:USDJPY')?.currency, 'JPY');
  assert.equal(instrumentById('OANDA:EURUSD')?.currency, 'USD');
  assert.equal(instrumentById('NASDAQ:AAPL')?.volumeUnit, 'share');
});
