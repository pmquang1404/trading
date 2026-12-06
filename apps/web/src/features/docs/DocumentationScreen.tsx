import Link from 'next/link';
import { SystemDataDetails } from '@/components/docs/SystemDataDetails';
import { BookOpen, Download, Layers, Code2 } from 'lucide-react';
import { PageHeading } from '@/components/ui';
import { documentationFiles } from '@project/config/documentation';
export function DocumentationScreen() {
  return (
    <div className="documentation-page">
      <PageHeading
        title="Hướng dẫn & tài liệu"
        description="Hướng dẫn sử dụng, thông tin dữ liệu và tài liệu kỹ thuật được đặt riêng tại đây."
      />
      <section className="panel documentation-intro">
        <BookOpen size={26} aria-hidden />
        <div>
          <h2>Bắt đầu từ Danh mục của tôi</h2>
          <p>
            Nhập tài sản đang có, theo dõi giá trị và lãi/lỗ, rồi mở chart kèm giá vốn. Trang Thị
            trường giúp khám phá các mã khác; hướng dẫn dữ liệu và phát triển nằm ở các nhóm riêng
            bên dưới.
          </p>
          <Link className="button primary small" href="/portfolios/personal">
            Mở danh mục của tôi
          </Link>
        </div>
      </section>
      {(
        [
          { audience: 'human', title: 'Dành cho người sử dụng', Icon: BookOpen },
          { audience: 'developer', title: 'Nguồn dữ liệu & API', Icon: Code2 },
          { audience: 'agent', title: 'Kiến trúc & hướng dẫn agents', Icon: Layers },
        ] as const
      ).map(({ audience, title, Icon }) => (
        <section key={audience} className="documentation-group">
          <h2>
            <Icon size={20} aria-hidden />
            {title}
          </h2>
          <div className="documentation-grid">
            {documentationFiles
              .filter((file) => file.audience === audience)
              .map((file) => (
                <article className="panel documentation-card" key={file.id}>
                  <h3>{file.title}</h3>
                  <p>{file.description}</p>
                  <a
                    className="panel-link"
                    href={'/api/documents?' + new URLSearchParams({ id: file.id })}
                  >
                    <Download size={16} aria-hidden />
                    Tải tài liệu Markdown
                  </a>
                </article>
              ))}
          </div>
        </section>
      ))}
      <details id="system-data" className="panel documentation-technical">
        <summary>Giới thiệu hệ thống, nguồn dữ liệu và trạng thái kết nối</summary>
        <div className="settings-body">
          <SystemDataDetails />
        </div>
      </details>
      <section id="valuation" className="panel documentation-technical">
        <div className="settings-body">
          <h2>Định giá VNINDEX: trạng thái nguồn</h2>
          <p>
            OHLCV và 10 phiên ngày đã đóng lấy từ DNSE. P/E, P/B và vốn hóa VNINDEX đã tích hợp
            riêng từ CafeF, bật thử nghiệm trên máy local. Nguồn CafeF không cần key trong lần kiểm
            chứng, cache 30 phút và không phải dữ liệu realtime.
          </p>
          <p>
            CafeF chưa cung cấp thời gian chốt riêng và phương pháp tính các hệ số. Thời điểm nhận
            trong thẻ không phải thời điểm quan sát; lỗi nguồn có trạng thái dữ liệu đã lưu hoặc
            thiếu. P/E, P/B từng cổ phiếu chưa được tích hợp. Hướng dẫn bên dưới nêu cách bật nguồn
            và lựa chọn broker/OAuth khi cần dữ liệu sâu hơn.
          </p>
          <a className="panel-link" href="/api/documents?id=vnindex-valuation">
            Tải kết quả kiểm tra nguồn
          </a>
          {' · '}
          <a className="panel-link" href="/api/documents?id=cafef-valuation">
            Cách bật và kiểm tra CafeF
          </a>
        </div>
      </section>
      <details className="panel documentation-technical">
        <summary>Cách hệ thống lấy và hiển thị dữ liệu</summary>
        <div className="settings-body">
          <p>
            Giao diện → API nội bộ Next.js → cache và provider → dữ liệu đã chuẩn hóa. Giá vốn và
            danh mục giữ trên trình duyệt.
          </p>
          <div className="table-wrap" role="region" aria-label="Các API nội bộ" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th>API nội bộ</th>
                  <th>Mục đích</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>/api/market</code>
                  </td>
                  <td>Báo giá và xu hướng đơn giản</td>
                </tr>
                <tr>
                  <td>
                    <code>/api/market/history?instrumentId=HOSE:SSI</code>
                  </td>
                  <td>Lịch sử giá ngày cho tổng quan, không có công cụ vẽ</td>
                </tr>
                <tr>
                  <td>
                    <code>/api/market/candles?instrumentId=HOSE:SSI&amp;interval=1d</code>
                  </td>
                  <td>Nến OHLCV cho chart kỹ thuật</td>
                </tr>
                <tr>
                  <td>
                    <code>/api/market/valuation?instrumentId=HOSE:VNINDEX</code>
                  </td>
                  <td>P/E, P/B và vốn hóa VNINDEX từ CafeF thử nghiệm, nguồn độc lập với giá</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Việt Nam dùng DNSE chart thử nghiệm; crypto dùng Binance; dầu spot ngày dùng EIA.
            TradingView widget có nguồn riêng; KLineChart Pro nhận dữ liệu của ứng dụng qua
            Datafeed. Giao diện tổng quan không suy dữ liệu từ iframe hoặc tự tạo nến.
          </p>
          <Link className="panel-link" href="#system-data">
            Xem trạng thái kết nối và nhịp cập nhật
          </Link>
        </div>
      </details>
    </div>
  );
}
