import test from 'node:test';
import assert from 'node:assert/strict';
import { requestJSON, ProviderError } from '../apps/web/src/lib/server/http';
import {
  disconnectedSnapshot,
  snapshotExpired,
} from '../apps/web/src/lib/domain/snapshot-freshness';
import { technicalSignal } from '../apps/web/src/lib/domain/indicators';
import { normalizeCandles } from '../apps/web/src/lib/server/providers/binance';
import { normalizeTicker } from '../apps/web/src/lib/server/providers/binance';
import { instruments } from '../config/instruments';
import { marketDataConfig } from '../config/market-data';
import type { MarketSnapshot } from '../contracts/domain';
import { readFile } from 'node:fs/promises';

test('Retry-After starts on receipt and concurrent shorter bans cannot shorten cooldown', async (t) => {
  let now = 100_000;
  t.mock.method(Date, 'now', () => now);
  let resolveLong!: (value: Response) => void;
  let resolveShort!: (value: Response) => void;
  let calls = 0;
  t.mock.method(globalThis, 'fetch', () => {
    calls++;
    return new Promise<Response>((resolve) => {
      if (calls === 1) resolveLong = resolve;
      else resolveShort = resolve;
    });
  });
  const url = new URL('https://cooldown.test/market');
  const first = requestJSON(url),
    second = requestJSON(url);
  now = 105_000;
  resolveLong(new Response('', { status: 418, headers: { 'Retry-After': '60' } }));
  await assert.rejects(
    first,
    (error: ProviderError) => error.retryAt === new Date(165_000).toISOString(),
  );
  now = 106_000;
  resolveShort(new Response('', { status: 429, headers: { 'Retry-After': '1' } }));
  await assert.rejects(
    second,
    (error: ProviderError) => error.retryAt === new Date(165_000).toISOString(),
  );
  now = 111_000;
  await assert.rejects(requestJSON(url), ProviderError);
  assert.equal(calls, 2);
});

test('disconnection clears analytics and expires prices without refreshing timestamps', async () => {
  const raw = JSON.parse(
    await readFile(new URL('./fixtures/binance-ticker-BTCUSDT.json', import.meta.url), 'utf8'),
  );
  const now = raw.closeTime + 1000;
  const quote = normalizeTicker(
    raw,
    instruments.find((i) => i.id === 'BINANCE:BTCUSDT')!,
    new Date(now).toISOString(),
  );
  const rawCandles = JSON.parse(
    await readFile(new URL('./fixtures/binance-klines-BTCUSDT.json', import.meta.url), 'utf8'),
  );
  const signal = technicalSignal(quote.instrumentId, normalizeCandles(rawCandles, now));
  const snapshot: MarketSnapshot = {
    quotes: [{ ...quote, technicalScore: 90, rvol: 2 }],
    signals: { [quote.instrumentId]: signal },
    providers: [
      {
        id: 'binance-public',
        status: 'ok',
        message: '',
        lastSuccessAt: quote.receivedAt,
        retryAt: null,
      },
    ],
    coverage: { total: 1, available: 1, unavailable: 0 },
    generatedAt: quote.receivedAt,
  };
  const stale = disconnectedSnapshot(snapshot, now + 1000);
  assert.equal(stale.quotes[0].freshness, 'STALE');
  assert.equal(stale.quotes[0].price, quote.price);
  assert.equal(stale.quotes[0].technicalScore, null);
  assert.equal(stale.quotes[0].rvol, null);
  assert.deepEqual(stale.signals, {});
  assert.equal(stale.quotes[0].receivedAt, quote.receivedAt);
  assert.equal(snapshotExpired(stale, now + marketDataConfig.staleMaxAgeMs + 1), true);
  const expired = disconnectedSnapshot(stale, now + marketDataConfig.staleMaxAgeMs + 1);
  assert.equal(expired.quotes[0].price, null);
  assert.equal(expired.quotes[0].freshness, 'UNAVAILABLE');
  assert.equal(expired.coverage.available, 0);
});
