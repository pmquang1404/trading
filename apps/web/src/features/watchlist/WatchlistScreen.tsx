'use client';
import Link from 'next/link';
import { useState } from 'react';
import { instruments, instrumentById } from '@project/config/instruments';
import { watchlistConfig } from '@project/config/watchlists';
import { useMarket } from '@/components/providers/MarketProvider';
import { PageHeading, QuoteTable, StatePanel } from '@/components/ui';
import { WatchlistPicker } from '@/components/market/WatchlistPicker';
import { useWatchlist } from '@/lib/hooks/useWatchlist';
export function WatchlistScreen() {
  const { snapshot } = useMarket(),
    watch = useWatchlist();
  const [name, setName] = useState(''),
    [rename, setRename] = useState(''),
    [query, setQuery] = useState(''),
    [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const disabled = !watch.ready || !!watch.error;
  const matches = instruments.filter(
    (i) =>
      !watch.ids.includes(i.id) &&
      `${i.symbol} ${i.name}`.toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi')),
  );
  const quotes = watch.ids.flatMap((id) => {
    const quote = snapshot?.quotes.find((q) => q.instrumentId === id);
    return quote ? [quote] : [];
  });
  return (
    <>
      <PageHeading
        title="Watchlist yêu thích"
        description="Tạo nhóm mã riêng, sắp xếp và mở chart nhanh. Danh sách lưu trên thiết bị này."
      />
      {watch.error && (
        <p className="state-warning" role="alert">
          {watch.error}
        </p>
      )}
      {watch.notice && (
        <p className="inline-note" role="status">
          {watch.notice}
        </p>
      )}
      {watch.data.trash && (
        <div className="sample-controls">
          <span>Danh sách vừa xóa: {watch.data.trash.list.name}</span>
          <button
            className="button"
            disabled={disabled}
            onClick={() => watch.dispatch({ type: 'restore' })}
          >
            Khôi phục danh sách vừa xóa
          </button>
        </div>
      )}
      <section className="panel">
        <div className="settings-body watchlist-management">
          <WatchlistPicker
            onSelect={() => {
              setRename('');
              setConfirmDelete(null);
            }}
          />
          <details className="watchlist-management-details">
            <summary>Quản lý danh sách</summary>
            <div className="watchlist-management-fields">
              <form
                className="inline-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (watch.dispatch({ type: 'create', id: crypto.randomUUID(), name }))
                    setName('');
                }}
              >
                <label className="field">
                  Tên danh sách mới
                  <input
                    value={name}
                    maxLength={watchlistConfig.maxNameLength}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: Crypto, Cổ phiếu VN"
                    required
                    disabled={disabled}
                  />
                </label>
                <button
                  className="button primary"
                  disabled={disabled || watch.lists.length >= watchlistConfig.maxLists}
                >
                  Tạo danh sách
                </button>
              </form>
              <form
                className="inline-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (watch.dispatch({ type: 'rename', id: watch.active.id, name: rename }))
                    setRename('');
                }}
              >
                <label className="field">
                  Đổi tên “{watch.active.name}”
                  <input
                    value={rename}
                    maxLength={watchlistConfig.maxNameLength}
                    onChange={(e) => setRename(e.target.value)}
                    placeholder={watch.active.name}
                    required
                    disabled={disabled}
                  />
                </label>
                <button className="button" disabled={disabled}>
                  Đổi tên
                </button>
              </form>
              {watch.active.id !== watchlistConfig.defaultId &&
                (confirmDelete === watch.active.id ? (
                  <div className="sample-controls" role="group" aria-label="Xác nhận xóa watchlist">
                    <span>
                      Xóa “{watch.active.name}” và {watch.ids.length} mã khỏi danh sách này?
                    </span>
                    <button
                      className="button"
                      onClick={() => {
                        watch.dispatch({ type: 'delete', id: watch.active.id });
                        setConfirmDelete(null);
                      }}
                    >
                      Xác nhận xóa danh sách
                    </button>
                    <button className="button" onClick={() => setConfirmDelete(null)}>
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    className="button"
                    disabled={disabled}
                    onClick={() => setConfirmDelete(watch.active.id)}
                  >
                    Xóa danh sách này
                  </button>
                ))}
            </div>
          </details>
        </div>
      </section>
      <div className="two-column section-gap">
        <section className="panel">
          <div className="panel-heading">
            <h2>{watch.active.name}</h2>
            <span>{watch.ids.length} mã</span>
          </div>
          {!watch.ready ? (
            <StatePanel
              title="Đang đọc watchlist"
              message="Đang đọc danh sách lưu trên thiết bị."
            />
          ) : watch.ids.length ? (
            <>
              <div className="settings-body ordered-assets">
                {watch.ids.map((id, index) => (
                  <div className="ordered-asset" key={id}>
                    <Link
                      className="symbol-button"
                      href={`/charts?${new URLSearchParams({ symbol: id, list: watch.active.id })}`}
                    >
                      <strong>{instrumentById(id)?.symbol || id}</strong>
                      <small>{instrumentById(id)?.name}</small>
                    </Link>
                    <div className="sample-controls">
                      <button
                        className="button small"
                        aria-label={`Đưa ${instrumentById(id)?.symbol} lên`}
                        disabled={disabled || index === 0}
                        onClick={() =>
                          watch.dispatch({
                            type: 'move',
                            id: watch.active.id,
                            instrumentId: id,
                            direction: -1,
                          })
                        }
                      >
                        Lên
                      </button>
                      <button
                        className="button small"
                        aria-label={`Đưa ${instrumentById(id)?.symbol} xuống`}
                        disabled={disabled || index === watch.ids.length - 1}
                        onClick={() =>
                          watch.dispatch({
                            type: 'move',
                            id: watch.active.id,
                            instrumentId: id,
                            direction: 1,
                          })
                        }
                      >
                        Xuống
                      </button>
                      <button
                        className="button small"
                        aria-label={`Bỏ ${instrumentById(id)?.symbol} khỏi ${watch.active.name}`}
                        disabled={disabled}
                        onClick={() => watch.toggle(id)}
                      >
                        Bỏ mã
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="settings-body">
                <Link
                  className="button primary"
                  href={`/charts?${new URLSearchParams({ symbol: watch.ids[0], list: watch.active.id })}`}
                >
                  Mở chart trong danh sách
                </Link>
              </div>
            </>
          ) : (
            <StatePanel
              title="Danh sách đang trống"
              message="Thêm mã từ ô tìm kiếm bên cạnh hoặc nút sao trên bảng giá."
            />
          )}
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2>Thêm mã vào {watch.active.name}</h2>
          </div>
          <div className="settings-body">
            <label className="field">
              Tìm mã hoặc tên tài sản
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="BTC, SSI, vàng…"
                disabled={disabled}
              />
            </label>
            <div className="asset-search-results">
              {matches.map((i) => (
                <button
                  className="asset-add"
                  key={i.id}
                  disabled={disabled}
                  onClick={() =>
                    watch.dispatch({ type: 'add', id: watch.active.id, instrumentIds: [i.id] })
                  }
                >
                  <span>
                    <strong>{i.symbol}</strong>
                    <small>
                      {i.name} · {i.currency === 'POINT' ? 'điểm' : i.priceUnit || i.currency}
                    </small>
                  </span>
                  <span>Thêm</span>
                </button>
              ))}
            </div>
            {!matches.length && <p>Không còn mã phù hợp để thêm.</p>}
          </div>
        </section>
      </div>
      {watch.ids.length > 0 && (
        <section className="panel section-gap">
          <div className="panel-heading">
            <h2>Giá trong {watch.active.name}</h2>
          </div>
          <QuoteTable quotes={quotes} watchlist={watch.ids} onToggle={watch.toggle} />
        </section>
      )}
      <p className="inline-note">
        Nút sao thêm/bỏ mã trong danh sách đang chọn. Watchlist không thay đổi vị thế hoặc giá vốn
        trong danh mục.
      </p>
    </>
  );
}
