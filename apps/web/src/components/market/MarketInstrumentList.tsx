'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { Search, Star, X, ChevronRight, ChevronDown } from 'lucide-react';
import { instrumentById, type Instrument } from '@project/config/instruments';
import { marketOverviewConfig as config } from '@project/config/market-overview';
import { useMarket } from '@/components/providers/MarketProvider';
import { useWatchlist } from '@/lib/hooks/useWatchlist';
import { formatDecimal, formatPercent } from '@/lib/domain/format';
import {
  shortMarketSymbol,
  marketPriceState,
  marketInstrumentRoute,
  marketChangeTone,
} from '@/lib/domain/market-presentation';
import { WatchlistPicker } from './WatchlistPicker';

export function MarketInstrumentList({
  universe,
  currentId,
  onNavigate,
}: {
  universe: Instrument[];
  currentId: string;
  onNavigate?: () => void;
}) {
  const watch = useWatchlist(),
    { snapshot } = useMarket();
  const [tab, setTab] = useState<'market' | 'favorites'>('market');
  const [query, setQuery] = useState('');
  const items =
    tab === 'market' ? universe : watch.ids.map(instrumentById).filter((i): i is Instrument => !!i);
  const results = items.filter((i) =>
    `${i.symbol} ${i.name}`.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi')),
  );
  return (
    <aside className="panel market-instrument-list" aria-label="Chọn mã theo dõi">
      <div className="market-list-tabs" aria-label="Phạm vi danh sách">
        {(['market', 'favorites'] as const).map((value) => (
          <button
            key={value}
            className={tab === value ? 'active' : ''}
            aria-pressed={tab === value}
            onClick={() => {
              setTab(value);
              setQuery('');
            }}
          >
            {value === 'market' ? (
              'Danh sách mã'
            ) : (
              <>
                <Star size={14} aria-hidden />
                Yêu thích
              </>
            )}
          </button>
        ))}
      </div>
      <div className="market-list-tools">
        {tab === 'favorites' && <WatchlistPicker />}
        <label className="market-list-search">
          <Search size={16} aria-hidden />
          <span className="sr-only">Tìm mã hoặc tên trong danh sách</span>
          <input
            placeholder="Tìm mã hoặc tên…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button className="icon-button" aria-label="Xóa tìm mã" onClick={() => setQuery('')}>
              <X size={14} />
            </button>
          )}
        </label>
        <div className="market-list-columns">
          <span>Mã · {results.length} mã</span>
          <span>Giá / Biến động</span>
        </div>
      </div>
      <nav
        className="market-instrument-rows"
        aria-label={tab === 'market' ? 'Các mã đang theo dõi' : watch.active.name}
      >
        {results.map((i) => {
          const quote = snapshot?.quotes.find((q) => q.instrumentId === i.id);
          return (
            <div key={i.id} className={`market-list-row ${i.id === currentId ? 'selected' : ''}`}>
              <Link
                href={marketInstrumentRoute(i)}
                onClick={onNavigate}
                aria-current={i.id === currentId ? 'page' : undefined}
              >
                <span>
                  <strong>{shortMarketSymbol(i)}</strong>
                  <small>{i.name}</small>
                </span>
                <span>
                  <strong>
                    {formatDecimal(quote?.price, config.priceDigits[i.currency] ?? 2)}
                  </strong>
                  <small className={marketChangeTone(quote?.changePct)}>
                    {config.referenceCharts[i.id]?.quoteMessage && !quote?.price
                      ? 'Xem US30 CFD'
                      : i.chartOnly
                        ? 'Xem biểu đồ'
                        : quote?.changePct == null || quote.freshness === 'STALE'
                          ? marketPriceState(quote)
                          : formatPercent(quote.changePct) +
                            (quote.changePeriod === '24h' ? ' · 24h' : ' · kỳ trước')}
                  </small>
                  {(tab === 'favorites' || i.market === 'global' || i.market === 'stocks-vn') && (
                    <small>{i.currency === 'POINT' ? 'điểm' : i.priceUnit || i.currency}</small>
                  )}
                </span>
              </Link>
              <button
                className={`star-button ${watch.ids.includes(i.id) ? 'saved' : ''}`}
                aria-label={`${watch.ids.includes(i.id) ? 'Bỏ' : 'Thêm'} ${i.symbol} ${watch.ids.includes(i.id) ? 'khỏi' : 'vào'} ${watch.active.name}`}
                aria-pressed={watch.ids.includes(i.id)}
                disabled={!watch.ready || !!watch.error}
                onClick={() => watch.toggle(i.id)}
              >
                <Star size={16} fill={watch.ids.includes(i.id) ? 'currentColor' : 'none'} />
              </button>
            </div>
          );
        })}
        {!results.length && (
          <div className="market-favorites-empty" role="status">
            <strong>{query ? 'Không tìm thấy mã phù hợp' : 'Chưa có mã yêu thích'}</strong>
            <p>
              {query ? 'Thử mã khác hoặc xóa ô tìm kiếm.' : 'Bấm sao cạnh mã để lưu vào danh sách.'}
            </p>
          </div>
        )}
      </nav>
      <Link className="market-manage-link" href="/watchlists/personal">
        Quản lý danh sách
        <ChevronRight size={16} aria-hidden />
      </Link>
      {watch.error && <p className="panel-note state-warning">{watch.error}</p>}
      {watch.notice && (
        <p className="panel-note" role="status">
          {watch.notice}
        </p>
      )}
    </aside>
  );
}

export function MarketInstrumentPicker({
  universe,
  current,
}: {
  universe: Instrument[];
  current: Instrument;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const close = () => dialog.current?.close();
  return (
    <div className="market-asset-picker">
      <div className="market-desktop-picker">
        <MarketInstrumentList universe={universe} currentId={current.id} />
      </div>
      <button
        className="market-mobile-picker"
        ref={trigger}
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
      >
        <span>
          <small>Đang xem</small>
          <strong>
            {shortMarketSymbol(current)} · {current.name}
          </strong>
        </span>
        <span>
          Đổi mã
          <ChevronDown size={16} aria-hidden />
        </span>
      </button>
      <dialog
        className="market-picker-dialog"
        ref={dialog}
        aria-label="Chọn mã thị trường"
        onClose={() => trigger.current?.focus()}
        onClick={(event) => {
          if (event.target === dialog.current) close();
        }}
      >
        <div className="dialog-title">
          <h2>Chọn mã</h2>
          <button className="icon-button" aria-label="Đóng chọn mã" onClick={close}>
            <X size={18} />
          </button>
        </div>
        <nav className="market-picker-groups" aria-label="Chọn thị trường trong hộp chọn mã">
          {config.marketOrder.map((id) => (
            <Link
              key={id}
              href={'/market?' + new URLSearchParams({ market: id })}
              aria-current={current.market === id ? 'page' : undefined}
              onClick={close}
            >
              {config.marketLabels[id]}
            </Link>
          ))}
        </nav>
        <MarketInstrumentList universe={universe} currentId={current.id} onNavigate={close} />
      </dialog>
    </div>
  );
}
