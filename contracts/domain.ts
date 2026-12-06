/** Shared runtime contracts. No provider payload is consumed directly by UI. */
export type DecimalString = string;
export type InstrumentId = string;
export type DataMode = 'demo' | 'live';
export type Freshness = 'LIVE' | 'DELAYED' | 'EOD' | 'STALE' | 'UNAVAILABLE';
export type MarketSession = 'OPEN' | 'CLOSED' | 'UNKNOWN';
export type WorkspaceRole = 'owner' | 'editor' | 'viewer';

/** Metadata only. Listed does not assert that a security is currently tradable. */
export interface VietnamStock {
  id: string;
  symbol: string;
  name: string;
  exchange: 'HOSE' | 'HNX' | 'UPCOM';
  kind: 'stock';
  currency: 'VND';
  listed: true;
  listedDate: string | null;
  chartSupported: boolean;
}
export interface VietnamCatalogResponse {
  status: 'ok' | 'disabled' | 'unavailable';
  source: string;
  receivedAt: string | null;
  items: VietnamStock[];
  total: number;
  upstreamTotal: number | null;
  offset: number;
  limit: number;
  message: string | null;
}
/** Separate observation: never silently combined with another provider's Quote. */
export interface StockTradingResponse {
  instrumentId: string;
  source: string;
  status: 'ok' | 'stale' | 'unavailable' | 'disabled';
  currency: 'VND';
  price: DecimalString | null;
  referencePrice: DecimalString | null;
  changePct: number | null;
  open: DecimalString | null;
  high: DecimalString | null;
  low: DecimalString | null;
  volume: DecimalString | null;
  volumeUnit: 'share';
  volumePeriod: 'reported-session';
  volumeScope: 'source-reported';
  asOf: string | null;
  receivedAt: string | null;
  observationTime: 'known' | 'unknown';
  message: string | null;
}

/** Separate from quote/NAV. Source supplies no per-metric observation time. */
export interface IndexValuationResponse {
  instrumentId: string;
  source: string;
  sourceUrl: string;
  experimental: true;
  status: 'ok' | 'stale' | 'unavailable' | 'disabled';
  freshness: 'DELAYED' | 'STALE' | 'UNAVAILABLE';
  pe: DecimalString | null;
  pb: DecimalString | null;
  marketCap: DecimalString | null;
  marketCapCurrency: 'VND';
  methodology: 'unknown';
  asOf: null;
  observationTime: 'unknown';
  /** Latest PE series calendar date; not current PB/cap observation date. */
  referenceDate: string | null;
  receivedAt: string | null;
  message: string | null;
}

export interface Quote {
  instrumentId: InstrumentId;
  symbol: string;
  exchange: string;
  currency: string;
  price: DecimalString | null;
  referencePrice: DecimalString | null;
  changePct: number | null;
  volume: DecimalString | null;
  quoteVolume: DecimalString | null;
  volumePeriod: '24h' | 'session' | null;
  volumeUnit: 'share' | 'base' | 'contract' | 'none';
  changePeriod: '24h' | 'previous-observation' | null;
  rvol: number | null;
  technicalScore: number | null; // 0–100, never a probability.
  analysisAsOf: string | null;
  mode: DataMode;
  freshness: Freshness;
  session: MarketSession;
  feed: string;
  asOf: string | null; // ISO-8601 UTC; may be null only for UNAVAILABLE with no source timestamp.
  receivedAt: string;
}

export interface Candle {
  time: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  quoteVolume: string | null;
  closeTime: number;
  closed: true;
}
/** Daily observations for the read-only market overview, never synthetic OHLC. */
export interface PriceHistoryResponse {
  instrumentId: string;
  currency: string;
  source: string;
  status: 'ok' | 'unavailable';
  points: { time: number; value: string }[];
  asOf: string | null;
  receivedAt: string;
  firstAvailableAt: string | null;
  lastAvailableAt: string | null;
  omittedBars: number;
  adjustment: 'unknown';
  message: string | null;
}
export interface DailySessionsResponse {
  instrumentId: string;
  currency: string;
  source: string;
  status: 'ok' | 'unavailable';
  asOf: string | null;
  receivedAt: string | null;
  volumeUnit: 'share' | 'base' | 'source-aggregate' | 'none';
  omittedBars: number;
  rows: {
    time: number;
    open: string;
    high: string;
    low: string;
    close: string;
    volume: string;
    changePct: number | null;
  }[];
  message: string | null;
}
export interface TechnicalSignal {
  instrumentId: string;
  frame: '1d';
  periods: { emaFast: number; emaSlow: number; rsi: number; rvol: number };
  asOf: string;
  version: string;
  score: number | null;
  rvol: number | null;
  emaFast: number | null;
  emaSlow: number | null;
  rsi: number | null;
  label: 'positive' | 'neutral' | 'negative' | 'insufficient';
  reasons: string[];
}
export interface ProviderStatus {
  id: string;
  status: 'ok' | 'error' | 'rate-limited' | 'not-configured';
  message: string;
  lastSuccessAt: string | null;
  retryAt: string | null;
}
export interface MarketSnapshot {
  quotes: Quote[];
  signals: Record<string, TechnicalSignal>;
  providers: ProviderStatus[];
  generatedAt: string;
  coverage: { total: number; available: number; unavailable: number };
}
export interface CandleResponse {
  instrumentId: string;
  interval: '1m' | '1h' | '4h' | '1d';
  candles: Candle[];
  source: string;
  asOf: string | null;
  status: 'ok' | 'unavailable';
  message: string | null;
  receivedAt?: string;
  history?: {
    range: 'available-history' | 'recent';
    firstAvailableAt: string | null;
    lastAvailableAt: string | null;
    count: number;
    adjustment: 'unknown';
    omittedBars: number;
    omittedDates: string[];
  };
}

export type ResourceOwner =
  { userId: string; workspaceId: null } | { userId: null; workspaceId: string };

export interface Position {
  instrumentId: InstrumentId;
  quantity: DecimalString;
  remainingCost: DecimalString;
  currency: string;
}

export type NumericFilterField = 'changePct' | 'volume' | 'rvol' | 'technicalScore';
export type FilterRule =
  | { field: NumericFilterField; operator: 'gte' | 'lte'; value: number }
  | { field: 'exchange'; operator: 'eq'; value: string }
  | { field: 'freshness'; operator: 'in'; value: Freshness[] }
  | { field: NumericFilterField; operator: 'isNull' };
export interface ScreenerPreset {
  id: string;
  label: string;
  description: string;
  rules: FilterRule[]; // AND; missing values do not pass numeric comparisons.
  allowStale: boolean;
}
