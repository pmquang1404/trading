import Decimal from 'decimal.js';
import type { CandleResponse, DailySessionsResponse } from '@project/contracts/domain';
import { marketOverviewConfig } from '@project/config/market-overview';
/** Select source observations, not calendar days; use the prior actual close, never open price. */
export function dailySessionRows(payload: CandleResponse): DailySessionsResponse['rows'] {
  if (payload.interval !== '1d') throw new Error('Chỉ nhận nến ngày.');
  if (payload.status !== 'ok') return [];
  const candles = payload.candles.filter((c) => c.closed);
  let previousTime = -1;
  for (const c of candles) {
    if (
      !Number.isSafeInteger(c.time) ||
      c.time <= previousTime ||
      ![c.open, c.high, c.low, c.close, c.volume].every((v) => new Decimal(v).isFinite()) ||
      new Decimal(c.volume).lt(0) ||
      new Decimal(c.low).lte(0) ||
      new Decimal(c.low).gt(Decimal.min(c.open, c.close)) ||
      new Decimal(c.high).lt(Decimal.max(c.open, c.close))
    )
      throw new Error('Dữ liệu phiên không hợp lệ.');
    previousTime = c.time;
  }
  return candles
    .slice(-marketOverviewConfig.recentSessions)
    .reverse()
    .map((c, i) => {
      const previous = candles[candles.length - 2 - i];
      return {
        time: c.time,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
        volume: c.volume,
        changePct:
          previous && new Decimal(previous.close).gt(0)
            ? new Decimal(c.close).div(previous.close).minus(1).mul(100).toNumber()
            : null,
      };
    });
}
