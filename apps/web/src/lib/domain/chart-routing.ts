import type { Instrument } from '../../../../../config/instruments';
import { marketDataConfig } from '../../../../../config/market-data';

/** Vietnamese instruments must never silently fall back to a restricted hosted widget. */
export function chartDataMode(instrument: Instrument, requested: 'api' | 'tradingview' | 'auto') {
  if (instrument.market === 'stocks-vn')
    return instrument.provider === marketDataConfig.dnse.id && instrument.apiHistory
      ? 'api'
      : 'unavailable';
  if (requested === 'api') return instrument.apiHistory ? 'api' : 'unavailable';
  if (requested === 'auto' && instrument.apiHistory) return 'api';
  return instrument.tradingViewSymbol ? 'tradingview' : 'unavailable';
}
