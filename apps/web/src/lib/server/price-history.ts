import 'server-only';
import type { PriceHistoryResponse } from '@project/contracts/domain';
import { instrumentById } from '@project/config/instruments';
import { marketDataConfig } from '@project/config/market-data';
import { marketOverviewConfig as config } from '@project/config/market-overview';
import { RequestCache } from './cache';
import { fetchLongCryptoHistory, fetchLongOilHistory } from './providers/long-history';
import { fetchBinanceTime } from './providers/binance';
import { getCandleResponse } from './market-service';
import { fetchPublishedOilHistory } from './providers/eia-published';
const history = new RequestCache<PriceHistoryResponse>();
const failures = new Map<string, { at: number; payload: PriceHistoryResponse }>();
export async function getPriceHistory(id: string): Promise<PriceHistoryResponse> {
  const instrument = instrumentById(id);
  if (!instrument) throw new Error('UNKNOWN_INSTRUMENT');
  const base: PriceHistoryResponse = {
    instrumentId: id,
    currency: instrument.currency,
    source: instrument.provider || 'unconfigured',
    status: 'unavailable',
    points: [],
    asOf: null,
    receivedAt: new Date().toISOString(),
    firstAvailableAt: null,
    lastAvailableAt: null,
    omittedBars: 0,
    adjustment: 'unknown',
    message: null,
  };
  if (
    ![marketDataConfig.dnse.id, marketDataConfig.binance.id, marketDataConfig.eia.id].includes(
      instrument.provider || '',
    )
  )
    return {
      ...base,
      message:
        'Mã này hiện chưa có lịch sử giá để xem tại trang tổng quan. Bạn có thể mở biểu đồ kỹ thuật tham khảo.',
    };
  const failure = failures.get(id);
  if (failure && Date.now() - failure.at < config.historyFailureTtlMs) return failure.payload;
  try {
    return await history.get(
      id,
      instrument.provider === marketDataConfig.eia.id
        ? marketDataConfig.eia.ttlMs
        : instrument.provider === marketDataConfig.dnse.id
          ? marketDataConfig.dnse.dailyTtlMs
          : config.cryptoHistoryTtlMs,
      async () => {
        let points: PriceHistoryResponse['points'],
          omittedBars = 0,
          asOf: string | null = null,
          receivedAt: string | null = null;
        if (instrument.provider === marketDataConfig.dnse.id) {
          const candles = await getCandleResponse(id, '1d');
          if (candles.status !== 'ok')
            throw new Error(candles.message || 'Nguồn lịch sử chưa sẵn sàng.');
          points = candles.candles.map((c) => ({ time: c.time, value: c.close }));
          omittedBars = candles.history?.omittedBars ?? 0;
          asOf = candles.asOf;
        } else if (instrument.provider === marketDataConfig.binance.id)
          points = await fetchLongCryptoHistory(instrument, await fetchBinanceTime());
        else if (process.env.EIA_API_KEY) points = await fetchLongOilHistory(instrument);
        else {
          const published = await fetchPublishedOilHistory(instrument);
          points = published.points;
          receivedAt = published.receivedAt;
        }
        if (!points.length) throw new Error('Chưa nhận được lịch sử giá cho mã này.');
        const firstAvailableAt = new Date(points[0].time * 1000).toISOString(),
          lastAvailableAt = new Date(points.at(-1)!.time * 1000).toISOString();
        failures.delete(id);
        return {
          ...base,
          status: 'ok',
          points,
          omittedBars,
          asOf: asOf || lastAvailableAt,
          firstAvailableAt,
          lastAvailableAt,
          receivedAt: receivedAt || new Date().toISOString(),
        };
      },
    );
  } catch {
    const payload = {
      ...base,
      message: 'Chưa tải được lịch sử giá. Hãy thử lại sau.',
    };
    failures.set(id, { at: Date.now(), payload });
    return payload;
  }
}
