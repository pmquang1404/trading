import { mkdir, writeFile } from 'node:fs/promises';
import { fetchDnseCandles, fetchDnseQuote } from '../apps/web/src/lib/server/providers/dnse';
import { instrumentById } from '../config/instruments';
import { vietnamInstrumentIds } from '../config/markets';
const samples = [];
for (const id of vietnamInstrumentIds) {
  const instrument = instrumentById(id)!,
    history = await fetchDnseCandles('1d', id),
    [quote] = await fetchDnseQuote([instrument]);
  if (
    history.candles.length <= 300 ||
    !quote.price ||
    quote.freshness === 'LIVE' ||
    quote.currency !== instrument.currency
  )
    throw new Error(`VN verification failed ${id}`);
  samples.push({ id, quote, history: history.history, last: history.candles.at(-1) });
  console.log(
    `PASS ${id}: ${history.candles.length} valid daily bars from ${history.history.firstAvailableAt}; ${history.history.omittedBars} invalid OHLC omitted with disclosure; quote ${quote.price} ${quote.currency}.`,
  );
}
await mkdir('artifacts/local', { recursive: true });
await writeFile(
  'artifacts/local/vn-market-integration-proof.json',
  JSON.stringify(
    { checkedAt: new Date().toISOString(), samples, realtimeVerified: false },
    null,
    2,
  ) + '\n',
);
