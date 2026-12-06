import type { Metadata } from 'next';
import './theme.css';
import './globals.css';
export const metadata: Metadata = {
  title: { default: 'SÓNG — Không gian đầu tư', template: '%s — SÓNG' },
  description: 'Theo dõi thị trường từ API công khai, biểu đồ và danh mục cá nhân.',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
