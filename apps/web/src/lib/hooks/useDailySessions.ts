'use client';
import { useCallback, useEffect, useState } from 'react';
import type { Instrument } from '@project/config/instruments';
import { marketOverviewConfig as config } from '@project/config/market-overview';
import type { DailySessionsResponse } from '@project/contracts/domain';

export function useDailySessions(instrument: Instrument) {
  const [data, setData] = useState<DailySessionsResponse | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState<string | null>(null),
    [version, setVersion] = useState(0);
  useEffect(() => {
    if (!instrument.apiHistory) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }
    let disposed = false,
      controller: AbortController | null = null;
    setData(null);
    setError(null);
    setLoading(true);
    const load = async () => {
      if (controller || disposed) return;
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch(
          '/api/market/sessions?' + new URLSearchParams({ instrumentId: instrument.id }),
          { signal: request.signal, cache: 'no-store' },
        );
        if (!response.ok) throw new Error();
        const payload = (await response.json()) as DailySessionsResponse;
        if (payload.instrumentId !== instrument.id || payload.currency !== instrument.currency)
          throw new Error();
        if (!disposed) {
          setData(payload);
          setError(null);
        }
      } catch {
        if (!disposed && !request.signal.aborted) {
          setError('Chưa tải được lịch sử phiên. Hãy thử lại.');
          setData(null);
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
    const timer = setInterval(tick, config.historyRefreshMs);
    document.addEventListener('visibilitychange', tick);
    return () => {
      disposed = true;
      controller?.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [instrument.id, instrument.currency, instrument.apiHistory, version]);
  const current = data?.instrumentId === instrument.id ? data : null;
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  return { data: current, loading, error, refresh };
}
export type DailySessionsState = ReturnType<typeof useDailySessions>;
