'use client';
import { useEffect, useState } from 'react';
import type { CandleResponse } from '@project/contracts/domain';
import { marketDataConfig, type ChartInterval } from '@project/config/market-data';
import { instrumentById } from '@project/config/instruments';
export function useCandles(instrumentId: string, interval: ChartInterval) {
  const [data, setData] = useState<CandleResponse | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let disposed = false,
      controller: AbortController | null = null;
    setData(null);
    setLoading(true);
    setError(null);
    const load = async () => {
      if (controller) return;
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch(
          `/api/market/candles?${new URLSearchParams({ instrumentId, interval })}`,
          { signal: request.signal, cache: 'no-store' },
        );
        if (!response.ok) throw new Error('Mã hoặc khung thời gian chưa được hỗ trợ.');
        const payload = (await response.json()) as CandleResponse;
        if (!disposed && !request.signal.aborted) {
          setData((old) =>
            old &&
            JSON.stringify(old.candles) === JSON.stringify(payload.candles) &&
            old.status === payload.status &&
            old.source === payload.source
              ? { ...payload, candles: old.candles }
              : payload,
          );
          setError(null);
        }
      } catch (cause) {
        if (!disposed && !request.signal.aborted) {
          setError(cause instanceof Error ? cause.message : 'Lỗi tải nến.');
          setData(null);
        }
      } finally {
        if (controller === request) controller = null;
        if (!disposed) setLoading(false);
      }
    };
    void load();
    const polling = instrumentById(instrumentId)?.provider === marketDataConfig.dnse.id;
    const tick = () => {
      if (!document.hidden) void load();
    };
    const timer = polling ? setInterval(tick, marketDataConfig.dnse.pollMs) : null;
    if (polling) document.addEventListener('visibilitychange', tick);
    return () => {
      disposed = true;
      controller?.abort();
      if (timer) clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [instrumentId, interval]);
  return { data, loading, error };
}
