import type { Quote, ScreenerPreset, FilterRule } from '@project/contracts/domain';
import Decimal from 'decimal.js';
export function matchesRule(quote: Quote, rule: FilterRule) {
  const value = quote[rule.field];
  if (rule.operator === 'isNull') return value === null;
  if (value == null) return false;
  if (rule.operator === 'eq') return value === rule.value;
  if (rule.operator === 'in') return rule.value.includes(quote.freshness);
  const comparison = new Decimal(value as string | number).comparedTo(rule.value);
  return rule.operator === 'gte' ? comparison >= 0 : comparison <= 0;
}
export function filterQuotes(quotes: Quote[], preset: ScreenerPreset) {
  return quotes.filter(
    (q) =>
      (preset.allowStale || !['STALE', 'UNAVAILABLE'].includes(q.freshness)) &&
      preset.rules.every((rule) => matchesRule(q, rule)),
  );
}
