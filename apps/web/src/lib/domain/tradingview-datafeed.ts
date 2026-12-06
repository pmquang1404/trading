import type { CandleResponse } from '@project/contracts/domain';
/** Normalized bars for a future licensed Advanced Charts integration. No library code is bundled. */
export type AdvancedChartBar = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};
export function advancedChartHistory(
  payload: CandleResponse,
  period: { from: number; to: number; countBack?: number },
) {
  if (payload.status !== 'ok') throw new Error(payload.message || 'Datafeed unavailable');
  if (payload.interval !== '1m' && payload.interval !== '1d')
    throw new Error('Unsupported Advanced Charts resolution');
  if (
    !Number.isFinite(period.from) ||
    !Number.isFinite(period.to) ||
    period.to <= period.from ||
    (period.countBack !== undefined &&
      (!Number.isInteger(period.countBack) || period.countBack < 1 || period.countBack > 20000))
  )
    throw new Error('Invalid history window');
  const all: AdvancedChartBar[] = payload.candles.map((c) => {
    const time = payload.interval === '1d' ? Math.floor(c.time / 86400) * 86400000 : c.time * 1000;
    const bar = {
      time,
      open: Number(c.open),
      high: Number(c.high),
      low: Number(c.low),
      close: Number(c.close),
      volume: Number(c.volume),
    };
    if (![bar.time, bar.open, bar.high, bar.low, bar.close, bar.volume].every(Number.isFinite))
      throw new Error('Nonfinite chart data');
    return bar;
  });
  const eligible = all.filter((bar) => bar.time < period.to * 1000);
  const bars =
    period.countBack !== undefined
      ? eligible.slice(-period.countBack)
      : eligible.filter((bar) => bar.time >= period.from * 1000);
  return { bars, meta: { noData: bars.length === 0 } };
}
