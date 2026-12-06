import Decimal from 'decimal.js';
import type { Holding } from './validation';
import { sum } from './money';
import type { Candle } from '@project/contracts/domain';
export type CostBasis = {
  instrumentId: string;
  currency: string;
  quantity: string;
  totalCost: string;
  averageCost: string;
  positionCount: number;
};
export function costBasisForInstrument(
  positions: Holding[],
  instrumentId: string,
  currency: string,
): { status: 'ready'; value: CostBasis } | { status: 'empty' | 'currency-mismatch' } {
  const matching = positions.filter((p) => p.instrumentId === instrumentId);
  if (!matching.length) return { status: 'empty' };
  if (matching.some((p) => p.currency !== currency)) return { status: 'currency-mismatch' };
  const quantity = sum(matching.map((p) => p.quantity)),
    totalCost = sum(matching.map((p) => p.remainingCost));
  return {
    status: 'ready',
    value: {
      instrumentId,
      currency,
      quantity,
      totalCost,
      averageCost: new Decimal(totalCost).div(quantity).toFixed(),
      positionCount: matching.length,
    },
  };
}
export function emaPoints(candles: Candle[], period: number) {
  if (candles.length < period) return [];
  let value = candles.slice(0, period).reduce((total, c) => total + Number(c.close), 0) / period;
  const output = [{ time: candles[period - 1].time, value }];
  for (const candle of candles.slice(period)) {
    value = (Number(candle.close) * 2) / (period + 1) + value * (1 - 2 / (period + 1));
    output.push({ time: candle.time, value });
  }
  return output;
}

export function decimalToChartNumber(value: string): number | null {
  try {
    const decimal = new Decimal(value),
      number = decimal.toNumber();
    return !decimal.isNegative() && Number.isFinite(number) && (number !== 0 || decimal.isZero())
      ? number
      : null;
  } catch {
    return null;
  }
}
