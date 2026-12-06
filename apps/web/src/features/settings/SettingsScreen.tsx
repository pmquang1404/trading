import Link from 'next/link';
import { PageHeading } from '@/components/ui';
export function SettingsScreen() {
  return (
    <>
      <PageHeading title="Cài đặt" description="Quản lý không gian đầu tư của bạn." />
      <div className="two-column settings-grid">
        <section className="panel">
          <div className="panel-heading">
            <h2>Dữ liệu cá nhân</h2>
          </div>
          <div className="settings-body">
            <p>Danh mục và danh sách yêu thích lưu trên trình duyệt đang sử dụng.</p>
            <Link className="button" href="/portfolios/personal">
              Quản lý danh mục
            </Link>
            <Link className="panel-link" href="/watchlists/personal">
              Quản lý danh sách yêu thích
            </Link>
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2>Hướng dẫn và giới thiệu hệ thống</h2>
          </div>
          <div className="settings-body">
            <p>
              Tìm hiểu cách sử dụng biểu đồ, dữ liệu và kiến trúc ứng dụng trong thư viện tài liệu.
            </p>
            <Link className="button" href="/docs">
              Mở tài liệu
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
