'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Download,
  Maximize,
  PencilRuler,
  Plus,
  RefreshCw,
  Settings2,
  X,
  HelpCircle,
} from 'lucide-react';
import { chartEngineConfig as config } from '@project/config/chart-engine';
import { instrumentById } from '@project/config/instruments';
import type { CandleResponse } from '@project/contracts/domain';
import { chartLevelSchema, type ChartLevel } from '@/lib/domain/pro-chart';
import { decimalToChartNumber, type CostBasis } from '@/lib/domain/chart-overlays';
import { formatDate, formatDecimal, formatTime } from '@/lib/domain/format';
import { useMarket } from '../providers/MarketProvider';

type Meta = {
  interval: '1d' | '1m';
  history?: CandleResponse['history'];
  count: number;
  asOf: string | null;
  source: string;
  recent?: CandleResponse['candles'];
};
export function ProChart({
  instrumentId,
  costBasis,
}: {
  instrumentId: string;
  costBasis: CostBasis | null;
}) {
  const instrument = instrumentById(instrumentId)!;
  const router = useRouter(),
    { snapshot } = useMarket();
  const iframe = useRef<HTMLIFrameElement>(null),
    root = useRef<HTMLElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    levelsButton = useRef<HTMLButtonElement>(null);
  const [tools, setTools] = useState(false),
    [interval, setInterval] = useState<'1d' | '1m'>('1d'),
    [reload, setReload] = useState(0),
    [activeRange, setActiveRange] = useState<number | null>(config.defaultDailyRangeDays),
    [help, setHelp] = useState(false),
    [ready, setReady] = useState(false),
    [meta, setMeta] = useState<Meta | null>(null),
    [error, setError] = useState<string | null>(null),
    [notice, setNotice] = useState<string | null>(null),
    [levels, setLevels] = useState<ChartLevel[]>([]),
    [showBasis, setShowBasis] = useState(true),
    [kind, setKind] = useState<ChartLevel['kind']>('target'),
    [price, setPrice] = useState(''),
    [levelError, setLevelError] = useState<string | null>(null),
    [storageReady, setStorageReady] = useState(false),
    [storageError, setStorageError] = useState(false);
  const quote = snapshot?.quotes.find((q) => q.instrumentId === instrumentId);
  const basis =
    costBasis?.instrumentId === instrumentId && costBasis.currency === instrument.currency
      ? decimalToChartNumber(costBasis.averageCost)
      : null;
  const key = config.storagePrefix + 'levels:' + instrumentId;
  const send = useCallback(
    (type: string, value: unknown) =>
      iframe.current?.contentWindow?.postMessage(
        { channel: config.channel, type, value },
        window.location.origin,
      ),
    [],
  );
  const sync = useCallback(() => {
    send('tools', tools);
    send('levels', {
      levels,
      basis,
      showBasis,
      quote: quote?.price !== null && quote?.price !== undefined ? Number(quote.price) : null,
    });
  }, [send, tools, levels, basis, showBasis, quote?.price]);
  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem(key);
        if (raw && raw.length > config.maxStorageBytes) throw new Error();
        setLevels(raw ? chartLevelSchema.array().max(config.maxLevels).parse(JSON.parse(raw)) : []);
        setStorageError(false);
      } catch {
        setStorageError(true);
        setNotice('Mức giá đã lưu không đọc được; dữ liệu cũ được giữ nguyên.');
      }
      setStorageReady(true);
    };
    load();
    const listener = (event: StorageEvent) => {
      if (event.key === key) load();
    };
    window.addEventListener('storage', listener);
    return () => window.removeEventListener('storage', listener);
  }, [key]);
  useEffect(() => {
    if (ready) sync();
  }, [ready, sync]);
  useEffect(() => {
    if (ready || error) return;
    const timer = setTimeout(
      () => setError('Biểu đồ tải quá lâu. Hãy thử mở lại.'),
      config.requestTimeoutMs,
    );
    return () => clearTimeout(timer);
  }, [ready, error, interval, reload]);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== iframe.current?.contentWindow ||
        event.data?.channel !== config.channel
      )
        return;
      const { type, value } = event.data;
      if (type === 'period' && (value === '1m' || value === '1d') && value !== interval) {
        setReady(false);
        setActiveRange(config.defaultDailyRangeDays);
        setMeta(null);
        setError(null);
        setInterval(value);
      } else if (type === 'ready') {
        setReady(true);
        setError(null);
        sync();
      } else if (type === 'data') {
        setMeta(value);
        setError(null);
      } else if (type === 'error') {
        setError(String(value));
      } else if (type === 'notice') {
        setNotice(String(value));
      } else if (
        type === 'symbol' &&
        instrumentById(value)?.provider === instrument.provider &&
        value !== instrumentId
      )
        router.push('/charts?' + new URLSearchParams({ symbol: value }));
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [sync, router, instrumentId, instrument.provider, interval]);
  function saveLevels(next: ChartLevel[]) {
    if (storageError || !storageReady) return;
    try {
      const parsed = chartLevelSchema.array().max(config.maxLevels).parse(next);
      localStorage.setItem(key, JSON.stringify(parsed));
      setLevels(parsed);
      setLevelError(null);
    } catch {
      setLevelError('Chưa lưu được mức giá. Kiểm tra giới hạn hoặc bộ nhớ trình duyệt.');
    }
  }
  return (
    <section
      className="pro-chart-workspace"
      ref={root}
      aria-label={`Phân tích ${instrument.symbol}`}
    >
      <div className="pro-actions">
        <div className="pro-action-group">
          <button
            className={`button small ${tools ? 'active' : ''}`}
            aria-pressed={tools}
            onClick={() => setTools(!tools)}
          >
            <PencilRuler size={16} aria-hidden />
            Công cụ vẽ
          </button>
          <button
            className="button small"
            ref={levelsButton}
            onClick={() => dialog.current?.showModal()}
          >
            <Settings2 size={16} aria-hidden />
            Mức giá{levels.length ? ` (${levels.length})` : ''}
          </button>
        </div>
        <div className="pro-action-group">
          <button
            className="icon-button"
            title="Hướng dẫn thao tác"
            aria-label="Hướng dẫn thao tác"
            aria-pressed={help}
            onClick={() => setHelp(!help)}
          >
            <HelpCircle size={18} />
          </button>
          <button
            className="icon-button"
            title="Toàn màn hình"
            aria-label="Toàn màn hình chart"
            onClick={async () => {
              try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await root.current?.requestFullscreen();
              } catch {
                setNotice('Trình duyệt chưa hỗ trợ toàn màn hình.');
              }
            }}
          >
            <Maximize size={18} />
          </button>
          <details className="chart-action-menu">
            <summary aria-label="Xuất biểu đồ và dữ liệu">
              <Download size={18} />
              <span>Xuất</span>
            </summary>
            <div>
              <button className="button small" disabled={!ready} onClick={() => send('png', null)}>
                Ảnh PNG
              </button>
              <button className="button small" disabled={!ready} onClick={() => send('csv', null)}>
                Dữ liệu CSV
              </button>
            </div>
          </details>
        </div>
      </div>
      {help && (
        <div className="chart-quick-help">
          <strong>Bắt đầu với biểu đồ</strong>
          <p>
            Chọn 1 ngày để xem lịch sử dài; chọn 1 phút để theo dõi gần đây. Cuộn để phóng to, kéo
            để xem quá khứ.
          </p>
          <p>
            Mở <b>Chỉ báo</b> trong thanh chart để thêm RSI, MACD, MA… Bật <b>Công cụ vẽ</b> để kẻ
            đường xu hướng hoặc Fibonacci. Trong <b>Mức giá</b>, thêm chốt lời/dừng lỗ và bật giá
            vốn.
          </p>
          <p>
            Các đường giá chỉ giúp quan sát, không tự gửi lệnh. Nét vẽ và tùy chỉnh lưu trên trình
            duyệt này.
          </p>
        </div>
      )}
      <div className="pro-frame-wrap" aria-busy={!ready && !error}>
        {!ready && !error && (
          <div className="pro-loading" role="status">
            Đang mở biểu đồ {instrument.symbol}…
          </div>
        )}
        <iframe
          key={`${interval}:${reload}`}
          ref={iframe}
          src={`${config.framePath}?${new URLSearchParams({ symbol: instrumentId, interval })}`}
          title={`Biểu đồ ${instrument.symbol}, chỉ báo và công cụ vẽ`}
          className="pro-chart-frame"
          allowFullScreen
          onLoad={() => {
            sync();
            send('hello', null);
          }}
        />
      </div>
      {error && (
        <div className="chart-inline-status state-warning" role="alert">
          <span>{error}</span>
          <button
            className="button small"
            onClick={() => {
              setError(null);
              setReady(false);
              setReload((value) => value + 1);
            }}
          >
            <RefreshCw size={16} />
            Thử lại
          </button>
        </div>
      )}
      {notice && (
        <div className="chart-inline-status" role="status">
          <span>{notice}</span>
          <button
            className="icon-button"
            aria-label="Đóng thông báo"
            onClick={() => setNotice(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}
      <div className="pro-chart-footer">
        <nav aria-label="Phạm vi hiển thị" className="chart-range-buttons">
          {config.ranges.map((range) => (
            <button
              key={range.label}
              className={`text-button ${activeRange === range.days && meta?.interval !== '1m' ? 'active-range' : ''}`}
              aria-pressed={activeRange === range.days && meta?.interval !== '1m'}
              disabled={!ready || meta?.interval === '1m'}
              onClick={() => {
                setActiveRange(range.days);
                send('fit', range.days);
              }}
            >
              {range.label}
            </button>
          ))}
        </nav>
        <span className="small-text muted">
          {meta?.interval === '1m' ? 'Nến phút gần đây' : 'Nến ngày đã đóng'}
        </span>
      </div>
      <details className="chart-data-note">
        <summary>
          <span className="chart-history-label">Lịch sử giao dịch</span>
          <span className="chart-history-meta">
            {meta
              ? `${meta.count.toLocaleString('vi-VN')} nến · ${formatDate(meta.history?.firstAvailableAt)} – ${formatDate(meta.history?.lastAvailableAt)}`
              : 'Lịch sử giao dịch'}
          </span>
          <span>Xem bảng nến</span>
        </summary>
        <div className="chart-data-content">
          {meta?.interval === '1m' && (
            <p>Khung phút chỉ có 300 nến gần đây; chưa có cuộn lịch sử phút dài.</p>
          )}
          {!!meta?.history?.omittedBars && (
            <p className="state-warning">
              Đã loại {meta.history.omittedBars} nến không hợp lệ; có khoảng trống dữ liệu.
            </p>
          )}
          <p>
            Toàn bộ lịch sử khả dụng được tải; mức thu nhỏ tối đa phụ thuộc chiều rộng màn hình, có
            thể kéo sang trái để xem thêm.
          </p>
          {!!meta?.recent?.length && (
            <div
              className="table-wrap"
              role="region"
              aria-label={`Mười nến đóng gần nhất của ${instrument.symbol}`}
              tabIndex={0}
            >
              <table>
                <caption>
                  10 nến đóng gần nhất · giá {instrument.currency === 'POINT' ? 'điểm' : 'VND'}
                </caption>
                <thead>
                  <tr>
                    <th>Thời điểm Việt Nam</th>
                    <th>Mở</th>
                    <th>Cao</th>
                    <th>Thấp</th>
                    <th>Đóng</th>
                    <th>Khối lượng</th>
                  </tr>
                </thead>
                <tbody>
                  {meta.recent.map((c) => (
                    <tr key={c.time}>
                      <td>{formatTime(new Date(c.time * 1000).toISOString())}</td>
                      <td>{formatDecimal(c.open, 2)}</td>
                      <td>{formatDecimal(c.high, 2)}</td>
                      <td>{formatDecimal(c.low, 2)}</td>
                      <td>{formatDecimal(c.close, 2)}</td>
                      <td>{formatDecimal(c.volume, 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </details>
      <dialog
        className="chart-level-dialog"
        ref={dialog}
        onClose={() => levelsButton.current?.focus()}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="dialog-title">
          <div>
            <h2>Mức giá trên biểu đồ</h2>
            <p className="small-text muted">
              {instrument.symbol} · {instrument.currency === 'POINT' ? 'điểm' : 'VND'}
            </p>
          </div>
          <button
            className="icon-button"
            aria-label="Đóng mức giá"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <div className="settings-body">
          {costBasis ? (
            <label className="level-basis-toggle">
              <input
                type="checkbox"
                checked={showBasis}
                onChange={(e) => setShowBasis(e.target.checked)}
              />
              <span>
                Hiện giá vốn của tôi
                <strong>
                  {formatDecimal(costBasis.averageCost, 2)} {costBasis.currency}
                </strong>
              </span>
            </label>
          ) : (
            <p>
              Thêm vị thế vào <a href="/portfolios/personal">Danh mục cá nhân</a> để hiện đường giá
              vốn.
            </p>
          )}
          <form
            className="level-form"
            onSubmit={(event) => {
              event.preventDefault();
              const parsed = chartLevelSchema.safeParse({
                id: crypto.randomUUID(),
                kind,
                price: Number(price),
              });
              if (!parsed.success) {
                setLevelError('Nhập giá lớn hơn 0, không dùng dấu phân cách hàng nghìn.');
                return;
              }
              if (levels.length >= config.maxLevels) {
                setLevelError(`Tối đa ${config.maxLevels} mức giá cho mỗi mã.`);
                return;
              }
              saveLevels([...levels, parsed.data]);
              setPrice('');
            }}
          >
            <label className="field">
              Loại mức giá
              <select
                value={kind}
                onChange={(event) => setKind(event.target.value as ChartLevel['kind'])}
              >
                <option value="target">Chốt lời</option>
                <option value="stop">Dừng lỗ</option>
                <option value="note">Theo dõi</option>
              </select>
            </label>
            <label className="field">
              Giá ({instrument.currency === 'POINT' ? 'điểm' : 'VND'})
              <input
                type="number"
                min="0"
                step="any"
                required
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder={instrument.currency === 'VND' ? 'Ví dụ: 50000' : 'Ví dụ: 1800'}
              />
            </label>
            <button className="button primary" disabled={!storageReady || storageError}>
              <Plus size={16} />
              Thêm mức giá
            </button>
          </form>
          {levelError && (
            <p className="state-warning" role="alert">
              {levelError}
            </p>
          )}
          <ul className="chart-level-list">
            {levels.map((level) => (
              <li key={level.id}>
                <span
                  className={
                    level.kind === 'target' ? 'positive' : level.kind === 'stop' ? 'negative' : ''
                  }
                >
                  {level.kind === 'target'
                    ? 'Chốt lời'
                    : level.kind === 'stop'
                      ? 'Dừng lỗ'
                      : 'Theo dõi'}
                  <strong>{formatDecimal(String(level.price), 2)}</strong>
                </span>
                <button
                  className="icon-button"
                  disabled={storageError}
                  aria-label={`Xóa mức giá ${level.price}`}
                  onClick={() => saveLevels(levels.filter((item) => item.id !== level.id))}
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
          <p className="small-text muted">
            Mức giá và giá vốn chỉ lưu trên thiết bị, để bạn theo dõi. Đây là ghi chú quan sát,
            không đặt lệnh hoặc cảnh báo khi bạn đóng trang.
          </p>
        </div>
      </dialog>
    </section>
  );
}
