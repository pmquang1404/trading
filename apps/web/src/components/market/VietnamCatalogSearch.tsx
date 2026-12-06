'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { VietnamCatalogResponse, VietnamStock } from '@project/contracts/domain';
import { vietnamDataConfig } from '@project/config/vietnam-data';
import { StockTradingSummary } from './StockTradingSummary';

export function VietnamCatalogSearch({
  query,
  onNavigate,
}: {
  query: string;
  onNavigate: () => void;
}) {
  const [result, setResult] = useState<VietnamCatalogResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<VietnamStock | null>(null);
  useEffect(() => {
    setSelected(null);
    setResult(null);
    setError(false);
    if (!query.trim()) {
      setLoading(false);
      return;
    }
    let disposed = false;
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          '/api/instruments?' +
            new URLSearchParams({
              query: query.trim(),
              limit: String(vietnamDataConfig.catalog.searchLimit),
            }),
          { signal: controller.signal, cache: 'no-store' },
        );
        if (!response.ok) throw new Error();
        const payload = (await response.json()) as VietnamCatalogResponse;
        if (!disposed) setResult(payload);
      } catch {
        if (!disposed && !controller.signal.aborted) setError(true);
      } finally {
        if (!disposed) setLoading(false);
      }
    }, vietnamDataConfig.catalog.debounceMs);
    return () => {
      disposed = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);
  return (
    <section className="catalog-search" aria-label="Tra cứu cổ phiếu Việt Nam">
      <h3>Tra cứu cổ phiếu Việt Nam</h3>
      <p className="dialog-note" role="status">
        {!query.trim()
          ? 'Nhập mã hoặc tên để tìm trên HOSE, HNX và UPCOM.'
          : loading
            ? 'Đang tra cứu danh mục…'
            : error || result?.status === 'unavailable'
              ? 'Chưa tải được danh mục mở rộng.'
              : result?.status === 'disabled'
                ? 'Tra cứu danh mục mở rộng chưa được bật.'
                : `${result?.total ?? 0} cổ phiếu phù hợp${(result?.total ?? 0) > vietnamDataConfig.catalog.searchLimit ? ` · hiển thị ${vietnamDataConfig.catalog.searchLimit} kết quả đầu` : ''}`}
      </p>
      {result?.status === 'ok' &&
        result.items.map((item) => (
          <button
            key={item.id}
            className="search-result"
            aria-expanded={selected?.id === item.id}
            onClick={() => setSelected(selected?.id === item.id ? null : item)}
          >
            <span>
              <strong>{item.symbol}</strong>
              <small>{item.name}</small>
            </span>
            <small>{item.exchange} · Xem thông tin</small>
          </button>
        ))}
      {selected && (
        <div className="catalog-stock-detail">
          <h3>
            {selected.symbol} · {selected.name}
          </h3>
          <p className="dialog-note">
            {selected.exchange} ·{' '}
            {selected.listedDate ? `Niêm yết: ${selected.listedDate}` : 'Chưa có ngày niêm yết'} ·
            Trạng thái giao dịch cần kiểm tra theo phiên
          </p>
          <StockTradingSummary key={selected.id} instrumentId={selected.id} />
          {selected.chartSupported ? (
            <Link
              className="button"
              href={'/charts?' + new URLSearchParams({ symbol: selected.id })}
              onClick={onNavigate}
            >
              Mở biểu đồ kỹ thuật
            </Link>
          ) : (
            <p className="dialog-note">
              Mã đã có trong danh mục tra cứu; biểu đồ và danh sách yêu thích hiện hỗ trợ các mã đã
              cấu hình.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
