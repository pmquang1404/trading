export const marketOverviewConfig = {
  quickInstrumentIds: ['HOSE:VNINDEX', 'BINANCE:BTCUSDT', 'GOLD:XAUUSD', 'EIA:WTI'],
  recentSessions: 10,
  marketOrder: ['stocks-vn', 'crypto', 'global'] as const,
  defaultSymbols: { 'stocks-vn': 'HOSE:VNINDEX', crypto: 'BINANCE:BTCUSDT', global: 'GOLD:XAUUSD' },
  marketLabels: {
    'stocks-vn': 'Chứng khoán Việt Nam',
    crypto: 'Coin',
    global: 'Vàng, dầu & quốc tế',
  },
  marketShortLabels: { 'stocks-vn': 'Việt Nam', crypto: 'Coin', global: 'Quốc tế' },
  ranges: [
    { id: '3m', label: '3 tháng', days: 90 },
    { id: '1y', label: '1 năm', days: 365 },
    { id: '5y', label: '5 năm', days: 1825 },
    { id: 'all', label: 'Toàn bộ', days: null },
  ],
  initialRange: '1y',
  referenceCharts: {
    'GOLD:XAUUSD': {
      symbol: 'OANDA:XAUUSD',
      notice:
        'Biểu đồ vàng giao ngay quốc tế · USD / troy oz. Giá có thể khác mức hiển thị phía trên.',
    },
    'DJ:DJI': {
      symbol: 'FX:US30',
      notice: 'US30 CFD · biểu đồ tham chiếu cho Dow Jones, khác chỉ số Dow Jones gốc.',
      quoteMessage: 'Chưa có báo giá chỉ số gốc. Xem US30 CFD trong biểu đồ bên dưới.',
    },
  } as Record<string, { symbol: string; notice: string; quoteMessage?: string }>,
  referenceWidget: {
    scriptUrl: 'https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js',
    dateRanges: { '3m': '3m|1D', '1y': '12m|1D', '5y': '60m|1W', all: 'all|1M' } as Record<
      string,
      string
    >,
  },
  historyClientTtlMs: 300_000,
  historyRefreshMs: 300_000,
  historyFailureTtlMs: 30_000,
  cryptoHistoryTtlMs: 900_000,
  maxHistoryRows: 20_000,
  maxPages: 20,
  binancePageSize: 1000,
  oilPageSize: 5000,
  priceDigits: { VND: 0, USD: 2, POINT: 2, USDT: 5 } as Record<string, number>,
};
