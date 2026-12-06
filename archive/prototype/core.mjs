export const FRESHNESS = ['LIVE', 'DELAYED', 'EOD', 'STALE', 'UNAVAILABLE'];
export const SESSIONS = ['OPEN', 'CLOSED', 'UNKNOWN'];
export const ROUTES = ['market', 'charts', 'portfolio', 'watchlist', 'screener', 'workspace', 'settings'];
const decimalPattern = /^(0|[1-9]\d*)(\.\d+)?$/;
const utcPattern = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/;
const numericFields = ['changePct', 'volume', 'rvol', 'technicalScore'];

function validUTC(value) {
  if (typeof value !== 'string' || !utcPattern.test(value) || !Number.isFinite(Date.parse(value))) return false;
  const normalized = new Date(value).toISOString();
  return normalized.slice(0, 19) === value.slice(0, 19);
}

export function quoteErrors(q) {
  const errors = [];
  if (!q || typeof q !== 'object' || Array.isArray(q)) return ['quote must be an object'];
  for (const key of ['instrumentId', 'symbol', 'exchange', 'currency', 'feed']) {
    if (typeof q[key] !== 'string' || !q[key].trim()) errors.push(`${key} required`);
  }
  if (typeof q.instrumentId==='string' && q.instrumentId.length<3) errors.push('instrumentId too short');
  if (typeof q.currency==='string' && !/^[A-Z0-9]{3,10}$/.test(q.currency)) errors.push('invalid currency');
  if (!['demo', 'live'].includes(q.mode)) errors.push('invalid mode');
  if (!FRESHNESS.includes(q.freshness)) errors.push('invalid freshness');
  if (!SESSIONS.includes(q.session)) errors.push('invalid session');
  if (!['share', 'base', 'contract'].includes(q.volumeUnit)) errors.push('invalid volumeUnit');
  for (const key of ['price', 'referencePrice', 'volume']) {
    if (q[key] !== null && (typeof q[key] !== 'string' || !decimalPattern.test(q[key]))) errors.push(`${key} must be decimal string or null`);
  }
  for (const key of ['price', 'referencePrice']) {
    if (typeof q[key] === 'string' && decimalPattern.test(q[key]) && !/[1-9]/.test(q[key])) errors.push(`${key} must be positive`);
  }
  for (const key of ['changePct', 'rvol', 'technicalScore']) {
    if (q[key] !== null && (typeof q[key] !== 'number' || !Number.isFinite(q[key]))) errors.push(`${key} must be finite or null`);
  }
  if (q.rvol !== null && q.rvol < 0) errors.push('negative rvol');
  if (q.technicalScore !== null && (q.technicalScore < 0 || q.technicalScore > 100)) errors.push('score outside 0–100');
  if (!validUTC(q.receivedAt)) errors.push('receivedAt must be UTC');
  if (q.asOf !== null && !validUTC(q.asOf)) errors.push('asOf must be UTC or null');
  if (q.freshness === 'UNAVAILABLE') {
    if (q.price !== null || q.changePct !== null) errors.push('unavailable quote cannot have price/change');
  } else if (q.price === null || q.asOf === null) errors.push('available quote needs price/asOf');
  if (q.mode === 'demo' && q.freshness === 'LIVE') errors.push('demo cannot be LIVE');
  if (validUTC(q.asOf) && validUTC(q.receivedAt) && Date.parse(q.asOf) > Date.parse(q.receivedAt)) errors.push('event after receipt');
  const allowed = ['instrumentId','symbol','exchange','currency','price','referencePrice','changePct','volume','volumeUnit','rvol','technicalScore','mode','freshness','session','feed','asOf','receivedAt'];
  for (const key of Object.keys(q)) if (!allowed.includes(key)) errors.push(`unknown field ${key}`);
  return errors;
}

export function presetErrors(p) {
  const errors = [];
  if (!p || typeof p.id !== 'string' || typeof p.label !== 'string' || typeof p.description !== 'string' || typeof p.allowStale !== 'boolean' || !Array.isArray(p.rules)) return ['invalid preset'];
  for (const rule of p.rules) {
    if (!rule || typeof rule !== 'object') { errors.push('invalid rule'); continue; }
    const numeric = numericFields.includes(rule.field);
    if (numeric && ['gte', 'lte'].includes(rule.operator)) {
      if (typeof rule.value !== 'number' || !Number.isFinite(rule.value)) errors.push('numeric rule needs finite value');
      if (rule.field==='volume' && (rule.value<0 || !decimalPattern.test(String(rule.value)) || (Number.isInteger(rule.value) && !Number.isSafeInteger(rule.value)))) errors.push('volume threshold must be a nonnegative plain decimal within numeric precision');
    } else if (numeric && rule.operator === 'isNull') {
      if ('value' in rule) errors.push('isNull takes no value');
    } else if (rule.field === 'exchange' && rule.operator === 'eq') {
      if (typeof rule.value !== 'string' || !rule.value) errors.push('exchange needs string');
    } else if (rule.field === 'freshness' && rule.operator === 'in') {
      if (!Array.isArray(rule.value) || !rule.value.length || rule.value.some(x => !FRESHNESS.includes(x))) errors.push('invalid freshness list');
    } else errors.push(`unsupported rule ${rule.field}/${rule.operator}`);
  }
  return errors;
}

