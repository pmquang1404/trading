import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { instrumentById, instruments } from '../config/instruments';
import { marketDataConfig } from '../config/market-data';
import { chartDataMode } from '../apps/web/src/lib/domain/chart-routing';
import {
  normalizeDnseBars,
  closedDnseCandles,
  dnseIndexQuote,
} from '../apps/web/src/lib/domain/dnse';

test('all configured Vietnamese instruments stay on local API charts even when a hosted view is requested', () => {
  const vn = instruments.filter((i) => i.market === 'stocks-vn');
  assert.equal(vn.length, 10);
  for (const instrument of vn) {
    const mapping =
      marketDataConfig.dnse.instruments[
        instrument.id as keyof typeof marketDataConfig.dnse.instruments
      ];
    assert.equal(mapping.symbol, instrument.providerSymbol);
    assert.equal(mapping.currency, instrument.currency);
    for (const mode of ['auto', 'api', 'tradingview'] as const)
      assert.equal(chartDataMode(instrument, mode), 'api');
  }
});
test('future unconfigured VN symbols fail clearly without a widget fallback; other markets retain their chart modes', () => {
  const vn = { ...instrumentById('HOSE:HPG')!, provider: undefined, apiHistory: false };
  assert.equal(chartDataMode(vn, 'tradingview'), 'unavailable');
  assert.equal(chartDataMode(instrumentById('BINANCE:BTCUSDT')!, 'tradingview'), 'tradingview');
  assert.equal(chartDataMode(instrumentById('BINANCE:BTCUSDT')!, 'api'), 'api');
  assert.equal(chartDataMode(instrumentById('NASDAQ:AAPL')!, 'api'), 'unavailable');
});
test('actual HNX/UPCOM daily subsets preserve stock units and dates through the shared DNSE adapter', async () => {
  for (const [symbol, price] of [
    ['PVS', '26900'],
    ['ACV', '37000'],
  ]) {
    const raw = JSON.parse(
      await readFile(new URL(`./fixtures/dnse/history-${symbol}.json`, import.meta.url), 'utf8'),
    );
    const now = Date.parse('2026-11-24T00:00:00Z');
    const bars = closedDnseCandles(
      normalizeDnseBars(raw, '1d', now, '1000', () => {}),
      now,
      20000,
    );
    assert.equal(bars.at(-1)!.close, price);
    assert.equal(bars.at(-1)!.time, raw.t.at(-1));
    const instrument = instrumentById(symbol === 'PVS' ? 'HNX:PVS' : 'UPCOM:ACV')!;
    const quote = dnseIndexQuote(bars, instrument, new Date(now).toISOString());
    assert.equal(quote.price, price);
    assert.equal(quote.exchange, instrument.exchange);
    assert.throws(() =>
      dnseIndexQuote(bars, { ...instrument, exchange: 'HOSE' }, new Date(now).toISOString()),
    );
  }
});
