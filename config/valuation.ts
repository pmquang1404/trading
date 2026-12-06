/** Experimental website feed; opt-in only, never a production entitlement. */
export const valuationConfig = {
  instrumentId: 'HOSE:VNINDEX',
  providerId: 'cafef-valuation-experimental',
  endpoint: 'https://cafef.vn/du-lieu/Ajax/PageNew/FinanceData/GetDataChartPE.ashx',
  sourceUrl: 'https://cafef.vn/du-lieu.chn',
  enabledEnv: 'CAFEF_EXPERIMENTAL_ENABLED',
  ttlMs: 1_800_000,
  failureTtlMs: 60_000,
  staleMaxAgeMs: 21_600_000,
  clientPollMs: 300_000,
  maxHistoryRows: 20_000,
  documentationHref: '/docs#valuation',
} as const;
