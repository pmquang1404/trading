'use client';
import { useEffect, useState } from 'react';
import { decimal } from '@/lib/domain/validation';
import { PortfolioDialog } from './PortfolioDialog';
export function CashBalanceEditor({
  open,
  currency,
  balance,
  disabled,
  onDismiss,
  onSave,
}: {
  open: boolean;
  currency: string;
  balance: string;
  disabled: boolean;
  onDismiss: () => void;
  onSave: (value: string) => boolean;
}) {
  const [value, setValue] = useState(balance),
    [error, setError] = useState(false);
  useEffect(() => {
    if (open) {
      setValue(balance);
      setError(false);
    }
  }, [open, currency, balance]);
  return (
    <PortfolioDialog open={open} title={`Tiền mặt · ${currency}`} onDismiss={onDismiss}>
      <form
        className="portfolio-editor"
        onSubmit={(event) => {
          event.preventDefault();
          if (disabled) return;
          if (!decimal.safeParse(value.trim()).success) {
            setError(true);
            return;
          }
          if (onSave(value.trim())) onDismiss();
        }}
      >
        <p className="muted small-text">
          Nhập tổng tiền mặt hiện có. Thay đổi số dư không được tính thành lợi nhuận đầu tư.
        </p>
        <label className="field">
          Tổng tiền mặt ({currency})
          <input
            name="cash"
            inputMode="decimal"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            required
          />
        </label>
        {error && (
          <p className="state-warning" role="alert">
            Nhập số không âm, dùng dấu chấm thập phân và không phân cách nghìn.
          </p>
        )}
        <div className="portfolio-dialog-actions">
          <button type="button" className="button" onClick={onDismiss}>
            Hủy
          </button>
          <button className="button primary" type="submit" disabled={disabled}>
            Lưu tiền mặt
          </button>
        </div>
      </form>
    </PortfolioDialog>
  );
}
