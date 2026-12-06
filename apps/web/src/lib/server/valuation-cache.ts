import type { IndexValuationResponse } from '../../../../../contracts/domain';
import { valuationConfig as config } from '../../../../../config/valuation';
import { emptyValuation, retainedValuation } from '../domain/valuation';

/** Per-process cache; scale-out needs shared cache and quota. */
export class ValuationCache {
  private value: IndexValuationResponse | null = null;
  private retryAfter = 0;
  private pending: Promise<IndexValuationResponse> | null = null;
  constructor(
    private load: () => Promise<IndexValuationResponse>,
    private enabled: () => boolean,
    private now: () => number = Date.now,
  ) {}
  async get(): Promise<IndexValuationResponse> {
    if (!this.enabled()) return emptyValuation('disabled', 'Nguồn định giá CafeF chưa được bật.');
    const now = this.now();
    if (this.retryAfter > now) return retainedValuation(this.value, now);
    if (
      this.value?.receivedAt &&
      now - Date.parse(this.value.receivedAt) >= 0 &&
      now - Date.parse(this.value.receivedAt) < config.ttlMs
    )
      return this.value;
    if (this.pending) return this.pending;
    this.pending = this.load()
      .then((value) => {
        this.value = value;
        this.retryAfter = 0;
        return value;
      })
      .catch((error: unknown) => {
        const retryAt =
          error &&
          typeof error === 'object' &&
          'retryAt' in error &&
          typeof error.retryAt === 'string'
            ? Date.parse(error.retryAt)
            : 0;
        this.retryAfter = Math.max(
          this.now() + config.failureTtlMs,
          Number.isFinite(retryAt) ? retryAt : 0,
        );
        return retainedValuation(this.value, this.now());
      })
      .finally(() => {
        this.pending = null;
      });
    return this.pending;
  }
}
