import 'server-only';
import { valuationConfig as config } from '@project/config/valuation';
import { normalizeCafeFValuation } from '@/lib/domain/valuation';
import { requestJSON } from '../http';

export async function fetchCafeFValuation() {
  // No user input, token, portfolio or arbitrary upstream URL is forwarded.
  const raw = await requestJSON(new URL(config.endpoint));
  return normalizeCafeFValuation(raw, Date.now());
}
