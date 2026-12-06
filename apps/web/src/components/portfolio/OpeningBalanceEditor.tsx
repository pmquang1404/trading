'use client';
import { useEffect, useState } from 'react';
import { instruments } from '@project/config/instruments';
import { PortfolioDialog } from './PortfolioDialog';
import { decimal, positiveDecimal, type Holding } from '@/lib/domain/validation';
import { mergeOpeningBalance, multiply } from '@/lib/domain/money';
import {
  editedBalanceCost,
  replaceOpeningBalance,
  type PortfolioRow,
} from '@/lib/domain/portfolio-overview';
import { formatDecimal } from '@/lib/domain/format';
export function OpeningBalanceEditor({
  open,
  currency,
  row,
  initialInstrumentId,
  positions,
  disabled,
  onDismiss,
  onSave,
}: {
  open: boolean;
  currency: string;
  row?: PortfolioRow;
  initialInstrumentId?: string;
  positions: Holding[];
  disabled: boolean;
  onDismiss: () => void;
  onSave: (positions: Holding[]) => boolean;
}) {
  const options = instruments.filter(
    (i) => !i.chartOnly && i.kind !== 'index' && i.currency === currency,
  );
  const [instrumentId, setInstrumentId] = useState(''),
    [quantity, setQuantity] = useState(''),
    [cost, setCost] = useState(''),
    [error, setError] = useState<string | null>(null);
  const mode = row ? 'edit' : 'add';
  const defaultInstrumentId = options[0]?.id;
  useEffect(() => {
    if (!open) return;
    setInstrumentId(row?.position.instrumentId || initialInstrumentId || defaultInstrumentId || '');
    setQuantity(row?.position.quantity || '');
    setCost(row?.averageCost || '');
    setError(null);
  }, [
    open,
    currency,
    initialInstrumentId,
    defaultInstrumentId,
    row?.position.instrumentId,
    row?.position.quantity,
    row?.averageCost,
  ]);
  const existing = positions.filter(
    (p) => p.instrumentId === instrumentId && p.currency === currency,
  );
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    if (
      !options.some((i) => i.id === instrumentId) ||
      !positiveDecimal.safeParse(quantity.trim()).success ||
      !decimal.safeParse(cost.trim()).success
    ) {
      setError(
        'Chọn tài sản hợp lệ, số lượng lớn hơn 0 và giá vốn không âm. Dùng dấu chấm thập phân, không phân cách nghìn.',
      );
      return;
    }
    try {
      const incoming: Holding = {
        id: crypto.randomUUID(),
        instrumentId,
        quantity: quantity.trim(),
        remainingCost: row
          ? editedBalanceCost(row.position, quantity.trim(), cost.trim())
          : multiply(quantity.trim(), cost.trim()),
        currency,
      };
      const next =
        mode === 'edit'
          ? replaceOpeningBalance(positions, incoming)
          : mergeOpeningBalance(positions, incoming);
      if (onSave(next)) onDismiss();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Chưa lưu được số dư.');
    }
  }
  return (
    <PortfolioDialog
      open={open}
      title={mode === 'edit' ? 'Sửa số dư đang có' : 'Thêm tài sản đang có'}
      onDismiss={onDismiss}
    >
      <p className="muted small-text">
        Nhập lượng bạn đang sở hữu và giá vốn bình quân. Đây là số dư theo dõi, không gửi lệnh mua
        hoặc bán.
      </p>
      <form className="portfolio-editor" onSubmit={submit}>
        <label className="field">
          Tài sản
          <select
            value={instrumentId}
            disabled={mode === 'edit'}
            onChange={(e) => {
              setInstrumentId(e.target.value);
              setError(null);
            }}
          >
            {options.map((i) => (
              <option key={i.id} value={i.id}>
                {i.symbol} · {i.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          {mode === 'add' && existing.length ? 'Số lượng bổ sung' : 'Số lượng đang có'}
          <input
            name="quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
            inputMode="decimal"
            placeholder="Ví dụ: 100 hoặc 0.01"
          />
        </label>
        <label className="field">
          Giá vốn bình quân mỗi đơn vị ({currency})
          <input
            name="cost"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            required
            inputMode="decimal"
            placeholder="Không phân cách nghìn"
          />
        </label>
        {mode === 'add' && existing.length > 0 && (
          <p className="state-warning">
            Mã này đã có trong danh mục. Lượng và vốn bạn nhập sẽ được cộng thêm; dùng Sửa số dư để
            thay số dư hiện tại.
          </p>
        )}
        {mode === 'edit' && row && (
          <p className="muted small-text">
            Số dư hiện tại: {formatDecimal(row.position.quantity, 8)} · Giá vốn{' '}
            {formatDecimal(row.averageCost, currency === 'VND' ? 0 : 8)} {currency}. Khi lưu sẽ thay
            số dư của mã này trong {currency}.
          </p>
        )}
        {error && (
          <p className="state-warning" role="alert">
            {error}
          </p>
        )}
        <div className="portfolio-dialog-actions">
          <button type="button" className="button" onClick={onDismiss}>
            Hủy
          </button>
          <button className="button primary" disabled={disabled || !options.length} type="submit">
            {mode === 'edit' ? 'Lưu thay đổi' : 'Lưu tài sản'}
          </button>
        </div>
      </form>
    </PortfolioDialog>
  );
}
