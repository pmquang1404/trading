import 'server-only';
import { valuationConfig as config } from '@project/config/valuation';
import { fetchCafeFValuation } from './providers/cafef';
import { ValuationCache } from './valuation-cache';
const cache = new ValuationCache(
  fetchCafeFValuation,
  () => process.env[config.enabledEnv] === 'true',
);
export const getIndexValuation = () => cache.get();
