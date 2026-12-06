'use client';
import { useEffect, useRef, useState } from 'react';
import type { UTCTimestamp, AutoscaleInfo } from 'lightweight-charts';
import type { Instrument } from '@project/config/instruments';
import type { PriceHistoryResponse } from '@project/contracts/domain';
import { marketOverviewConfig } from '@project/config/market-overview';
import { decimalToChartNumber, type CostBasis } from '@/lib/domain/chart-overlays';

/** Local renderer only. Cost basis never enters a request, widget or URL. */
export function DailyPriceChart({
  instrument,
  points,
  costBasis = null,
  className = 'overview-price-chart',
  label,
}: {
  instrument: Instrument;
  points: PriceHistoryResponse['points'];
  costBasis?: CostBasis | null;
  className?: string;
  label: string;
}) {
  const container = useRef<HTMLDivElement>(null),
    [error, setError] = useState(false);
  const cost =
    costBasis?.instrumentId === instrument.id && costBasis.currency === instrument.currency
      ? decimalToChartNumber(costBasis.averageCost)
      : null;
  useEffect(() => {
    if (!container.current || !points.length) return;
    let disposed = false,
      remove: (() => void) | undefined;
    setError(false);
    import('lightweight-charts')
      .then(({ createChart, AreaSeries, ColorType, LineStyle }) => {
        if (disposed || !container.current) return;
        const css = getComputedStyle(container.current),
          color = (name: string) => css.getPropertyValue('--color-' + name).trim();
        const chart = createChart(container.current, {
          autoSize: true,
          handleScroll: false,
          handleScale: false,
          layout: {
            background: { type: ColorType.Solid, color: color('panel') },
            textColor: color('muted'),
            fontSize: 12,
            attributionLogo: true,
          },
          grid: { vertLines: { visible: false }, horzLines: { color: color('chart-grid') } },
          rightPriceScale: { borderVisible: false },
          timeScale: { borderVisible: false, minBarSpacing: 0.01, timeVisible: false },
          localization: { locale: 'vi-VN' },
        });
        // Assign cleanup immediately, including when a later renderer call fails.
        let resize: ResizeObserver | undefined;
        remove = () => {
          resize?.disconnect();
          chart.remove();
        };
        const precision = marketOverviewConfig.priceDigits[instrument.currency] ?? 2;
        const series = chart.addSeries(AreaSeries, {
          lineColor: color('accent'),
          topColor: color('accent-soft'),
          bottomColor: color('panel'),
          lineWidth: 2,
          priceLineVisible: false,
          priceFormat: { type: 'price', precision, minMove: 10 ** -precision },
          autoscaleInfoProvider: (base: () => AutoscaleInfo | null) => {
            const info = base();
            return info?.priceRange && cost !== null
              ? {
                  ...info,
                  priceRange: {
                    minValue: Math.min(info.priceRange.minValue, cost),
                    maxValue: Math.max(info.priceRange.maxValue, cost),
                  },
                }
              : info;
          },
        });
        series.setData(
          points.map((p) => ({ time: p.time as UTCTimestamp, value: Number(p.value) })),
        );
        if (cost !== null)
          series.createPriceLine({
            price: cost,
            color: color('info'),
            lineWidth: 2,
            lineStyle: LineStyle.Dashed,
            axisLabelVisible: true,
            title: 'Giá vốn hiện tại',
          });
        chart.timeScale().fitContent();
        resize = new ResizeObserver(() => chart.timeScale().fitContent());
        resize.observe(container.current);
      })
      .catch(() => {
        remove?.();
        remove = undefined;
        if (!disposed) setError(true);
      });
    return () => {
      disposed = true;
      remove?.();
    };
  }, [points, instrument.id, instrument.currency, cost]);
  return (
    <div ref={container} className={`${className} daily-price-chart`} role="img" aria-label={label}>
      {error && (
        <p className="daily-chart-error" role="status">
          Chưa vẽ được biểu đồ. Giá và giá vốn vẫn có trong thông tin vị thế.
        </p>
      )}
    </div>
  );
}
