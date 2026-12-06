'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Search, Star, X } from 'lucide-react';
import {
  chartGroups,
  chartGroupItems,
  chartGroupForInstrument,
  chartRoute,
} from '@project/config/chart-groups';
import { instrumentById, type Instrument } from '@project/config/instruments';
import { useWatchlist } from '@/lib/hooks/useWatchlist';
import { WatchlistPicker } from './WatchlistPicker';
import { useRouter, useSearchParams } from 'next/navigation';

export function ChartExplorer({
  instrumentId,
  onNavigate,
}: {
  instrumentId: string;
  onNavigate?: () => void;
}) {
  const watch = useWatchlist(),
    router = useRouter(),
    params = useSearchParams();
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState(params.get('group') === 'favorites');
  const group = chartGroupForInstrument(instrumentId) || chartGroups[0];
  useEffect(() => {
    setFavorites(params.get('group') === 'favorites');
    setQuery('');
  }, [instrumentId, params.get('group')]);
  const items = favorites
    ? watch.ids.map(instrumentById).filter((i): i is Instrument => !!i)
    : chartGroupItems(group.id);
  const normalizedQuery = query.trim().toLocaleLowerCase('vi');
  const results = items.filter((i) =>
    `${i.name} ${i.symbol}`.toLocaleLowerCase('vi').includes(normalizedQuery),
  );
  const title = favorites ? watch.active.name : group.title;
  return (
    <div className="explorer-content">
      <div className="explorer-controls">
        <div className="explorer-heading">
          <h2>Chọn thị trường</h2>
        </div>
        <nav className="explorer-markets" aria-label="Thị trường biểu đồ">
          {chartGroups.map((item) => (
            <Link
              key={item.id}
              href={chartRoute(
                item.id === group.id ? instrumentId : item.defaultSymbol,
                watch.active.id,
                item.id,
              )}
              className={!favorites && group.id === item.id ? 'active' : ''}
              aria-current={!favorites && group.id === item.id ? 'page' : undefined}
              onClick={() => {
                setFavorites(false);
                setQuery('');
              }}
            >
              {item.label}
            </Link>
          ))}
          <button
            className={favorites ? 'active' : ''}
            aria-pressed={favorites}
            onClick={() => {
              setFavorites(true);
              setQuery('');
            }}
          >
            <Star size={14} aria-hidden />
            Yêu thích
          </button>
        </nav>
        <label className="explorer-search">
          <Search size={16} aria-hidden />
          <span className="sr-only">Tìm mã trong {title}</span>
          <input
            placeholder={`Tìm trong ${favorites ? 'yêu thích' : group.label}…`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button className="icon-button" aria-label="Xóa tìm kiếm" onClick={() => setQuery('')}>
              <X size={14} />
            </button>
          )}
        </label>
        {favorites && (
          <div className="explorer-watchlist-controls">
            <WatchlistPicker
              onSelect={(list) => {
                const first = watch.lists.find((l) => l.id === list)?.instrumentIds[0];
                if (first) {
                  router.push(chartRoute(first, list, 'favorites'));
                  onNavigate?.();
                }
              }}
            />
            <Link href="/watchlists/personal" className="panel-link" onClick={onNavigate}>
              Quản lý danh sách
            </Link>
          </div>
        )}
        {watch.error && <p className="state-warning">{watch.error}</p>}
        {watch.notice && (
          <p role="status" className="panel-note">
            {watch.notice}
          </p>
        )}
        <div className="explorer-list-heading">
          <h3>{title}</h3>
          <span>{results.length} mã</span>
        </div>
      </div>
      <nav className="explorer-results" aria-label={`Mã trong ${title}`}>
        {results.map((i) => (
          <div className={`explorer-row ${i.id === instrumentId ? 'selected' : ''}`} key={i.id}>
            <Link
              href={chartRoute(i.id, watch.active.id, favorites ? 'favorites' : group.id)}
              aria-current={i.id === instrumentId ? 'page' : undefined}
              onClick={onNavigate}
            >
              <strong>{i.symbol}</strong>
              <small>{i.name}</small>
            </Link>
            <button
              className={`icon-button ${watch.ids.includes(i.id) ? 'accent' : ''}`}
              aria-label={`${watch.ids.includes(i.id) ? 'Bỏ' : 'Thêm'} ${i.symbol} ${watch.ids.includes(i.id) ? 'khỏi' : 'vào'} ${watch.active.name}`}
              aria-pressed={watch.ids.includes(i.id)}
              disabled={!watch.ready || !!watch.error}
              onClick={() => watch.toggle(i.id)}
            >
              <Star size={16} fill={watch.ids.includes(i.id) ? 'currentColor' : 'none'} />
            </button>
          </div>
        ))}
        {!results.length && (
          <p className="panel-note" role="status">
            {normalizedQuery
              ? 'Không tìm thấy mã phù hợp trong nhóm này.'
              : favorites
                ? 'Chưa có mã yêu thích. Bấm sao cạnh mã để thêm vào danh sách.'
                : 'Chưa có mã trong nhóm này.'}
          </p>
        )}
      </nav>
    </div>
  );
}
