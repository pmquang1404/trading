import Link from 'next/link';
import type { Quote } from '@project/contracts/domain';
import { formatDecimal, formatPercent, formatTime } from '@/lib/domain/format';
import { instrumentById } from '@project/config/instruments';
import { Star } from 'lucide-react';
import { marketDataConfig } from '@project/config/market-data';
export function Badge({ children, tone = '' }: { children: React.ReactNode; tone?: string }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
export function PageHeading({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <section className="page-heading">
      <div className="page-heading-copy">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="heading-actions">{actions}</div>}
    </section>
  );
}
export function Metric({
  label,
  value,
  note,
  tone = '',
}: {
  label: string;
  value: React.ReactNode;
  note: string;
  tone?: string;
}) {
  return (
    <article className="metric-card">
      <div className="metric-top">{label}</div>
      <div className={`metric-value ${tone}`}>{value}</div>
      <p className="metric-foot">{note}</p>
    </article>
  );
}
export function StatePanel({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="panel state-panel">
      <span className="state-icon" aria-hidden>
        ⌁
      </span>
      <h2>{title}</h2>
      <p>{message}</p>
      {children}
    </section>
  );
}
export const priceTone = (value: number | null) =>
  value === null ? 'muted' : value > 0 ? 'positive' : value < 0 ? 'negative' : 'muted';
export function DataStatus({ quote, compact = false }: { quote: Quote; compact?: boolean }) {
  const label = {
    LIVE: 'Giá trực tiếp',
    DELAYED: 'Dữ liệu trễ',
    EOD: 'Giá theo ngày',
    STALE: 'Giá cũ',
    UNAVAILABLE: 'Chưa có giá',
  }[quote.freshness];
  return (
    <div>
      <Badge
        tone={quote.freshness === 'STALE' ? 'amber' : quote.freshness === 'LIVE' ? 'positive' : ''}
      >
        {label}
      </Badge>
      <small className="cell-meta">
        {quote.feed === 'eia'
          ? 'Ngày ' + quote.asOf?.slice(0, 10)
          : `${quote.feed === marketDataConfig.dnse.id ? 'Mốc nến ' : ''}${formatTime(quote.asOf)}`}
        {compact ? ' · ' : <br />}
        {quote.session === 'OPEN'
          ? 'Đang phiên'
          : quote.session === 'CLOSED'
            ? 'Đóng phiên'
            : 'Chưa rõ phiên'}
      </small>
    </div>
  );
}
export function QuoteTable({
  quotes,
  watchlist,
  onToggle,
}: {
  quotes: Quote[];
  watchlist?: string[];
  onToggle?: (id: string) => void;
}) {
  if (!quotes.length)
    return (
      <StatePanel
        title="Chưa có mã phù hợp"
        message="Thử thay điều kiện hoặc thêm mã vào danh sách theo dõi."
      />
    );
  return (
    <div
      className="table-wrap"
      role="region"
      aria-label="Bảng giá tài sản, có thể cuộn ngang"
      tabIndex={0}
    >
      <table>
        <caption className="sr-only">Giá và trạng thái cập nhật</caption>
        <thead>
          <tr>
            <th scope="col">Tài sản</th>
            <th scope="col">Giá</th>
            <th scope="col">Thay đổi / kỳ</th>
            <th scope="col">Volume / kỳ</th>
            <th scope="col">RVOL 1D</th>
            <th scope="col">Điểm 1D</th>
            <th scope="col">Trạng thái cập nhật</th>
            {onToggle && <th scope="col">Theo dõi</th>}
          </tr>
        </thead>
        <tbody>
          {quotes.map((q) => {
            const instrument = instrumentById(q.instrumentId);
            return (
              <tr key={q.instrumentId}>
                <td>
                  <Link
                    className="symbol-button"
                    href={`/charts?symbol=${encodeURIComponent(q.instrumentId)}`}
                  >
                    <strong>{q.symbol}</strong>
                    <small>
                      {instrument?.name} · {q.exchange}
                    </small>
                  </Link>
                </td>
                <td>
                  {formatDecimal(q.price, q.currency === 'VND' ? 0 : 5)}{' '}
                  <small className="muted">{instrument?.priceUnit || q.currency}</small>
                </td>
                <td className={priceTone(q.changePct)}>
                  {formatPercent(q.changePct)}
                  <small className="cell-meta">
                    {q.changePeriod === '24h'
                      ? '24 giờ'
                      : q.changePeriod === 'previous-observation'
                        ? 'Kỳ quan sát trước'
                        : 'Chưa có nền so sánh'}
                  </small>
                </td>
                <td>
                  {formatDecimal(q.volume, 2)}{' '}
                  <small className="muted">
                    {q.volumeUnit === 'share'
                      ? 'CP'
                      : q.volumeUnit === 'none'
                        ? ''
                        : instrument?.baseAsset}
                  </small>
                </td>
                <td title="Volume nến ngày đã đóng / trung bình 20 nến trước">
                  {q.rvol === null ? '—' : q.rvol.toFixed(2) + '×'}
                </td>
                <td title="Điểm quy tắc, không phải xác suất">
                  {q.technicalScore === null ? '—' : q.technicalScore + '/100'}
                  {q.analysisAsOf && (
                    <small className="cell-meta">Nến đóng: {formatTime(q.analysisAsOf)}</small>
                  )}
                </td>
                <td>
                  <DataStatus quote={q} />
                </td>
                {onToggle && (
                  <td>
                    <button
                      className={`star-button ${watchlist?.includes(q.instrumentId) ? 'saved' : ''}`}
                      aria-label={`${watchlist?.includes(q.instrumentId) ? 'Bỏ theo dõi' : 'Theo dõi'} ${q.symbol}`}
                      aria-pressed={watchlist?.includes(q.instrumentId) || false}
                      onClick={() => onToggle(q.instrumentId)}
                    >
                      <Star
                        size={18}
                        fill={watchlist?.includes(q.instrumentId) ? 'currentColor' : 'none'}
                      />
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
