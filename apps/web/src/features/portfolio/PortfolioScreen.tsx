'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import Decimal from 'decimal.js';
import {
  Plus,
  RefreshCw,
  Pencil,
  ChevronDown,
  ChartNoAxesCombined,
  Wallet,
  X,
  Trash2,
} from 'lucide-react';
import { appConfig } from '@project/config/app';
import { portfolioConfig as config, type PortfolioSort } from '@project/config/portfolio';
import { instrumentById } from '@project/config/instruments';
import { useMarket } from '@/components/providers/MarketProvider';
import { DataStatus, Metric, PageHeading, StatePanel } from '@/components/ui';
import { InstrumentHeading } from '@/components/ui/InstrumentHeading';
import { formatDecimal, formatDecimalPercent, formatMoney } from '@/lib/domain/format';
import {
  portfolioOverview,
  sortPortfolioRows,
  type PortfolioOverview,
  type PortfolioRow,
} from '@/lib/domain/portfolio-overview';
import { costBasisForInstrument } from '@/lib/domain/chart-overlays';
import { usePersonalData } from '@/lib/hooks/usePersonalData';
import type { Holding } from '@/lib/domain/validation';
import { PortfolioPositionList } from '@/components/portfolio/PortfolioPositionList';
import { PortfolioPriceChart } from '@/components/portfolio/PortfolioPriceChart';
import { PortfolioDialog } from '@/components/portfolio/PortfolioDialog';
import { OpeningBalanceEditor } from '@/components/portfolio/OpeningBalanceEditor';
import { CashBalanceEditor } from '@/components/portfolio/CashBalanceEditor';

const tone = (value: string | null) =>
  value === null
    ? 'muted'
    : new Decimal(value).isNegative()
      ? 'negative'
      : new Decimal(value).gt(0)
        ? 'positive'
        : '';
