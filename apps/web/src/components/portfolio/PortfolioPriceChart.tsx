'use client';
import { useMemo, useState } from 'react';
import type { Instrument } from '@project/config/instruments';
import { portfolioConfig as config } from '@project/config/portfolio';
import type { CostBasis } from '@/lib/domain/chart-overlays';
import { DailyPriceChart } from '@/components/market/DailyPriceChart';
import { usePriceHistory } from '@/lib/hooks/usePriceHistory';
import { overviewRange } from '@/lib/domain/market-overview';
import { formatDate, formatMoney } from '@/lib/domain/format';

export function PortfolioPriceChart({
  instrument,
  basis,
}: {
  instrument: Instrument;
  basis: CostBasis | null;
}) {
  const history = usePriceHistory(instrument.id);
  const [range, setRange] = useState<string>(config.initialRange),
    [showCost, setShowCost] = useState(true);
  const points = useMemo(
    () =>
      overviewRange(
        history.data?.currency === instrument.currency && history.data.status === 'ok'
          ? history.data.points
          : [],
        config.ranges.find((r) => r.id === range)!.days,
      ),
    [history.data, instrument.currency, range],
  );
  return (
    <div className="portfolio-price-history" aria-label="Giá tài sản và giá vốn hiện tại">
      <div className="portfolio-chart-controls">
        <div className="segmented" aria-label="Thời gian lịch sử giá">
          {config.ranges.map((r) => (
            <button
              key={r.id}
              aria-pressed={range === r.id}
              className={range === r.id ? 'active' : ''}
              disabled={!points.length && history.loading}
              onClick={() => setRange(r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>
        {basis && (
          <button
            className={`button small ${showCost ? 'active' : ''}`}
            aria-pressed={showCost}
            disabled={!points.length}
            onClick={() => setShowCost(!showCost)}
          >
            Giá vốn
          </button>
        )}
      </div>
      {history.loading && !history.data ? (
        <div className="portfolio-chart-state" role="status">
          Đang tải lịch sử giá…
        </div>
      ) : history.error || !points.length ? (
        <div className="portfolio-chart-state" role="status">
          <strong>Chưa có lịch sử giá</strong>
          <p>{history.error || 'Chưa có dữ liệu trong khoảng này.'}</p>
          <button className="button small" onClick={history.refresh}>
            Thử lại
          </button>
        </div>
      ) : (
        <>
          <DailyPriceChart
            className="portfolio-price-canvas"
            instrument={instrument}
            points={points}
            costBasis={showCost ? basis : null}
            label={`Lịch sử giá ${instrument.symbol}; đường giá vốn hiện tại ${basis ? formatMoney(basis.averageCost, basis.currency) : 'chưa có'}`}
          />
          <div className="portfolio-history-caption">
            <span>
              {formatDate(new Date(points[0].time * 1000).toISOString())} –{' '}
              {formatDate(new Date(points.at(-1)!.time * 1000).toISOString())}
            </span>
            <span>{instrument.currency}</span>
          </div>
        </>
      )}
      <details className="portfolio-chart-explanation">
        <summary>
          Hiểu biểu đồ giá và giá vốn
          {history.data?.omittedBars ? ` · ${history.data.omittedBars} ngày bị loại` : ''}
        </summary>
        <div>
          <p>
            Đồ thị thể hiện giá tài sản. Đường ngang là giá vốn bình quân hiện tại, không phải lịch
            sử giá vốn hoặc lợi nhuận danh mục.
          </p>
          <p>
            Lịch sử giá có thể đã điều chỉnh; trạng thái điều chỉnh chưa được xác nhận. Cổ tức, chia
            tách và phí chưa được ghi thành sổ giao dịch.
          </p>
          {!!history.data?.omittedBars && (
            <p>Có {history.data.omittedBars} ngày dữ liệu không hợp lệ đã được bỏ qua.</p>
          )}
        </div>
      </details>
    </div>
  );
}
