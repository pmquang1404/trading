import type { Candle, TechnicalSignal } from '@project/contracts/domain';
import { marketDataConfig as config } from '@project/config/market-data';
function ema(values: number[], period: number) {
  if (values.length < period) return null;
  let result = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  const alpha = 2 / (period + 1);
  for (const v of values.slice(period)) result = v * alpha + result * (1 - alpha);
  return result;
}
function rsi(values: number[], period = 14) {
  if (values.length < period + 1) return null;
  let gain = 0,
    loss = 0;
  for (let i = 1; i <= period; i++) {
    const delta = values[i] - values[i - 1];
    gain += Math.max(delta, 0) / period;
    loss += Math.max(-delta, 0) / period;
  }
  for (let i = period + 1; i < values.length; i++) {
    const delta = values[i] - values[i - 1];
    gain = (gain * (period - 1) + Math.max(delta, 0)) / period;
    loss = (loss * (period - 1) + Math.max(-delta, 0)) / period;
  }
  return loss === 0 ? (gain === 0 ? 50 : 100) : 100 - 100 / (1 + gain / loss);
}
export function technicalSignal(instrumentId: string, candles: Candle[]): TechnicalSignal {
  const base = {
    instrumentId,
    frame: '1d' as const,
    asOf: candles.length ? new Date(candles.at(-1)!.closeTime).toISOString() : '',
    version: config.indicatorVersion,
    periods: {
      emaFast: config.emaFast,
      emaSlow: config.emaSlow,
      rsi: config.rsiPeriod,
      rvol: config.rvolLookback,
    },
  };
  const requiredBars = Math.max(
    config.emaFast,
    config.emaSlow,
    config.rsiPeriod + 1,
    config.rvolLookback + 1,
  );
  if (candles.length < requiredBars)
    return {
      ...base,
      score: null,
      rvol: null,
      emaFast: null,
      emaSlow: null,
      rsi: null,
      label: 'insufficient',
      reasons: [`Chưa đủ ${requiredBars} nến ngày đã đóng.`],
    };
  const values = candles.map((c) => Number(c.close)),
    fast = ema(values, config.emaFast)!,
    slow = ema(values, config.emaSlow)!,
    rsiValue = rsi(values, config.rsiPeriod)!,
    last = candles.at(-1)!;
  const previous = candles.slice(-config.rvolLookback - 1, -1),
    average = previous.reduce((total, c) => total + Number(c.volume), 0) / previous.length;
  const rvol = average > 0 ? Number(last.volume) / average : null,
    reasons: string[] = [];
  let score = 0;
  if (Number(last.close) >= fast) {
    score += config.scoreWeights.priceAboveFast;
    reasons.push(
      `Giá đóng cửa trên EMA${config.emaFast} (+${config.scoreWeights.priceAboveFast}).`,
    );
  } else reasons.push(`Giá đóng cửa dưới EMA${config.emaFast}.`);
  if (fast >= slow) {
    score += config.scoreWeights.fastAboveSlow;
    reasons.push(
      `EMA${config.emaFast} trên EMA${config.emaSlow} (+${config.scoreWeights.fastAboveSlow}).`,
    );
  } else reasons.push(`EMA${config.emaFast} dưới EMA${config.emaSlow}.`);
  if (rsiValue >= config.rsiWindow.min && rsiValue <= config.rsiWindow.max) {
    score += config.scoreWeights.rsiWindow;
    reasons.push(
      `RSI${config.rsiPeriod} trong vùng ${config.rsiWindow.min}–${config.rsiWindow.max} (+${config.scoreWeights.rsiWindow}).`,
    );
  } else
    reasons.push(
      `RSI${config.rsiPeriod} ngoài vùng ${config.rsiWindow.min}–${config.rsiWindow.max}.`,
    );
  if (rvol !== null && rvol >= config.rvolThreshold) {
    score += config.scoreWeights.volumeConfirmation;
    reasons.push(
      `RVOL nến ngày đã đóng từ ${config.rvolThreshold} (+${config.scoreWeights.volumeConfirmation}).`,
    );
  }
  return {
    ...base,
    score,
    rvol,
    emaFast: fast,
    emaSlow: slow,
    rsi: rsiValue,
    label:
      score >= config.trendThresholds.positive
        ? 'positive'
        : score <= config.trendThresholds.negative
          ? 'negative'
          : 'neutral',
    reasons,
  };
}
