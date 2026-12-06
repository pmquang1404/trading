import Link from 'next/link';
import { PageHeading, StatePanel } from '@/components/ui';
export function WorkspaceScreen() {
  return (
    <>
      <PageHeading
        title="Không gian tổ chức"
        description="Không gian cộng tác sẽ được mở ở giai đoạn trải nghiệm dành cho nhóm."
      />
      <StatePanel
        title="Tính năng cộng tác đang được phát triển"
        message="Bạn có thể theo dõi tài sản trong danh mục cá nhân ngay lúc này. Danh mục trên thiết bị chưa được chia sẻ với nhóm hoặc người dùng khác."
      >
        <Link href="/portfolios/personal" className="button primary">
          Mở danh mục của tôi
        </Link>
      </StatePanel>
      <section className="panel section-gap">
        <div className="panel-heading">
          <h2>Hướng phát triển cho nhóm</h2>
        </div>
        <div className="settings-body">
          <p>
            Giai đoạn tiếp theo hướng tới danh mục dùng chung, lời mời tham gia và quyền xem hoặc
            chỉnh sửa rõ ràng cho từng thành viên.
          </p>
          <p>
            Các tính năng này hiện chưa được mở. Bạn có thể xem kế hoạch và các điều kiện triển khai
            trong phần giới thiệu hệ thống.
          </p>
          <Link href="/docs" className="panel-link">
            Xem lộ trình và tài liệu
          </Link>
        </div>
      </section>
    </>
  );
}
