import Decimal from 'decimal.js';
import type { Quote } from '@project/contracts/domain';
import type { Holding } from './validation';
Decimal.set({ precision: 48, rounding: Decimal.ROUND_HALF_UP });
export const multiply = (a: string, b: string) => new Decimal(a).times(b).toFixed();
export const subtract = (a: string, b: string) => new Decimal(a).minus(b).toFixed();
export const sum = (values: string[]) =>
  values.reduce((total, value) => total.plus(value), new Decimal(0)).toFixed();
export function valuePositions(
  positions: Holding[],
  quotes: Quote[],
  cash: string,
  currency: string,
) {
  const missing: string[] = [],
    stale: string[] = [];
  const rows = positions
    .filter((p) => p.currency === currency)
    .map((position) => {
      const quote = quotes.find((q) => q.instrumentId === position.instrumentId);
      if (
        !quote ||
        quote.price === null ||
        quote.currency !== currency ||
        quote.freshness === 'UNAVAILABLE'
      ) {
        missing.push(position.instrumentId);
        return { position, quote, value: null, pnl: null };
      }
      if (quote.freshness === 'STALE') stale.push(position.instrumentId);
      const value = multiply(position.quantity, quote.price);
      return { position, quote, value, pnl: subtract(value, position.remainingCost) };
    });
  const complete = missing.length === 0,
    holdings = complete ? sum(rows.map((r) => r.value!)) : null;
  return {
    rows,
    missing,
    stale,
    complete,
    holdings,
    nav: holdings === null ? null : sum([holdings, cash]),
    pnl:
      holdings === null ? null : subtract(holdings, sum(rows.map((r) => r.position.remainingCost))),
  };
}

/** Opening balances are current holdings, not a trade ledger. Coalesce all lots once. */
export function mergeOpeningBalance(positions: Holding[], incoming: Holding): Holding[] {
  const matching = positions.filter((position) => position.instrumentId === incoming.instrumentId);
  if (matching.some((position) => position.currency !== incoming.currency))
    throw new Error('Vị thế cũ không cùng đồng tiền. Kiểm tra dữ liệu trước khi thêm số dư.');
  if (!matching.length) return [...positions, incoming];
  const combined: Holding = {
    ...matching[0],
    quantity: sum([...matching.map((position) => position.quantity), incoming.quantity]),
    remainingCost: sum([
      ...matching.map((position) => position.remainingCost),
      incoming.remainingCost,
    ]),
  };
  let inserted = false;
  return positions.flatMap((position) => {
    if (position.instrumentId !== incoming.instrumentId) return [position];
    if (inserted) return [];
    inserted = true;
    return [combined];
  });
}
