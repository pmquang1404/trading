import { read, utils, SSF } from 'xlsx';
import Decimal from 'decimal.js';
import type { PriceHistoryResponse } from '../../../../../contracts/domain';
import { marketOverviewConfig as overview } from '../../../../../config/market-overview';
import { marketDataConfig } from '../../../../../config/market-data';
type Point = PriceHistoryResponse['points'][number];

/** Official EIA daily observations, never OHLC or an inferred continuous price series. */
export function normalizePublishedOil(
  bytes: Uint8Array,
  series: 'RWTC' | 'RBRTE',
  now: number,
): Point[] {
  if (
    bytes.length > marketDataConfig.eia.maxPublishedBytes ||
    ![0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1].every((v, i) => bytes[i] === v)
  )
    throw new Error('INVALID_EIA_FILE');
  const book = read(bytes, {
    type: 'array',
    sheets: 'Data 1',
    sheetRows: overview.maxHistoryRows + 4,
    cellDates: false,
    cellFormula: false,
    cellHTML: false,
    bookVBA: false,
  });
  if (book.Workbook?.WBProps?.date1904) throw new Error('INVALID_EIA_DATE_SYSTEM');
  const sheet = book.Sheets['Data 1'];
  if (!sheet) throw new Error('MISSING_EIA_SHEET');
  const range = utils.decode_range(sheet['!fullref'] || sheet['!ref'] || 'A1');
  if (range.e.r > overview.maxHistoryRows + 3) throw new Error('OVERSIZED_EIA_SHEET');
  const rows = utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true, defval: null });
  if (
    rows[1]?.[0] !== 'Sourcekey' ||
    rows[1]?.[1] !== series ||
    rows[2]?.[0] !== 'Date' ||
    typeof rows[2]?.[1] !== 'string' ||
    !rows[2][1].includes('(Dollars per Barrel)')
  )
    throw new Error('EIA_SERIES_OR_UNITS_MISMATCH');
  const output: Point[] = [];
  let previous = -Infinity;
  for (const row of rows.slice(3)) {
    const [serial, value] = row;
    if (serial == null && value == null) continue;
    if (typeof serial !== 'number' || !Number.isInteger(serial) || serial <= 60)
      throw new Error('INVALID_EIA_DATE');
    const date = SSF.parse_date_code(serial);
    if (!date || date.H || date.M || date.S) throw new Error('INVALID_EIA_DATE');
    const time = Date.UTC(date.y, date.m - 1, date.d) / 1000;
    if (!Number.isFinite(time) || time <= previous || time * 1000 > now)
      throw new Error('INVALID_EIA_ORDER_OR_TIME');
    previous = time;
    if (value == null) continue;
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('INVALID_EIA_VALUE');
    output.push({ time, value: new Decimal(value).toFixed() });
  }
  if (!output.length || output.length > overview.maxHistoryRows)
    throw new Error('EMPTY_OR_OVERSIZED_EIA_HISTORY');
  return output;
}
