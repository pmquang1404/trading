import {
  KLineChartPro,
  loadLocales,
  type Datafeed,
  type SymbolInfo,
  type Period,
  type DatafeedSubscribeCallback,
} from '@klinecharts/pro';
import {
  active,
  drawingIds,
  onChange,
  registerLocale,
  registerOverlay,
  type Overlay,
  type OverlayMode,
  type DeepPartial,
  type Styles,
  DomPosition,
} from './core-bridge';
import { vi } from './locale';
import { enhanceChartAccessibility } from './accessibility';
import { chartEngineConfig as config } from '@project/config/chart-engine';
import { instruments } from '@project/config/instruments';
import { marketDataConfig } from '@project/config/market-data';
import { appConfig } from '@project/config/app';
import tokens from '@project/config/theme/tokens.json';
import type { CandleResponse } from '@project/contracts/domain';
import {
  proHistory,
  candleCSV,
  readProChartState,
  emptyProChartState,
  chartLevelSchema,
  type ChartLevel,
  type ProChartState,
} from '@/lib/domain/pro-chart';

const id = new URL(location.href).searchParams.get('symbol') || '';
const universe = instruments.filter((i) => i.provider === marketDataConfig.dnse.id);
const instrument = universe.find((i) => i.id === id);
if (!instrument) throw new Error('Mã không được hỗ trợ.');
const info = (i: typeof instrument): SymbolInfo => ({
  ticker: i!.id,
  name: i!.name,
  shortName: i!.symbol,
  exchange: i!.exchange,
  market: 'stocks-vn',
  priceCurrency: i!.currency,
  pricePrecision: i!.currency === 'VND' ? 0 : 2,
  volumePrecision: 0,
});
const notify = (type: string, value: unknown) =>
  parent.postMessage({ channel: config.channel, type, value }, location.origin);
const frameOf = (p: Period) => {
  if (p.multiplier === 1 && p.timespan === 'day') return '1d' as const;
  if (p.multiplier === 1 && p.timespan === 'minute') return '1m' as const;
  throw new Error('Khung nến chưa được hỗ trợ.');
};
let currentFrame: '1d' | '1m' =
    new URL(location.href).searchParams.get('interval') === '1m' ? '1m' : '1d',
  stopped = false,
  restoring = true,
  storageBlocked = false;
let saveTimer: ReturnType<typeof setTimeout> | undefined;
let state = emptyProChartState();
let levels: ChartLevel[] = [],
  basis: number | null = null,
  showBasis = true,
  quotePrice: number | null = null;
const data = new Map<string, CandleResponse>();
const inflight = new Map<string, Promise<CandleResponse>>();
const controllers = new Set<AbortController>();
const subscriptions = new Map<string, ReturnType<typeof setInterval>>();
const first = new Set<string>();
const storageKey = () => config.storagePrefix + id + ':' + currentFrame;
const reportError = (error: unknown) =>
  notify('error', error instanceof Error ? error.message : 'Không thể tải chart.');

function fitRange(days: number | null) {
  const chart = active(),
    bars = chart?.getDataList();
  if (!chart || !bars?.length) return;
  const last = bars.at(-1)!.timestamp;
  const start = days === null ? 0 : bars.findIndex((c) => c.timestamp >= last - days * 86400000);
  const count = bars.length - Math.max(0, start);
  const plotWidth =
    chart.getSize('candle_pane', DomPosition.Main)?.width || chart.getSize()?.width || 1;
  const available = Math.max(1, plotWidth - chart.getOffsetRightDistance());
  chart.setBarSpace(Math.max(1, Math.min(50, available / (count + 1))));
  chart.scrollToRealTime();
}
function initialRange() {
  if (currentFrame === '1d') fitRange(config.defaultDailyRangeDays);
  else {
    active()?.setBarSpace(6);
    active()?.scrollToRealTime();
  }
}

