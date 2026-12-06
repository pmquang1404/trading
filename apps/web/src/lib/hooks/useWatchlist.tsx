'use client';
import { ZodError } from 'zod';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { watchlistConfig as config } from '@project/config/watchlists';
import {
  changeWatchlists,
  emptyWatchlists,
  readWatchlists,
  type WatchlistAction,
  type WatchlistData,
} from '@/lib/domain/watchlists';
function useWatchlistStore() {
  const [data, setData] = useState<WatchlistData>(emptyWatchlists),
    [ready, setReady] = useState(false),
    [error, setError] = useState<string | null>(null),
    [notice, setNotice] = useState('');
  const blocked = useRef(false),
    mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    function load() {
      try {
        const raw = localStorage.getItem(config.storageKey),
          legacy = localStorage.getItem(config.legacyStorageKey);
        const parsed = readWatchlists(raw, legacy);
        if (raw === null && legacy !== null) {
          localStorage.setItem(config.storageKey, JSON.stringify(parsed));
          setNotice('Đã chuyển watchlist cũ sang Yêu thích; dữ liệu cũ vẫn được giữ.');
        }
        blocked.current = false;
        setData(parsed);
        setError(null);
      } catch {
        blocked.current = true;
        setError('Không đọc được watchlist trên thiết bị. Dữ liệu cũ chưa bị ghi đè.');
      }
      setReady(true);
    }
    const sync = (event: StorageEvent) => {
      if (event.key === config.storageKey || event.key === null) load();
    };
    load();
    window.addEventListener('storage', sync);
    return () => {
      mounted.current = false;
      window.removeEventListener('storage', sync);
    };
  }, []);
  function dispatch(action: WatchlistAction) {
    if (!ready || blocked.current || !mounted.current) return false;
    try {
      // Read the latest stored document, so rapid actions and other tabs do not use stale React state.
      const current = readWatchlists(
        localStorage.getItem(config.storageKey),
        localStorage.getItem(config.legacyStorageKey),
      );
      const next = changeWatchlists(current, action);
      localStorage.setItem(config.storageKey, JSON.stringify(next));
      setData(next);
      setNotice('');
      return true;
    } catch (cause) {
      setNotice(
        cause instanceof ZodError
          ? cause.issues[0]?.message || 'Danh sách chưa hợp lệ.'
          : cause instanceof Error
            ? cause.message
            : 'Chưa lưu được danh sách.',
      );
      return false;
    }
  }
  const active = data.lists.find((item) => item.id === data.activeId)!;
  return {
    data,
    lists: data.lists,
    active,
    ids: active.instrumentIds,
    ready,
    error,
    notice,
    dispatch,
    select: (id: string) => dispatch({ type: 'select', id }),
    toggle: (instrumentId: string) => dispatch({ type: 'toggle', id: data.activeId, instrumentId }),
  };
}
type Store = ReturnType<typeof useWatchlistStore>;
const Context = createContext<Store | null>(null);
export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const store = useWatchlistStore();
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function useWatchlist() {
  const store = useContext(Context);
  if (!store) throw new Error('WatchlistProvider required');
  return store;
}
