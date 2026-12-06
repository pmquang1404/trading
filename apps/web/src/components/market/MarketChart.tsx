'use client';
import { appConfig } from '@project/config/app';
import { useEffect, useRef, useState } from 'react';
import type {
  IChartApi,
  ISeriesApi,
  IPriceLine,
  UTCTimestamp,
  LogicalRange,
  AutoscaleInfo,
} from 'lightweight-charts';
import { useCandles } from '@/lib/hooks/useCandles';
import { useChartPreferences } from '@/lib/hooks/useChartPreferences';
import { useMarket } from '../providers/MarketProvider';
import { instrumentById } from '@project/config/instruments';
import { marketDataConfig, type ChartInterval } from '@project/config/market-data';
import { chartConfig } from '@project/config/chart';
import { formatDate, formatDecimal, formatTime } from '@/lib/domain/format';
import { decimalToChartNumber, emaPoints, type CostBasis } from '@/lib/domain/chart-overlays';
import { StatePanel } from '../ui';
import { ChartDrawingTools } from './ChartDrawingTools';
import { bollingerPoints, rsiPoints } from '@/lib/domain/chart-tools';
import { chartToolsConfig } from '@project/config/chart-tools';
import { Maximize, Download } from 'lucide-react';
type PriceSeries = ISeriesApi<'Candlestick'> | ISeriesApi<'Line'>;
type ChartHandle = {
  chart: IChartApi;
  price: PriceSeries;
  volume: ISeriesApi<'Histogram'>;
  fast: ISeriesApi<'Line'>;
  slow: ISeriesApi<'Line'>;
  bands: ISeriesApi<'Line'>[];
  costLine?: IPriceLine;
  quoteLine?: IPriceLine;
};
export function MarketChart({
  instrumentId,
  costBasis = null,
}: {
  instrumentId: string;
  costBasis?: CostBasis | null;
}) {
  const [interval, setInterval] = useState<ChartInterval>(
      instrumentById(instrumentId)?.apiDefaultInterval || appConfig.defaultInterval,
    ),
    [chartError, setChartError] = useState<string | null>(null),
    [revision, setRevision] = useState(0),
    [hoveredTime, setHoveredTime] = useState<number | null>(null),
    [canvasTarget, setCanvasTarget] = useState<ChartHandle | null>(null);
  const { data, loading, error } = useCandles(instrumentId, interval),
    { preferences, update, ready, error: preferenceError } = useChartPreferences(),
    { snapshot } = useMarket();
  const container = useRef<HTMLDivElement>(null),
    workspace = useRef<HTMLElement>(null),
    handle = useRef<ChartHandle | null>(null),
    range = useRef<{ key: string; range: LogicalRange | null } | null>(null);
  const current = data?.instrumentId === instrumentId && data.interval === interval ? data : null;
  const instrument = instrumentById(instrumentId),
    quote = snapshot?.quotes.find((q) => q.instrumentId === instrumentId);
  const basis =
    costBasis?.instrumentId === instrumentId && costBasis.currency === instrument?.currency
      ? costBasis
      : null;
  useEffect(() => {
    if (!container.current || !current?.candles.length) return;
    let disposed = false,
      local: ChartHandle | undefined;
    const key = `${instrumentId}:${interval}`;
    setChartError(null);
    import('lightweight-charts')
      .then(({ createChart, CandlestickSeries, LineSeries, HistogramSeries, ColorType }) => {
        if (disposed || !container.current) return;
        const styles = getComputedStyle(container.current),
          color = (name: string) => styles.getPropertyValue(`--color-${name}`).trim();
        const chart = createChart(container.current, {
          autoSize: true,
          layout: {
            background: { type: ColorType.Solid, color: color('panel') },
            textColor: color('muted'),
            fontSize: 12,
            attributionLogo: true,
          },
          grid: {
            vertLines: { color: color('chart-grid') },
            horzLines: { color: color('chart-grid') },
          },
          rightPriceScale: { borderColor: color('border') },
          timeScale: {
            borderColor: color('border'),
            timeVisible: interval !== '1d',
            minBarSpacing: chartConfig.minBarSpacing,
          },
        });
        const precision =
          instrument?.currency === 'VND'
            ? { type: 'price' as const, precision: 2, minMove: 0.01 }
            : { type: 'price' as const, precision: 5, minMove: 0.00001 };
        let price: PriceSeries;
        if (preferences.style === 'line') {
          const series = chart.addSeries(LineSeries, {
            color: color('accent'),
            lineWidth: 2,
            priceFormat: precision,
            priceLineVisible: false,
            lastValueVisible: true,
          });
          series.setData(
            current.candles.map((c) => ({ time: c.time as UTCTimestamp, value: Number(c.close) })),
          );
          price = series;
        } else {
          const series = chart.addSeries(CandlestickSeries, {
            title: 'Nến đóng',
            upColor: color('positive'),
            downColor: color('negative'),
            borderVisible: false,
            wickUpColor: color('positive'),
            wickDownColor: color('negative'),
            priceFormat: precision,
            priceLineVisible: false,
            lastValueVisible: true,
          });
          series.setData(
            current.candles.map((c) => ({
              time: c.time as UTCTimestamp,
              open: Number(c.open),
              high: Number(c.high),
              low: Number(c.low),
              close: Number(c.close),
            })),
          );
          price = series;
        }
        const volume = chart.addSeries(HistogramSeries, {
          priceFormat: { type: 'volume' },
          lastValueVisible: false,
          priceLineVisible: false,
          priceScaleId: 'volume',
        });
        volume.setData(
          current.candles.map((c) => ({
            time: c.time as UTCTimestamp,
            value: Number(c.volume),
            color: color(Number(c.close) >= Number(c.open) ? 'positive-soft' : 'negative-soft'),
          })),
        );
        volume.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
        const fast = chart.addSeries(LineSeries, {
          color: color('accent'),
          lineWidth: 1,
          priceLineVisible: false,
          lastValueVisible: false,
          title: `EMA${marketDataConfig.emaFast}`,
        });
        const slow = chart.addSeries(LineSeries, {
          color: color('info'),
          lineWidth: 1,
          priceLineVisible: false,
          lastValueVisible: false,
          title: `EMA${marketDataConfig.emaSlow}`,
        });
        fast.setData(
          emaPoints(current.candles, marketDataConfig.emaFast).map((p) => ({
            ...p,
            time: p.time as UTCTimestamp,
          })),
        );
        slow.setData(
          emaPoints(current.candles, marketDataConfig.emaSlow).map((p) => ({
            ...p,
            time: p.time as UTCTimestamp,
          })),
        );
        const bands = ['BB giữa', 'BB trên', 'BB dưới'].map((title, index) =>
          chart.addSeries(LineSeries, {
            title,
            color: color(index === 0 ? 'info' : 'accent'),
            lineWidth: 1,
            priceLineVisible: false,
            lastValueVisible: false,
            crosshairMarkerVisible: false,
          }),
        );
        const bb = bollingerPoints(current.candles);
        bands.forEach((series, index) =>
          series.setData(
            bb.map((p) => ({
              time: p.time as UTCTimestamp,
              value: index === 0 ? p.middle : index === 1 ? p.upper : p.lower,
            })),
          ),
        );
        if (preferences.rsi) {
          const rsi = chart.addSeries(
            LineSeries,
            {
              title: `RSI${chartToolsConfig.rsiPeriod}`,
              color: color('info'),
              lineWidth: 1,
              priceLineVisible: false,
              lastValueVisible: true,
              priceFormat: { type: 'price', precision: 2, minMove: 0.01 },
              autoscaleInfoProvider: () => ({ priceRange: { minValue: 0, maxValue: 100 } }),
            },
            1,
          );
          rsi.setData(
            rsiPoints(current.candles).map((p) => ({ ...p, time: p.time as UTCTimestamp })),
          );
          for (const level of [30, 70])
            rsi.createPriceLine({
              price: level,
              color: color('muted'),
              lineWidth: 1,
              lineStyle: 2,
              title: String(level),
            });
          chart.panes()[0].setStretchFactor(chartToolsConfig.paneRatio.price);
          chart.panes()[1].setStretchFactor(chartToolsConfig.paneRatio.rsi);
        }
        chart.subscribeCrosshairMove((event) =>
          setHoveredTime(typeof event.time === 'number' ? Number(event.time) : null),
        );
        local = { chart, price, volume, fast, slow, bands };
        handle.current = local;
        setCanvasTarget(local);
        if (range.current?.key === key && range.current.range)
          chart.timeScale().setVisibleLogicalRange(range.current.range);
        else if (
          instrument &&
          interval === '1d' &&
          chartConfig.initialRanges[instrument.market].days !== null
        ) {
          const last = current.candles.at(-1)!;
          chart.timeScale().setVisibleRange({
            from: Math.max(
              current.candles[0].time,
              last.time - chartConfig.initialRanges[instrument.market].days! * 86400,
            ) as UTCTimestamp,
            to: last.time as UTCTimestamp,
          });
        } else chart.timeScale().fitContent();
        setRevision((value) => value + 1);
      })
      .catch(() => {
        if (!disposed) setChartError('Chưa khởi tạo được thư viện biểu đồ.');
      });
    return () => {
      disposed = true;
      if (local) {
        range.current = { key, range: local.chart.timeScale().getVisibleLogicalRange() };
        if (handle.current === local) handle.current = null;
        setCanvasTarget((old) => (old === local ? null : old));
        local.chart.remove();
      }
    };
  }, [current?.candles, interval, instrumentId, preferences.style, preferences.rsi]);
  useEffect(() => {
    const target = handle.current;
    if (!target || !container.current) return;
    const styles = getComputedStyle(container.current),
      color = (name: string) => styles.getPropertyValue(`--color-${name}`).trim();
    target.chart.applyOptions({
      grid: { vertLines: { visible: preferences.grid }, horzLines: { visible: preferences.grid } },
    });
    target.volume.applyOptions({ visible: preferences.volume });
    target.fast.applyOptions({ visible: preferences.emaFast });
    target.slow.applyOptions({ visible: preferences.emaSlow });
    target.bands.forEach((series) => series.applyOptions({ visible: preferences.bollinger }));
    target.price.priceScale().applyOptions({
      mode: chartToolsConfig.scaleModes.find((mode) => mode.id === preferences.scaleMode)!.value,
    });
    target.price
      .priceScale()
      .applyOptions({ scaleMargins: { top: 0.08, bottom: preferences.volume ? 0.25 : 0.08 } });
    const cost = preferences.costBasis && basis ? decimalToChartNumber(basis.averageCost) : null;
    const validCost = cost !== null && Number.isFinite(cost) && cost >= 0 ? cost : null;
    const currentPrice =
      quote && current && quote.feed === current.source && quote.price !== null
        ? Number(quote.price)
        : null;
    const livePrice =
      currentPrice !== null && Number.isFinite(currentPrice) && currentPrice > 0
        ? currentPrice
        : null;
    if (validCost !== null) {
      const options = {
        price: validCost,
        color: color('focus'),
        lineWidth: 2 as const,
        lineStyle: 2,
        axisLabelVisible: true,
        title: 'Giá vốn của tôi',
      };
      if (target.costLine) target.costLine.applyOptions(options);
      else target.costLine = target.price.createPriceLine(options);
    } else if (target.costLine) {
      target.price.removePriceLine(target.costLine);
      target.costLine = undefined;
    }
    if (livePrice !== null) {
      const options = {
        price: livePrice,
        color: color('muted'),
        lineWidth: 1 as const,
        lineStyle: 1,
        axisLabelVisible: true,
        title: quote?.freshness === 'STALE' ? 'Giá cũ' : 'Giá mới nhất',
      };
      if (target.quoteLine) target.quoteLine.applyOptions(options);
      else target.quoteLine = target.price.createPriceLine(options);
    } else if (target.quoteLine) {
      target.price.removePriceLine(target.quoteLine);
      target.quoteLine = undefined;
    }
    target.price.applyOptions({
      autoscaleInfoProvider: (original: () => AutoscaleInfo | null) => {
        const result = original();
        if (result?.priceRange) {
          const include = [
            ...(preferences.includeCostInScale && validCost !== null ? [validCost] : []),
            ...(livePrice !== null ? [livePrice] : []),
          ];
          for (const value of include) {
            result.priceRange.minValue = Math.min(result.priceRange.minValue, value);
            result.priceRange.maxValue = Math.max(result.priceRange.maxValue, value);
          }
        }
        return result;
      },
    });
  }, [revision, preferences, basis, quote?.price, quote?.freshness, current?.source]);
  const costPlottable = basis ? decimalToChartNumber(basis.averageCost) !== null : false;
  const checkboxes = [
    ['volume', 'Volume'],
    ['emaFast', `EMA${marketDataConfig.emaFast}`],
    ['emaSlow', `EMA${marketDataConfig.emaSlow}`],
    [
      'bollinger',
      `Bollinger ${chartToolsConfig.bollinger.period} / ${chartToolsConfig.bollinger.deviations}σ`,
    ],
    ['rsi', `RSI${chartToolsConfig.rsiPeriod}`],
    ['grid', 'Lưới'],
    ['costBasis', 'Đường giá vốn'],
    ['includeCostInScale', 'Gồm giá vốn khi tự căn'],
  ] as const;
  const hoverBar = current?.candles.find((c) => c.time === hoveredTime) || current?.candles.at(-1);
  return (
    <section
      ref={workspace}
      className="analysis-chart-workspace"
      aria-label={`Workspace phân tích ${instrument?.symbol}`}
    >
      <div className="chart-toolbar">
        <div className="segmented" aria-label="Khung nến">
          {(
            instrument?.apiIntervals || marketDataConfig.intervals.filter((frame) => frame !== '1m')
          ).map((frame) => (
            <button
              key={frame}
              className={interval === frame ? 'active' : ''}
              aria-pressed={interval === frame}
              onClick={() => setInterval(frame)}
            >
              {frame === '1m' ? '1 phút' : frame.toUpperCase()}
            </button>
          ))}
        </div>
        <button
          className="button small"
          onClick={() => {
            handle.current?.chart.priceScale('right').applyOptions({ autoScale: true });
            handle.current?.chart.timeScale().fitContent();
          }}
        >
          Căn lại chart
        </button>
        {current?.history?.range === 'available-history' &&
          chartConfig.historyRanges.map((preset) => (
            <button
              key={preset.label}
              className="button small"
              onClick={() => {
                const chart = handle.current?.chart,
                  last = current.candles.at(-1);
                if (!chart || !last) return;
                if (preset.days === null) chart.timeScale().fitContent();
                else
                  chart.timeScale().setVisibleRange({
                    from: Math.max(
                      current.candles[0].time,
                      last.time - preset.days * 86400,
                    ) as UTCTimestamp,
                    to: last.time as UTCTimestamp,
                  });
              }}
            >
              {preset.label}
            </button>
          ))}
      </div>
      <div className="chart-analysis-bar">
        <label className="field">
          Kiểu chart
          <select
            value={preferences.style}
            disabled={!ready || !!preferenceError}
            onChange={(e) => update({ style: e.target.value as 'candles' | 'line' })}
          >
            <option value="candles">Nến</option>
            <option value="line">Đường giá</option>
          </select>
        </label>
        <label className="field">
          Thang giá
          <select
            value={preferences.scaleMode}
            disabled={!ready || !!preferenceError}
            onChange={(e) => update({ scaleMode: e.target.value as 'linear' | 'log' | 'percent' })}
          >
            {chartToolsConfig.scaleModes.map((mode) => (
              <option key={mode.id} value={mode.id}>
                {mode.label}
              </option>
            ))}
          </select>
        </label>
        <button
          className="button small"
          onClick={async () => {
            try {
              if (document.fullscreenElement) await document.exitFullscreen();
              else await workspace.current?.requestFullscreen();
            } catch {
              setChartError('Trình duyệt chưa cho phép chế độ toàn màn hình.');
            }
          }}
        >
          <Maximize size={16} aria-hidden />
          Toàn màn hình
        </button>
        <button
          className="button small"
          disabled={!handle.current}
          onClick={() => {
            const canvas = handle.current?.chart.takeScreenshot();
            if (!canvas) return;
            const link = document.createElement('a');
            link.download = `${instrument?.symbol}-${interval}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
          }}
        >
          <Download size={16} aria-hidden />
          Tải PNG
        </button>
      </div>
      <details className="chart-customization">
        <summary>Tùy chỉnh chart</summary>
        <div className="settings-body">
          <label className="field">
            Kiểu biểu đồ
            <select
              value={preferences.style}
              disabled={!ready || !!preferenceError}
              onChange={(e) => update({ style: e.target.value as 'candles' | 'line' })}
            >
              <option value="candles">Nến</option>
              <option value="line">Đường giá đóng cửa</option>
            </select>
          </label>
          <div className="chart-options">
            {checkboxes.map(([key, label]) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={preferences[key]}
                  disabled={!ready || !!preferenceError}
                  onChange={(e) => update({ [key]: e.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>
          <button
            className="button small"
            disabled={!ready || !!preferenceError}
            onClick={() => update({ ...chartConfig.defaults })}
          >
            Khôi phục tùy chỉnh
          </button>
          {preferenceError && <p className="state-warning">{preferenceError}</p>}
        </div>
      </details>
      <ChartDrawingTools
        target={!loading && current?.status === 'ok' ? canvasTarget : null}
        instrumentId={instrumentId}
        interval={interval}
        candles={current?.candles || []}
      />
      <div className="chart-legend" role="status">
        <span>Nến đã đóng · {interval.toUpperCase()}</span>
        {basis && !costPlottable && (
          <span>Giá vốn ngoài miền số của chart; xem giá trị chính xác ở thẻ bên cạnh.</span>
        )}
        {preferences.costBasis && basis && (
          <span className="cost-legend">
            Giá vốn của tôi: {formatDecimal(basis.averageCost, 8)} {basis.currency}
          </span>
        )}
        {preferences.emaFast && (
          <span>
            EMA{marketDataConfig.emaFast} · {interval.toUpperCase()}
          </span>
        )}
        {preferences.emaSlow && (
          <span>
            EMA{marketDataConfig.emaSlow} · {interval.toUpperCase()}
          </span>
        )}
      </div>
      {hoverBar && (
        <div className="chart-ohlc" aria-label="Giá trị nến đang quan sát">
          <strong>
            {instrument?.symbol} · {formatTime(new Date(hoverBar.time * 1000).toISOString())}
          </strong>
          <span>O {formatDecimal(hoverBar.open, 2)}</span>
          <span>H {formatDecimal(hoverBar.high, 2)}</span>
          <span>L {formatDecimal(hoverBar.low, 2)}</span>
          <span>C {formatDecimal(hoverBar.close, 2)}</span>
          <span>Vol {formatDecimal(hoverBar.volume, 0)}</span>
        </div>
      )}
      {loading || (!current && !error) ? (
        <div className="chart-loading" role="status">
          Đang tải biểu đồ…
        </div>
      ) : error || current?.status === 'unavailable' ? (
        <StatePanel
          title="Chưa có lịch sử giá"
          message={error || current?.message || 'Nguồn chưa khả dụng.'}
        />
      ) : (
        <>
          <div
            className={`live-chart ${preferences.rsi ? 'with-rsi' : ''}`}
            ref={container}
            role="img"
            aria-label={`Biểu đồ ${preferences.style === 'candles' ? 'nến' : 'đường'} khung ${interval}${preferences.costBasis && basis && costPlottable ? ', có đường giá vốn của tôi' : ''}`}
          />
          {chartError && <p className="state-warning">{chartError}</p>}
        </>
      )}
      <div className="source-caption">
        <span>Cập nhật: {formatTime(current?.asOf ?? null)}</span>
        <a href="https://www.tradingview.com/" target="_blank" rel="noreferrer">
          TradingView Lightweight Charts
        </a>
      </div>
      {current?.history && (
        <p className="panel-note">
          {current.history.range === 'available-history' ? 'Lịch sử ngày' : 'Lịch sử phút gần đây'}:{' '}
          {formatDate(current.history.firstAvailableAt)} –{' '}
          {formatDate(current.history.lastAvailableAt)} ·{' '}
          {current.history.count.toLocaleString('vi-VN')} nến đóng.
        </p>
      )}
      {!!current?.history?.omittedBars && (
        <details className="panel-note state-warning">
          <summary>Đã bỏ qua {current.history.omittedBars} nến không hợp lệ</summary>
          <p>Giữ khoảng trống dữ liệu, không sửa giá hoặc dựng nến thay thế.</p>
          <p>{current.history.omittedDates.map(formatDate).join(', ')}</p>
        </details>
      )}

      {Boolean(current?.candles.length) && (
        <details className="candle-details">
          <summary>Xem 10 nến gần nhất dạng bảng</summary>
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Bảng 10 nến gần nhất">
            <table>
              <thead>
                <tr>
                  <th>Thời điểm UTC</th>
                  <th>Mở</th>
                  <th>Cao</th>
                  <th>Thấp</th>
                  <th>Đóng</th>
                </tr>
              </thead>
              <tbody>
                {current!.candles
                  .slice(-10)
                  .reverse()
                  .map((c) => (
                    <tr key={c.time}>
                      <td>
                        {new Date(c.time * 1000).toISOString().slice(0, 16).replace('T', ' ')}
                      </td>
                      <td>{formatDecimal(c.open, 5)}</td>
                      <td>{formatDecimal(c.high, 5)}</td>
                      <td>{formatDecimal(c.low, 5)}</td>
                      <td>{formatDecimal(c.close, 5)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}