function compareDecimal(left, right) {
  const a = decimalParts(left), b = decimalParts(right);
  const scale = Math.max(a.scale, b.scale);
  const aa = a.units * 10n ** BigInt(scale - a.scale);
  const bb = b.units * 10n ** BigInt(scale - b.scale);
  return aa < bb ? -1 : aa > bb ? 1 : 0;
}

export function filterQuotes(quotes, preset) {
  const errors = presetErrors(preset);
  if (errors.length) throw new Error(errors.join('; '));
  return quotes.filter(q => {
    if (quoteErrors(q).length) return false;
    if (!preset.allowStale && ['STALE', 'UNAVAILABLE'].includes(q.freshness)) return false;
    return preset.rules.every(rule => {
      const value = q[rule.field];
      if (rule.operator === 'isNull') return value === null;
      if (value === null || value === undefined) return false;
      if (rule.operator === 'eq') return value === rule.value;
      if (rule.operator === 'in') return rule.value.includes(value);
      if (rule.field === 'volume') {
        // Compare exact decimal strings, including fractional base volume.
        const result = compareDecimal(value, String(rule.value));
        return rule.operator === 'gte' ? result >= 0 : result <= 0;
      }
      return rule.operator === 'gte' ? value >= rule.value : value <= rule.value;
    });
  });
}

function decimalParts(value) {
  if (typeof value !== 'string' || !decimalPattern.test(value)) throw new Error('invalid nonnegative decimal');
  const [whole, frac = ''] = value.split('.');
  return { units: BigInt(whole + frac), scale: frac.length };
}

function decimalString(units, scale) {
  const negative = units < 0n;
  const abs = negative ? -units : units;
  const padded = abs.toString().padStart(scale + 1, '0');
  const raw = scale ? `${padded.slice(0, -scale)}.${padded.slice(-scale)}`.replace(/\.?0+$/, '') : padded;
  return `${negative ? '-' : ''}${raw || '0'}`;
}

export function positionValue(quantity, price) {
  if (price === null) return null;
  const a = decimalParts(quantity), b = decimalParts(price);
  return decimalString(a.units * b.units, a.scale + b.scale);
}

export function subtractCost(value, cost) {
  if (value === null) return null;
  const a = decimalParts(value), b = decimalParts(cost);
  const scale = Math.max(a.scale, b.scale);
  return decimalString(a.units * 10n ** BigInt(scale - a.scale) - b.units * 10n ** BigInt(scale - b.scale), scale);
}

export function sumDecimals(values) {
  if (values.some(v => v === null)) return null;
  const parts = values.map(decimalParts);
  const scale = Math.max(0, ...parts.map(p => p.scale));
  return decimalString(parts.reduce((sum, p) => sum + p.units * 10n ** BigInt(scale - p.scale), 0n), scale);
}

export function portfolioSummary(positions, quotes, cash, currency) {
  const missing = [], stale = [];
  const values = positions.map(p => {
    const q = quotes.find(x => x.instrumentId === p.instrumentId);
    if (!q || quoteErrors(q).length || p.currency !== currency || q.currency !== currency || q.price === null) {
      missing.push(p.instrumentId); return null;
    }
    if (q.freshness === 'STALE') stale.push(p.instrumentId);
    return positionValue(p.quantity, q.price);
  });
  const holdings = sumDecimals(values);
  return { holdings, nav: holdings === null ? null : sumDecimals([cash, holdings]), missing, stale, complete: missing.length === 0 };
}

export function signed(value, decimals = 2) {
  if (value === null || value === undefined) return '—';
  const n = Number(value);
  return `${n > 0 ? '+' : n < 0 ? '−' : ''}${new Intl.NumberFormat('vi-VN', {minimumFractionDigits:decimals, maximumFractionDigits:decimals}).format(Math.abs(n))}`;
}

export function numberLabel(value, decimals = 0) {
  if (value === null || value === undefined) return '—';
  // Presentation for bounded demo values only; financial calculations above remain exact.
  return new Intl.NumberFormat('vi-VN', {maximumFractionDigits: decimals}).format(Number(value));
}
