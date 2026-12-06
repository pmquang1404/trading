'use client';
import { useStockTrading, type StockTradingState } from '@/lib/hooks/useStockTrading';
import { formatDecimal, formatPercent, formatTime } from '@/lib/domain/format';

/** Independent observation; do not combine these fields with the market Quote. */
export function StockTradingSummary({ instrumentId }: { instrumentId: string }) {
  return <StockTradingDetails instrumentId={instrumentId} state={useStockTrading(instrumentId)} />;
}

export function StockTradingDetails({
  instrumentId,
  state,
}: {
  instrumentId: string;
  state: StockTradingState;
}) {
  const { data, loading, error } = state;
  const current = data?.instrumentId === instrumentId ? data : null;
  const usable = current && ['ok', 'stale'].includes(current.status) ? current : null;
  return (
    <section
      className="panel market-session-overview stock-trading-summary"
      aria-label="Bản tin giao dịch gần nhất"
      aria-busy={loading}
    >
      <div className="market-session-heading">
        <h3>Giao dịch gần nhất</h3>
        <span>
          {loading ? 'Đang tải…' : usable?.status === 'stale' ? 'Bản tin cũ' : 'Có thể trễ'}
        </span>
      </div>
      {usable ? (
        <>
          <dl className="market-session-metrics">
            <div>
              <dt>Giá khớp (VND)</dt>
              <dd>{formatDecimal(usable.price, 0)}</dd>
              <small>
                {usable.changePct == null
                  ? 'Chưa có mức so sánh'
                  : `${formatPercent(usable.changePct)} so với tham chiếu`}
              </small>
            </div>
            <div>
              <dt>Khối lượng bản tin (CP)</dt>
              <dd>{formatDecimal(usable.volume, 0)}</dd>
              <small>Lũy kế phiên theo bản tin, khác khối lượng một nến</small>
            </div>
            <div>
              <dt>Mở cửa (VND)</dt>
              <dd>{formatDecimal(usable.open, 0)}</dd>
            </div>
            <div>
              <dt>Thấp nhất – Cao nhất (VND)</dt>
              <dd className="session-price-range">
                <span>{formatDecimal(usable.low, 0)}</span>
                <span>–</span>
                <span>{formatDecimal(usable.high, 0)}</span>
              </dd>
            </div>
          </dl>
          <p className="panel-note">
            {usable.asOf
              ? `Thời điểm bản tin: ${formatTime(usable.asOf)}`
              : 'Chưa xác nhận được thời điểm bản tin; khối lượng chưa được gán cho ngày hôm nay.'}
          </p>
        </>
      ) : (
        <p className="panel-note" role="status">
          {loading
            ? 'Đang lấy giá và khối lượng…'
            : error
              ? 'Chưa kết nối được dữ liệu giao dịch.'
              : current?.status === 'disabled'
                ? 'Dữ liệu giao dịch mở rộng chưa được bật.'
                : 'Chưa có bản tin giao dịch phù hợp.'}
        </p>
      )}
    </section>
  );
}

export function StockTradingStrip({
  instrumentId,
  state,
}: {
  instrumentId: string;
  state: StockTradingState;
}) {
  const current = state.data?.instrumentId === instrumentId ? state.data : null;
  if (!current || !['ok', 'stale'].includes(current.status)) return null;
  return (
    <div className="market-trading-strip" aria-label="Giá và khối lượng cùng bản tin">
      <div>
        <small>
          <span className="market-trading-long-label">Giá khớp · </span>VND
        </small>
        <strong>{formatDecimal(current.price, 0)}</strong>
        <span
          className={
            current.changePct == null ? 'muted' : current.changePct >= 0 ? 'positive' : 'negative'
          }
        >
          {current.changePct == null ? '—' : formatPercent(current.changePct)}{' '}
          <small className="market-trading-comparison">so với tham chiếu</small>
        </span>
      </div>
      <div>
        <small aria-label="Khối lượng bản tin, cổ phiếu">
          <span className="market-trading-long-label">Khối lượng bản tin</span>
          <span className="market-trading-short-label">KL</span> · CP
        </small>
        <strong>{formatDecimal(current.volume, 0)}</strong>
        <small>Lũy kế phiên theo bản tin</small>
      </div>
      <p className="market-trading-time">
        {current.status === 'stale' ? 'Bản tin cũ' : 'Có thể trễ'} ·{' '}
        {current.asOf ? formatTime(current.asOf) : 'Chưa xác nhận thời điểm bản tin'}
      </p>
    </div>
  );
}
