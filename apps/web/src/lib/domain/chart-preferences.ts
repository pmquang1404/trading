import { z } from 'zod';
export const chartPreferencesSchema = z
  .object({
    version: z.literal(1),
    style: z.enum(['candles', 'line']),
    volume: z.boolean(),
    emaFast: z.boolean(),
    emaSlow: z.boolean(),
    grid: z.boolean(),
    costBasis: z.boolean(),
    includeCostInScale: z.boolean(),
    bollinger: z.boolean().default(false),
    rsi: z.boolean().default(false),
    scaleMode: z.enum(['linear', 'log', 'percent']).default('linear'),
  })
  .strict();
export type ChartPreferences = z.infer<typeof chartPreferencesSchema>;
