'use client';
import { Search, X, Plus } from 'lucide-react';
import { instrumentById } from '@project/config/instruments';
import { portfolioConfig, type PortfolioSort } from '@project/config/portfolio';
import type { PortfolioRow } from '@/lib/domain/portfolio-overview';
import { formatMoney, formatDecimalPercent } from '@/lib/domain/format';
import { marketPriceState } from '@/lib/domain/market-presentation';
import Decimal from 'decimal.js';
export function PortfolioPositionList({
  rows,
  currentId,
  query,
  sort,
  currency,
  onQuery,
  onSort,
  onSelect,
  onAdd,
  disabled,
}: {
  rows: PortfolioRow[];
  currentId?: string;
  query: string;
  sort: PortfolioSort;
  currency: string;
  onQuery: (q: string) => void;
  onSort: (s: PortfolioSort) => void;
  onSelect: (id: string) => void;
  onAdd: () => void;
  disabled: boolean;
}) {
  return (
    <section className="portfolio-position-list" aria-label="Tài sản trong danh mục">
      <div className="portfolio-list-controls">
        <label className="portfolio-position-search">
          <Search size={16} aria-hidden />
          <span className="sr-only">Tìm tài sản trong danh mục</span>
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Tìm tài sản…"
          />
          {query && (
            <button
              className="icon-button"
              aria-label="Xóa tìm tài sản"
              onClick={() => onQuery('')}
            >
              <X size={14} />
            </button>
          )}
        </label>
        <label className="field">
          <span className="sr-only">Sắp xếp tài sản</span>
          <select value={sort} onChange={(e) => onSort(e.target.value as PortfolioSort)}>
            {portfolioConfig.sortOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <div className="portfolio-list-columns">
          <span>Tài sản · {rows.length}</span>
          <span>Giá trị / Lãi lỗ</span>
        </div>
      </div>
      <div className="portfolio-position-rows">
        {rows.map((row) => {
          const i = instrumentById(row.position.instrumentId),
            tone =
              row.pnl === null
                ? 'muted'
                : new Decimal(row.pnl).isNegative()
                  ? 'negative'
                  : 'positive';
          return (
            <button
              key={row.position.instrumentId}
              className={`portfolio-position-row ${currentId === row.position.instrumentId ? 'selected' : ''}`}
              aria-pressed={currentId === row.position.instrumentId}
              onClick={() => onSelect(row.position.instrumentId)}
            >
              <span>
                <strong>{i?.symbol || row.position.instrumentId}</strong>
                <small>{i?.name || 'Tài sản chưa có thông tin'}</small>
              </span>
              <span>
                <strong>{formatMoney(row.value, currency)}</strong>
                <small className={tone}>{formatDecimalPercent(row.pnlPercent, true)}</small>
                <small>{marketPriceState(row.quote)}</small>
              </span>
            </button>
          );
        })}
        {!rows.length && (
          <p className="portfolio-list-empty" role="status">
            Không tìm thấy tài sản. Thử tìm mã khác hoặc xóa ô tìm kiếm.
          </p>
        )}
      </div>
      <button className="button portfolio-add-list" disabled={disabled} onClick={onAdd}>
        <Plus size={16} aria-hidden />
        Thêm tài sản
      </button>
    </section>
  );
}
