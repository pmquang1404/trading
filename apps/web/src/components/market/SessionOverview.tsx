'use client';
import type { Instrument } from '@project/config/instruments';
import { marketOverviewConfig as config } from '@project/config/market-overview';
import type { DailySessionsState } from '@/lib/hooks/useDailySessions';
import { formatDate, formatDecimal, formatPercent } from '@/lib/domain/format';

/** Last completed session, deliberately separate from the latest quote and chart range. */
export function SessionOverview({
  instrument,
  sessions,
}: {
  instrument: Instrument;
  sessions: DailySessionsState;
}) {
  if (!instrument.apiHistory) return null;
  const { data, loading, error } = sessions;
  const row = data?.status === 'ok' ? data.rows[0] : null;
  const digits = config.priceDigits[instrument.currency] ?? 2;
  const unit =
    data?.volumeUnit || (instrument.kind === 'index' ? 'source-aggregate' : instrument.volumeUnit);
  const volumeUnit =
    unit === 'share' ? 'CP' : data?.volumeUnit === 'base' ? instrument.baseAsset : 'tổng hợp';
  return (
    <section
      className="market-session-overview"
      aria-label="Tóm tắt phiên giao dịch đã đóng"
      aria-busy={loading}
    >
      <div className="market-session-heading">
        <h3>Phiên gần nhất đã đóng</h3>
        <span>
          {row
            ? formatDate(new Date(row.time * 1000).toISOString())
            : loading
              ? 'Đang tải…'
              : 'Chưa có dữ liệu phiên'}
        </span>
      </div>
      <dl className="market-session-metrics">
        <div>
          <dt>Đóng cửa</dt>
          <dd>{formatDecimal(row?.close, digits)}</dd>
          <small
            className={
              row?.changePct == null || row.changePct === 0
                ? 'muted'
                : row.changePct > 0
                  ? 'positive'
                  : 'negative'
            }
          >
            {row?.changePct == null
              ? 'Chưa có mức so sánh'
              : `${formatPercent(row.changePct)} so với phiên trước`}
          </small>
        </div>
        <div>
          <dt>Mở cửa</dt>
          <dd>{formatDecimal(row?.open, digits)}</dd>
          <small>{instrument.currency === 'POINT' ? 'điểm' : instrument.currency}</small>
        </div>
        <div>
          <dt>Thấp nhất – Cao nhất</dt>
          <dd className="session-price-range">
            <span>{formatDecimal(row?.low, digits)}</span>
            <span>– {formatDecimal(row?.high, digits)}</span>
          </dd>
        </div>
        <div>
          <dt>Khối lượng ({volumeUnit})</dt>
          <dd>{formatDecimal(row?.volume, data?.volumeUnit === 'base' ? 4 : 0)}</dd>
        </div>
      </dl>
      {error && (
        <p className="panel-note" role="status">
          Chưa tải được thông tin phiên. Bạn có thể thử lại ở bảng lịch sử bên dưới.
        </p>
      )}
    </section>
  );
}
