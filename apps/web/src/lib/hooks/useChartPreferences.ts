'use client';
import { useEffect, useState } from 'react';
import { chartConfig } from '@project/config/chart';
import { chartPreferencesSchema, type ChartPreferences } from '@/lib/domain/chart-preferences';
export function useChartPreferences() {
  const [preferences, setPreferences] = useState<ChartPreferences>({ ...chartConfig.defaults }),
    [ready, setReady] = useState(false),
    [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem(chartConfig.storageKey);
        setPreferences(
          raw ? chartPreferencesSchema.parse(JSON.parse(raw)) : { ...chartConfig.defaults },
        );
        setError(null);
      } catch {
        setError('Không đọc được tùy chỉnh chart. Dữ liệu lưu chưa bị ghi đè.');
      }
      setReady(true);
    };
    const sync = (event: StorageEvent) => {
      if (event.key === chartConfig.storageKey || event.key === null) load();
    };
    load();
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  function update(patch: Partial<ChartPreferences>) {
    if (!ready || error) return;
    try {
      const saved = localStorage.getItem(chartConfig.storageKey);
      const current = saved
        ? chartPreferencesSchema.parse(JSON.parse(saved))
        : { ...chartConfig.defaults };
      const next = chartPreferencesSchema.parse({ ...current, ...patch });
      localStorage.setItem(chartConfig.storageKey, JSON.stringify(next));
      setPreferences(next);
    } catch {
      setError('Chưa lưu được tùy chỉnh chart trên thiết bị.');
    }
  }
  return { preferences, update, ready, error };
}
