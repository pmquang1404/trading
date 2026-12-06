import type { Quote } from '../../../../../contracts/domain';
import type { Instrument } from '../../../../../config/instruments';

export const shortMarketSymbol = (instrument: Instrument) =>
  instrument.market === 'crypto' ? instrument.baseAsset : instrument.symbol;

export const marketPriceState = (quote?: Quote) =>
  !quote || quote.price === null || quote.freshness === 'UNAVAILABLE'
    ? 'Chưa có giá'
    : quote.freshness === 'STALE'
      ? 'Giá cũ'
      : quote.freshness === 'EOD'
        ? 'Giá theo ngày'
        : quote.freshness === 'DELAYED'
          ? 'Có thể trễ'
          : 'Giá trực tiếp';

export const marketInstrumentRoute = (instrument: Instrument) =>
  instrument.chartOnly
    ? '/charts?' + new URLSearchParams({ symbol: instrument.id })
    : '/market?' + new URLSearchParams({ market: instrument.market, symbol: instrument.id });

export const marketChangeTone = (value: number | null | undefined) =>
  value == null || value === 0 ? 'muted' : value > 0 ? 'positive' : 'negative';
