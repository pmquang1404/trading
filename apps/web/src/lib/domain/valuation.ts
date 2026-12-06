import { z } from 'zod';
import type { IndexValuationResponse } from '../../../../../contracts/domain';
import { valuationConfig as config } from '../../../../../config/valuation';

const metric = z.number().finite().nullable();
const payloadSchema = z.object({
  Success: z.literal(true),
  Data: z.object({
    NowDataFinance: z.object({ PE: metric, PB: metric, MaketCap: metric }),
    DataChart: z
      .array(z.object({ Time: z.string(), TimeStamp: z.number().int() }))
      .max(config.maxHistoryRows),
  }),
});

export function emptyValuation(
  status: 'unavailable' | 'disabled',
  message: string,
): IndexValuationResponse {
  return {
    instrumentId: config.instrumentId,
    source: config.providerId,
    sourceUrl: config.sourceUrl,
    experimental: true,
    status,
    freshness: 'UNAVAILABLE',
    pe: null,
    pb: null,
    marketCap: null,
    marketCapCurrency: 'VND',
    methodology: 'unknown',
    asOf: null,
    observationTime: 'unknown',
    referenceDate: null,
    receivedAt: null,
    message,
  };
}

/** The timestamps differ by ~7h. Compare calendar dates only, never assign either to asOf. */
function referenceDate(rows: { Time: string; TimeStamp: number }[], receivedAt: number) {
  if (!rows.length) return null;
  const latest = rows.reduce((a, b) => (a.TimeStamp > b.TimeStamp ? a : b));
  const match = /^\/Date\((\d+)\)\/$/.exec(latest.Time);
  const millis = match ? Number(match[1]) : NaN;
  const secondsMillis = latest.TimeStamp * 1000;
  if (![millis, secondsMillis].every((v) => Number.isSafeInteger(v) && v >= 0 && v <= receivedAt))
    return null;
  const dateA = new Date(millis).toISOString().slice(0, 10);
  const dateB = new Date(secondsMillis).toISOString().slice(0, 10);
  return dateA === dateB ? dateA : null;
}

export function normalizeCafeFValuation(raw: unknown, receivedAt: number): IndexValuationResponse {
  if (!Number.isFinite(receivedAt) || receivedAt < 0 || receivedAt > 8.64e15)
    throw new Error('INVALID_RECEIPT_TIME');
  const { Data: data } = payloadSchema.parse(raw);
  const positive = (value: number | null) => (value !== null && value > 0 ? String(value) : null);
  const current = data.NowDataFinance;
  // JSON numbers above MAX_SAFE_INTEGER have already lost integer precision.
  const marketCap =
    current.MaketCap !== null && current.MaketCap > 0 && Number.isSafeInteger(current.MaketCap)
      ? String(current.MaketCap)
      : null;
  const pe = positive(current.PE),
    pb = positive(current.PB);
  if (pe === null && pb === null && marketCap === null) throw new Error('EMPTY_VALUATION');
  return {
    ...emptyValuation('unavailable', ''),
    status: 'ok',
    freshness: 'DELAYED',
    pe,
    pb,
    marketCap,
    receivedAt: new Date(receivedAt).toISOString(),
    referenceDate: referenceDate(data.DataChart, receivedAt),
    message: 'Nguồn chưa cung cấp thời gian chốt riêng cho các hệ số.',
  };
}

/** Enforce retention on server and client without renewing receipt time. */
export function retainedValuation(
  value: IndexValuationResponse | null,
  now: number,
): IndexValuationResponse {
  const received = value?.receivedAt ? Date.parse(value.receivedAt) : NaN;
  const age = now - received;
  if (!value || !Number.isFinite(age) || age < 0 || age > config.staleMaxAgeMs)
    return emptyValuation('unavailable', 'Chưa kết nối được nguồn định giá. Hãy thử lại sau.');
  return {
    ...value,
    status: 'stale',
    freshness: 'STALE',
    message: 'Kết nối gián đoạn · đang hiển thị dữ liệu đã lưu.',
  };
}
