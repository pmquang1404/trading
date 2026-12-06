export const uiLabConfig = {
  colors: ['accent', 'bg', 'panel', 'text', 'muted', 'positive', 'negative', 'info'] as const,
  dimensions: [
    { key: 'chart-height', label: 'Chiều cao chart desktop', min: 240, max: 640 },
    { key: 'chart-height-tablet', label: 'Chiều cao chart tablet', min: 240, max: 560 },
    { key: 'chart-height-mobile', label: 'Chiều cao chart mobile', min: 220, max: 480 },
    { key: 'topbar', label: 'Chiều cao topbar', min: 56, max: 96 },
    { key: 'control-height', label: 'Chiều cao control', min: 36, max: 56 },
  ] as const,
};
