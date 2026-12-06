import type { Instrument } from '@project/config/instruments';
import type { PriceHistoryResponse } from '@project/contracts/domain';
import { marketDataConfig as config } from '@project/config/market-data';
import { normalizePublishedOil } from '../../domain/eia-published';
import { RequestCache } from '../cache';
import { requestBytes, ProviderError } from '../http';
type PublishedHistory = {
  points: PriceHistoryResponse['points'];
  receivedAt: string;
  sourceUrl: string;
};
const cache = new RequestCache<PublishedHistory>();

export function fetchPublishedOilHistory(instrument: Instrument): Promise<PublishedHistory> {
  const series = instrument.providerSymbol;
  if (
    instrument.provider !== config.eia.id ||
    instrument.currency !== 'USD' ||
    (series !== 'RWTC' && series !== 'RBRTE')
  )
    throw new ProviderError('Mã dầu chưa được hỗ trợ.', 'invalid-data');
  return cache.get(series, config.eia.ttlMs, async () => {
    const sourceUrl = new URL(config.eia.publishedFiles[series], config.eia.publishedBaseUrl);
    const bytes = await requestBytes(sourceUrl, config.eia.maxPublishedBytes);
    const received = Date.now();
    return {
      points: normalizePublishedOil(bytes, series, received),
      receivedAt: new Date(received).toISOString(),
      sourceUrl: sourceUrl.toString(),
    };
  });
}
