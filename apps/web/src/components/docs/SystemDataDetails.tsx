'use client';
import Link from 'next/link';
import { useState } from 'react';
import { MarketFeedMonitor } from '@/components/market/MarketFeedMonitor';
import { vietnamInstrumentIds } from '@project/config/markets';
import { useMarket } from '@/components/providers/MarketProvider';
import { Badge, PageHeading } from '@/components/ui';
import { formatTime } from '@/lib/domain/format';
import { marketDataConfig } from '@project/config/market-data';
import { featureConfig } from '@project/config/features';
export function SystemDataDetails() {
  const { snapshot, error, refresh } = useMarket();
  const [instrumentId, setInstrumentId] = useState('HOSE:VNINDEX');
  return (
    <>
      <PageHeading
        title="Kết nối và phạm vi hệ thống"
        description="Nguồn, độ mới và phạm vi tính năng hiện đang hoạt động."
        actions={
          <button className="button" onClick={() => void refresh()}>
            Kiểm tra lại nguồn
          </button>
        }
      />
      {error && <p className="state-warning">{error}</p>}
      <p className="panel-note">
        Tài liệu tích hợp API và kiến trúc nằm tại{' '}
        <Link className="panel-link" href="/docs">
          Hướng dẫn & tài liệu
        </Link>
        .
      </p>
      <div className="two-column">
        <div className="settings-stack">
          <section className="panel">
            <div className="panel-heading">
              <h2>Nguồn dữ liệu thị trường</h2>
              <Badge>KHÔNG CÓ MOCK FALLBACK</Badge>
            </div>
            <div className="settings-body">
              {snapshot?.providers.map((provider) => (
                <div className="source-item" key={provider.id}>
                  <div>
                    <h3>{provider.id}</h3>
                    <p>{provider.message}</p>
                    <p>
                      Thành công gần nhất: {formatTime(provider.lastSuccessAt)}
                      {provider.retryAt && ` · Chờ đến ${formatTime(provider.retryAt)}`}
                    </p>
                  </div>
                  <Badge tone={provider.status === 'ok' ? 'positive' : 'amber'}>
                    {provider.status === 'ok'
                      ? 'Đã kết nối'
                      : provider.status === 'not-configured'
                        ? 'Chưa cấu hình'
                        : provider.status === 'rate-limited'
                          ? 'Giới hạn'
                          : 'Lỗi nguồn'}
                  </Badge>
                </div>
              ))}
              {!snapshot && <p>Đang chờ kết quả kết nối API…</p>}
            </div>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <h2>Nhịp cập nhật</h2>
            </div>
            <div className="settings-body">
              <p>
                Trình duyệt kiểm tra mỗi {marketDataConfig.clientPollMs / 1000} giây khi tab đang
                hiển thị. Server dùng cache {marketDataConfig.snapshotTtlMs / 1000} giây cho báo giá
                và {marketDataConfig.candlesTtlMs / 60000} phút cho lịch sử crypto. Vàng cache{' '}
                {marketDataConfig.gold.ttlMs / 1000} giây; dầu EIA cache{' '}
                {marketDataConfig.eia.ttlMs / 3600000} giờ.
              </p>
              <p>
                SSI, VCI, FPT và VN-Index có nguồn DNSE thử nghiệm khi bật trên server, cache15
                giây; xem nhật ký cập nhật ở phần kiểm tra bên dưới. Đây là polling REST, chưa phải
                streaming từng giao dịch. Nhịp polling không biến feed trễ thành realtime; timestamp
                và trạng thái giá được hiển thị riêng.
              </p>
              <p>
                Dầu dùng file lịch sử EIA công khai khi chưa có key; nếu cấu hình EIA_API_KEY riêng
                thì dùng REST API. Cache 6 giờ, không còn phụ thuộc quota khóa demo. Ngày quan sát
                không phải thời gian giao dịch realtime.
              </p>
              <a href={marketDataConfig.gold.documentation} target="_blank" rel="noreferrer">
                Tài liệu Gold API
              </a>
              {' · '}
              <a href={marketDataConfig.eia.documentation} target="_blank" rel="noreferrer">
                Tài liệu EIA
              </a>
              <a
                className="panel-link"
                href={marketDataConfig.binance.documentation}
                target="_blank"
                rel="noreferrer"
              >
                Tài liệu Binance public market data
              </a>
            </div>
          </section>
        </div>
        <section className="panel">
          <div className="panel-heading">
            <h2>Phạm vi hiện tại</h2>
          </div>
          <div className="settings-body">
            <ul className="check-list">
              <li>Báo giá và nến công khai có API thật.</li>
              <li>Chart dữ liệu API và widget TradingView riêng.</li>
              <li>Danh mục do người dùng nhập trên thiết bị.</li>
              <li>Không tạo giá hoặc số dư mẫu khi thiếu nguồn.</li>
            </ul>
            <p>
              Phủ toàn thị trường VN: {featureConfig.vietnamFeed ? 'đã cấu hình' : 'chưa kết nối'}.
              Backend tổ chức: {featureConfig.organizationBackend ? 'đã mở' : 'chưa mở'}.
            </p>
            {process.env.NODE_ENV !== 'production' && (
              <Link className="button" href="/dev/ui">
                Mở thư viện UI dành cho dev
              </Link>
            )}
          </div>
        </section>
      </div>
      <section className="panel section-gap">
        <div className="panel-heading">
          <h2>Kiểm tra cập nhật Việt Nam</h2>
          <label>
            Chọn mã{' '}
            <select value={instrumentId} onChange={(e) => setInstrumentId(e.target.value)}>
              {vietnamInstrumentIds.map((id) => (
                <option key={id} value={id}>
                  {id.split(':')[1]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <MarketFeedMonitor key={instrumentId} instrumentId={instrumentId} />
      </section>
    </>
  );
}
