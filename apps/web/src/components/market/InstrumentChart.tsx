'use client';
import type { Instrument } from '@project/config/instruments';
import { MarketChart } from './MarketChart';
import { TradingViewEmbed } from './TradingViewEmbed';
import type { CostBasis } from '@/lib/domain/chart-overlays';
import { StatePanel } from '../ui';
import { ProChart } from './ProChart';
import { marketDataConfig } from '@project/config/market-data';
import { chartEngineConfig } from '@project/config/chart-engine';
import { chartDataMode } from '@/lib/domain/chart-routing';
export function InstrumentChart({
  instrument,
  mode = 'auto',
  costBasis = null,
}: {
  instrument: Instrument;
  mode?: 'auto' | 'api' | 'tradingview';
  costBasis?: CostBasis | null;
}) {
  const resolved = chartDataMode(instrument, mode);
  if (resolved === 'api')
    if (
      instrument.provider === marketDataConfig.dnse.id &&
      chartEngineConfig.vietnamEngine === 'pro'
    )
      return <ProChart key={instrument.id} instrumentId={instrument.id} costBasis={costBasis} />;
    else
      return <MarketChart key={instrument.id} instrumentId={instrument.id} costBasis={costBasis} />;
  if (resolved === 'tradingview' && instrument.tradingViewSymbol)
    return (
      <TradingViewEmbed
        key={instrument.id}
        symbol={instrument.tradingViewSymbol}
        restricted={instrument.widget === false}
      />
    );
  return (
    <StatePanel
      title="Chưa có chart"
      message="Chưa có biểu đồ cho mã này. Vui lòng chọn mã khác."
    />
  );
}
