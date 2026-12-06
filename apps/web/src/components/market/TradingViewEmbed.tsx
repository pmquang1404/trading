'use client';
import { useEffect, useRef, useState } from 'react';
import { appConfig } from '@project/config/app';
import { chartConfig } from '@project/config/chart';
import responsive from '@project/config/responsive.json';
import { StatePanel } from '../ui';
export function TradingViewEmbed({
  symbol,
  restricted = false,
}: {
  symbol: string;
  restricted?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null),
    [error, setError] = useState(false),
    [tryEmbed, setTryEmbed] = useState(false);
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    setError(false);
    // Strict Mode replays effects. Only append the third-party script after that
    // replay, so it cannot execute against a container already cleared by cleanup.
    const mobile = window.matchMedia(`(max-width: ${responsive.breakpoints.tablet - 1}px)`);
    const desktop = window.matchMedia(`(min-width: ${responsive.breakpoints.desktop}px)`);
    const mount = () => {
      container.replaceChildren();
      const inner = document.createElement('div');
      inner.className = 'tradingview-widget-container__widget';
      container.append(inner);
      const script = document.createElement('script');
      script.src = chartConfig.widget.scriptUrl;
      script.async = true;
      script.textContent = JSON.stringify({
        autosize: true,
        symbol,
        interval: chartConfig.widget.interval,
        timezone: appConfig.timeZone,
        theme: chartConfig.widget.theme,
        style: chartConfig.widget.style,
        locale: chartConfig.widget.locale,
        allow_symbol_change: false,
        hide_side_toolbar: mobile.matches,
        withdateranges: true,
        details: desktop.matches,
      });
      script.onerror = () => setError(true);
      container.append(script);
    };
    const frame = requestAnimationFrame(mount);
    mobile.addEventListener('change', mount);
    desktop.addEventListener('change', mount);
    return () => {
      cancelAnimationFrame(frame);
      mobile.removeEventListener('change', mount);
      desktop.removeEventListener('change', mount);
      container.replaceChildren();
    };
  }, [symbol, tryEmbed]);
  if (restricted && !tryEmbed)
    return (
      <div className="restricted-chart">
        <StatePanel
          title="Mở chart trực tiếp trên TradingView"
          message={`TradingView hiện giới hạn nhúng ${symbol}. Bạn có thể mở mã này ở tab mới.`}
        >
          <a
            className="button primary"
            href={`https://www.tradingview.com/chart/?symbol=${encodeURIComponent(symbol)}`}
            target="_blank"
            rel="noreferrer"
          >
            Mở {symbol.split(':')[1]} trên TradingView
          </a>
          <button className="button" onClick={() => setTryEmbed(true)}>
            Thử nhúng tại đây
          </button>
        </StatePanel>
      </div>
    );
  return (
    <>
      <div className="tradingview-embed">
        <div
          ref={ref}
          className="tradingview-widget-container"
          style={{ height: '100%', width: '100%' }}
        />
      </div>
      {error && (
        <p className="state-warning">
          Chưa tải được widget TradingView. Dùng liên kết bên dưới để mở chart trực tiếp hoặc tải
          lại trang.
        </p>
      )}
      <div className="source-caption">
        <a
          href={`https://www.tradingview.com/symbols/${symbol.replace(':', '-')}/`}
          target="_blank"
          rel="noreferrer"
        >
          TradingView
        </a>
      </div>
    </>
  );
}
