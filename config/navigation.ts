export const navigation = [
  { id: 'portfolio', label: 'Danh mục của tôi', href: '/portfolios/personal' },
  { id: 'market', label: 'Thị trường', href: '/market' },
  { id: 'charts', label: 'Biểu đồ kỹ thuật', href: '/charts' },
  { id: 'watchlist', label: 'Danh sách theo dõi', href: '/watchlists/personal' },
  { id: 'screener', label: 'Bộ lọc cổ phiếu', href: '/screener' },
  { id: 'workspace', label: 'Không gian nhóm', href: '/workspace' },
  { id: 'docs', label: 'Hướng dẫn & tài liệu', href: '/docs' },
  { id: 'settings', label: 'Cài đặt', href: '/settings' },
] as const;
export type ScreenId = (typeof navigation)[number]['id'];
