import { z } from 'zod';
import type { Instrument } from '@project/config/instruments';
import type { PriceHistoryResponse } from '@project/contracts/domain';
import { marketDataConfig } from '@project/config/market-data';
import { marketOverviewConfig as config } from '@project/config/market-overview';
import { normalizeCandles } from './binance';
import { ProviderError, requestJSON } from '../http';
type Point = PriceHistoryResponse['points'][number];
type Load = (url: URL) => Promise<unknown>;

/** Public source pagination only; reject repeats/partial history instead of pretending complete. */
export async function fetchLongCryptoHistory(
  instrument: Instrument,
  serverTime: number,
  load: Load = requestJSON,
): Promise<Point[]> {
  const output: Point[] = [];
  let cursor = 0;
  for (let page = 0; page < config.maxPages; page++) {
    const url = new URL(
      marketDataConfig.binance.endpoints.candles,
      marketDataConfig.binance.baseUrl,
    );
    for (const [key, value] of Object.entries({
      symbol: instrument.providerSymbol!,
      interval: '1d',
      startTime: cursor,
      endTime: serverTime,
      limit: config.binancePageSize,
    }))
      url.searchParams.set(key, String(value));
    const raw = z.array(z.array(z.unknown())).parse(await load(url));
    if (!raw.length) return output;
    const start = z.number().int().nonnegative().parse(raw[0][0]);
    const last = z.number().int().nonnegative().parse(raw.at(-1)![0]);
    if (start < cursor || last < cursor || last > serverTime)
      throw new ProviderError('Lịch sử crypto có trang trùng hoặc sai thời gian.', 'invalid-data');
    const candles = normalizeCandles(raw, serverTime);
    output.push(...candles.map((c) => ({ time: c.time, value: c.close })));
    if (output.length > config.maxHistoryRows)
      throw new ProviderError('Lịch sử vượt phạm vi hỗ trợ.');
    if (raw.length < config.binancePageSize || last >= serverTime) return output;
    cursor = last + 1;
  }
  throw new ProviderError('Lịch sử chưa tải đủ, không hiển thị bản rút gọn như toàn bộ dữ liệu.');
}

// Spot oil can have negative historical observations. This is separate from ledger/quote price rules.
const oilHistoryRow = z.object({
  series: z.enum(['RWTC', 'RBRTE']),
  period: z.iso.date(),
  units: z.literal('$/BBL'),
  value: z
    .string()
    .regex(/^-?\d+(?:\.\d+)?$/)
    .nullable(),
});
export async function fetchLongOilHistory(
  instrument: Instrument,
  load: Load = requestJSON,
  now = Date.now(),
): Promise<Point[]> {
  if (process.env.NODE_ENV === 'production' && !process.env.EIA_API_KEY)
    throw new ProviderError('Nguồn lịch sử dầu chưa được cấu hình.');
  const output: Point[] = [];
  let previous = Infinity;
  for (let page = 0; page < config.maxPages; page++) {
    const url = new URL(marketDataConfig.eia.path, marketDataConfig.eia.baseUrl);
    const query = {
      api_key: process.env.EIA_API_KEY || marketDataConfig.eia.publicDemoKey,
      frequency: 'daily',
      'data[0]': 'value',
      'facets[series][]': instrument.providerSymbol!,
      'sort[0][column]': 'period',
      'sort[0][direction]': 'desc',
      length: config.oilPageSize,
      offset: page * config.oilPageSize,
    };
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, String(value));
    const raw = z
      .object({
        response: z.object({ frequency: z.literal('daily'), data: z.array(oilHistoryRow) }),
      })
      .parse(await load(url));
    for (const row of raw.response.data) {
      const time = Date.parse(row.period + 'T00:00:00.000Z') / 1000;
      if (
        row.series !== instrument.providerSymbol ||
        time >= previous ||
        time * 1000 > now ||
        (row.value !== null && !Number.isFinite(Number(row.value)))
      )
        throw new ProviderError('Lịch sử dầu có mã/ngày/giá không hợp lệ.', 'invalid-data');
      previous = time;
      if (row.value !== null) output.push({ time, value: row.value });
    }
    if (output.length > config.maxHistoryRows)
      throw new ProviderError('Lịch sử dầu vượt phạm vi hỗ trợ.');
    if (raw.response.data.length < config.oilPageSize) return output.reverse();
  }
  throw new ProviderError('Lịch sử dầu chưa tải đủ.');
}
