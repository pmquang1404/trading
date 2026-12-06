export const chartToolsConfig = {
  storageKey: 'song-chart-tools-v1',
  maxDrawings: 200,
  maxDrawingsPerChart: 40,
  bollinger: { period: 20, deviations: 2 },
  rsiPeriod: 14,
  fibonacci: [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1],
  paneRatio: { price: 3, rsi: 1 },
  tools: [
    { id: 'cursor', label: 'Con trỏ', hint: 'Kéo và thu phóng chart.' },
    {
      id: 'horizontal',
      label: 'Đường ngang',
      hint: 'Chọn một mức giá trên chart hoặc nhập giá ở ô bên dưới.',
    },
    { id: 'trend', label: 'Đường xu hướng', hint: 'Chọn hai điểm trên hai nến khác nhau.' },
    {
      id: 'fibonacci',
      label: 'Fibonacci',
      hint: 'Chọn hai mức giá khác nhau; các mức hồi quy chiếu ngang toàn chart.',
    },
    {
      id: 'measure',
      label: 'Đo biến động',
      hint: 'Chọn hai nến để đo chênh lệch giá, phần trăm và số nến.',
    },
  ],
  scaleModes: [
    { id: 'linear', label: 'Giá thường', value: 0 },
    { id: 'log', label: 'Logarit', value: 1 },
    { id: 'percent', label: 'Phần trăm', value: 2 },
  ],
} as const;
