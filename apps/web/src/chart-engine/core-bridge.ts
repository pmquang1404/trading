/** Public API decorator used only by the isolated Pro bundle; no private Pro fields. */
import { init as coreInit, type Chart } from 'klinecharts';
export * from 'klinecharts';
let activeChart: Chart | null = null;
export const active = () => activeChart;
export const drawingIds = new Set<string>();
export let changed = () => {};
export const onChange = (callback: () => void) => {
  changed = callback;
};
export function init(...args: Parameters<typeof coreInit>) {
  const chart = coreInit(...args);
  activeChart = chart;
  if (!chart) return chart;
  const create = chart.createOverlay.bind(chart);
  chart.createOverlay = (value, paneId) => {
    const inputs = (Array.isArray(value) ? value : [value]).map((v) => {
      const input = typeof v === 'string' ? { name: v } : v;
      const wrap =
        (callback?: typeof input.onDrawEnd) =>
        (event: Parameters<NonNullable<typeof input.onDrawEnd>>[0]) => {
          const result = callback?.(event) ?? false;
          changed();
          return result;
        };
      return {
        ...input,
        onDrawEnd: wrap(input.onDrawEnd),
        onPressedMoveEnd: wrap(input.onPressedMoveEnd),
        onRemoved: wrap(input.onRemoved),
      };
    });
    const result = create(Array.isArray(value) ? inputs : inputs[0], paneId);
    for (const id of Array.isArray(result) ? result : [result]) if (id) drawingIds.add(id);
    changed();
    return result;
  };
  for (const key of [
    'overrideOverlay',
    'removeOverlay',
    'createIndicator',
    'overrideIndicator',
    'removeIndicator',
    'setStyles',
  ] as const) {
    // Decorate public methods while preserving their exact return values and parameters.
    const method = chart[key].bind(chart) as (...values: unknown[]) => unknown;
    Object.assign(chart, {
      [key]: (...values: unknown[]) => {
        const result = method(...values);
        changed();
        return result;
      },
    });
  }
  return chart;
}
