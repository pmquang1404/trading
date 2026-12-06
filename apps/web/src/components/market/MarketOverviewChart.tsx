'use client';
import { useMemo, useState } from 'react';
import type { Instrument } from '@project/config/instruments';
import { marketOverviewConfig as config } from '@project/config/market-overview';
import { usePriceHistory } from '@/lib/hooks/usePriceHistory';
import { overviewRange, overviewSummary } from '@/lib/domain/market-overview';
import { formatDate, formatDecimal, formatPercent } from '@/lib/domain/format';
import { ReferenceOverviewChart } from './ReferenceOverviewChart';
import { DailyPriceChart } from './DailyPriceChart';

export function MarketOverviewChart({ instrument }: { instrument: Instrument }) {
  if (config.referenceCharts[instrument.id])
    return <ReferenceOverviewChart instrument={instrument} />;
  return <MarketHistoryChart instrument={instrument} />;
}
function MarketHistoryChart({ instrument }: { instrument: Instrument }) {
  const { data, loading, error, refresh } = usePriceHistory(instrument.id);
  const [range, setRange] = useState(config.initialRange);
  const points = useMemo(
    () => overviewRange(data?.points || [], config.ranges.find((r) => r.id === range)!.days),
    [data?.points, range],
  );
  const summary = useMemo(() => overviewSummary(points), [points]);
  const unavailable = error || (data?.status === 'unavailable' ? data.message : null);
  return (
    <div className="market-overview-chart">
      <div className="overview-chart-controls">
        <span className="small-text muted">Diễn biến giá</span>
        <div className="segmented" aria-label="Khoảng thời gian xem nhanh">
          {config.ranges.map((r) => (
            <button
              key={r.id}
              className={range === r.id ? 'active' : ''}
              aria-pressed={range === r.id}
              disabled={!data?.points.length}
              onClick={() => setRange(r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      {loading && !data ? (
        <div className="overview-history-empty" role="status">
          Đang tải lịch sử dài hạn…
        </div>
      ) : unavailable || !points.length ? (
        <div className="overview-history-empty">
          <strong>Chưa có lịch sử giá</strong>
          <p>{unavailable || 'Chưa có dữ liệu trong khoảng này.'}</p>
          {(error || data?.status === 'unavailable') && (
            <button className="button small" onClick={refresh}>
              Thử lại
            </button>
          )}
        </div>
      ) : (
        <>
          <DailyPriceChart
            instrument={instrument}
            points={points}
            label={`Lịch sử giá ${instrument.symbol} từ ${formatDate(new Date(points[0].time * 1000).toISOString())} đến ${formatDate(new Date(points.at(-1)!.time * 1000).toISOString())}`}
          />
          <details className="overview-statistics">
            <summary>
              <span>Thống kê khoảng giá</span>
              {summary && (
                <strong
                  className={
                    summary.change === null ? '' : summary.change >= 0 ? 'positive' : 'negative'
                  }
                >
                  {formatPercent(summary.change)}
                </strong>
              )}
              {!!data?.omittedBars && <small>· {data.omittedBars} ngày bị loại</small>}
            </summary>
            <div className="overview-statistics-content">
              {summary && (
                <dl className="overview-range-stats">
                  <div>
                    <dt>Hiệu suất trong khoảng</dt>
                    <dd
                      className={
                        summary.change === null ? '' : summary.change >= 0 ? 'positive' : 'negative'
                      }
                    >
                      {formatPercent(summary.change)}
                    </dd>
                  </div>
                  <div>
                    <dt>Thấp nhất trong khoảng</dt>
                    <dd>
                      {formatDecimal(summary.min, config.priceDigits[instrument.currency] ?? 2)}
                    </dd>
                  </div>
                  <div>
                    <dt>Cao nhất trong khoảng</dt>
                    <dd>
                      {formatDecimal(summary.max, config.priceDigits[instrument.currency] ?? 2)}
                    </dd>
                  </div>
                </dl>
              )}
              <div className="overview-history-caption">
                <span>
                  {formatDate(new Date(points[0].time * 1000).toISOString())} –{' '}
                  {formatDate(new Date(points.at(-1)!.time * 1000).toISOString())} ·{' '}
                  {points.length.toLocaleString('vi-VN')} mốc giá
                </span>
                <span>
                  {instrument.currency === 'POINT'
                    ? 'điểm'
                    : instrument.priceUnit || instrument.currency}
                </span>
              </div>
              {!!data?.omittedBars && (
                <p className="panel-note">
                  Có {data.omittedBars} ngày dữ liệu không hợp lệ đã được bỏ qua.
                </p>
              )}
            </div>
          </details>
        </>
      )}
    </div>
  );
}
