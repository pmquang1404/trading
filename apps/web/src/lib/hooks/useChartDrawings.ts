'use client';
import { useEffect, useState, useMemo } from 'react';
import { chartToolsConfig } from '@project/config/chart-tools';
import {
  chartToolsSchema,
  type ChartDrawing,
  type ChartToolsDocument,
} from '@/lib/domain/chart-tools';
export function useChartDrawings(instrumentId: string, interval: string) {
  const [data, setData] = useState<ChartToolsDocument>({ version: 1, items: [] }),
    [ready, setReady] = useState(false),
    [error, setError] = useState<string | null>(null),
    [notice, setNotice] = useState<string | null>(null),
    [undo, setUndo] = useState<ChartDrawing | null>(null);
  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem(chartToolsConfig.storageKey);
        setData(raw ? chartToolsSchema.parse(JSON.parse(raw)) : { version: 1, items: [] });
        setError(null);
      } catch {
        setError('Không đọc được bản vẽ. Bản lưu cũ chưa bị ghi đè.');
      }
      setReady(true);
    };
    const sync = (e: StorageEvent) => {
      if (e.key === chartToolsConfig.storageKey || e.key === null) {
        load();
        setUndo(null);
      }
    };
    load();
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  function change(action: (old: ChartToolsDocument) => ChartToolsDocument) {
    if (!ready || error) return false;
    try {
      const raw = localStorage.getItem(chartToolsConfig.storageKey),
        old = raw ? chartToolsSchema.parse(JSON.parse(raw)) : { version: 1 as const, items: [] };
      const next = chartToolsSchema.parse(action(old));
      localStorage.setItem(chartToolsConfig.storageKey, JSON.stringify(next));
      setData(next);
      setNotice(null);
      return true;
    } catch {
      setNotice('Chưa lưu được bản vẽ. Kiểm tra giới hạn hoặc bộ nhớ thiết bị.');
      return false;
    }
  }
  function add(item: ChartDrawing) {
    const result = change((old) => ({ ...old, items: [...old.items, item] }));
    if (result) setUndo(null);
    return result;
  }
  function removeLast() {
    let removed: ChartDrawing | undefined;
    const result = change((old) => {
      removed = [...old.items]
        .reverse()
        .find((i) => i.instrumentId === instrumentId && i.interval === interval);
      return { ...old, items: old.items.filter((i) => i.id !== removed?.id) };
    });
    if (result && removed) setUndo(removed);
  }
  function restore() {
    if (undo && change((old) => ({ ...old, items: [...old.items, undo] }))) setUndo(null);
  }
  const items = useMemo(
    () => data.items.filter((i) => i.instrumentId === instrumentId && i.interval === interval),
    [data, instrumentId, interval],
  );
  return {
    items,
    ready,
    error,
    notice,
    add,
    removeLast,
    restore,
    canRestore: !!undo && undo.instrumentId === instrumentId && undo.interval === interval,
  };
}
