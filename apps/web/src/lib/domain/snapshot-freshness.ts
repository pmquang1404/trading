import type { MarketSnapshot } from '@project/contracts/domain';
import { quoteRetentionMs } from './quotes';

/** Retain the original timestamps; disconnected analytics must not appear current. */
export function disconnectedSnapshot(snapshot: MarketSnapshot, now = Date.now()): MarketSnapshot {
  const quotes = snapshot.quotes.map((quote) => {
    if (quote.price === null) return quote;
    const received = Date.parse(quote.receivedAt);
    const expired = !Number.isFinite(received) || now - received > quoteRetentionMs(quote);
    return {
      ...quote,
      freshness: expired ? ('UNAVAILABLE' as const) : ('STALE' as const),
      rvol: null,
      technicalScore: null,
      analysisAsOf: null,
      ...(expired
        ? {
            price: null,
            referencePrice: null,
            changePct: null,
            volume: null,
            quoteVolume: null,
            volumePeriod: null,
            session: 'UNKNOWN' as const,
          }
        : {}),
    };
  });
  return {
    ...snapshot,
    quotes,
    signals: {},
    providers: snapshot.providers.map((provider) =>
      provider.status === 'not-configured'
        ? provider
        : {
            ...provider,
            status: 'error',
            message: 'Mất kết nối máy chủ. Giá lưu cũ chỉ giữ trong thời hạn cấu hình.',
          },
    ),
    coverage: {
      total: quotes.length,
      available: quotes.filter((q) => q.price !== null).length,
      unavailable: quotes.filter((q) => q.price === null).length,
    },
  };
}

export function snapshotExpired(snapshot: MarketSnapshot, now = Date.now()) {
  return snapshot.quotes.some(
    (quote) =>
      quote.price !== null &&
      (!Number.isFinite(Date.parse(quote.receivedAt)) ||
        now - Date.parse(quote.receivedAt) > quoteRetentionMs(quote)),
  );
}
