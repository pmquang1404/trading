import { instruments, instrumentById, type Instrument } from './instruments';
import { vietnamInstrumentIds } from './markets';

/** Chart navigation is separate from quote markets/provider capabilities. */
export const chartGroups = [
  {
    id: 'vietnam',
    label: 'Việt Nam',
    title: 'Chứng khoán Việt Nam',
    defaultSymbol: 'HOSE:VNINDEX',
    instrumentIds: [
      ...new Set([
        'HOSE:VNINDEX',
        ...vietnamInstrumentIds,
        ...instruments.filter((i) => i.market === 'stocks-vn').map((i) => i.id),
      ]),
    ],
  },
  {
    id: 'us',
    label: 'Mỹ',
    title: 'Chứng khoán Mỹ',
    defaultSymbol: 'NASDAQ:AAPL',
    instrumentIds: ['NASDAQ:AAPL', 'NASDAQ:MSFT', 'NASDAQ:NVDA', 'DJ:DJI'],
  },
  {
    id: 'forex',
    label: 'Forex',
    title: 'Thị trường ngoại hối',
    defaultSymbol: 'OANDA:EURUSD',
    instrumentIds: ['OANDA:EURUSD', 'OANDA:GBPUSD', 'OANDA:USDJPY'],
  },
  {
    id: 'crypto',
    label: 'Coin',
    title: 'Tiền mã hóa',
    defaultSymbol: 'BINANCE:BTCUSDT',
    instrumentIds: instruments.filter((i) => i.market === 'crypto').map((i) => i.id),
  },
  {
    id: 'commodities',
    label: 'Hàng hóa',
    title: 'Vàng và dầu',
    defaultSymbol: 'GOLD:XAUUSD',
    instrumentIds: ['GOLD:XAUUSD', 'EIA:WTI', 'EIA:BRENT'],
  },
] as const;
export type ChartGroupId = (typeof chartGroups)[number]['id'];
export const chartGroupById = (id: string | null) => chartGroups.find((g) => g.id === id);
export const chartGroupForInstrument = (id: string) =>
  chartGroups.find((g) => g.instrumentIds.some((symbol) => symbol === id));
export const chartGroupItems = (id: ChartGroupId): Instrument[] =>
  (chartGroupById(id)?.instrumentIds || []).map(instrumentById).filter((i): i is Instrument => !!i);

export function chartRoute(symbol: string, list: string, group?: string) {
  const resolved =
    group === 'favorites' || chartGroupById(group || '')?.instrumentIds.some((id) => id === symbol)
      ? group!
      : chartGroupForInstrument(symbol)?.id;
  const query = new URLSearchParams({ symbol, list });
  if (resolved) query.set('group', resolved);
  return '/charts?' + query;
}
