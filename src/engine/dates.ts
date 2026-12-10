// Calendar helpers. The forecast runs in whole weeks starting on Mondays.
// Dates are ISO strings (YYYY-MM-DD) handled in UTC so time zones never shift a week.

export type ISODate = string

export const HORIZON = 13
/** Week 1 of the forecast: Monday, Nov 30, 2026. */
export const WEEK0: ISODate = '2026-11-30'

const DAY = 86_400_000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function toTime(iso: ISODate): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function fromTime(t: number): ISODate {
  const d = new Date(t)
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(d.getUTCDate()).padStart(2, '0')
  return `${d.getUTCFullYear()}-${mm}-${dd}`
}

export function makeDate(year: number, month: number, day: number): ISODate | null {
  const t = Date.UTC(year, month - 1, day)
  const d = new Date(t)
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null
  return fromTime(t)
}

export function addDays(iso: ISODate, days: number): ISODate {
  return fromTime(toTime(iso) + days * DAY)
}

export function addWeeks(iso: ISODate, weeks: number): ISODate {
  return addDays(iso, weeks * 7)
}

export function daysBetween(a: ISODate, b: ISODate): number {
  return Math.round((toTime(b) - toTime(a)) / DAY)
}

/** Calendar week of a date: 1 is the week of Nov 30, 2026. Can be below 1 or above 13. */
export function calendarWeek(iso: ISODate): number {
  return Math.floor(daysBetween(WEEK0, iso) / 7) + 1
}

/** Monday that starts calendar week `n`. */
export function weekStart(n: number): ISODate {
  return addWeeks(WEEK0, n - 1)
}

/** Date of job week n: job week 1 starts on the start date. */
export function jobWeekDate(start: ISODate, week: number): ISODate {
  return addWeeks(start, week - 1)
}

/** Whole weeks between a start and an end date (6 for Dec 7 → Jan 18). */
export function durationWeeks(start: ISODate, end: ISODate): number {
  return Math.max(1, Math.round(daysBetween(start, end) / 7))
}

/** "Dec 21" */
export function shortDate(iso: ISODate): string {
  const d = new Date(toTime(iso))
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`
}

/** "Jan 18, 2027" */
export function longDate(iso: ISODate): string {
  const d = new Date(toTime(iso))
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`
}

export function dateParts(iso: ISODate): { year: number; month: number; day: number } {
  const [year, month, day] = iso.split('-').map(Number)
  return { year, month, day }
}

export const MONTH_NAMES = MONTHS
