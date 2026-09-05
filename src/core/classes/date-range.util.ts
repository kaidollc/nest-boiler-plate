/**
 * Shared helpers for calendar date-range filters (typically YYYY-MM-DD from the client).
 *
 * Contract:
 * - fromDate is inclusive (start of that calendar day, UTC)
 * - toDate is exclusive end-of-range: start of the day *after* the given toDate (UTC)
 *   so a range of 2026-06-28..2026-07-28 includes all of 2026-07-28
 *
 * Returning JS `Date` values built with `Date.UTC` avoids the common bug where
 * plain `"YYYY-MM-DD 00:00:00"` strings are parsed as *local* time and then
 * re-serialized to UTC by Sequelize (e.g. PKT +05 → previous day 19:00:00).
 */

export interface DateRangeInput {
  fromDate: string;
  toDate: string;
}

export interface NormalizedDateRange {
  /** Inclusive lower bound (UTC midnight of fromDate when date-only). */
  fromDate: Date;
  /** Exclusive upper bound (UTC midnight of the day after toDate when date-only). */
  toDate: Date;
}

const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isDateOnly(value: string): boolean {
  return DATE_ONLY_RE.test(value);
}

function parseDateOnlyParts(date: string): [number, number, number] {
  const [year, month, day] = date.split('-').map(Number);
  return [year, month, day];
}

/** Parse a non date-only value into a Date (ISO / datetime strings). */
function parseDateTime(value: string): Date {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid date value: ${value}`);
  }
  return parsed;
}

/** Inclusive start of a calendar day as a UTC `Date`. */
export function toInclusiveStart(date: string): Date {
  if (!isDateOnly(date)) return parseDateTime(date);
  const [year, month, day] = parseDateOnlyParts(date);
  return new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
}

/**
 * Exclusive end bound for an inclusive calendar `toDate`:
 * end of that calendar day (UTC), so the range remains inclusive of the selected day.
 */
export function toExclusiveEnd(date: string): Date {
  if (!isDateOnly(date)) return parseDateTime(date);
  const [year, month, day] = parseDateOnlyParts(date);
  return new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 0));
}

/**
 * Format a `Date` as `YYYY-MM-DD HH:mm:ss` using UTC components.
 * Use for raw SQL replacements so the bound is not re-interpreted as local time.
 */
export function toUtcSqlDateTime(date: Date): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mi = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

/**
 * Normalize a client date range for Sequelize `[Op.gte]` / `[Op.lt]` filters.
 *
 * @example
 * const { fromDate, toDate } = normalizeDateRange(filter);
 * where.createdAt = { [Op.gte]: fromDate, [Op.lt]: toDate };
 */
export function normalizeDateRange(
  dateRange: DateRangeInput,
): NormalizedDateRange {
  return {
    fromDate: toInclusiveStart(dateRange.fromDate),
    toDate: toExclusiveEnd(dateRange.toDate),
  };
}

/**
 * Same bounds as {@link normalizeDateRange}, but as UTC SQL datetime strings
 * for raw `sequelize.query` replacements (`>=` / `<`).
 */
export function normalizeDateRangeSql(dateRange: DateRangeInput): {
  fromDate: string;
  toDate: string;
} {
  const { fromDate, toDate } = normalizeDateRange(dateRange);
  return {
    fromDate: toUtcSqlDateTime(fromDate),
    toDate: toUtcSqlDateTime(toDate),
  };
}
