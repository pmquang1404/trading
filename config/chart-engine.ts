import { chartConfig } from './chart';
/** Public chart configuration. Never put portfolio values or secrets here. */
export const chartEngineConfig = {
  vietnamEngine: 'pro' as const,
  versions: { pro: '0.1.1', core: '9.8.12' },
  framePath: '/chart-engine/frame.html',
  channel: 'song-chart-v1',
  storagePrefix: 'song-pro-chart-v1:',
  maxStorageBytes: 160_000,
  maxDrawings: 100,
  maxLevels: 8,
  maxPoints: 32,
  requestTimeoutMs: 20_000,
  saveDebounceMs: 400,
  periods: [
    { multiplier: 1, timespan: 'minute', text: '1 phút' },
    { multiplier: 1, timespan: 'day', text: '1 ngày' },
  ],
  defaultMainIndicators: [] as string[],
  defaultSubIndicators: ['VOL'],
  defaultDailyRangeDays: chartConfig.initialRanges['stocks-vn'].days,
  ranges: [
    { label: '3 tháng', days: 90 },
    { label: '1 năm', days: 365 },
    { label: '5 năm', days: 1825 },
    { label: 'Toàn bộ', days: null },
  ],
};
