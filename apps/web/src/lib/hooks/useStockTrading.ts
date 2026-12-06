'use client';
import { useCallback, useEffect, useState } from 'react';
import type { StockTradingResponse } from '@project/contracts/domain';
import { vietnamDataConfig } from '@project/config/vietnam-data';

/** One selected-stock request is shared by the market headline and its details. */
export function useStockTrading(instrumentId: string | null) {
  const [data, setData] = useState<StockTradingResponse | null>(null);
  const [loading, setLoading] = useState(!!instrumentId),
    [error, setError] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    setData(null);
    setError(false);
    if (!instrumentId) {
      setLoading(false);
      return;
    }
    let disposed = false,
      controller: AbortController | null = null;
    setLoading(true);
    const load = async () => {
      if (controller || disposed) return;
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch(
          '/api/market/trading?' + new URLSearchParams({ instrumentId }),
          { cache: 'no-store', signal: request.signal },
        );
        if (!response.ok) throw new Error();
        const payload = (await response.json()) as StockTradingResponse;
        if (payload.instrumentId !== instrumentId || payload.currency !== 'VND') throw new Error();
        if (!disposed) {
          setData(payload);
          setError(false);
        }
      } catch {
        if (!disposed && !request.signal.aborted) {
          setData(null);
          setError(true);
        }
      } finally {
        if (controller === request) controller = null;
        if (!disposed) setLoading(false);
      }
    };
    void load();
    const tick = () => {
      if (!document.hidden) void load();
    };
    const timer = setInterval(tick, vietnamDataConfig.trading.pollMs);
    document.addEventListener('visibilitychange', tick);
    return () => {
      disposed = true;
      controller?.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [instrumentId, version]);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  return { data: data?.instrumentId === instrumentId ? data : null, loading, error, refresh };
}
export type StockTradingState = ReturnType<typeof useStockTrading>;
