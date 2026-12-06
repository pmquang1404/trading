'use client';
import { useEffect, useRef, useState } from 'react';
import type { Instrument } from '@project/config/instruments';
import { marketOverviewConfig as config } from '@project/config/market-overview';
import tokens from '@project/config/theme/tokens.json';

/** Hosted chart with its own data. Never read the iframe or turn it into portfolio quotes. */
export function ReferenceOverviewChart({ instrument }: { instrument: Instrument }) {
  const mapping = config.referenceCharts[instrument.id];
  const [range, setRange] = useState(config.initialRange),
    [error, setError] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = container.current;
    if (!host || !mapping) return;
    let disposed = false;
    setError(false);
    const frame = requestAnimationFrame(() => {
      host.replaceChildren();
      const inner = document.createElement('div');
      inner.className = 'tradingview-widget-container__widget';
      host.append(inner);
      const script = document.createElement('script');
      script.src = config.referenceWidget.scriptUrl;
      script.async = true;
      script.textContent = JSON.stringify({
        symbols: [[mapping.symbol + '|1D']],
        chartOnly: false,
        width: '100%',
        height: '100%',
        locale: 'vi',
        colorTheme: 'dark',
        autosize: true,
        showVolume: false,
        showMA: false,
        hideDateRanges: true,
        hideMarketStatus: true,
        hideSymbolLogo: true,
        scalePosition: 'right',
        scaleMode: 'Normal',
        noTimeScale: false,
        valuesTracking: '1',
        changeMode: 'price-and-percent',
        chartType: 'area',
        lineWidth: 2,
        dateRanges: [config.referenceWidget.dateRanges[range]],
        fontFamily: tokens.font.family,
      });
      script.onerror = () => {
        if (!disposed) setError(true);
      };
      host.append(script);
    });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      host.replaceChildren();
    };
  }, [mapping, range]);
  if (!mapping) return null;
  return (
    <section
      className="market-reference-chart"
      aria-label={`Biểu đồ tham chiếu ${instrument.symbol}`}
    >
      <div className="overview-chart-controls">
        <span className="small-text muted">Biểu đồ tham chiếu</span>
        <div className="segmented" aria-label="Khoảng thời gian biểu đồ tham chiếu">
          {config.ranges.map((item) => (
            <button
              key={item.id}
              className={range === item.id ? 'active' : ''}
              aria-pressed={range === item.id}
              onClick={() => setRange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <p className="market-reference-notice">{mapping.notice}</p>
      <div className="market-reference-frame" hidden={error}>
        <div className="tradingview-widget-container" ref={container} />
      </div>
      {error && (
        <p className="panel-note state-warning" role="status">
          Chưa tải được biểu đồ. Bạn có thể mở ở tab mới bằng liên kết bên dưới.
        </p>
      )}
      <div className="market-reference-credit">
        <a
          href={`https://www.tradingview.com/chart/?symbol=${encodeURIComponent(mapping.symbol)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Mở biểu đồ ở tab mới
        </a>
        <a href="https://www.tradingview.com/" target="_blank" rel="noopener noreferrer">
          by TradingView
        </a>
      </div>
    </section>
  );
}
