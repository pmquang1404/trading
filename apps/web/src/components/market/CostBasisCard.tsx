'use client';
import Link from 'next/link';
import type { CostBasis } from '@/lib/domain/chart-overlays';
import { formatDecimal } from '@/lib/domain/format';
export function CostBasisCard({
  basis,
  status,
  symbol,
  instrumentId,
  currency,
  apiHistory,
  apiView,
  error,
}: {
  basis: CostBasis | null;
  status: string;
  symbol: string;
  instrumentId: string;
  currency: string;
  apiHistory: boolean;
  apiView: boolean;
  error: string | null;
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>Giá vốn của tôi</h2>
      </div>
      <div className="settings-body">
        {error ? (
          <p className="state-warning">{error}</p>
        ) : status === 'loading' ? (
          <p>Đang đọc danh mục trên thiết bị…</p>
        ) : status === 'currency-mismatch' ? (
          <p className="state-warning">
            Vị thế không cùng đồng tiền với chart. Không quy đổi giá vốn ngầm định.
          </p>
        ) : basis ? (
          <>
            <strong className="cost-value">
              {formatDecimal(basis.averageCost, 8)} {currency}
            </strong>
            <p>
              {formatDecimal(basis.quantity, 8)} đơn vị {symbol} · tổng vốn{' '}
              {formatDecimal(basis.totalCost, 8)} {currency}.
            </p>
            <p>
              Giá vốn bình quân = tổng vốn còn lại / tổng số lượng. Đường ngang biểu diễn giá vốn
              hiện tại, không dựng lịch sử giao dịch.
            </p>
            {!apiHistory ? (
              <p>Mã này chưa hỗ trợ vẽ đường giá vốn.</p>
            ) : !apiView ? (
              <p>
                Chọn “Phân tích” để hiện đường giá vốn trên chart. Giá vốn vẫn nằm trên thiết bị của
                bạn.
              </p>
            ) : (
              <p>Đường “Giá vốn của tôi” có thể bật/tắt trong tùy chỉnh chart.</p>
            )}
          </>
        ) : (
          <p>Chưa có vị thế {symbol} trong danh mục. Nhập số dư đầu kỳ để xem giá vốn bình quân.</p>
        )}
        {['VND', 'USDT'].includes(currency) && (
          <Link
            className="button"
            href={`/portfolios/personal?symbol=${encodeURIComponent(instrumentId)}`}
          >
            Mở danh mục {symbol}
          </Link>
        )}
        <p className="small-text muted">Giá vốn chỉ lưu trên thiết bị của bạn.</p>
      </div>
    </section>
  );
}
