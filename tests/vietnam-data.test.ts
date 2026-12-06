import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  parseVietnamCatalogPage,
  searchVietnamStocks,
  normalizeStockTrading,
  normalizeDnseStockTrading,
} from '../apps/web/src/lib/domain/vietnam-data';
import { requestBoundedJSON } from '../apps/web/src/lib/server/http';

const stock = {
  symbol: 'FPT',
  floor: 'HOSE',
  type: 'STOCK',
  isListed: true,
  name: 'Công ty Cổ phần FPT',
  listedDate: '2006-12-13',
};
test('catalog separates listed stocks from warrants, futures and delisted metadata; exact ticker and accent-free name search', () => {
  const data = [
    stock,
    { ...stock, symbol: 'CFPT2609', type: 'COVERED_WARRANT', groupType: 'STOCK' },
    { ...stock, symbol: 'VN30F1M', type: 'FU' },
    { ...stock, symbol: 'OLD', isListed: false },
    { ...stock, symbol: 'SSI', name: 'Chứng khoán SSI', listedDate: '' },
  ];
  const page = parseVietnamCatalogPage({ data, from: 0, to: 100, total: 5 });
  assert.deepEqual(
    page.items.map((i) => i.id),
    ['HOSE:FPT', 'HOSE:SSI'],
  );
  assert.equal(page.items[0].listedDate, '2006-12-13');
  assert.equal(page.items[1].listedDate, null);
  assert.equal(searchVietnamStocks(page.items, 'chung khoan')[0].symbol, 'SSI');
  assert.equal(searchVietnamStocks(page.items, 'fpt')[0].symbol, 'FPT');
  assert.equal(searchVietnamStocks(page.items, '', 'HNX').length, 0);
});
test('catalog rejects unsafe stock identity and unbounded/malformed source page', () => {
  assert.throws(() =>
    parseVietnamCatalogPage({ data: [{ ...stock, symbol: 'FPT;SSI' }], from: 0, to: 1, total: 1 }),
  );
  assert.throws(() => parseVietnamCatalogPage({ data: [stock], from: 0, to: 1, total: 5001 }));
  assert.throws(() =>
    parseVietnamCatalogPage({ data: [{ ...stock, isListed: null }], from: 0, to: 1, total: 1 }),
  );
});
const actual = JSON.parse(
  await readFile(new URL('./fixtures/vietnam-data/stock-snapshots.json', import.meta.url), 'utf8'),
);
const now = Date.parse('2026-11-27T07:32:06Z');
test('DNSE board 2 snapshot uses tens of shares and source tradingTime, independent of chart bar volume', async () => {
  const raw = JSON.parse(
    await readFile(new URL('./fixtures/vietnam-data/dnse-snapshots.json', import.meta.url), 'utf8'),
  );
  const one = structuredClone(raw);
  one.data.GetKrxStockInfoBySymbols.si = raw.data.GetKrxStockInfoBySymbols.si.filter(
    (r: { symbol: string }) => r.symbol === 'FPT',
  );
  const q = normalizeDnseStockTrading(one, 'HOSE:FPT', Date.parse('2026-11-27T07:38:30Z'));
  assert.equal(q.volume, '12081900');
  assert.equal(q.price, '44700');
  assert.equal(q.source, 'dnse-trading-experimental');
  assert.equal(q.asOf, '2026-11-27T07:38:12.491Z');
  one.errors = [{ message: 'partial failure' }];
  assert.throws(() => normalizeDnseStockTrading(one, 'HOSE:FPT', now));
});
test('actual stock snapshots preserve source share volume, scale thousand-VND prices, never turn year-0001 into today', () => {
  const fpt = normalizeStockTrading(actual, 'HOSE:FPT', now);
  assert.equal(fpt.price, '44700');
  assert.equal(fpt.referencePrice, '43500');
  assert.equal(fpt.volume, '12081900');
  assert.equal(fpt.volumeUnit, 'share');
  assert.equal(fpt.volumePeriod, 'reported-session');
  assert.equal(fpt.asOf, null);
  assert.equal(fpt.observationTime, 'unknown');
  const pvs = normalizeStockTrading(actual, 'HNX:PVS', now);
  assert.equal(pvs.volume, '5089000');
  const acv = normalizeStockTrading(actual, 'UPCOM:ACV', now);
  assert.equal(acv.volume, '320900');
  assert.equal(acv.observationTime, 'known');
  assert.notEqual(acv.asOf, acv.receivedAt);
});
test('missing/unsafe volume stays null; real zero preserved; last-trade timestamp not refreshed by receipts', () => {
  for (const volume of [null, -1, NaN, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    const d = structuredClone(actual);
    d.FPT.Volume = volume;
    assert.equal(normalizeStockTrading(d, 'HOSE:FPT', now).volume, null);
  }
  const d = structuredClone(actual);
  d.FPT.Volume = 0;
  assert.equal(normalizeStockTrading(d, 'HOSE:FPT', now).volume, '0');
  d.FPT.LastTradeDate = `/Date(${now + 60000})/`;
  assert.equal(normalizeStockTrading(d, 'HOSE:FPT', now).asOf, null);
  const one = normalizeStockTrading(actual, 'UPCOM:ACV', now);
  const later = normalizeStockTrading(actual, 'UPCOM:ACV', now + 600000);
  assert.equal(later.asOf, one.asOf);
  assert.equal(later.status, 'stale');
  assert.throws(() =>
    normalizeStockTrading({ FPT: { ...actual.FPT, Symbol: 'SSI' } }, 'HOSE:FPT', now),
  );
});
test('range validation does not invent OHLC or trade value from volume', () => {
  const d = structuredClone(actual);
  d.FPT.LowPrice = 50;
  const value = normalizeStockTrading(d, 'HOSE:FPT', now);
  assert.equal(value.low, null);
  assert.equal(value.high, null);
  assert.equal(value.open, null);
  assert.equal(value.price, '44700');
  assert.equal('quoteVolume' in value, false);
});
test('bounded JSON cancels oversized response and retains common Retry-After cooldown', async () => {
  const original = globalThis.fetch;
  let calls = 0;
  try {
    globalThis.fetch = async () => new Response(JSON.stringify({ value: 'x'.repeat(200) }));
    await assert.rejects(requestBoundedJSON(new URL('https://bounded.test/data'), 50), /giới hạn/);
    globalThis.fetch = async () => {
      calls++;
      return new Response('{}', { status: 429, headers: { 'retry-after': '120' } });
    };
    await assert.rejects(requestBoundedJSON(new URL('https://quota-vn.test/data'), 100));
    await assert.rejects(requestBoundedJSON(new URL('https://quota-vn.test/other'), 100));
    assert.equal(calls, 1);
  } finally {
    globalThis.fetch = original;
  }
});
