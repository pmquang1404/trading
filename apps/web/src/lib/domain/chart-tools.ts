import { z } from 'zod';
import { instruments } from '@project/config/instruments';
import { chartToolsConfig as config } from '@project/config/chart-tools';
import type { Candle } from '@project/contracts/domain';
const pointSchema = z
  .object({ time: z.number().int().nonnegative(), price: z.number().finite().nonnegative() })
  .strict();
export type ChartPoint = z.infer<typeof pointSchema>;
const contextSchema = {
  instrumentId: z.string().refine((id) => instruments.some((i) => i.id === id)),
  interval: z.enum(['1m', '1h', '4h', '1d']),
};
export const chartDrawingSchema = z
  .object({
    id: z.string().min(1),
    ...contextSchema,
    type: z.enum(['horizontal', 'trend', 'fibonacci']),
    a: pointSchema,
    b: pointSchema.optional(),
  })
  .strict()
  .superRefine((drawing, ctx) => {
    if (drawing.type !== 'horizontal' && !drawing.b)
      ctx.addIssue({ code: 'custom', message: 'Cần hai điểm neo.' });
    if (drawing.type === 'trend' && drawing.b?.time === drawing.a.time)
      ctx.addIssue({ code: 'custom', message: 'Đường xu hướng cần hai mốc thời gian khác nhau.' });
    if (drawing.type === 'fibonacci' && drawing.b?.price === drawing.a.price)
      ctx.addIssue({ code: 'custom', message: 'Fibonacci cần hai mức giá khác nhau.' });
  });
export type ChartDrawing = z.infer<typeof chartDrawingSchema>;
export const chartToolsSchema = z
  .object({ version: z.literal(1), items: z.array(chartDrawingSchema).max(config.maxDrawings) })
  .strict()
  .superRefine((doc, ctx) => {
    if (new Set(doc.items.map((i) => i.id)).size !== doc.items.length)
      ctx.addIssue({ code: 'custom', message: 'ID bản vẽ bị trùng.' });
    const counts = new Map<string, number>();
    for (const item of doc.items) {
      const key = `${item.instrumentId}:${item.interval}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    if ([...counts.values()].some((n) => n > config.maxDrawingsPerChart))
      ctx.addIssue({ code: 'custom', message: 'Vượt giới hạn bản vẽ cho chart.' });
  });
export type ChartToolsDocument = z.infer<typeof chartToolsSchema>;
export function fibonacciLevels(a: number, b: number) {
  return config.fibonacci.map((ratio) => ({ ratio, price: b + (a - b) * ratio }));
}
export function measurePoints(a: ChartPoint, b: ChartPoint, candles: Candle[]) {
  const first = candles.findIndex((c) => c.time === a.time),
    last = candles.findIndex((c) => c.time === b.time);
  return {
    delta: b.price - a.price,
    percent: a.price > 0 ? ((b.price - a.price) / a.price) * 100 : null,
    bars: first >= 0 && last >= 0 ? Math.abs(last - first) : null,
  };
}
export function bollingerPoints(
  candles: Candle[],
  period: number = config.bollinger.period,
  deviations: number = config.bollinger.deviations,
) {
  if (!Number.isInteger(period) || period < 2 || !Number.isFinite(deviations) || deviations < 0)
    throw new Error('Invalid Bollinger settings');
  const result: { time: number; middle: number; upper: number; lower: number }[] = [];
  for (let i = period - 1; i < candles.length; i++) {
    const values = candles.slice(i - period + 1, i + 1).map((c) => Number(c.close)),
      middle = values.reduce((s, n) => s + n, 0) / period,
      variance = values.reduce((s, n) => s + (n - middle) ** 2, 0) / period,
      sd = Math.sqrt(variance);
    result.push({
      time: candles[i].time,
      middle,
      upper: middle + deviations * sd,
      lower: middle - deviations * sd,
    });
  }
  return result;
}
export function rsiPoints(candles: Candle[], period: number = config.rsiPeriod) {
  if (!Number.isInteger(period) || period < 1) throw new Error('Invalid RSI settings');
  if (candles.length < period + 1) return [];
  let gain = 0,
    loss = 0;
  const result: { time: number; value: number }[] = [];
  const value = () => (loss === 0 ? (gain === 0 ? 50 : 100) : 100 - 100 / (1 + gain / loss));
  for (let i = 1; i <= period; i++) {
    const d = Number(candles[i].close) - Number(candles[i - 1].close);
    gain += Math.max(d, 0) / period;
    loss += Math.max(-d, 0) / period;
  }
  result.push({ time: candles[period].time, value: value() });
  for (let i = period + 1; i < candles.length; i++) {
    const d = Number(candles[i].close) - Number(candles[i - 1].close);
    gain = (gain * (period - 1) + Math.max(d, 0)) / period;
    loss = (loss * (period - 1) + Math.max(-d, 0)) / period;
    result.push({ time: candles[i].time, value: value() });
  }
  return result;
}
