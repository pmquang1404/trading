'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { RefreshCw, Star, ChartNoAxesCombined } from 'lucide-react';
import { useMarket } from '@/components/providers/MarketProvider';
import { PageHeading } from '@/components/ui';
import { InstrumentHeading } from '@/components/ui/InstrumentHeading';
import { MarketOverviewChart } from '@/components/market/MarketOverviewChart';
import { MarketInstrumentPicker } from '@/components/market/MarketInstrumentList';
import { SessionOverview } from '@/components/market/SessionOverview';
import { StockTradingDetails, StockTradingStrip } from '@/components/market/StockTradingSummary';
import { useStockTrading } from '@/lib/hooks/useStockTrading';
import { RecentSessions } from '@/components/market/RecentSessions';
import { IndexValuation } from '@/components/market/IndexValuation';
import { marketById, vietnamInstrumentIds } from '@project/config/markets';
import { marketOverviewConfig as config } from '@project/config/market-overview';
import { formatDecimal, formatPercent, formatTime } from '@/lib/domain/format';
import {
  shortMarketSymbol,
  marketPriceState,
  marketInstrumentRoute,
  marketChangeTone,
} from '@/lib/domain/market-presentation';
import { appConfig } from '@project/config/app';
import { instruments, instrumentById } from '@project/config/instruments';
import { useWatchlist } from '@/lib/hooks/useWatchlist';
import { useDailySessions } from '@/lib/hooks/useDailySessions';

