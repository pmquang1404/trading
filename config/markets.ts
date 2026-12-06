import type { Instrument } from './instruments';
export const vietnamInstrumentIds = [
  'HOSE:SSI',
  'HOSE:VCI',
  'HOSE:FPT',
  'HOSE:VNINDEX',
  'HOSE:HPG',
  'HOSE:MWG',
  'HOSE:VCB',
  'HNX:PVS',
  'HOSE:VNM',
  'UPCOM:ACV',
];
export const markets: {
  id: Instrument['market'];
  label: string;
  description: string;
  note: string;
}[] = [
  {
    id: 'global',
    label: 'Vàng · Dầu · Chỉ số',
    description:
      'Vàng spot, dầu WTI/Brent theo ngày và chỉ số Dow Jones. Mỗi tài sản có nguồn và đơn vị riêng.',
    note: 'Không cộng turnover hoặc volume giữa vàng, dầu và chỉ số. Chỉ số đo bằng điểm, không phải USD.',
  },
  {
    id: 'stocks-vn',
    label: 'Chứng khoán Việt Nam',
    description:
      'Các mã Việt Nam trong catalog có giá và lịch sử DNSE thử nghiệm khi bật trên server.',
    note: 'Giá cổ phiếu bằng VND, chỉ số bằng điểm. Độ trễ và trạng thái điều chỉnh quyền lịch sử chưa được nguồn cam kết.',
  },
  {
    id: 'crypto',
    label: 'Crypto',
    description: 'Crypto spot · giá và nến thật từ Binance public, bằng USDT.',
    note: 'Giá bằng USDT; USDT không đồng nhất với USD.',
  },
];
export const marketById = (id: string) => markets.find((market) => market.id === id);
export const popularInstrumentIds = [
  'BINANCE:BTCUSDT',
  'GOLD:XAUUSD',
  'DJ:DJI',
  'HOSE:VNINDEX',
  'HOSE:SSI',
  'HOSE:VCI',
  'HOSE:FPT',
  'EIA:WTI',
  'EIA:BRENT',
];
