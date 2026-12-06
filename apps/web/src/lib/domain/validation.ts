import { z } from 'zod';
export const decimal = z.string().regex(/^(0|[1-9]\d*)(\.\d+)?$/);
export const positiveDecimal = decimal.refine(
  (value) => /[1-9]/.test(value),
  'Giá trị phải lớn hơn 0',
);
export const utc = z.iso.datetime({ offset: false });
export const holdingSchema = z.object({
  id: z.string(),
  instrumentId: z.string(),
  quantity: positiveDecimal,
  remainingCost: decimal,
  currency: z.string(),
});
export const personalDataSchema = z.object({
  version: z.literal(2),
  positions: z.array(holdingSchema),
  cash: z.record(z.string(), decimal),
});
export type PersonalData = z.infer<typeof personalDataSchema>;
export type Holding = z.infer<typeof holdingSchema>;
