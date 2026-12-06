/** Per-process cache with in-flight coalescing. Multi-instance deployments need shared cache. */
type Entry<T> = { value: T; at: number };
export class RequestCache<T> {
  private entries = new Map<string, Entry<T>>();
  private pending = new Map<string, Promise<T>>();
  peek(key: string) {
    return this.entries.get(key);
  }
  async get(key: string, ttl: number, load: () => Promise<T>): Promise<T> {
    const cached = this.entries.get(key);
    if (cached && Date.now() - cached.at < ttl) return cached.value;
    const pending = this.pending.get(key);
    if (pending) return pending;
    const promise = load()
      .then((value) => {
        this.entries.set(key, { value, at: Date.now() });
        return value;
      })
      .finally(() => this.pending.delete(key));
    this.pending.set(key, promise);
    return promise;
  }
}
