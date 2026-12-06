'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import tokens from '@project/config/theme/tokens.json';
import responsive from '@project/config/responsive.json';
import { uiLabConfig } from '@project/config/ui-lab';
import { Badge, PageHeading, StatePanel } from '@/components/ui';
export function ComponentLab() {
  const [colors, setColors] = useState<Record<string, string>>({ ...tokens.color }),
    [layout, setLayout] = useState<Record<string, string>>({ ...tokens.layout }),
    [status, setStatus] = useState('ready'),
    [message, setMessage] = useState(''),
    [profileId, setProfileId] = useState('mobile');
  const profile = responsive.profiles.find((item) => item.id === profileId)!;
  useEffect(() => {
    const root = document.documentElement,
      keys = [
        ...uiLabConfig.colors.map((k) => `--color-${k}`),
        ...uiLabConfig.dimensions.map((d) => `--layout-${d.key}`),
      ],
      before = new Map(keys.map((k) => [k, root.style.getPropertyValue(k)]));
    for (const key of uiLabConfig.colors) root.style.setProperty(`--color-${key}`, colors[key]);
    for (const d of uiLabConfig.dimensions)
      root.style.setProperty(`--layout-${d.key}`, layout[d.key]);
    return () => {
      for (const key of keys) {
        const value = before.get(key);
        if (value) root.style.setProperty(key, value);
        else root.style.removeProperty(key);
      }
    };
  }, [colors, layout]);
  const patch = JSON.stringify(
    {
      color: Object.fromEntries(
        Object.entries(colors).filter(
          ([key, value]) => value !== tokens.color[key as keyof typeof tokens.color],
        ),
      ),
      layout: Object.fromEntries(
        Object.entries(layout).filter(
          ([key, value]) => value !== tokens.layout[key as keyof typeof tokens.layout],
        ),
      ),
    },
    null,
    2,
  );
  return (
    <div className="lab-page">
      <header className="lab-header">
        <Link className="accent" href="/market">
          SÓNG · Mở ứng dụng
        </Link>
        <Badge tone="amber">THƯ VIỆN DEV · CHỈ Ở DEVELOPMENT</Badge>
      </header>
      <PageHeading
        title="Component & token lab"
        description="Quan sát mẫu, thử màu và chiều cao. Các thay đổi chỉ tồn tại trên trang này, chưa ghi vào source."
        actions={
          <button
            className="button"
            onClick={() => {
              setColors({ ...tokens.color });
              setLayout({ ...tokens.layout });
              setMessage('Đã trả về token gốc.');
            }}
          >
            Khôi phục token
          </button>
        }
      />
      <div className="two-column">
        <div className="settings-stack">
          <section className="panel">
            <div className="panel-heading">
              <h2>Màu semantic</h2>
            </div>
            <div className="token-grid">
              {uiLabConfig.colors.map((key) => (
                <label className="token-control" key={key}>
                  <input
                    type="color"
                    aria-label={`Màu ${key}`}
                    value={colors[key]}
                    onChange={(e) => setColors({ ...colors, [key]: e.target.value })}
                  />
                  <span>
                    <strong>{key}</strong>
                    <small>{colors[key]}</small>
                  </span>
                </label>
              ))}
            </div>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <h2>Chiều cao & kích thước</h2>
            </div>
            <div className="settings-body">
              {uiLabConfig.dimensions.map((d) => (
                <label className="field" key={d.key}>
                  {d.label}
                  <div className="range-control">
                    <input
                      type="range"
                      min={d.min}
                      max={d.max}
                      value={parseInt(layout[d.key])}
                      onChange={(e) => setLayout({ ...layout, [d.key]: e.target.value + 'px' })}
                    />
                    <output>{layout[d.key]}</output>
                  </div>
                </label>
              ))}
            </div>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <h2>Patch để đưa vào token gốc</h2>
              <button
                className="button small"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(patch);
                    setMessage(
                      'Đã sao chép patch. Áp dụng thủ công vào config/theme/tokens.json rồi chạy npm run tokens.',
                    );
                  } catch {
                    setMessage(
                      'Chưa sao chép được. Chọn nội dung trong ô JSON để sao chép thủ công.',
                    );
                  }
                }}
              >
                Sao chép JSON
              </button>
            </div>
            <div className="settings-body">
              <textarea
                className="code-field"
                aria-label="Patch token JSON"
                rows={8}
                readOnly
                value={patch}
              />
              <p role="status">{message}</p>
            </div>
          </section>
        </div>
        <div className="settings-stack">
          <section className="panel">
            <div className="panel-heading">
              <h2>Control & trạng thái</h2>
            </div>
            <div className="settings-body">
              <div className="sample-controls">
                <button className="button primary">Hành động chính</button>
                <button className="button">Hành động phụ</button>
                <button className="button" disabled>
                  Chưa khả dụng
                </button>
              </div>
              <div className="sample-controls">
                <Badge tone="positive">Giá nguồn trực tiếp</Badge>
                <Badge tone="amber">Giá cũ</Badge>
                <Badge>Chưa có giá</Badge>
              </div>
              <label className="field">
                Trường nhập mẫu
                <input placeholder="Nội dung của người dùng" />
              </label>
              <label className="field">
                Trạng thái component
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="ready">Sẵn sàng</option>
                  <option value="loading">Đang tải</option>
                  <option value="empty">Trống</option>
                  <option value="error">Lỗi</option>
                </select>
              </label>
              {status === 'ready' ? (
                <p className="positive">
                  +1,20% · Dấu và màu cùng thể hiện chiều biến động (ví dụ typography).
                </p>
              ) : status === 'loading' ? (
                <div className="skeleton" role="status" aria-label="Ví dụ loading" />
              ) : (
                <StatePanel
                  title={status === 'empty' ? 'Chưa có dữ liệu' : 'Chưa thể nhận dữ liệu'}
                  message="Mẫu component để dev quan sát, không phải trạng thái của một nguồn giá."
                />
              )}
            </div>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <h2>Vùng chart theo token</h2>
              <Badge>KHUNG LAYOUT</Badge>
            </div>
            <div className="live-chart lab-chart-frame">
              <div>
                Chiều cao: {layout['chart-height']}
                <p>Không có giá hoặc nến mô phỏng trong khung này.</p>
              </div>
            </div>
          </section>
          <section className="panel">
            <div className="settings-body">
              <p>
                Nguồn chuẩn: <code>config/theme/tokens.json</code>
              </p>
              <p>
                CSS sinh ra: <code>apps/web/src/app/theme.css</code>
              </p>
              <p>
                API/polling: <code>config/market-data.ts</code>
              </p>
              <p>
                Routes: <code>config/navigation.ts</code>
              </p>
              <p>
                Hướng dẫn: <code>docs/human/development/CUSTOMIZATION.md</code>
              </p>
            </div>
          </section>
        </div>
      </div>
      <section className="panel section-gap">
        <div className="panel-heading">
          <h2>Xem trước responsive</h2>
          <Badge>
            {profile.width} × {profile.height}
          </Badge>
        </div>
        <div className="settings-body">
          <div className="sample-controls">
            {responsive.profiles.map((item) => (
              <button
                className={`button ${item.id === profileId ? 'primary' : ''}`}
                aria-pressed={item.id === profileId}
                key={item.id}
                onClick={() => setProfileId(item.id)}
              >
                {item.label} · {item.width}px
              </button>
            ))}
          </div>
          <p>
            Breakpoint lấy từ config/responsive.json: mobile dưới {responsive.breakpoints.tablet}px,
            tablet dưới {responsive.breakpoints.desktop}px, desktop từ{' '}
            {responsive.breakpoints.desktop}px. Đây là viewport CSS, không giả lập phần cứng hay
            touch.
          </p>
          <p>
            Preview là ứng dụng thật cùng origin: xem giá API và thử bố cục; dữ liệu danh mục local
            dùng chung với tab chính. Thay đổi màu/height ở lab chưa truyền vào iframe đến khi ghi
            token và sinh CSS.
          </p>
        </div>
        <div
          className="device-preview"
          role="region"
          aria-label="Khung xem trước thiết bị, có thể cuộn"
          tabIndex={0}
        >
          <iframe
            key={profile.id}
            title={`Ứng dụng ở ${profile.label} ${profile.width}px`}
            src="/market?market=global"
            loading="lazy"
            style={{ width: profile.width, height: profile.height }}
          />
        </div>
      </section>
    </div>
  );
}
