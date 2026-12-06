import Decimal from 'decimal.js';
import { appConfig } from '@project/config/app';
export const formatDate = (value: string | null | undefined) =>
  value
    ? new Intl.DateTimeFormat(appConfig.locale, {
        timeZone: appConfig.timeZone,
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date(value))
    : '—';
/** Exact decimal formatting: avoid converting ledger strings to Number. */
export function formatDecimal(value: string | null | undefined, maxDigits = 2) {
  if (value == null) return '—';
  const decimal = new Decimal(value),
    [whole, fraction = ''] = decimal.abs().toFixed(maxDigits).split('.');
  const integer = new Intl.NumberFormat(appConfig.locale).format(BigInt(whole));
  const trimmed = fraction.replace(/0+$/, '');
  return `${decimal.isNegative() && !decimal.isZero() ? '−' : ''}${integer}${trimmed ? ',' + trimmed : ''}`;
}
export function formatMoney(value: string | null | undefined, currency = 'VND') {
  return value == null
    ? '—'
    : `${formatDecimal(value, currency === 'VND' ? 0 : 2)} ${currency === 'VND' ? '₫' : currency}`;
}
export const formatPercent = (value: number | null) =>
  value === null
    ? '—'
    : `${value > 0 ? '+' : value < 0 ? '−' : ''}${new Intl.NumberFormat(appConfig.locale, { maximumFractionDigits: 2 }).format(Math.abs(value))}%`;
export function formatDecimalPercent(value: string | null, signed = false) {
  if (value === null) return '—';
  const decimal = new Decimal(value);
  return `${signed && decimal.gt(0) ? '+' : ''}${formatDecimal(value, 2)}%`;
}
export const formatTime = (value: string | null) =>
  value === null
    ? 'Chưa có thời điểm'
    : new Intl.DateTimeFormat(appConfig.locale, {
        timeZone: appConfig.timeZone,
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(new Date(value));
