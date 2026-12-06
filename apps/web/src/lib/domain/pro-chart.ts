import { z } from 'zod';
import type { CandleResponse } from '@project/contracts/domain';
import { chartEngineConfig } from '@project/config/chart-engine';

export const chartLevelSchema = z
  .object({
    id: z.string().min(1).max(80),
    kind: z.enum(['target', 'stop', 'note']),
    price: z.number().finite().positive(),
  })
  .strict();
const point = z
  .object({
    timestamp: z.number().finite().nonnegative().optional(),
    dataIndex: z.number().finite().optional(),
    value: z.number().finite().optional(),
  })
  .strict();
const drawing = z
  .object({
    id: z.string().min(1).max(100),
    name: z.string().min(1).max(100),
    lock: z.boolean(),
    visible: z.boolean(),
    mode: z.enum(['normal', 'weak_magnet', 'strong_magnet']),
    points: z.array(point).min(1).max(chartEngineConfig.maxPoints),
    styles: z.json().optional(),
  })
  .strict();
const indicator = z
  .object({
    name: z.string().min(1).max(40),
    calcParams: z.array(z.number().finite()).max(20),
    main: z.boolean(),
  })
  .strict();
export const proChartStateSchema = z
  .object({
    version: z.literal(1),
    levels: z.array(chartLevelSchema).max(chartEngineConfig.maxLevels),
    drawings: z.array(drawing).max(chartEngineConfig.maxDrawings),
    indicators: z.array(indicator).max(40),
    styles: z.json().optional(),
  })
  .strict()
  .refine(
    (value) => new Set(value.drawings.map((d) => d.id)).size === value.drawings.length,
    'Trùng mã nét vẽ',
  );
export type ChartLevel = z.infer<typeof chartLevelSchema>;
export type ProChartState = z.infer<typeof proChartStateSchema>;
export const emptyProChartState = (): ProChartState => ({
  version: 1,
  levels: [],
  drawings: [],
  indicators: [],
});
export function readProChartState(raw: string | null): ProChartState {
  if (raw === null) return emptyProChartState();
  if (raw.length > chartEngineConfig.maxStorageBytes)
    throw new Error('Tùy chỉnh chart vượt giới hạn lưu trữ.');
  return proChartStateSchema.parse(JSON.parse(raw));
}
export function proHistory(payload: CandleResponse, from?: number, to?: number) {
  if (payload.status !== 'ok') throw new Error(payload.message || 'Nguồn nến chưa khả dụng.');
  let previous = -1;
  return payload.candles
    .map((c) => {
      const result = {
        timestamp: c.time * 1000,
        open: Number(c.open),
        high: Number(c.high),
        low: Number(c.low),
        close: Number(c.close),
        volume: Number(c.volume),
      };
      if (
        !Object.values(result).every(Number.isFinite) ||
        result.timestamp <= previous ||
        result.volume < 0 ||
        result.low <= 0 ||
        result.low > Math.min(result.open, result.close) ||
        result.high < Math.max(result.open, result.close)
      )
        throw new Error('Dữ liệu nến không hợp lệ.');
      previous = result.timestamp;
      return result;
    })
    .filter(
      (c) => (from === undefined || c.timestamp >= from) && (to === undefined || c.timestamp < to),
    );
}
export function candleCSV(payload: CandleResponse) {
  const rows = proHistory(payload).map((c) =>
    [new Date(c.timestamp).toISOString(), c.open, c.high, c.low, c.close, c.volume].join(','),
  );
  return ['time_utc,open,high,low,close,volume', ...rows].join('\r\n');
}
