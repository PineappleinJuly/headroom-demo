// Status of a forecast against the minimum reserve. Strict comparisons:
// below $0 is short on cash, below the reserve is below reserve, otherwise within reserve.

import type { Week } from './forecast'

export type Status = 'ok' | 'caution' | 'short'

export const STATUS_LABEL: Record<Status, string> = {
  ok: 'Within reserve',
  caution: 'Below reserve',
  short: 'Short on cash',
}

export interface Summary {
  /** First week with the lowest closing balance. */
  lowest: Week
  status: Status
  weeksBelowReserve: number
  weeksBelowZero: number
  /** Lowest closing balance minus the reserve (negative when below it). */
  headroom: number
}

export function statusOf(lowest: number, reserve: number): Status {
  if (lowest < 0) return 'short'
  if (lowest < reserve) return 'caution'
  return 'ok'
}

export function summary(weeks: Week[], reserve: number): Summary {
  let lowest = weeks[0]
  for (const w of weeks) if (w.closing < lowest.closing) lowest = w
  return {
    lowest,
    status: statusOf(lowest.closing, reserve),
    weeksBelowReserve: weeks.filter((w) => w.closing < reserve).length,
    weeksBelowZero: weeks.filter((w) => w.closing < 0).length,
    headroom: lowest.closing - reserve,
  }
}
