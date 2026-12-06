'use client';
import { useWatchlist } from '@/lib/hooks/useWatchlist';
export function WatchlistPicker({ onSelect }: { onSelect?: (id: string) => void }) {
  const watch = useWatchlist();
  return (
    <label className="field watchlist-picker">
      Danh sách đang chọn
      <select
        value={watch.data.activeId}
        disabled={!watch.ready || !!watch.error}
        onChange={(event) => {
          if (watch.select(event.target.value)) onSelect?.(event.target.value);
        }}
      >
        {watch.lists.map((list) => (
          <option key={list.id} value={list.id}>
            {list.name} ({list.instrumentIds.length})
          </option>
        ))}
      </select>
    </label>
  );
}
