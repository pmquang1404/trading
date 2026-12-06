/** Portfolio UI policy; private balances never belong in configuration. */
export const portfolioConfig = {
  currencies: [
    { id: 'VND', label: 'Chứng khoán · VND', shortLabel: 'VND' },
    { id: 'USDT', label: 'Crypto · USDT', shortLabel: 'USDT' },
  ],
  initialRange: '1y' as const,
  ranges: [
    { id: '3m', label: '3 tháng', days: 90 },
    { id: '1y', label: '1 năm', days: 365 },
    { id: '5y', label: '5 năm', days: 1825 },
    { id: 'all', label: 'Toàn bộ', days: null },
  ],
  sortOptions: [
    { id: 'value', label: 'Giá trị lớn nhất' },
    { id: 'pnl', label: 'Lãi/lỗ cao nhất' },
    { id: 'name', label: 'Tên mã A–Z' },
  ] as const,
  defaultSort: 'value' as const,
};
export type PortfolioSort = (typeof portfolioConfig.sortOptions)[number]['id'];
