import test from 'node:test';
import assert from 'node:assert/strict';
import { getStockTrading, getVietnamCatalog } from '../../apps/web/src/lib/server/vietnam-data';

test('VN server boundaries: opt-in, full pagination/coalescing, retention and recovery', async () => {
  const originalFetch = globalThis.fetch,
    originalClock = Date.now;
  const envKeys = [
    'DNSE_EXPERIMENTAL_ENABLED',
    'VN_TRADING_EXPERIMENTAL_ENABLED',
    'VN_TRADING_SOURCE',
  ];
  const env = envKeys.map((key) => process.env[key]);
  let now = Date.parse('2026-11-27T07:38:30Z'),
    calls = 0,
    failTrade = false,
    incomplete = false;
  const records = Array.from({ length: 101 }, (_, n) => ({
    symbol: `TEST${n}`,
    floor: 'HOSE',
    type: 'STOCK',
    name: `Test only ${n}`,
    isListed: true,
    listedDate: '',
  }));
  records[0].type = 'COVERED_WARRANT';
  try {
    Date.now = () => now;
    globalThis.fetch = async (_url, options) => {
      calls++;
      const url = new URL(String(_url));
      if (url.pathname.endsWith('/tickers')) {
        const offset = Number(url.searchParams.get('_start'));
        return Response.json({
          data: incomplete && offset > 0 ? [] : records.slice(offset, offset + 100),
          from: offset,
          to: offset + 100,
          total: 101,
        });
      }
      assert.equal(url.href, 'https://api.dnse.com.vn/price-api/query');
      assert.equal(options?.method, 'POST');
      if (failTrade) return new Response('{}', { status: 503 });
      return Response.json({
        data: {
          GetKrxStockInfoBySymbols: {
            si: [
              {
                symbol: 'FPT',
                referencePrice: 43.5,
                matchPrice: 44.7,
                totalVolumeTraded: 1208190,
                tradingTime: '2026-11-27T07:38:12.491Z',
              },
            ],
          },
        },
      });
    };
    process.env.DNSE_EXPERIMENTAL_ENABLED = 'false';
    process.env.VN_TRADING_EXPERIMENTAL_ENABLED = 'false';
    assert.equal((await getVietnamCatalog()).status, 'disabled');
    assert.equal((await getStockTrading('HOSE:FPT')).status, 'disabled');
    assert.equal(calls, 0);
    process.env.DNSE_EXPERIMENTAL_ENABLED = 'true';
    const results = await Promise.all([getVietnamCatalog('', 0, 100), getVietnamCatalog('TEST1')]);
    assert.equal(calls, 2);
    assert.equal(results[0].total, 100);
    assert.equal(results[0].upstreamTotal, 101);
    assert.equal(
      results[0].items.some((i) => i.symbol === 'TEST0'),
      false,
    );
    process.env.VN_TRADING_EXPERIMENTAL_ENABLED = 'true';
    process.env.VN_TRADING_SOURCE = 'dnse';
    const trades = await Promise.all([getStockTrading('HOSE:FPT'), getStockTrading('HOSE:FPT')]);
    assert.equal(calls, 3);
    assert.equal(trades[0].status, 'ok');
    assert.equal(trades[0].volume, '12081900');
    const receivedAt = trades[0].receivedAt;
    now += 31000;
    failTrade = true;
    assert.equal((await getStockTrading('HOSE:FPT')).status, 'stale');
    assert.equal(calls, 4);
    assert.equal((await getStockTrading('HOSE:FPT')).receivedAt, receivedAt);
    assert.equal(calls, 4);
    now += 61000;
    failTrade = false;
    assert.equal((await getStockTrading('HOSE:FPT')).status, 'ok');
    assert.equal(calls, 5);
    process.env.VN_TRADING_EXPERIMENTAL_ENABLED = 'false';
    assert.equal((await getStockTrading('HOSE:FPT')).status, 'disabled');
    assert.equal(calls, 5);
    now += 86400001;
    incomplete = true;
    const partial = await getVietnamCatalog();
    assert.equal(partial.status, 'unavailable');
    assert.deepEqual(partial.items, []);
    const after = calls;
    await getVietnamCatalog();
    assert.equal(calls, after);
  } finally {
    globalThis.fetch = originalFetch;
    Date.now = originalClock;
    envKeys.forEach((key, n) => {
      if (env[n] === undefined) delete process.env[key];
      else process.env[key] = env[n];
    });
  }
});
