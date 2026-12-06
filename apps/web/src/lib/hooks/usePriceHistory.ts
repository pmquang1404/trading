'use client';
import { useCallback, useEffect, useState } from 'react';
import type { PriceHistoryResponse } from '@project/contracts/domain';
import { marketOverviewConfig as config } from '@project/config/market-overview';
const cache = new Map<string, { at: number; payload: PriceHistoryResponse }>();
export function usePriceHistory(id: string) {
  const [data, setData] = useState<PriceHistoryResponse | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState<string | null>(null),
    [version, setVersion] = useState(0);
  const refresh = useCallback(() => {
    cache.delete(id);
    setVersion((v) => v + 1);
  }, [id]);
  useEffect(() => {
    let disposed = false,
      controller: AbortController | null = null;
    setData(null);
    setLoading(true);
    setError(null);
    const load = async () => {
      if (controller) return;
      const cached = cache.get(id);
      if (cached && Date.now() - cached.at < config.historyClientTtlMs) {
        setData(cached.payload);
        setLoading(false);
        return;
      }
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch(
          '/api/market/history?' + new URLSearchParams({ instrumentId: id }),
          { signal: request.signal, cache: 'no-store' },
        );
        if (!response.ok) throw new Error('Chưa tải được lịch sử giá.');
        const payload = (await response.json()) as PriceHistoryResponse;
        if (payload.instrumentId !== id) throw new Error('Dữ liệu không khớp mã đang xem.');
        if (!disposed) {
          setData(payload);
          setError(null);
          if (payload.status === 'ok') cache.set(id, { at: Date.now(), payload });
        }
      } catch {
        if (!disposed && !request.signal.aborted) {
          setError('Chưa tải được lịch sử giá. Hãy thử lại sau.');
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
  }, [id, version]);
  return { data: data?.instrumentId === id ? data : null, loading, error, refresh };
}
