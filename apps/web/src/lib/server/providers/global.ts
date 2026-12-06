import { z } from 'zod';
import Decimal from 'decimal.js';
import type { Quote } from '@project/contracts/domain';
import type { Instrument } from '@project/config/instruments';
import { marketDataConfig as config } from '@project/config/market-data';
import { positiveDecimal } from '../../domain/validation';
import { unavailableQuote } from '../../domain/quotes';
import { ProviderError, requestJSON } from '../http';
import { fetchPublishedOilHistory } from './eia-published';
const goldSchema = z.object({
  symbol: z.literal('XAU'),
  currency: z.literal('USD'),
  price: z.number().finite().positive(),
  updatedAt: z.iso.datetime(),
});
export function normalizeGold(raw: unknown, instrument: Instrument, receivedAt: string): Quote {
  const data = goldSchema.parse(raw);
  if (
    instrument.providerSymbol !== data.symbol ||
    instrument.currency !== data.currency ||
    Date.parse(data.updatedAt) > Date.parse(receivedAt) + config.futureTimestampToleranceMs
  )
    throw new ProviderError('Vàng không khớp mã, đơn vị hoặc thời gian.', 'invalid-data');
  return {
    ...unavailableQuote(instrument, config.gold.id),
    price: new Decimal(data.price).toFixed(),
    asOf: data.updatedAt,
    receivedAt,
    freshness:
      Date.parse(receivedAt) - Date.parse(data.updatedAt) > config.staleMaxAgeMs
        ? 'STALE'
        : 'DELAYED',
  };
}
const oilRowSchema = z.object({
  series: z.enum(['RWTC', 'RBRTE']),
  period: z.iso.date(),
  value: positiveDecimal.nullable(),
  units: z.literal('$/BBL'),
});
const oilSchema = z.object({
  response: z.object({ frequency: z.literal('daily'), data: z.array(oilRowSchema) }),
});
export function normalizeOil(raw: unknown, instruments: Instrument[], receivedAt: string): Quote[] {
  const rows = oilSchema.parse(raw).response.data;
  return instruments.map((instrument) => {
    const observations = rows
      .filter((r) => r.series === instrument.providerSymbol && r.value !== null)
      .sort((a, b) => b.period.localeCompare(a.period));
    if (
      !observations.length ||
      instrument.currency !== 'USD' ||
      new Set(observations.map((r) => r.period)).size !== observations.length
    )
      throw new ProviderError('EIA thiếu chuỗi dầu hoặc có ngày trùng.', 'invalid-data');
    const latest = observations[0],
      previous = observations[1];
    const asOf = latest.period + 'T00:00:00.000Z';
    if (Date.parse(asOf) > Date.parse(receivedAt))
      throw new ProviderError('EIA có ngày quan sát ở tương lai.', 'invalid-data');
    return {
      ...unavailableQuote(instrument, config.eia.id),
      price: latest.value,
      referencePrice: previous?.value ?? null,
      changePct: previous
        ? new Decimal(latest.value!).div(previous.value!).minus(1).mul(100).toNumber()
        : null,
      changePeriod: previous ? 'previous-observation' : null,
      asOf,
      receivedAt,
      freshness: 'EOD' as const,
    };
  });
}
export async function fetchGold(instrument: Instrument) {
  const raw = await requestJSON(new URL(config.gold.pricePath, config.gold.baseUrl));
  return [normalizeGold(raw, instrument, new Date().toISOString())];
}
/** Same EIA daily series as the API, supplied by the official public workbook. */
export function normalizePublishedOilQuote(
  history: { points: { time: number; value: string }[]; receivedAt: string },
  instrument: Instrument,
): Quote {
  if (
    instrument.provider !== config.eia.id ||
    instrument.currency !== 'USD' ||
    !['RWTC', 'RBRTE'].includes(instrument.providerSymbol || '')
  )
    throw new ProviderError('Mã hoặc đơn vị dầu không hợp lệ.', 'invalid-data');
  const latest = history.points.at(-1),
    previous = history.points.at(-2);
  if (
    !latest ||
    !new Decimal(latest.value).isFinite() ||
    new Decimal(latest.value).lte(0) ||
    !Number.isFinite(Date.parse(history.receivedAt)) ||
    latest.time * 1000 > Date.parse(history.receivedAt)
  )
    throw new ProviderError('Giá dầu hiện tại chưa hợp lệ.', 'invalid-data');
  const validPrevious =
    previous && previous.time < latest.time && new Decimal(previous.value).gt(0) ? previous : null;
  return {
    ...unavailableQuote(instrument, config.eia.id),
    price: latest.value,
    referencePrice: validPrevious?.value ?? null,
    changePct: validPrevious
      ? new Decimal(latest.value).div(validPrevious.value).minus(1).mul(100).toNumber()
      : null,
    changePeriod: validPrevious ? 'previous-observation' : null,
    asOf: new Date(latest.time * 1000).toISOString(),
    receivedAt: history.receivedAt,
    freshness: 'EOD',
  };
}
export async function fetchOil(instruments: Instrument[]) {
  if (!process.env.EIA_API_KEY)
    return Promise.all(
      instruments.map(async (instrument) =>
        normalizePublishedOilQuote(await fetchPublishedOilHistory(instrument), instrument),
      ),
    );
  const url = new URL(config.eia.path, config.eia.baseUrl);
  url.searchParams.set('api_key', process.env.EIA_API_KEY);
  url.searchParams.set('frequency', 'daily');
  url.searchParams.set('data[0]', 'value');
  for (const instrument of instruments)
    url.searchParams.append('facets[series][]', instrument.providerSymbol!);
  url.searchParams.set('sort[0][column]', 'period');
  url.searchParams.set('sort[0][direction]', 'desc');
  url.searchParams.set('length', '12');
  const raw = await requestJSON(url);
  return normalizeOil(raw, instruments, new Date().toISOString());
}