function writeState() {
  if (restoring || storageBlocked || stopped) return;
  const chart = active();
  if (!chart) return;
  try {
    const drawings: ProChartState['drawings'] = [];
    for (const drawingId of drawingIds) {
      const o = chart.getOverlayById(drawingId);
      if (!o) {
        drawingIds.delete(drawingId);
        continue;
      }
      if (o.groupId === 'song-levels' || o.currentStep !== -1) continue;
      drawings.push({
        id: o.id,
        name: o.name,
        lock: o.lock,
        visible: o.visible,
        mode: o.mode,
        points: o.points.map((p) => ({
          timestamp: p.timestamp,
          value: p.value,
          ...(Number.isFinite(p.dataIndex) ? { dataIndex: p.dataIndex } : {}),
        })),
        ...(o.styles ? { styles: JSON.parse(JSON.stringify(o.styles)) } : {}),
      });
    }
    const indicators: ProChartState['indicators'] = [];
    const panes = chart.getIndicatorByPaneId() as Map<
      string,
      Map<string, { name: string; calcParams: number[] }>
    >;
    panes.forEach((values, pane) =>
      values.forEach((indicator) =>
        indicators.push({
          name: indicator.name,
          calcParams: indicator.calcParams,
          main: pane === 'candle_pane',
        }),
      ),
    );
    state = readProChartState(
      JSON.stringify({ version: 1, levels: [], drawings, indicators, styles: chart.getStyles() }),
    );
    const raw = JSON.stringify(state);
    if (raw.length > config.maxStorageBytes) throw new Error('Vượt giới hạn lưu chart.');
    localStorage.setItem(storageKey(), raw);
    notify('saved', { drawings: drawings.length });
  } catch {
    notify('notice', 'Không lưu được tùy chỉnh. Chart vẫn dùng được trong lần mở này.');
  }
}
function persist() {
  if (restoring || storageBlocked || stopped) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(writeState, config.saveDebounceMs);
}

