'use client';
import { useEffect, useState } from 'react';
import { useMarket } from '../providers/MarketProvider';
import { marketDataConfig } from '@project/config/market-data';
import { formatDecimal, formatTime } from '@/lib/domain/format';
import { Badge } from '../ui';
import { instrumentById } from '@project/config/instruments';
type Sample = { receivedAt: string; barAt: string; price: string; result: string };
export function MarketFeedMonitor({ instrumentId }: { instrumentId: string }) {
  const instrument = instrumentById(instrumentId)!;
  const { snapshot, error, refresh } = useMarket(),
    [pending, setPending] = useState(false),
    [samples, setSamples] = useState<Sample[]>([]),
    [now, setNow] = useState<number | null>(null);
  const quote = snapshot?.quotes.find((q) => q.instrumentId === instrumentId),
    provider = snapshot?.providers.find((p) => p.id === marketDataConfig.dnse.id);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), marketDataConfig.dnse.clockTickMs);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (
      quote?.feed !== marketDataConfig.dnse.id ||
      !quote.price ||
      !quote.asOf ||
      quote.freshness === 'STALE' ||
      quote.freshness === 'UNAVAILABLE'
    )
      return;
    const { price, receivedAt, asOf } = quote;
    setSamples((old) => {
      if (old[0]?.receivedAt === receivedAt) return old;
      const previous = old[0],
        result = !previous
          ? 'Mẫu đầu tiên'
          : previous.price !== price
            ? 'Giá đã đổi'
            : previous.barAt !== asOf
              ? 'Mốc nến mới, giá giữ nguyên'
              : 'Nguồn trả lại cùng giá/mốc nến';
      return [{ price, receivedAt, barAt: asOf, result }, ...old].slice(
        0,
        marketDataConfig.dnse.monitorSamples,
      );
    });
  }, [quote?.price, quote?.asOf, quote?.receivedAt, quote?.freshness, quote?.feed]);
  const age =
    quote?.asOf && now !== null
      ? Math.max(0, Math.floor((now - Date.parse(quote.asOf)) / 1000))
      : null;
  const ageText =
    age === null
      ? '—'
      : age >= 86400
        ? `${Math.floor(age / 86400)} ngày ${Math.floor((age % 86400) / 3600)} giờ`
        : age >= 3600
          ? `${Math.floor(age / 3600)} giờ ${Math.floor((age % 3600) / 60)} phút`
          : `${Math.floor(age / 60)} phút ${age % 60} giây`;
  return (
    <section
      className="panel vnindex-monitor"
      aria-label={`Kiểm tra cập nhật ${instrument.symbol}`}
    >
      <div className="panel-heading">
        <h2>Kiểm tra cập nhật {instrument.symbol}</h2>
        <Badge>THỬ NGHIỆM</Badge>
      </div>
      <div className="settings-body">
        <div className="feed-monitor-price">
          <strong>
            {formatDecimal(quote?.price, 2)}{' '}
            <small>{instrument.currency === 'POINT' ? 'điểm' : 'VND / cổ phiếu'}</small>
          </strong>
          <button
            className="button small"
            disabled={pending}
            onClick={async () => {
              setPending(true);
              try {
                await refresh();
              } finally {
                setPending(false);
              }
            }}
          >
            {pending ? 'Đang kiểm tra…' : 'Kiểm tra ngay'}
          </button>
        </div>
        <div className="feed-monitor-grid">
          <p>
            Mốc nến nguồn<strong>{formatTime(quote?.asOf ?? null)}</strong>
          </p>
          <p>
            Server nhận dữ liệu<strong>{formatTime(quote?.receivedAt ?? null)}</strong>
          </p>
          <p>
            Tuổi mốc nến<strong>{ageText}</strong>
          </p>
          <p>
            Tự kiểm tra khi mở tab<strong>Mỗi {marketDataConfig.clientPollMs / 1000} giây</strong>
          </p>
        </div>
        <p>
          Giá là close của nến phút mới nhất, có thể thuộc nến đang hình thành. Tuổi mốc nến không
          phải độ trễ giao dịch chính xác. Chưa xác minh realtime; khi nghỉ phiên/nghỉ lễ, giá có
          thể giữ nguyên.
        </p>
        <p>
          Nến trên chart chỉ gồm nến đã đóng; đường “Giá API” thể hiện giá nguồn mới nhất. Nút kiểm
          tra vẫn tuân thủ cache {marketDataConfig.dnse.quoteTtlMs / 1000} giây và giới hạn nguồn.
        </p>
        {(error || (provider && provider.status !== 'ok')) && (
          <p role="status" className="state-warning">
            {error || provider?.message}
          </p>
        )}
        {!provider && snapshot && (
          <p className="state-warning">
            Nguồn DNSE thử nghiệm chưa bật trên server. Xem Cài đặt & dữ liệu.
          </p>
        )}
        <details>
          <summary>Nhật ký các lần nhận dữ liệu ({samples.length})</summary>
          {!samples.length ? (
            <p>Đang chờ dữ liệu từ nguồn.</p>
          ) : (
            <div
              className="table-wrap"
              role="region"
              tabIndex={0}
              aria-label={`Nhật ký cập nhật ${instrument.symbol}`}
            >
              <table>
                <thead>
                  <tr>
                    <th>Server nhận</th>
                    <th>Mốc nến</th>
                    <th>Giá ({instrument.currency === 'POINT' ? 'điểm' : 'VND'})</th>
                    <th>Quan sát</th>
                  </tr>
                </thead>
                <tbody>
                  {samples.map((sample) => (
                    <tr key={sample.receivedAt}>
                      <td>{formatTime(sample.receivedAt)}</td>
                      <td>{formatTime(sample.barAt)}</td>
                      <td>{formatDecimal(sample.price, 2)}</td>
                      <td>{sample.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="small-text muted">
            Nhật ký chỉ trong lần mở trang này; không lưu danh mục hoặc gửi dữ liệu cá nhân.
          </p>
        </details>
      </div>
    </section>
  );
}
