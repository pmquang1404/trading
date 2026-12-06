'use client';
import { RefreshCw } from 'lucide-react';
import type { Instrument } from '@project/config/instruments';
import { marketOverviewConfig as config } from '@project/config/market-overview';
import type { DailySessionsState } from '@/lib/hooks/useDailySessions';
import { formatDate, formatDecimal, formatPercent } from '@/lib/domain/format';
export function RecentSessions({
  instrument,
  sessions,
}: {
  instrument: Instrument;
  sessions: DailySessionsState;
}) {
  const { data: current, loading, error, refresh } = sessions;
  const digits = config.priceDigits[instrument.currency] ?? 2;
  return (
    <section className="panel section-gap recent-sessions">
      <div className="panel-heading">
        <div>
          <h2>
            {config.recentSessions} phiên giao dịch gần nhất · {instrument.symbol}
          </h2>
          <small>
            Phiên đã đóng · mới nhất ở trên · giá{' '}
            {instrument.currency === 'POINT' ? 'điểm' : instrument.currency}
          </small>
        </div>
        <button
          className="icon-button"
          aria-label={`Cập nhật lịch sử phiên ${instrument.symbol}`}
          disabled={loading}
          onClick={refresh}
        >
          <RefreshCw size={17} />
        </button>
      </div>
      {loading && !current ? (
        <p className="panel-note" role="status">
          Đang tải lịch sử phiên…
        </p>
      ) : error || current?.status !== 'ok' ? (
        <p className="panel-note" role="status">
          {error || current?.message || 'Chưa có dữ liệu phiên.'}
        </p>
      ) : (
        <div
          className="table-wrap"
          role="region"
          aria-label={`Lịch sử giao dịch ${instrument.symbol}, cuộn ngang nếu cần`}
          tabIndex={0}
        >
          <table>
            <caption className="sr-only">
              Giá OHLC và khối lượng {current.rows.length} phiên đóng gần nhất
            </caption>
            <thead>
              <tr>
                <th scope="col">Ngày giao dịch</th>
                <th scope="col">Mở cửa</th>
                <th scope="col">Cao nhất</th>
                <th scope="col">Thấp nhất</th>
                <th scope="col">Đóng cửa</th>
                <th scope="col">Thay đổi</th>
                <th scope="col">
                  Khối lượng
                  {current.volumeUnit === 'share'
                    ? ' (CP)'
                    : current.volumeUnit === 'base'
                      ? ` (${instrument.baseAsset})`
                      : ' (tổng hợp)'}
                </th>
              </tr>
            </thead>
            <tbody>
              {current.rows.map((row) => (
                <tr key={row.time}>
                  <td>{formatDate(new Date(row.time * 1000).toISOString())}</td>
                  <td>{formatDecimal(row.open, digits)}</td>
                  <td>{formatDecimal(row.high, digits)}</td>
                  <td>{formatDecimal(row.low, digits)}</td>
                  <td>
                    <strong>{formatDecimal(row.close, digits)}</strong>
                  </td>
                  <td
                    className={
                      row.changePct === null || row.changePct === 0
                        ? ''
                        : row.changePct > 0
                          ? 'positive'
                          : 'negative'
                    }
                  >
                    {formatPercent(row.changePct)}
                  </td>
                  <td>{formatDecimal(row.volume, current.volumeUnit === 'base' ? 4 : 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {current?.status === 'ok' && (
        <p className="panel-note">
          Thay đổi so với giá đóng cửa phiên trước.{' '}
          {current.volumeUnit === 'source-aggregate'
            ? 'Khối lượng VNINDEX là số liệu tổng hợp.'
            : ''}
          {current.omittedBars > 0
            ? ` Có ${current.omittedBars} nến không hợp lệ đã bỏ qua; bảng lấy các phiên hợp lệ gần nhất.`
            : ''}
        </p>
      )}
    </section>
  );
}