function readState() {
  storageBlocked = false;
  try {
    state = readProChartState(localStorage.getItem(storageKey()));
  } catch {
    storageBlocked = true;
    state = emptyProChartState();
    notify('notice', 'Tùy chỉnh đã lưu không đọc được; giữ nguyên bản cũ, chưa ghi đè.');
  }
}
readState();
loadLocales('vi', vi);
registerLocale('vi', vi);
registerOverlay({
  name: 'songPrice',
  totalStep: 1,
  needDefaultPointFigure: false,
  needDefaultXAxisFigure: false,
  needDefaultYAxisFigure: false,
  createPointFigures: ({ coordinates, bounding, overlay }) =>
    coordinates.length
      ? [
          {
            type: 'line',
            attrs: {
              coordinates: [
                { x: 0, y: coordinates[0].y },
                { x: bounding.width, y: coordinates[0].y },
              ],
            },
            styles: { color: overlay.extendData.color, size: 1, style: 'dashed' },
            ignoreEvent: true,
          },
          {
            type: 'text',
            attrs: {
              x: 8,
              y: coordinates[0].y - 6,
              text: overlay.extendData.label,
              align: 'left',
              baseline: 'bottom',
            },
            styles: { color: overlay.extendData.color, size: 13 },
            ignoreEvent: true,
          },
        ]
      : [],
  createYAxisFigures: ({ coordinates, bounding, overlay }) =>
    coordinates.length
      ? [
          {
            type: 'text',
            attrs: {
              x: bounding.width / 2,
              y: coordinates[0].y,
              text: Number(overlay.points[0].value).toLocaleString('vi-VN', {
                maximumFractionDigits: 2,
              }),
              align: 'center',
              baseline: 'middle',
            },
            styles: {
              color: overlay.extendData.color,
              backgroundColor: tokens.color.panel,
              size: 12,
              paddingLeft: 4,
              paddingRight: 4,
              paddingTop: 3,
              paddingBottom: 3,
            },
            ignoreEvent: true,
          },
        ]
      : [],
});
function syncLevels() {
  const chart = active();
  if (!chart) return;
  const wanted = [
    ...(showBasis && basis !== null
      ? [{ id: 'basis', price: basis, label: 'Giá vốn của tôi', color: tokens.color.focus }]
      : []),
    ...(quotePrice !== null
      ? [{ id: 'quote', price: quotePrice, label: 'Giá nguồn mới nhất', color: tokens.color.muted }]
      : []),
    ...levels.map((level) => ({
      ...level,
      label:
        level.kind === 'target' ? 'Chốt lời' : level.kind === 'stop' ? 'Dừng lỗ' : 'Mức theo dõi',
      color:
        level.kind === 'target'
          ? tokens.color.positive
          : level.kind === 'stop'
            ? tokens.color.negative
            : tokens.color.accent,
    })),
  ];
  const wantedIds = new Set(wanted.map((l) => 'song-' + l.id));
  for (const drawingId of drawingIds)
    if (drawingId.startsWith('song-') && !wantedIds.has(drawingId)) chart.removeOverlay(drawingId);
  for (const level of wanted) {
    const spec = {
      id: 'song-' + level.id,
      groupId: 'song-levels',
      name: 'songPrice',
      lock: true,
      points: [{ value: level.price }],
      extendData: level,
    };
    if (chart.getOverlayById(spec.id)) chart.overrideOverlay(spec);
    else chart.createOverlay(spec);
  }
}
function restore() {
  const chart = active();
  if (!chart) return;
  restoring = true;
  chart.removeOverlay();
  drawingIds.clear();
  if (state.styles) chart.setStyles(state.styles as DeepPartial<Styles>);
  for (const overlay of state.drawings) {
    chart.createOverlay({
      ...overlay,
      mode: overlay.mode as OverlayMode,
      styles: overlay.styles as Overlay['styles'],
    });
  }
  const paneMap = chart.getIndicatorByPaneId() as Map<string, Map<string, { name: string }>>;
  for (const [pane, indicators] of paneMap)
    for (const name of indicators.keys()) {
      const settings = state.indicators.find(
        (i) => i.name === name && i.main === (pane === 'candle_pane'),
      );
      if (settings) chart.overrideIndicator({ name, calcParams: settings.calcParams }, pane);
    }
  syncLevels();
  restoring = false;
}
async function load(frame: '1d' | '1m', refresh = false) {
  if (inflight.has(frame)) return inflight.get(frame)!;
  if (!refresh && data.has(frame)) return data.get(frame)!;
  const controller = new AbortController();
  controllers.add(controller);
  const timeout = setTimeout(() => controller.abort(), config.requestTimeoutMs);
  const request = (async () => {
    const response = await fetch(
      '/api/market/candles?' + new URLSearchParams({ instrumentId: id, interval: frame }),
      { signal: controller.signal, cache: 'no-store' },
    );
    if (!response.ok) throw new Error('Chưa tải được dữ liệu nến. Hãy thử lại.');
    const payload = (await response.json()) as CandleResponse;
    if (payload.instrumentId !== id || payload.interval !== frame)
      throw new Error('Mã hoặc khung dữ liệu không khớp.');
    proHistory(payload);
    if (!stopped) data.set(frame, payload);
    if (!stopped && currentFrame === frame)
      notify('data', {
        interval: frame,
        history: payload.history,
        source: payload.source,
        asOf: payload.asOf,
        count: payload.candles.length,
        recent: payload.candles.slice(-10).reverse(),
      });
    return payload;
  })().finally(() => {
    controllers.delete(controller);
    clearTimeout(timeout);
    inflight.delete(frame);
  });
  inflight.set(frame, request);
  return request;
}
const feed: Datafeed = {
  async searchSymbols(search = '') {
    return universe
      .filter((i) =>
        (i.symbol + ' ' + i.name).toLocaleLowerCase('vi').includes(search.toLocaleLowerCase('vi')),
      )
      .map(info);
  },
  async getHistoryKLineData(symbol, period, from, to) {
    if (symbol.ticker !== id) {
      notify('symbol', symbol.ticker);
      return [];
    }
    const frame = frameOf(period);
    if (frame !== currentFrame) {
      clearTimeout(saveTimer);
      writeState();
      currentFrame = frame;
      readState();
    }
    notify('period', frame);
    try {
      const payload = await load(frame);
      if (stopped || frame !== currentFrame) return [];
      const initial = !first.has(frame);
      first.add(frame);
      if (initial) return proHistory(payload); // Full available daily history, never a fabricated IPO date.
      return proHistory(payload, from, to);
    } catch (error) {
      if (!stopped) reportError(error);
      return [];
    }
  },
  subscribe(symbol, period, callback) {
    const frame = frameOf(period);
    feed.unsubscribe(symbol, period);
    if (symbol.ticker !== id || stopped) return;
    setTimeout(() => {
      if (!stopped && frame === currentFrame && data.has(frame)) {
        restore();
        initialRange();
        notify('ready', frame);
      }
    }, 0);
    const tick = async () => {
      if (document.hidden || stopped) return;
      try {
        const recovering = !data.has(frame);
        const previous = data.get(frame)?.candles.at(-1)?.time ?? 0;
        const payload = await load(frame, true);
        if (stopped || currentFrame !== frame) return;
        if (recovering) {
          active()?.applyNewData(proHistory(payload), false);
          restore();
          initialRange();
          notify('ready', frame);
          return;
        }
        for (const candle of proHistory(payload).filter((c) => c.timestamp >= previous * 1000))
          callback(candle);
      } catch (error) {
        if (!stopped) reportError(error);
      }
    };
    subscriptions.set(frame, setInterval(tick, marketDataConfig.dnse.pollMs));
  },
  unsubscribe(_symbol, period) {
    const frame = frameOf(period);
    const timer = subscriptions.get(frame);
    if (timer) clearInterval(timer);
    subscriptions.delete(frame);
  },
};
window.addEventListener('error', () =>
  reportError('Chưa khởi tạo được công cụ biểu đồ. Hãy thử lại.'),
);
window.addEventListener('unhandledrejection', (event) => reportError(event.reason));
const pro = new KLineChartPro({
  container: document.getElementById('chart')!,
  symbol: info(instrument),
  period: config.periods[currentFrame === '1m' ? 0 : 1],
  periods: config.periods,
  timezone: appConfig.timeZone,
  locale: 'vi',
  theme: 'dark',
  drawingBarVisible: true,
  mainIndicators:
    state.styles !== undefined
      ? state.indicators.filter((i) => i.main).map((i) => i.name)
      : config.defaultMainIndicators,
  subIndicators:
    state.styles !== undefined
      ? state.indicators.filter((i) => !i.main).map((i) => i.name)
      : config.defaultSubIndicators,
  datafeed: feed,
});
const stopAccessibility = enhanceChartAccessibility();
active()?.setStyles({
  grid: {
    horizontal: { color: tokens.color['chart-grid'] },
    vertical: { color: tokens.color['chart-grid'] },
  },
  indicator: {
    tooltip: {
      text: {
        marginLeft: Number.parseFloat(tokens.space['1']),
        marginRight: Number.parseFloat(tokens.rhythm['legend-gap']),
        marginTop: Number.parseFloat(tokens.space['1']),
        marginBottom: Number.parseFloat(tokens.space['1']),
      },
    },
  },
  candle: {
    tooltip: {
      text: {
        marginLeft: Number.parseFloat(tokens.space['1']),
        marginRight: Number.parseFloat(tokens.rhythm['legend-gap']),
        marginTop: Number.parseFloat(tokens.space['1']),
        marginBottom: Number.parseFloat(tokens.space['1']),
      },
    },
    bar: {
      upColor: tokens.color.positive,
      downColor: tokens.color.negative,
      noChangeColor: tokens.color.muted,
      upBorderColor: tokens.color.positive,
      downBorderColor: tokens.color.negative,
      upWickColor: tokens.color.positive,
      downWickColor: tokens.color.negative,
    },
  },
});
onChange(() => {
  persist();
  if (!restoring)
    queueMicrotask(() => {
      restoring = true;
      syncLevels();
      restoring = false;
    });
});
document.body.dataset.tools = 'false';
const resize = new ResizeObserver(() => active()?.resize());
resize.observe(document.documentElement);
window.addEventListener('message', (event) => {
  if (
    event.source !== parent ||
    event.origin !== location.origin ||
    event.data?.channel !== config.channel
  )
    return;
  const { type, value } = event.data;
  if (type === 'hello') {
    const payload = data.get(currentFrame);
    if (payload)
      notify('data', {
        interval: currentFrame,
        history: payload.history,
        source: payload.source,
        asOf: payload.asOf,
        count: payload.candles.length,
      });
    if (payload && !restoring && active()?.getDataList().length) notify('ready', currentFrame);
    if (storageBlocked)
      notify('notice', 'Tùy chỉnh cũ không đọc được; dữ liệu cũ vẫn được giữ nguyên.');
  } else if (type === 'levels') {
    try {
      levels = chartLevelSchema.array().max(config.maxLevels).parse(value.levels);
      basis = Number.isFinite(value.basis) && value.basis >= 0 ? value.basis : null;
      showBasis = value.showBasis === true;
      quotePrice = Number.isFinite(value.quote) && value.quote > 0 ? value.quote : null;
      restoring = true;
      syncLevels();
      restoring = false;
    } catch {
      reportError('Mức giá không hợp lệ.');
    }
  } else if (type === 'tools') {
    document.body.dataset.tools = String(value === true);
    active()?.resize();
  } else if (type === 'fit') {
    if (value === null || (Number.isFinite(value) && value > 0)) fitRange(value);
  } else if (type === 'csv') {
    const payload = data.get(currentFrame);
    if (!payload) return;
    const url = URL.createObjectURL(
      new Blob(['\ufeff' + candleCSV(payload)], { type: 'text/csv;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `${instrument!.symbol}-${currentFrame}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  } else if (type === 'png') {
    const link = document.createElement('a');
    link.href = active()?.getConvertPictureUrl(true, 'png', tokens.color.panel) || '';
    link.download = `${instrument!.symbol}-${currentFrame}.png`;
    if (link.href) link.click();
  } else if (type === 'refresh') {
    void load(currentFrame, true)
      .then((payload) => {
        active()?.applyNewData(proHistory(payload), false);
        restore();
        notify('ready', currentFrame);
      })
      .catch(reportError);
  }
});
window.addEventListener('pagehide', () => {
  clearTimeout(saveTimer);
  writeState();
  stopped = true;
  stopAccessibility();
  clearTimeout(saveTimer);
  resize.disconnect();
  for (const timer of subscriptions.values()) clearInterval(timer);
  for (const controller of controllers) controller.abort();
});
// Realm destruction on iframe unmount also releases the upstream Pro wrapper's listeners.
void pro;