export function MarketScreen() {
  const { snapshot, loading, error, refresh } = useMarket(),
    params = useSearchParams(),
    watch = useWatchlist();
  const market = marketById(params.get('market') || '')?.id || appConfig.defaultMarket;
  const universe = instruments.filter(
    (i) =>
      !i.chartOnly &&
      i.market === market &&
      (market !== 'stocks-vn' || vietnamInstrumentIds.includes(i.id)),
  );
  const current =
    universe.find((i) => i.id === params.get('symbol')) ||
    universe.find((i) => i.id === config.defaultSymbols[market]) ||
    universe[0];
  const sessions = useDailySessions(current);
  const stockTrading = useStockTrading(
    current.market === 'stocks-vn' && current.kind === 'stock' ? current.id : null,
  );
  const hasStockSnapshot = stockTrading.data && ['ok', 'stale'].includes(stockTrading.data.status);
  const [detailTab, setDetailTab] = useState<'trading' | 'information'>('trading');
  const selected = snapshot?.quotes.find((q) => q.instrumentId === current.id);
  const referenceQuoteMessage = !selected?.price
    ? config.referenceCharts[current.id]?.quoteMessage
    : null;
  const signal = snapshot?.signals[current.id];
  const chartURL = '/charts?' + new URLSearchParams({ symbol: current.id });
  return (
    <div className="market-home">
      <section className="market-primary" aria-label="Quan sát thị trường và biểu đồ">
        <PageHeading
          title="Thị trường"
          actions={
            <button
              className="button"
              disabled={loading}
              onClick={() => {
                void refresh();
                sessions.refresh();
                stockTrading.refresh();
              }}
            >
              <RefreshCw size={16} aria-hidden />
              {loading ? 'Đang cập nhật…' : 'Cập nhật'}
            </button>
          }
        />
        <section className="market-quick-section" aria-label="Các tài sản tham chiếu">
          <div className="market-section-label">
            <h2>Theo dõi nhanh</h2>
            <span>Chọn mã để xem chi tiết</span>
          </div>
          <nav className="market-quick-cards" aria-label="Mã tham chiếu phổ biến">
            {config.quickInstrumentIds.map((id) => {
              const i = instrumentById(id)!,
                quote = snapshot?.quotes.find((q) => q.instrumentId === id);
              return (
                <Link
                  key={id}
                  href={marketInstrumentRoute(i)}
                  className={`market-quick-card ${current.id === id ? 'selected' : ''}`}
                  aria-current={current.id === id ? 'page' : undefined}
                >
                  <span>
                    <strong>{shortMarketSymbol(i)}</strong>
                    <small>{i.currency === 'POINT' ? 'điểm' : i.priceUnit || i.currency}</small>
                  </span>
                  <b>{formatDecimal(quote?.price, config.priceDigits[i.currency] ?? 2)}</b>
                  <div className="market-quick-card-caption">
                    <span>{i.name}</span>
                    <small className={marketChangeTone(quote?.changePct)}>
                      {quote?.changePct == null || quote.freshness === 'STALE'
                        ? marketPriceState(quote)
                        : formatPercent(quote.changePct) +
                          (quote.changePeriod === '24h' ? ' · 24h' : ' · kỳ trước')}
                    </small>
                  </div>
                </Link>
              );
            })}
          </nav>
        </section>
        <nav className="market-category-nav" aria-label="Chọn thị trường">
          {config.marketOrder.map((id) => (
            <Link
              key={id}
              className={market === id ? 'active' : ''}
              aria-current={market === id ? 'page' : undefined}
              aria-label={config.marketLabels[id]}
              href={'/market?' + new URLSearchParams({ market: id })}
            >
              <span className="market-category-full">{config.marketLabels[id]}</span>
              <span className="market-category-short">{config.marketShortLabels[id]}</span>
            </Link>
          ))}
        </nav>
        {error && (
          <p className="state-warning" role="status">
            Chưa cập nhật được giá. Giá đã lưu có nhãn riêng; hãy thử cập nhật lại.
          </p>
        )}
        <div className="market-home-grid">
          <MarketInstrumentPicker key={market} universe={universe} current={current} />
          <div className="market-detail-column">
            <article
              className="panel market-preview-panel"
              aria-label={`Tổng quan ${current.symbol}`}
            >
              <div className="market-preview-heading">
                <InstrumentHeading
                  symbol={shortMarketSymbol(current)}
                  name={current.name}
                  hideNameOnMobile
                />
                <div className="market-preview-actions">
                  <button
                    className={`star-button ${watch.ids.includes(current.id) ? 'saved' : ''}`}
                    aria-label={`${watch.ids.includes(current.id) ? 'Bỏ theo dõi' : 'Theo dõi'} ${current.symbol}`}
                    aria-pressed={watch.ids.includes(current.id)}
                    disabled={!watch.ready || !!watch.error}
                    onClick={() => watch.toggle(current.id)}
                  >
                    <Star
                      size={18}
                      fill={watch.ids.includes(current.id) ? 'currentColor' : 'none'}
                    />
                  </button>
                  <Link className="button small primary" href={chartURL}>
                    <ChartNoAxesCombined size={16} aria-hidden />
                    Phân tích kỹ thuật
                  </Link>
                </div>
              </div>
              {hasStockSnapshot ? (
                <StockTradingStrip instrumentId={current.id} state={stockTrading} />
              ) : (
                <>
                  <div className="market-preview-price">
                    {referenceQuoteMessage ? (
                      <span className="muted">{referenceQuoteMessage}</span>
                    ) : (
                      <>
                        <strong>
                          {formatDecimal(
                            selected?.price,
                            config.priceDigits[current.currency] ?? 2,
                          )}
                        </strong>
                        <span className="muted">
                          {current.currency === 'POINT'
                            ? 'điểm'
                            : current.priceUnit || current.currency}
                        </span>
                        {selected?.changePct != null && selected.freshness !== 'STALE' && (
                          <span
                            className={`market-price-change ${marketChangeTone(selected.changePct)}`}
                          >
                            {formatPercent(selected.changePct)}
                            <small>
                              {selected.changePeriod === '24h' ? ' / 24h' : ' / kỳ trước'}
                            </small>
                          </span>
                        )}
                      </>
                    )}
                  </div>
                  <div className="market-preview-meta">
                    <span className={selected?.freshness === 'STALE' ? 'state-warning' : ''}>
                      {marketPriceState(selected)}
                      {selected?.asOf ? ' · ' + formatTime(selected.asOf) : ''}
                    </span>
                  </div>
                </>
              )}
              <MarketOverviewChart key={current.id} instrument={current} />
            </article>
          </div>
        </div>
        <a className="market-details-link" href="#market-information">
          Xem giao dịch và thông tin mã
        </a>
      </section>
      <section
        id="market-information"
        className="market-information"
        aria-label="Giao dịch và thông tin bổ sung"
      >
        <div className="segmented" role="group" aria-label="Thông tin mã">
          <button
            id="market-tab-trading"
            aria-pressed={detailTab === 'trading'}
            aria-controls="market-detail-trading"
            className={detailTab === 'trading' ? 'active' : ''}
            onClick={() => setDetailTab('trading')}
          >
            Giao dịch gần đây
          </button>
          <button
            id="market-tab-information"
            aria-pressed={detailTab === 'information'}
            aria-controls="market-detail-information"
            className={detailTab === 'information' ? 'active' : ''}
            onClick={() => setDetailTab('information')}
          >
            Thông tin mã
          </button>
        </div>
        <div
          id="market-detail-information"
          role="region"
          aria-labelledby="market-tab-information"
          hidden={detailTab !== 'information'}
        >
          <div
            className={`market-context-grid ${current.id === 'HOSE:VNINDEX' ? 'with-valuation' : ''}`}
          >
            <SessionOverview instrument={current} sessions={sessions} />
            <IndexValuation instrumentId={current.id} />
          </div>
          {signal?.score != null &&
            selected?.price != null &&
            !['STALE', 'UNAVAILABLE'].includes(selected.freshness) && (
              <div className="market-simple-trend">
                <span>Góc nhìn nhanh</span>
                <strong>
                  {signal.label === 'positive'
                    ? 'Xu hướng tích cực'
                    : signal.label === 'negative'
                      ? 'Xu hướng thận trọng'
                      : 'Xu hướng trung tính'}
                </strong>
                <small>Theo giá đóng cửa ngày · {formatTime(signal.asOf)}</small>
              </div>
            )}
        </div>
        <div
          id="market-detail-trading"
          role="region"
          aria-labelledby="market-tab-trading"
          hidden={detailTab !== 'trading'}
        >
          {current.market === 'stocks-vn' && current.kind === 'stock' && (
            <StockTradingDetails instrumentId={current.id} state={stockTrading} />
          )}
          {current.apiHistory && <RecentSessions instrument={current} sessions={sessions} />}
        </div>
      </section>
    </div>
  );
}
