import { mkdir, writeFile } from 'node:fs/promises';
import {
  fetchDnseHistory,
  fetchDnseCandles,
  fetchDnseQuote,
} from '../apps/web/src/lib/server/providers/dnse';
import { instrumentById } from '../config/instruments';
const instrument = instrumentById('HOSE:VNINDEX')!;
const [minute, daily, quotes] = await Promise.all([
  fetchDnseHistory('1m'),
  fetchDnseCandles('1d'),
  fetchDnseQuote([instrument]),
]);
if (
  !minute.bars.length ||
  !daily.candles.length ||
  !quotes[0].price ||
  quotes[0].freshness === 'LIVE'
)
  throw new Error('VNINDEX public verification failed');
const proof = {
  checkedAt: new Date().toISOString(),
  provider: quotes[0].feed,
  minuteRows: minute.bars.length,
  closedDailyRows: daily.candles.length,
  quote: quotes[0],
  lastDaily: daily.candles.at(-1),
  realtimeVerified: false,
};
await mkdir('artifacts/local', { recursive: true });
await writeFile(
  'artifacts/local/vnindex-integration-proof.json',
  JSON.stringify(proof, null, 2) + '\n',
);
console.log(
  `PASS DNSE VNINDEX: ${proof.minuteRows} minute rows; ${proof.closedDailyRows} daily closed candles; latest ${quotes[0].price} POINT at source bar ${quotes[0].asOf}; received ${quotes[0].receivedAt}. Realtime is NOT asserted.`,
);
