import { mkdir, writeFile } from 'node:fs/promises';
import { instruments } from '../config/instruments';
import {
  fetchBinanceCandles,
  fetchBinanceTickers,
  fetchBinanceTime,
} from '../apps/web/src/lib/server/providers/binance';
import { technicalSignal } from '../apps/web/src/lib/domain/indicators';
import { fetchGold, fetchOil } from '../apps/web/src/lib/server/providers/global';
const universe = instruments.filter((i) => i.market === 'crypto');
const [quotes, serverTime] = await Promise.all([fetchBinanceTickers(universe), fetchBinanceTime()]);
const candles = await fetchBinanceCandles(universe[0], '1d', serverTime);
if (!quotes.length || quotes.some((q) => q.price === null || q.mode !== 'live') || !candles.length)
  throw new Error('Actual API verification did not return usable data.');
const [gold, oil] = await Promise.all([
  fetchGold(instruments.find((i) => i.provider === 'gold-api')!),
  fetchOil(instruments.filter((i) => i.provider === 'eia')),
]);
if (
  gold[0].price === null ||
  oil.length !== 2 ||
  oil.some((q) => q.price === null || q.freshness !== 'EOD')
)
  throw new Error('Global providers failed verification');
const result = {
  globalQuotes: [...gold, ...oil],
  checkedAt: new Date().toISOString(),
  provider: 'binance-public',
  quotes: quotes.length,
  sample: quotes[0],
  closedCandles: candles.length,
  lastCandle: candles.at(-1),
  signal: technicalSignal(universe[0].id, candles),
};
await mkdir('artifacts/local', { recursive: true });
await writeFile('artifacts/local/live-api-proof.json', JSON.stringify(result, null, 2));
console.log(
  `PASS real public API: ${quotes.length} quotes; ${candles.length} closed daily candles; ${quotes[0].symbol} ${quotes[0].price} ${quotes[0].currency}. Proof: artifacts/local/live-api-proof.json`,
);

console.log(
  `PASS global APIs: gold ${gold[0].price} USD/troy oz; ${oil.length} daily oil observations dated ${oil[0].asOf?.slice(0, 10)}. No Dow/VN/SSI API fallback.`,
);
