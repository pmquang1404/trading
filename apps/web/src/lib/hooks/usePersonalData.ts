'use client';
import { useEffect, useState } from 'react';
import { appConfig } from '@project/config/app';
import { personalDataSchema, type PersonalData } from '@/lib/domain/validation';
const empty = (): PersonalData => ({ version: 2, positions: [], cash: { VND: '0', USDT: '0' } });
export function usePersonalData() {
  const [data, setData] = useState<PersonalData>(empty),
    [ready, setReady] = useState(false),
    [error, setError] = useState<string | null>(null);
  useEffect(() => {
    function load() {
      try {
        const saved = localStorage.getItem(appConfig.storageKey);
        setData(saved ? personalDataSchema.parse(JSON.parse(saved)) : empty());
        setError(null);
      } catch {
        setError('Không đọc được dữ liệu danh mục trên thiết bị. Dữ liệu cũ chưa bị ghi đè.');
      }
      setReady(true);
    }
    const storage = (event: StorageEvent) => {
      if (event.key === appConfig.storageKey || event.key === null) load();
    };
    load();
    window.addEventListener('storage', storage);
    window.addEventListener('song:personal-data', load);
    return () => {
      window.removeEventListener('storage', storage);
      window.removeEventListener('song:personal-data', load);
    };
  }, []);
  function update(next: PersonalData) {
    if (!ready || error) return;
    try {
      const saved = localStorage.getItem(appConfig.storageKey);
      if (saved) personalDataSchema.parse(JSON.parse(saved));
      const validated = personalDataSchema.parse(next);
      localStorage.setItem(appConfig.storageKey, JSON.stringify(validated));
      setData(validated);
      window.dispatchEvent(new Event('song:personal-data'));
      return true;
    } catch {
      setError(
        'Chưa lưu được danh mục trên thiết bị. Kiểm tra cấu trúc, dung lượng hoặc quyền lưu trữ.',
      );
      return false;
    }
  }
  return { data, update, ready, error };
}
