import Decimal from 'decimal.js';
import type { PriceHistoryResponse } from '@project/contracts/domain';
type Point = PriceHistoryResponse['points'][number];
export function overviewRange(points: Point[], days: number | null) {
  if (days === null || !points.length) return points;
  const from = points.at(-1)!.time - days * 86400;
  return points.filter((point) => point.time >= from);
}
export function overviewSummary(points: Point[]) {
  if (!points.length) return null;
  let min = points[0].value,
    max = points[0].value;
  for (const p of points) {
    if (new Decimal(p.value).lt(min)) min = p.value;
    if (new Decimal(p.value).gt(max)) max = p.value;
  }
  const first = new Decimal(points[0].value),
    last = new Decimal(points.at(-1)!.value);
  return {
    min,
    max,
    first: points[0],
    last: points.at(-1)!,
    change: points.length > 1 && first.gt(0) ? last.div(first).minus(1).mul(100).toNumber() : null,
  };
}
