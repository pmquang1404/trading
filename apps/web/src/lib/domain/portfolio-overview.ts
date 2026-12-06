import Decimal from 'decimal.js';
import type { Quote } from '@project/contracts/domain';
import type { Holding } from './validation';
import type { PortfolioSort } from '@project/config/portfolio';
import { sum, valuePositions } from './money';

/** Derived groups only: never rewrite the user's stored lots just for display. */
export function portfolioOverview(
  positions: Holding[],
  quotes: Quote[],
  cash: string,
  currency: string,
) {
  const groups = new Map<string, Holding>();
  for (const position of positions.filter((p) => p.currency === currency)) {
    const old = groups.get(position.instrumentId);
    groups.set(
      position.instrumentId,
      old
        ? {
            ...old,
            quantity: sum([old.quantity, position.quantity]),
            remainingCost: sum([old.remainingCost, position.remainingCost]),
          }
        : { ...position },
    );
  }
  const summary = valuePositions([...groups.values()], quotes, cash, currency);
  const knownHoldings = sum(summary.rows.flatMap((row) => (row.value === null ? [] : [row.value])));
  const knownPnl = sum(summary.rows.flatMap((row) => (row.pnl === null ? [] : [row.pnl])));
  const investedCost = sum(summary.rows.map((row) => row.position.remainingCost));
  const navPositive = summary.nav !== null && new Decimal(summary.nav).gt(0);
  const rows = summary.rows.map((row) => ({
    ...row,
    averageCost: new Decimal(row.position.remainingCost).div(row.position.quantity).toFixed(),
    pnlPercent:
      row.pnl !== null && new Decimal(row.position.remainingCost).gt(0)
        ? new Decimal(row.pnl).div(row.position.remainingCost).times(100).toFixed()
        : null,
    weight:
      navPositive && row.value !== null
        ? new Decimal(row.value).div(summary.nav!).times(100).toFixed()
        : null,
  }));
  return {
    ...summary,
    rows,
    investedCost,
    knownHoldings,
    knownPnl,
    knownNav: sum([knownHoldings, cash]),
    pricedCount: rows.filter((row) => row.value !== null).length,
    pnlPercent:
      summary.pnl !== null && new Decimal(investedCost).gt(0)
        ? new Decimal(summary.pnl).div(investedCost).times(100).toFixed()
        : null,
    cashWeight: navPositive ? new Decimal(cash).div(summary.nav!).times(100).toFixed() : null,
  };
}
export type PortfolioOverview = ReturnType<typeof portfolioOverview>;
export type PortfolioRow = PortfolioOverview['rows'][number];
/** Keep the stored total exact when an unchanged repeating average is saved again. */
export function editedBalanceCost(position: Holding, quantity: string, averageCost: string) {
  const previousAverage = new Decimal(position.remainingCost).div(position.quantity);
  return new Decimal(averageCost).eq(previousAverage)
    ? new Decimal(position.remainingCost).times(quantity).div(position.quantity).toFixed()
    : new Decimal(quantity).times(averageCost).toFixed();
}
export function sortPortfolioRows(rows: PortfolioRow[], sort: PortfolioSort) {
  return [...rows].sort((a, b) => {
    if (sort !== 'name') {
      const left = a[sort],
        right = b[sort];
      if (left === null && right !== null) return 1;
      if (left !== null && right === null) return -1;
      if (left !== null && right !== null) {
        const result = new Decimal(right).cmp(left);
        if (result) return result;
      }
    }
    const leftSymbol = a.position.instrumentId.split(':').at(-1)!,
      rightSymbol = b.position.instrumentId.split(':').at(-1)!;
    return (
      leftSymbol.localeCompare(rightSymbol) ||
      a.position.instrumentId.localeCompare(b.position.instrumentId)
    );
  });
}

/** Replace one current balance, preserving every other instrument/currency. Not a trade. */
export function replaceOpeningBalance(positions: Holding[], incoming: Holding): Holding[] {
  const match = (p: Holding) =>
    p.instrumentId === incoming.instrumentId && p.currency === incoming.currency;
  const first = positions.find(match);
  if (!first) return [...positions, incoming];
  let inserted = false;
  return positions.flatMap((p) => {
    if (!match(p)) return [p];
    if (inserted) return [];
    inserted = true;
    return [{ ...incoming, id: first.id }];
  });
}
