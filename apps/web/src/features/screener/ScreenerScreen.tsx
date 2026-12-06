'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { appConfig } from '@project/config/app';
import type { ScreenerPreset } from '@project/contracts/domain';
import presetsJSON from '@project/config/screener-presets.json';
import { instrumentById } from '@project/config/instruments';
import { useMarket } from '@/components/providers/MarketProvider';
import { WatchlistPicker } from '@/components/market/WatchlistPicker';
import { PageHeading, QuoteTable } from '@/components/ui';
import { filterQuotes } from '@/lib/domain/screener';
import { useWatchlist } from '@/lib/hooks/useWatchlist';
import { screenerConfig } from '@project/config/screener';
import { vietnamInstrumentIds } from '@project/config/markets';
const presets = presetsJSON as ScreenerPreset[];
export function ScreenerScreen() {
  const { snapshot } = useMarket(),
    params = useSearchParams(),
    watch = useWatchlist(),
    [market, setMarket] = useState<string>(
      ['stocks-vn', 'crypto', 'global'].includes(params.get('market') || '')
        ? params.get('market')!
        : appConfig.defaultMarket,
    ),
    [query, setQuery] = useState(''),
    [presetId, setPreset] = useState('all'),
    [minimumRvol, setMinimumRvol] = useState(''),
    [minimumScore, setMinimumScore] = useState('');
  const base: ScreenerPreset =
    presetId === 'all'
      ? { id: 'all', label: 'Tất cả', description: '', allowStale: false, rules: [] }
      : presets.find((p) => p.id === presetId)!;
  const threshold = minimumRvol === '' ? null : Number(minimumRvol),
    score = minimumScore === '' ? null : Number(minimumScore),
    invalid =
      (threshold !== null && (!Number.isFinite(threshold) || threshold < 0)) ||
      (score !== null && (!Number.isFinite(score) || score < 0 || score > 100));
  const rules = [
    ...base.rules,
    ...(score === null || invalid
      ? []
      : [{ field: 'technicalScore' as const, operator: 'gte' as const, value: score }]),
    ...(threshold === null || invalid
      ? []
      : [{ field: 'rvol' as const, operator: 'gte' as const, value: threshold }]),
  ];
  const universe = (snapshot?.quotes || []).filter(
      (q) =>
        instrumentById(q.instrumentId)?.market === market &&
        (market !== 'stocks-vn' || vietnamInstrumentIds.includes(q.instrumentId)),
    ),
    filtered = invalid
      ? []
      : filterQuotes(universe, { ...base, rules }).filter((q) =>
          `${q.symbol} ${instrumentById(q.instrumentId)?.name}`
            .toLocaleLowerCase('vi')
            .includes(query.toLocaleLowerCase('vi')),
        );
  return (
    <>
      <PageHeading
        title="Bộ lọc tài sản"
        description="Lọc trong tập mã hiện có. Mỗi mã cần đáp ứng tất cả điều kiện bạn chọn."
      />
      <section className="panel filter-panel">
        <div className="filter-fields">
          <label className="field">
            Tập dữ liệu
            <select
              value={market}
              onChange={(e) => {
                setMarket(e.target.value);
                setPreset('all');
              }}
            >
              <option value="stocks-vn">Chứng khoán Việt Nam</option>
              <option value="global">Vàng · Dầu · Chỉ số</option>
              <option value="crypto">Coin</option>
            </select>
          </label>
          <label className="field">
            Mã hoặc tên
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm trong tập mã đã cấu hình"
            />
          </label>
          <label className="field">
            RVOL ngày tối thiểu
            <input
              type="number"
              min="0"
              step="0.1"
              value={minimumRvol}
              onChange={(e) => setMinimumRvol(e.target.value)}
              aria-invalid={invalid}
            />
          </label>
          <label className="field">
            Điểm kỹ thuật tối thiểu
            <input
              type="number"
              min="0"
              max="100"
              step="1"
              value={minimumScore}
              onChange={(e) => setMinimumScore(e.target.value)}
              aria-invalid={invalid}
            />
          </label>
          <button
            className="button"
            onClick={() => {
              setQuery('');
              setMinimumRvol('');
              setMinimumScore('');
              setPreset('all');
            }}
          >
            Đặt lại
          </button>
        </div>
        {invalid && <p className="negative">RVOL phải không âm; điểm kỹ thuật từ 0 đến 100.</p>}
        <div className="preset-list">
          <button
            className={`preset-chip ${presetId === 'all' ? 'active' : ''}`}
            onClick={() => setPreset('all')}
            aria-pressed={presetId === 'all'}
          >
            Tất cả mã có giá
          </button>
          {presets
            .filter((p) =>
              market === 'stocks-vn'
                ? screenerConfig.vietnamPresetIds.includes(p.id)
                : !screenerConfig.otherExcludedPresetIds.includes(p.id),
            )
            .map((p) => (
              <button
                key={p.id}
                className={`preset-chip ${presetId === p.id ? 'active' : ''}`}
                onClick={() => setPreset(p.id)}
                aria-pressed={presetId === p.id}
              >
                {p.label}
              </button>
            ))}
        </div>
        <p className="filter-description">
          {base.description ||
            'Mặc định loại giá cũ và giá thiếu. Điểm/RVOL dùng nến ngày đóng và mốc phân tích riêng; quote có khoảng thời gian riêng của nguồn.'}
        </p>
        <p className="inline-note">
          Preset volume cổ phiếu 1 triệu CP chưa áp dụng cho crypto: volume BTC và ETH có đơn vị
          khác nhau.
        </p>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <h2>Kết quả quan sát</h2>
          <span className="result-count">
            {filtered.length} / {universe.length} mã đã cấu hình
          </span>
        </div>
        <WatchlistPicker />
        <QuoteTable quotes={filtered} watchlist={watch.ids} onToggle={watch.toggle} />
        <p className="panel-note">
          Tập mã cấu hình không đại diện toàn thị trường. VN-Index chưa tính score/RVOL; trường
          thiếu không qua điều kiện số. Dữ liệu lịch sử chưa xác minh điều chỉnh quyền.
        </p>
      </section>
    </>
  );
}
