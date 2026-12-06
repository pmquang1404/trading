'use client';
import { InstrumentHeading } from '@/components/ui/InstrumentHeading';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ListFilter, Star, X, ChevronDown } from 'lucide-react';
import { appConfig } from '@project/config/app';
import { chartConfig } from '@project/config/chart';
import { instrumentById } from '@project/config/instruments';
import { useMarket } from '@/components/providers/MarketProvider';
import { InstrumentChart } from '@/components/market/InstrumentChart';
import { ChartExplorer } from '@/components/market/ChartExplorer';
import { Badge, StatePanel } from '@/components/ui';
import { formatTime, formatDecimal, formatPercent } from '@/lib/domain/format';
import { CostBasisCard } from '@/components/market/CostBasisCard';
import { usePersonalData } from '@/lib/hooks/usePersonalData';
import { costBasisForInstrument } from '@/lib/domain/chart-overlays';
import { useWatchlist } from '@/lib/hooks/useWatchlist';
import { marketDataConfig } from '@project/config/market-data';
import { chartGroupForInstrument } from '@project/config/chart-groups';
export function ChartScreen() {
  const params = useSearchParams(),
    id = params.get('symbol') || appConfig.defaultInstrument,
    instrument = instrumentById(id),
    { snapshot } = useMarket(),
    watch = useWatchlist(),
    personal = usePersonalData();
  const defaultView = instrument?.market === 'stocks-vn' ? 'api' : chartConfig.defaultView;
  const [selectedView, setView] = useState<'api' | 'tradingview'>(defaultView);
  const view = instrument?.market === 'stocks-vn' ? 'api' : selectedView;
  const [detailTab, setDetailTab] = useState<'overview' | 'portfolio' | null>(null);
  const closeInsights = () => {
    if (detailTab) document.getElementById(`chart-toggle-${detailTab}`)?.focus();
    setDetailTab(null);
  };
  const explorer = useRef<HTMLDialogElement>(null),
    explorerButton = useRef<HTMLButtonElement>(null),
    appliedQuery = useRef<string | null>(null);
  const listId = params.get('list');
  useEffect(() => {
    if (!listId) {
      appliedQuery.current = null;
      return;
    }
    if (
      watch.ready &&
      !watch.error &&
      appliedQuery.current !== listId &&
      watch.lists.some((list) => list.id === listId)
    ) {
      appliedQuery.current = listId;
      if (watch.active.id !== listId) watch.select(listId);
    }
  }, [listId, watch.ready, watch.active.id]);
  // Vietnam research instruments open the API daily chart; other assets keep the hosted chart.
  useEffect(() => {
    setView(defaultView);
  }, [id, defaultView]);
  const costResult = instrument
    ? costBasisForInstrument(personal.data.positions, id, instrument.currency)
    : { status: 'empty' as const };
  const basis =
    !personal.error && personal.ready && costResult.status === 'ready' ? costResult.value : null;
  const quote = snapshot?.quotes.find((q) => q.instrumentId === id),
    signal = snapshot?.signals[id];
  if (!instrument)
    return (
      <StatePanel
        title="Mã chưa được hỗ trợ"
        message="Chọn một tài sản bằng công cụ tìm mã trên thanh điều hướng."
      />
    );
  return (
    <div
      className="chart-workspace"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && detailTab) closeInsights();
      }}
    >
      <aside className="chart-explorer">
        <ChartExplorer instrumentId={id} />
      </aside>
      <dialog
        aria-label="Danh sách tài sản"
        ref={explorer}
        className="chart-explorer-dialog"
        onClose={() => explorerButton.current?.focus()}
        onClick={(e) => {
          if (e.target === explorer.current) explorer.current.close();
        }}
      >
        <button
          className="icon-button explorer-close"
          aria-label="Đóng danh sách tài sản"
          onClick={() => explorer.current?.close()}
        >
          <X size={20} />
        </button>
        <ChartExplorer instrumentId={id} onNavigate={() => explorer.current?.close()} />
      </dialog>
      <div className="chart-stage">
        <div className="chart-summary-bar">
          <header className="chart-workspace-header">
            <div className="chart-title">
              <button
                className="button explorer-toggle"
                ref={explorerButton}
                onClick={() => explorer.current?.showModal()}
              >
                <ListFilter size={18} />
                Chọn mã
              </button>
              <InstrumentHeading symbol={instrument.symbol} name={instrument.name} level="h1" />
            </div>
            <div className="chart-header-actions">
              {instrument.provider === marketDataConfig.dnse.id && (
                <Link className="button small" href="/screener?market=stocks-vn">
                  Bộ lọc cổ phiếu
                </Link>
              )}
              <button
                className={`icon-button ${watch.ids.includes(id) ? 'accent' : ''}`}
                aria-label={`${watch.ids.includes(id) ? 'Bỏ' : 'Thêm'} ${instrument.symbol} ${watch.ids.includes(id) ? 'khỏi' : 'vào'} ${watch.active.name}`}
                aria-pressed={watch.ids.includes(id)}
                disabled={!watch.ready || !!watch.error}
                onClick={() => watch.toggle(id)}
              >
                <Star size={20} fill={watch.ids.includes(id) ? 'currentColor' : 'none'} />
              </button>
            </div>
          </header>
          <div className="chart-quote-strip">
            {instrument.chartOnly ? (
              <span className="small-text muted">
                Xem giá trong biểu đồ · {instrument.currency}
              </span>
            ) : (
              <>
                <div className="chart-current-price">
                  <strong>
                    {formatDecimal(quote?.price, instrument.currency === 'VND' ? 0 : 2)}
                  </strong>
                  <span>
                    {instrument.currency === 'POINT'
                      ? 'điểm'
                      : instrument.priceUnit || instrument.currency}
                  </span>
                  {quote?.changePct != null && (
                    <span className={quote.changePct >= 0 ? 'positive' : 'negative'}>
                      {formatPercent(quote.changePct)}
                    </span>
                  )}
                </div>
                <span className="chart-quote-status">
                  {quote?.price == null
                    ? 'Chưa có báo giá'
                    : quote.freshness === 'STALE'
                      ? 'Dữ liệu cũ'
                      : quote.freshness === 'UNAVAILABLE'
                        ? 'Chưa có giá'
                        : quote.freshness === 'LIVE'
                          ? 'Giá trực tiếp'
                          : 'Giá có thể trễ'}
                  <small>
                    {quote?.asOf ? formatTime(quote.asOf) : 'Chưa có thời điểm cập nhật'}
                  </small>
                </span>
              </>
            )}
          </div>
        </div>
        <section className="panel chart-canvas-panel" aria-label={`Biểu đồ ${instrument.symbol}`}>
          {instrument.market !== 'stocks-vn' && (
            <div className="chart-mode-bar">
              <div className="segmented chart-view-switch" aria-label="Chế độ biểu đồ">
                <button
                  className={view === 'api' ? 'active' : ''}
                  aria-pressed={view === 'api'}
                  disabled={!instrument.apiHistory}
                  onClick={() => setView('api')}
                >
                  Phân tích
                </button>
                <button
                  className={view === 'tradingview' ? 'active' : ''}
                  aria-pressed={view === 'tradingview'}
                  onClick={() => setView('tradingview')}
                >
                  Biểu đồ
                </button>
              </div>
              <span className="small-text muted">
                {view === 'tradingview'
                  ? 'Theo dõi giá và diễn biến thị trường'
                  : 'Chỉ báo · Công cụ vẽ · Giá vốn'}
              </span>
            </div>
          )}
          {view === 'tradingview' && instrument.chartNote && (
            <p className="chart-mapping-note">{instrument.chartNote}</p>
          )}
          <InstrumentChart instrument={instrument} costBasis={basis} mode={view} />
        </section>
        <div className="chart-insights">
          <div className="chart-insight-tabs" aria-label="Thông tin bổ sung">
            {(
              [
                { id: 'overview', label: 'Góc nhìn kỹ thuật' },
                { id: 'portfolio', label: 'Vị thế của tôi' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                id={`chart-toggle-${tab.id}`}
                className={detailTab === tab.id ? 'active' : ''}
                aria-expanded={detailTab === tab.id}
                aria-controls={`chart-detail-${tab.id}`}
                onClick={() => setDetailTab(detailTab === tab.id ? null : tab.id)}
              >
                {tab.label}
                {tab.id === 'portfolio' && basis && (
                  <span className="chart-cost-context">
                    {' '}
                    · Giá vốn{' '}
                    {formatDecimal(basis.averageCost, instrument.currency === 'VND' ? 0 : 2)}{' '}
                    {instrument.currency === 'POINT' ? 'điểm' : instrument.currency}
                  </span>
                )}
                <ChevronDown size={14} aria-hidden />
              </button>
            ))}
          </div>
          <div className="chart-details-grid">
            {detailTab && (
              <button
                className="icon-button chart-insight-close"
                aria-label="Đóng thông tin bổ sung"
                onClick={closeInsights}
              >
                <X size={18} />
              </button>
            )}
            <div id="chart-detail-portfolio" hidden={detailTab !== 'portfolio'}>
              <CostBasisCard
                basis={basis}
                status={!personal.ready ? 'loading' : costResult.status}
                symbol={instrument.symbol}
                instrumentId={id}
                currency={instrument.currency}
                apiHistory={!!instrument.apiHistory}
                apiView={view === 'api'}
                error={personal.error}
              />
            </div>
            <section id="chart-detail-overview" className="panel" hidden={detailTab !== 'overview'}>
              <div className="panel-heading">
                <h2>Xu hướng theo quy tắc</h2>
                <Badge>{signal?.score == null ? '—' : signal.score + '/100'}</Badge>
              </div>
              <div className="settings-body">
                {signal?.score != null ? (
                  <>
                    <p>
                      {signal.label === 'positive'
                        ? 'Tích cực'
                        : signal.label === 'negative'
                          ? 'Thận trọng'
                          : 'Trung tính'}{' '}
                      · 1D
                    </p>
                    <ul className="signal-reasons">
                      {signal.reasons.map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                    </ul>
                    <p>
                      Nến đến {formatTime(signal.asOf)} · {signal.version}
                    </p>
                  </>
                ) : (
                  <p>
                    Chưa có điểm kỹ thuật cho mã này. Bạn vẫn có thể thêm chỉ báo trực tiếp trong
                    biểu đồ.
                  </p>
                )}
                <p>Điểm kỹ thuật không phải xác suất dự báo.</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
