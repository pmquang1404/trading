import type { Quote } from '@project/contracts/domain';
import type { Instrument } from '@project/config/instruments';
import { marketDataConfig } from '@project/config/market-data';
export function unavailableQuote(instrument: Instrument, feed: string): Quote {
  return {
    instrumentId: instrument.id,
    symbol: instrument.symbol,
    exchange: instrument.exchange,
    currency: instrument.currency,
    price: null,
    referencePrice: null,
    changePct: null,
    changePeriod: null,
    volume: null,
    quoteVolume: null,
    volumePeriod: null,
    volumeUnit: instrument.volumeUnit,
    rvol: null,
    technicalScore: null,
    analysisAsOf: null,
    mode: 'live',
    freshness: 'UNAVAILABLE',
    session: 'UNKNOWN',
    feed,
    asOf: null,
    receivedAt: new Date().toISOString(),
  };
}
export const quoteRetentionMs = (quote: Quote) =>
  (quote.feed === marketDataConfig.eia.id ? marketDataConfig.eia.ttlMs : 0) +
  marketDataConfig.staleMaxAgeMs;