export function PortfolioScreen() {
  const router = useRouter();
  const params = useSearchParams(),
    requested = instrumentById(params.get('symbol') || '');
  const { snapshot, loading, refresh } = useMarket(),
    personal = usePersonalData();
  const [currency, setCurrency] = useState<string>(appConfig.defaultPortfolioCurrency),
    [selectedId, setSelectedId] = useState('');
  const [query, setQuery] = useState(''),
    [sort, setSort] = useState<PortfolioSort>(config.defaultSort),
    [picker, setPicker] = useState(false);
  const [editor, setEditor] = useState<{ kind: 'add' | 'edit'; instrumentId?: string } | null>(
      null,
    ),
    [cashEditor, setCashEditor] = useState(false),
    [removeRow, setRemoveRow] = useState<PortfolioRow | null>(null);
  const [removed, setRemoved] = useState<Holding[] | null>(null),
    [notice, setNotice] = useState<string | null>(null),
    [details, setDetails] = useState<'allocation' | 'balances'>('allocation');
  const initialised = useRef(false),
    lastRequest = useRef<string | null>(null);
  const { data, ready, error, update } = personal;
  const summary = useMemo(
    () =>
      portfolioOverview(
        data.positions,
        snapshot?.quotes || [],
        data.cash[currency] || '0',
        currency,
      ),
    [data.positions, data.cash, snapshot?.quotes, currency],
  );
  const selected =
    summary.rows.find((row) => row.position.instrumentId === selectedId) ||
    sortPortfolioRows(summary.rows, 'value')[0];
  const instrument = selected ? instrumentById(selected.position.instrumentId) : undefined;
  const basisResult = instrument
    ? costBasisForInstrument(data.positions, instrument.id, instrument.currency)
    : null;
  const basis = basisResult?.status === 'ready' ? basisResult.value : null;
  const visible = sortPortfolioRows(summary.rows, sort).filter((row) => {
    const i = instrumentById(row.position.instrumentId);
    return `${i?.symbol || row.position.instrumentId} ${i?.name || ''}`
      .toLocaleLowerCase('vi')
      .includes(query.trim().toLocaleLowerCase('vi'));
  });
  const editRow =
    editor?.kind === 'edit'
      ? summary.rows.find((row) => row.position.instrumentId === editor.instrumentId)
      : undefined;
  useEffect(() => {
    if (!ready || error || initialised.current) return;
    initialised.current = true;
    const first = config.currencies.find(
      (c) =>
        data.positions.some((p) => p.currency === c.id) ||
        new Decimal(data.cash[c.id] || '0').gt(0),
    );
    if (first) setCurrency(first.id);
  }, [ready, error, data.positions, data.cash]);
  useEffect(() => {
    if (!requested) {
      lastRequest.current = null;
      return;
    }
    if (!ready || error || lastRequest.current === requested.id) return;
    lastRequest.current = requested.id;
    if (
      requested.chartOnly ||
      requested.kind === 'index' ||
      !config.currencies.some((c) => c.id === requested.currency)
    )
      return;
    setCurrency(requested.currency);
    setSelectedId(requested.id);
    if (
      !data.positions.some(
        (p) => p.instrumentId === requested.id && p.currency === requested.currency,
      )
    )
      setEditor({ kind: 'add', instrumentId: requested.id });
  }, [ready, error, requested, data.positions]);
  function chooseCurrency(value: string) {
    setCurrency(value);
    setSelectedId('');
    setQuery('');
    setEditor(null);
    setRemoveRow(null);
    setNotice(null);
    router.replace('/portfolios/personal', { scroll: false });
  }
  function choosePosition(id: string) {
    setSelectedId(id);
    router.replace('/portfolios/personal?' + new URLSearchParams({ symbol: id }), {
      scroll: false,
    });
  }
  function savePositions(positions: Holding[]) {
    if (!update({ ...data, positions })) return false;
    const changed = positions.find(
      (p) =>
        !data.positions.some(
          (old) =>
            old.id === p.id && old.quantity === p.quantity && old.remainingCost === p.remainingCost,
        ),
    );
    if (changed) choosePosition(changed.instrumentId);
    setRemoved(null);
    setNotice('Đã lưu số dư trên thiết bị này.');
    requestAnimationFrame(() => document.getElementById('main')?.scrollTo({ top: 0 }));
    return true;
  }
  function openAdd() {
    setPicker(false);
    setEditor({ kind: 'add' });
  }
  const currencyPicker = (
    <div className="segmented portfolio-currencies" aria-label="Đồng tiền danh mục">
      {config.currencies.map((c) => (
        <button
          key={c.id}
          className={currency === c.id ? 'active' : ''}
          aria-pressed={currency === c.id}
          aria-label={c.label}
          onClick={() => chooseCurrency(c.id)}
        >
          <span className="portfolio-currency-label">{c.label}</span>
          <span className="portfolio-currency-short">{c.shortLabel}</span>
        </button>
      ))}
    </div>
  );
  const totals = (
    <PortfolioTotals summary={summary} currency={currency} cash={data.cash[currency] || '0'} />
  );
  const list = (
    <PortfolioPositionList
      rows={visible}
      currentId={selected?.position.instrumentId}
      query={query}
      sort={sort}
      currency={currency}
      onQuery={setQuery}
      onSort={setSort}
      onSelect={(id) => {
        choosePosition(id);
        setPicker(false);
      }}
      onAdd={openAdd}
      disabled={!ready || !!error}
    />
  );
  return (
    <div className="portfolio-home">
      <section className="portfolio-primary" aria-label="Tổng quan danh mục của tôi">
        <PageHeading
          title="Danh mục của tôi"
          actions={
            <>
              <button
                className="button portfolio-refresh"
                disabled={loading}
                onClick={() => void refresh()}
                aria-label="Cập nhật giá danh mục"
              >
                <RefreshCw size={16} aria-hidden />
                <span>Cập nhật giá</span>
              </button>
              <button
                className="button primary"
                disabled={!ready || !!error}
                onClick={openAdd}
                aria-label="Thêm tài sản"
              >
                <Plus size={16} aria-hidden />
                <span className="portfolio-add-full">Thêm tài sản</span>
                <span className="portfolio-add-short">Thêm</span>
              </button>
            </>
          }
        />
        <div className="portfolio-context">
          {currencyPicker}
          <button
            className="button small"
            disabled={!ready || !!error}
            onClick={() => setCashEditor(true)}
          >
            <Wallet size={16} aria-hidden />
            Tiền mặt{' '}
            <span className="portfolio-cash-inline">
              {formatMoney(data.cash[currency] || '0', currency)}
            </span>
          </button>
        </div>
        {!ready ? (
          <StatePanel title="Đang đọc danh mục" message="Đang đọc số dư trên thiết bị này." />
        ) : error ? (
          <StatePanel title="Chưa đọc được danh mục" message={error}>
            <Link className="button" href="/docs">
              Xem hướng dẫn khôi phục dữ liệu
            </Link>
          </StatePanel>
        ) : (
          <>
            <div className="portfolio-totals">{totals}</div>
            <details
              className={`portfolio-coverage ${summary.missing.length || summary.stale.length ? 'state-warning' : ''}`}
            >
              <summary>
                {summary.pricedCount}/{summary.rows.length} mã có giá
                {summary.missing.length
                  ? ' · Định giá chưa đầy đủ'
                  : summary.stale.length
                    ? ' · Có giá cũ'
                    : ' · VND và USDT được tính riêng'}
              </summary>
              <div>
                <p>
                  Vốn vị thế: {formatMoney(summary.investedCost, currency)}. Giá trị đã định giá:{' '}
                  {formatMoney(summary.knownHoldings, currency)}
                  {summary.missing.length ? ' (một phần)' : ''}.
                </p>
                {summary.missing.length > 0 && (
                  <p>
                    Chưa có giá phù hợp:{' '}
                    {summary.missing.map((id) => instrumentById(id)?.symbol || id).join(', ')}. Tổng
                    tài sản, P&amp;L và tỷ trọng chưa đầy đủ.
                  </p>
                )}
                {summary.stale.length > 0 && (
                  <p>
                    Dùng giá cũ:{' '}
                    {summary.stale.map((id) => instrumentById(id)?.symbol || id).join(', ')}. Kiểm
                    tra thời điểm của từng vị thế.
                  </p>
                )}
                <p>
                  Các mức giá có thời điểm khác nhau; không phải bản chốt giá đồng thời của cả danh
                  mục.
                </p>
              </div>
            </details>
            {summary.rows.length ? (
              <div className="portfolio-workspace">
                <div className="portfolio-desktop-list panel">{list}</div>
                <button
                  className="portfolio-mobile-picker"
                  aria-haspopup="dialog"
                  onClick={() => setPicker(true)}
                >
                  <span>
                    <strong>
                      {instrument?.symbol || selected?.position.instrumentId} · Đổi tài sản
                    </strong>
                    <small className="portfolio-short-overview">
                      {summary.complete ? formatMoney(summary.nav, currency) : 'Tổng chưa đủ giá'} ·
                      P&amp;L {formatMoney(summary.pnl, currency)}
                    </small>
                  </span>
                  <ChevronDown size={16} aria-hidden />
                </button>
                <article
                  className="panel portfolio-focus"
                  aria-label={`Vị thế ${instrument?.symbol || selected?.position.instrumentId}`}
                >
                  <div className="portfolio-focus-heading">
                    <InstrumentHeading
                      symbol={instrument?.symbol || selected?.position.instrumentId || ''}
                      name={instrument?.name || 'Chưa có thông tin tài sản'}
                      hideNameOnMobile
                    />
                    <div className="portfolio-focus-actions">
                      <button
                        className="button small"
                        onClick={() =>
                          setEditor({ kind: 'edit', instrumentId: selected!.position.instrumentId })
                        }
                        disabled={!instrument}
                        aria-label={`Sửa số dư ${instrument?.symbol || selected?.position.instrumentId}`}
                      >
                        <Pencil size={15} aria-hidden />
                        <span>Sửa số dư</span>
                      </button>
                      {instrument && (
                        <Link
                          className="button small primary"
                          href={'/charts?' + new URLSearchParams({ symbol: instrument.id })}
                        >
                          <ChartNoAxesCombined size={16} aria-hidden />
                          Phân tích
                        </Link>
                      )}
                    </div>
                  </div>
                  {selected && (
                    <>
                      <dl className="portfolio-position-metrics">
                        <div>
                          <dt>Đang giữ</dt>
                          <dd>
                            {formatDecimal(selected.position.quantity, 8)}{' '}
                            <small>
                              {instrument?.kind === 'stock'
                                ? 'CP'
                                : instrument?.baseAsset || 'đơn vị'}
                            </small>
                          </dd>
                        </div>
                        <div>
                          <dt>Giá vốn bình quân</dt>
                          <dd>{formatMoney(selected.averageCost, currency)}</dd>
                        </div>
                        <div>
                          <dt>Giá hiện tại</dt>
                          <dd>
                            {formatMoney(
                              selected.value === null ? null : selected.quote?.price,
                              currency,
                            )}
                          </dd>
                        </div>
                        <div>
                          <dt>Lãi/lỗ chưa chốt</dt>
                          <dd className={tone(selected.pnl)}>
                            {formatMoney(selected.pnl, currency)}{' '}
                            <small>{formatDecimalPercent(selected.pnlPercent, true)}</small>
                          </dd>
                        </div>
                      </dl>
                      <div className="portfolio-selected-status">
                        {selected.quote ? (
                          <DataStatus quote={selected.quote} compact />
                        ) : (
                          <span>Chưa có giá và thời điểm cập nhật</span>
                        )}
                      </div>
                    </>
                  )}
                  {instrument?.apiHistory ? (
                    <PortfolioPriceChart
                      key={instrument.id}
                      instrument={instrument}
                      basis={basis}
                    />
                  ) : (
                    <div className="portfolio-chart-state">
                      <strong>Chưa có lịch sử giá phù hợp</strong>
                      <p>Số dư vẫn được giữ; chọn tài sản khác hoặc kiểm tra thông tin mã.</p>
                    </div>
                  )}
                </article>
              </div>
            ) : (
              <div className="portfolio-onboarding panel">
                <div className="portfolio-empty-currencies">{currencyPicker}</div>
                <Wallet size={30} aria-hidden />
                <h2>
                  {new Decimal(data.cash[currency] || '0').gt(0)
                    ? 'Bạn đã có tiền mặt. Thêm tài sản khi sẵn sàng.'
                    : 'Bắt đầu với tài sản bạn đang có'}
                </h2>
                {new Decimal(data.cash[currency] || '0').gt(0) && (
                  <strong>{formatMoney(data.cash[currency], currency)}</strong>
                )}
                <p>
                  Nhập mã, số lượng và giá vốn bình quân. SÓNG sẽ theo dõi giá trị và lãi/lỗ của bạn
                  trong {currency}.
                </p>
                <div>
                  <button className="button primary" onClick={openAdd}>
                    <Plus size={16} aria-hidden />
                    Thêm tài sản đầu tiên
                  </button>
                  <button className="button" onClick={() => setCashEditor(true)}>
                    Nhập tiền mặt
                  </button>
                </div>
                <Link href="/market" className="panel-link">
                  Khám phá thị trường trước
                </Link>
              </div>
            )}
            <a className="portfolio-more-link" href="#portfolio-details">
              Xem phân bổ và chi tiết số dư
            </a>
          </>
        )}
      </section>
      {notice && !removed && (
        <div className="portfolio-toast" role="status">
          <span>{notice}</span>
          <button
            className="icon-button"
            aria-label="Đóng thông báo danh mục"
            onClick={() => setNotice(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {ready && !error && (
        <section
          id="portfolio-details"
          className="portfolio-details"
          aria-label="Phân bổ và chi tiết danh mục"
        >
          {removed && (
            <div className="portfolio-notice" role="status">
              <span>
                {removed ? 'Đã bỏ số dư khỏi danh mục theo dõi. Đây không phải lệnh bán.' : notice}
              </span>
              {removed && (
                <button
                  className="button small"
                  onClick={() => {
                    if (
                      removed.some((p) => data.positions.some((current) => current.id === p.id))
                    ) {
                      setNotice('Số dư đã thay đổi, hãy kiểm tra trước khi nhập lại.');
                      setRemoved(null);
                      return;
                    }
                    savePositions([...data.positions, ...removed]);
                  }}
                >
                  Hoàn tác
                </button>
              )}
            </div>
          )}
          <div className="portfolio-detail-tabs">
            <div className="segmented" role="group" aria-label="Nội dung danh mục">
              <button
                aria-pressed={details === 'allocation'}
                className={details === 'allocation' ? 'active' : ''}
                onClick={() => setDetails('allocation')}
              >
                Phân bổ tài sản
              </button>
              <button
                aria-pressed={details === 'balances'}
                className={details === 'balances' ? 'active' : ''}
                onClick={() => setDetails('balances')}
              >
                Chi tiết số dư
              </button>
            </div>
            <button className="button small" onClick={() => setCashEditor(true)}>
              Cập nhật tiền mặt
            </button>
          </div>
          {details === 'allocation' ? (
            <PortfolioAllocation
              summary={summary}
              currency={currency}
              cash={data.cash[currency] || '0'}
              onSelect={(id) => {
                choosePosition(id);
                document.querySelector('.portfolio-primary')?.scrollIntoView({ block: 'start' });
              }}
            />
          ) : (
            <section className="panel">
              <div className="panel-heading">
                <h2>Số dư đang theo dõi</h2>
                <span className="small-text muted">{currency}</span>
              </div>
              <div
                className="table-wrap"
                role="region"
                aria-label="Số dư danh mục, cuộn ngang nếu cần"
                tabIndex={0}
              >
                <table>
                  <caption className="sr-only">Số dư, giá vốn và lãi lỗ chưa chốt</caption>
                  <thead>
                    <tr>
                      {['Tài sản', 'Số lượng', 'Vốn còn lại', 'Giá trị', 'Lãi/lỗ', 'Thao tác'].map(
                        (label) => (
                          <th scope="col" key={label}>
                            {label}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {summary.rows.map((row) => (
                      <tr key={row.position.instrumentId}>
                        <td>
                          <strong>
                            {instrumentById(row.position.instrumentId)?.symbol ||
                              row.position.instrumentId}
                          </strong>
                        </td>
                        <td>{formatDecimal(row.position.quantity, 8)}</td>
                        <td>{formatMoney(row.position.remainingCost, currency)}</td>
                        <td>{formatMoney(row.value, currency)}</td>
                        <td className={tone(row.pnl)}>{formatMoney(row.pnl, currency)}</td>
                        <td>
                          <button
                            className="button small"
                            disabled={!instrumentById(row.position.instrumentId)}
                            onClick={() =>
                              setEditor({ kind: 'edit', instrumentId: row.position.instrumentId })
                            }
                          >
                            Sửa số dư
                          </button>
                          <button
                            className="icon-button"
                            aria-label={`Bỏ số dư ${instrumentById(row.position.instrumentId)?.symbol || row.position.instrumentId}`}
                            onClick={() => setRemoveRow(row)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!summary.rows.length && (
                  <p className="panel-note">Chưa có tài sản trong {currency}.</p>
                )}
              </div>
            </section>
          )}
          <p className="portfolio-local-note">
            Dữ liệu số dư lưu trên trình duyệt này. Chưa đồng bộ tài khoản; hãy giữ bản ghi riêng
            của bạn. <Link href="/docs">Hướng dẫn sử dụng</Link>
          </p>
        </section>
      )}
      <PortfolioDialog open={picker} title="Danh mục và tài sản" onDismiss={() => setPicker(false)}>
        <div className="portfolio-picker-context">
          {currencyPicker}
          <details>
            <summary>
              Tổng quan · {summary.complete ? formatMoney(summary.nav, currency) : 'Chưa đủ giá'}
            </summary>
            {totals}
          </details>
          <button
            className="button small"
            onClick={() => {
              setPicker(false);
              setCashEditor(true);
            }}
          >
            Cập nhật tiền mặt
          </button>
          <button className="button small" disabled={loading} onClick={() => void refresh()}>
            Cập nhật giá danh mục
          </button>
        </div>
        {list}
      </PortfolioDialog>
      <OpeningBalanceEditor
        open={!!editor}
        currency={currency}
        row={editRow}
        initialInstrumentId={editor?.instrumentId}
        positions={data.positions}
        disabled={!ready || !!error}
        onDismiss={() => setEditor(null)}
        onSave={savePositions}
      />
      <CashBalanceEditor
        open={cashEditor}
        currency={currency}
        balance={data.cash[currency] || '0'}
        disabled={!ready || !!error}
        onDismiss={() => setCashEditor(false)}
        onSave={(value) => {
          if (!update({ ...data, cash: { ...data.cash, [currency]: value } })) return false;
          setRemoved(null);
          setNotice('Đã cập nhật tiền mặt.');
          return true;
        }}
      />
      <PortfolioDialog
        open={!!removeRow}
        title="Bỏ số dư khỏi danh mục?"
        onDismiss={() => setRemoveRow(null)}
      >
        <p>
          Bỏ toàn bộ số dư{' '}
          {instrumentById(removeRow?.position.instrumentId || '')?.symbol ||
            removeRow?.position.instrumentId}{' '}
          trong {currency} khỏi dữ liệu theo dõi. Thao tác này không phải bán tài sản.
        </p>
        <div className="portfolio-dialog-actions">
          <button className="button" onClick={() => setRemoveRow(null)}>
            Giữ lại
          </button>
          <button
            className="button"
            disabled={!!error}
            onClick={() => {
              if (!removeRow) return;
              const removedPositions = data.positions.filter(
                (p) =>
                  p.instrumentId === removeRow.position.instrumentId && p.currency === currency,
              );
              if (
                update({
                  ...data,
                  positions: data.positions.filter((p) => !removedPositions.includes(p)),
                })
              ) {
                setRemoved(removedPositions);
                setNotice(null);
                setRemoveRow(null);
                if (selected?.position.instrumentId === removeRow.position.instrumentId) {
                  setSelectedId('');
                  router.replace('/portfolios/personal', { scroll: false });
                }
              }
            }}
          >
            Xác nhận bỏ số dư
          </button>
        </div>
      </PortfolioDialog>
    </div>
  );
}
function PortfolioTotals({
  summary,
  currency,
  cash,
}: {
  summary: PortfolioOverview;
  currency: string;
  cash: string;
}) {
  return (
    <div className="portfolio-metric-grid">
      <Metric
        label={summary.complete ? 'Tổng tài sản' : 'Tổng tài sản · chưa đầy đủ'}
        value={summary.complete ? formatMoney(summary.nav, currency) : 'Chưa đủ giá'}
        note={
          summary.complete
            ? 'Vị thế và tiền mặt cùng đồng tiền'
            : `Đã định giá ${formatMoney(summary.knownNav, currency)} (một phần)`
        }
      />
      <Metric
        label="Lãi/lỗ chưa chốt"
        value={formatMoney(summary.pnl, currency)}
        tone={tone(summary.pnl)}
        note={
          summary.complete
            ? summary.pnlPercent === null
              ? 'Chưa có nền vốn để tính %'
              : `${formatDecimalPercent(summary.pnlPercent, true)} trên vốn vị thế`
            : `Thiếu giá ${summary.missing.length} mã`
        }
      />
      <Metric
        label="Vốn vị thế"
        value={formatMoney(summary.investedCost, currency)}
        note={`${summary.rows.length} mã đang giữ`}
      />
      <Metric label="Tiền mặt" value={formatMoney(cash, currency)} note="Số dư bạn nhập" />
    </div>
  );
}
function PortfolioAllocation({
  summary,
  currency,
  cash,
  onSelect,
}: {
  summary: PortfolioOverview;
  currency: string;
  cash: string;
  onSelect: (id: string) => void;
}) {
  return (
    <section className="panel portfolio-allocation">
      <h2>Phân bổ theo giá trị tài sản</h2>
      <p className="muted small-text">
        Tỷ trọng gồm tiền mặt, tính riêng trong {currency}
        {summary.stale.length ? ' · có sử dụng giá cũ' : ''}.
      </p>
      {!summary.complete ? (
        <p className="state-warning">
          Cần đủ giá của mọi tài sản để tính tỷ trọng. Hiện có {summary.pricedCount}/
          {summary.rows.length} mã có giá.
        </p>
      ) : summary.cashWeight === null ? (
        <p className="muted">Chưa có giá trị tài sản để tính tỷ trọng.</p>
      ) : (
        <div className="portfolio-allocation-rows">
          {summary.rows.map((row) => (
            <button
              key={row.position.instrumentId}
              onClick={() => onSelect(row.position.instrumentId)}
            >
              <span>
                <strong>
                  {instrumentById(row.position.instrumentId)?.symbol || row.position.instrumentId}
                </strong>
                <span>
                  {formatMoney(row.value, currency)} · {formatDecimalPercent(row.weight)}
                </span>
              </span>
              <progress
                max="100"
                value={Number(row.weight)}
                aria-label={`Tỷ trọng ${instrumentById(row.position.instrumentId)?.symbol || row.position.instrumentId}`}
              />
            </button>
          ))}
          <div className="portfolio-cash-allocation">
            <span>
              <strong>Tiền mặt</strong>
              <span>
                {formatMoney(cash, currency)} · {formatDecimalPercent(summary.cashWeight)}
              </span>
            </span>
            <progress max="100" value={Number(summary.cashWeight)} aria-label="Tỷ trọng tiền mặt" />
          </div>
        </div>
      )}
    </section>
  );
}
