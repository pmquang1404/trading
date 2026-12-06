'use client';
import Decimal from 'decimal.js';
import { RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { valuationConfig as config } from '@project/config/valuation';
import type { IndexValuationResponse } from '@project/contracts/domain';
import { retainedValuation } from '@/lib/domain/valuation';
import { formatDecimal, formatTime } from '@/lib/domain/format';

export function IndexValuation({ instrumentId }: { instrumentId: string }) {
  return instrumentId === config.instrumentId ? <ValuationCard /> : null;
}
function ValuationCard() {
  const [data, setData] = useState<IndexValuationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let disposed = false,
      controller: AbortController | null = null;
    const load = async () => {
      if (disposed || controller) return;
      const request = new AbortController();
      controller = request;
      setLoading(true);
      try {
        const response = await fetch(
          '/api/market/valuation?' + new URLSearchParams({ instrumentId: config.instrumentId }),
          { cache: 'no-store', signal: request.signal },
        );
        if (!response.ok) throw new Error('REQUEST_FAILED');
        const value = (await response.json()) as IndexValuationResponse;
        if (value.instrumentId !== config.instrumentId || value.source !== config.providerId)
          throw new Error('WRONG_SOURCE');
        if (!disposed) setData(value);
      } catch {
        if (!disposed && !request.signal.aborted)
          setData((previous) => retainedValuation(previous, Date.now()));
      } finally {
        if (controller === request) controller = null;
        if (!disposed) setLoading(false);
      }
    };
    void load();
    const onVisible = () => {
      if (!document.hidden) void load();
    };
    const timer = setInterval(onVisible, config.clientPollMs);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      disposed = true;
      controller?.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [version]);
  useEffect(() => {
    if (!data?.receivedAt) return;
    const remaining = Date.parse(data.receivedAt) + config.staleMaxAgeMs - Date.now();
    const timer = setTimeout(
      () => setData((previous) => retainedValuation(previous, Date.now())),
      Math.max(0, remaining + 1),
    );
    return () => clearTimeout(timer);
  }, [data?.receivedAt]);
  const hasData = data?.status === 'ok' || data?.status === 'stale';
  const cap = data?.marketCap ? new Decimal(data.marketCap).div(1_000_000_000).toString() : null;
  return (
    <section className="index-valuation" aria-label="Định giá VNINDEX" aria-busy={loading}>
      <div className="valuation-heading">
        <h3>Định giá VNINDEX</h3>
        <button
          className="icon-button"
          aria-label="Cập nhật định giá VNINDEX"
          disabled={loading}
          onClick={() => setVersion((v) => v + 1)}
        >
          <RefreshCw size={16} aria-hidden />
        </button>
      </div>
      <dl>
        <div>
          <dt>P/E</dt>
          <dd>
            {formatDecimal(hasData ? data.pe : null)}
            {hasData && data.pe !== null ? ' lần' : ''}
          </dd>
        </div>
        <div>
          <dt>P/B</dt>
          <dd>
            {formatDecimal(hasData ? data.pb : null)}
            {hasData && data.pb !== null ? ' lần' : ''}
          </dd>
        </div>
        <div className="valuation-cap">
          <dt>Vốn hóa (tỷ VND)</dt>
          <dd>{formatDecimal(hasData ? cap : null, 0)}</dd>
        </div>
      </dl>
      <p role="status">
        {loading && !data
          ? 'Đang tải định giá…'
          : data?.status === 'stale'
            ? 'Kết nối gián đoạn · số liệu đã lưu'
            : hasData
              ? 'Số liệu tham khảo · có thể trễ'
              : 'Chưa có dữ liệu định giá.'}
      </p>
      {hasData && <p>Lần tải gần nhất: {formatTime(data.receivedAt)}.</p>}
    </section>
  );
}
