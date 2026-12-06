'use client';
import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { MarketSnapshot } from '@project/contracts/domain';
import { marketDataConfig } from '@project/config/market-data';
import { disconnectedSnapshot, snapshotExpired } from '@/lib/domain/snapshot-freshness';
type Context = {
  snapshot: MarketSnapshot | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};
const MarketContext = createContext<Context | null>(null);
export function MarketProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null),
    active = useRef(true);
  const refresh = useCallback(async () => {
    if (controller.current) return;
    const request = new AbortController();
    controller.current = request;
    try {
      const response = await fetch('/api/market', { signal: request.signal, cache: 'no-store' });
      if (!response.ok) throw new Error('Chưa nhận được dữ liệu từ máy chủ.');
      const data = (await response.json()) as MarketSnapshot;
      if (active.current && !request.signal.aborted) {
        // Consumers inside Suspense may still be hydrating when a cached API responds.
        startTransition(() => {
          setSnapshot(data);
          setError(null);
        });
      }
    } catch (cause) {
      if (!request.signal.aborted && active.current) {
        startTransition(() => {
          setError(cause instanceof Error ? cause.message : 'Lỗi kết nối.');
          setSnapshot((old) => (old ? disconnectedSnapshot(old) : null));
        });
      }
    } finally {
      if (controller.current === request) {
        if (active.current) startTransition(() => setLoading(false));
        controller.current = null;
      }
    }
  }, []);
  useEffect(() => {
    active.current = true;
    void refresh();
    const tick = () => {
      startTransition(() => {
        setSnapshot((old) => (old && snapshotExpired(old) ? disconnectedSnapshot(old) : old));
      });
      if (!document.hidden) void refresh();
    };
    const timer = setInterval(tick, marketDataConfig.clientPollMs);
    document.addEventListener('visibilitychange', tick);
    return () => {
      active.current = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
      controller.current?.abort();
      controller.current = null;
    };
  }, [refresh]);
  return (
    <MarketContext.Provider value={{ snapshot, loading, error, refresh }}>
      {children}
    </MarketContext.Provider>
  );
}
export function useMarket() {
  const value = useContext(MarketContext);
  if (!value) throw new Error('MarketProvider required');
  return value;
}
