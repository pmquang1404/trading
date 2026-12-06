'use client';
import { useEffect, useState } from 'react';
import type { IChartApi, ISeriesApi, IPriceLine, UTCTimestamp } from 'lightweight-charts';
import { MousePointer2, Minus, TrendingUp, Ruler, Layers, Undo2, RotateCcw } from 'lucide-react';
import { chartToolsConfig as config } from '@project/config/chart-tools';
import type { Candle } from '@project/contracts/domain';
import type { ChartInterval } from '@project/config/market-data';
import { useChartDrawings } from '@/lib/hooks/useChartDrawings';
import {
  chartDrawingSchema,
  fibonacciLevels,
  measurePoints,
  type ChartPoint,
} from '@/lib/domain/chart-tools';
import { formatDecimal, formatPercent, formatTime } from '@/lib/domain/format';
export type DrawableChart = {
  chart: IChartApi;
  price: ISeriesApi<'Candlestick'> | ISeriesApi<'Line'>;
};
type Tool = (typeof config.tools)[number]['id'];
const icons = {
  cursor: MousePointer2,
  horizontal: Minus,
  trend: TrendingUp,
  fibonacci: Layers,
  measure: Ruler,
};
export function ChartDrawingTools({
  target,
  instrumentId,
  interval,
  candles,
}: {
  target: DrawableChart | null;
  instrumentId: string;
  interval: ChartInterval;
  candles: Candle[];
}) {
  const drawings = useChartDrawings(instrumentId, interval),
    [tool, setTool] = useState<Tool>('cursor'),
    [anchor, setAnchor] = useState<ChartPoint | null>(null),
    [price, setPrice] = useState(''),
    [message, setMessage] = useState(''),
    [measurement, setMeasurement] = useState<ReturnType<typeof measurePoints> | null>(null);
  useEffect(() => {
    setAnchor(null);
    setTool('cursor');
    setMeasurement(null);
    setMessage('');
  }, [instrumentId, interval]);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAnchor(null);
        setTool('cursor');
      }
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, []);
  function commit(a: ChartPoint, b?: ChartPoint) {
    if (tool === 'measure' && b) {
      setMeasurement(measurePoints(a, b, candles));
      setAnchor(null);
      setTool('cursor');
      return;
    }
    const result = chartDrawingSchema.safeParse({
      id: crypto.randomUUID(),
      instrumentId,
      interval,
      type: tool,
      a,
      ...(b ? { b } : {}),
    });
    if (!result.success) {
      setMessage(result.error.issues[0].message);
      return;
    }
    if (drawings.add(result.data)) {
      setAnchor(null);
      setTool('cursor');
      setMessage('Đã lưu bản vẽ trên thiết bị.');
    }
  }
  useEffect(() => {
    if (!target || tool === 'cursor' || !drawings.ready || drawings.error) return;
    const click: Parameters<IChartApi['subscribeClick']>[0] = (event) => {
      if (!event.point || typeof event.time !== 'number' || (event.paneIndex ?? 0) !== 0) return;
      const value = target.price.coordinateToPrice(event.point.y);
      if (value === null || !Number.isFinite(value) || value < 0) return;
      const point = { time: Number(event.time), price: Number(value) };
      if (tool === 'horizontal') commit(point);
      else if (!anchor) {
        setAnchor(point);
        setMessage('Chọn điểm thứ hai. Escape để hủy.');
      } else commit(anchor, point);
    };
    target.chart.subscribeClick(click);
    return () => target.chart.unsubscribeClick(click);
  }, [target, tool, anchor, drawings.ready, drawings.error, drawings.add, candles]);
  useEffect(() => {
    if (!target) return;
    let disposed = false;
    const lines: IPriceLine[] = [],
      series: ISeriesApi<'Line'>[] = [];
    import('lightweight-charts')
      .then(({ LineSeries }) => {
        if (disposed) return;
        const color = getComputedStyle(document.documentElement)
          .getPropertyValue('--color-info')
          .trim();
        for (const item of drawings.items) {
          if (item.type === 'horizontal')
            lines.push(
              target.price.createPriceLine({
                price: item.a.price,
                color,
                lineWidth: 1,
                lineStyle: 2,
                axisLabelVisible: true,
                title: 'Mức giá cá nhân',
              }),
            );
          if (item.type === 'fibonacci' && item.b)
            for (const level of fibonacciLevels(item.a.price, item.b.price))
              lines.push(
                target.price.createPriceLine({
                  price: level.price,
                  color,
                  lineWidth: 1,
                  lineStyle: 2,
                  axisLabelVisible: true,
                  title: `Fib ${(level.ratio * 100).toFixed(1)}%`,
                }),
              );
          if (item.type === 'trend' && item.b) {
            if (
              !candles.some((c) => c.time === item.a.time) ||
              !candles.some((c) => c.time === item.b!.time)
            )
              continue;
            const drawing = target.chart.addSeries(LineSeries, {
              color,
              lineWidth: 2,
              lastValueVisible: false,
              priceLineVisible: false,
              crosshairMarkerVisible: false,
              autoscaleInfoProvider: () => null,
            });
            const points = [item.a, item.b].sort((a, b) => a.time - b.time);
            drawing.setData(points.map((p) => ({ time: p.time as UTCTimestamp, value: p.price })));
            series.push(drawing);
          }
        }
      })
      .catch(() => {
        if (!disposed) setMessage('Chưa vẽ được công cụ phân tích.');
      });
    return () => {
      disposed = true;
      try {
        for (const line of lines) target.price.removePriceLine(line);
        for (const line of series) target.chart.removeSeries(line);
      } catch {
        /* Parent chart may already have been removed. */
      }
    };
  }, [target, drawings.items, candles]);
  const disabled = !target || !drawings.ready || !!drawings.error;
  return (
    <section className="chart-drawing-tools" aria-label="Công cụ vẽ và đo chart">
      <div className="drawing-toolbar" role="toolbar" aria-label="Công cụ phân tích">
        {config.tools.map((item) => {
          const Icon = icons[item.id];
          return (
            <button
              key={item.id}
              className={`button small ${tool === item.id ? 'primary' : ''}`}
              aria-pressed={tool === item.id}
              disabled={disabled}
              title={item.hint}
              onClick={() => {
                setTool(item.id);
                setAnchor(null);
                setMessage('');
              }}
            >
              <Icon size={16} aria-hidden />
              {item.label}
            </button>
          );
        })}
        <button
          className="button small"
          disabled={disabled || !drawings.items.length}
          onClick={drawings.removeLast}
        >
          <Undo2 size={16} aria-hidden />
          Xóa nét cuối
        </button>
        <button
          className="button small"
          disabled={disabled || !drawings.canRestore}
          onClick={drawings.restore}
        >
          <RotateCcw size={16} aria-hidden />
          Khôi phục nét
        </button>
      </div>
      <p className="drawing-hint" role="status">
        {anchor
          ? 'Đã chọn điểm đầu. Chọn điểm thứ hai hoặc nhấn Escape.'
          : config.tools.find((t) => t.id === tool)?.hint}{' '}
        {drawings.items.length}/{config.maxDrawingsPerChart} bản vẽ · {interval.toUpperCase()}
      </p>
      <details>
        <summary>Nhập mức giá và xem bản vẽ</summary>
        <form
          className="drawing-price-form"
          onSubmit={(e) => {
            e.preventDefault();
            const value = Number(price);
            if (price.trim() === '' || !Number.isFinite(value) || value < 0) {
              setMessage('Nhập mức giá hợp lệ, không âm.');
              return;
            }
            if (
              drawings.add({
                id: crypto.randomUUID(),
                instrumentId,
                interval,
                type: 'horizontal',
                a: { time: candles.at(-1)!.time, price: value },
              })
            ) {
              setPrice('');
              setMessage('Đã lưu đường ngang.');
            }
          }}
        >
          <label className="field">
            Mức giá đường ngang
            <input
              type="number"
              min="0"
              step="any"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </label>
          <button className="button small" disabled={disabled || !candles.length}>
            Thêm đường ngang
          </button>
        </form>
        <ul className="drawing-list">
          {drawings.items.map((item) => (
            <li key={item.id}>
              {config.tools.find((t) => t.id === item.type)?.label} ·{' '}
              {formatDecimal(String(item.a.price), 4)}
              {item.b ? ` / ${formatDecimal(String(item.b.price), 4)}` : ''} ·{' '}
              {formatTime(new Date(item.a.time * 1000).toISOString())}
            </li>
          ))}
        </ul>
        <p className="small-text muted">
          Bản vẽ lưu riêng theo mã và khung nến trên thiết bị, để bạn theo dõi. Fibonacci là các mức
          giá chiếu ngang; chưa kéo sửa điểm neo.
        </p>
      </details>
      {(message || drawings.error || drawings.notice) && (
        <p role="status" className="panel-note">
          {drawings.error || drawings.notice || message}
        </p>
      )}
      {measurement && (
        <p className="measurement-result">
          Chênh lệch {formatDecimal(String(measurement.delta), 4)} ·{' '}
          {formatPercent(measurement.percent)} · {measurement.bars ?? '—'} nến. Đo từ hai mức giá đã
          chọn, không phải kết quả giao dịch.
        </p>
      )}
    </section>
  );
}
