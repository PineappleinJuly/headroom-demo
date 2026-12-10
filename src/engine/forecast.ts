// Weekly cash forecast. Pure functions, no UI imports.
//
// closing(w) = closing(w − 1) + in(w) − out(w), with closing(0) = starting cash.
// A new job is layered on top of the existing business (baseline) flows.

import { HORIZON, calendarWeek, durationWeeks, weekStart, type ISODate } from './dates'

/** Money in and out for one calendar week. */
export interface Flow {
  in: number
  out: number
}

/** 13 weeks of flows; index 0 is week 1 (Nov 30). */
export type Flows = Flow[]

export interface Week {
  index: number // 1-based calendar week
  date: ISODate // Monday that starts the week
  in: number
  out: number
  closing: number
}

export interface CostLine {
  id: string
  name: string
  /** null = not entered yet ("Missing"). */
  amount: number | null
  /** Job weeks, 1-based, inclusive. */
  from: number
  to: number
}

export interface PaymentLine {
  id: string
  name: string
  /** Whole percent of the contract value. */
  percent: number
  /** Job week the money arrives, 1-based. null = no week set ("Date needed"). */
  week: number | null
}

export interface Job {
  name: string
  contract: number
  start: ISODate
  end: ISODate
  costs: CostLine[]
  payments: PaymentLine[]
}

export function emptyFlows(): Flows {
  return Array.from({ length: HORIZON }, () => ({ in: 0, out: 0 }))
}

export function addFlows(...list: Flows[]): Flows {
  const total = emptyFlows()
  for (const flows of list) {
    flows.forEach((f, i) => {
      total[i].in += f.in
      total[i].out += f.out
    })
  }
  return total
}

export function jobDuration(job: Pick<Job, 'start' | 'end'>): number {
  return durationWeeks(job.start, job.end)
}

/** Calendar week of job week n: job week 1 is the week the job starts. */
export function calendarWeekOf(job: Pick<Job, 'start'>, jobWeek: number): number {
  return calendarWeek(job.start) + jobWeek - 1
}

/** Payment amount in whole dollars. */
export function paymentAmount(contract: number, pct: number): number {
  return Math.round((contract * pct) / 100)
}

/**
 * Split a cost evenly over its weeks in whole dollars. Any rounding remainder
 * goes to the last week so the total is exact.
 */
export function splitCost(amount: number, weeks: number): number[] {
  const base = Math.floor(amount / weeks)
  const parts = Array.from({ length: weeks }, () => base)
  parts[weeks - 1] += amount - base * weeks
  return parts
}

export interface JobFlowOptions {
  /** Customer payments arrive this many weeks late. Costs do not move. */
  lateWeeks?: number
}

/**
 * Turn a job and its terms into weekly in/out inside the 13-week window.
 * Money that falls outside the window is not counted. Missing amounts or
 * weeks are never assumed (an undated payment does not arrive).
 */
export function jobFlows(job: Job, opts: JobFlowOptions = {}): Flows {
  const flows = emptyFlows()
  const late = opts.lateWeeks ?? 0
  const put = (calWeek: number, key: 'in' | 'out', value: number) => {
    if (calWeek >= 1 && calWeek <= HORIZON) flows[calWeek - 1][key] += value
  }
  for (const cost of job.costs) {
    if (cost.amount == null || cost.amount === 0) continue
    const from = Math.min(cost.from, cost.to)
    const to = Math.max(cost.from, cost.to)
    splitCost(cost.amount, to - from + 1).forEach((part, i) => {
      put(calendarWeekOf(job, from + i), 'out', part)
    })
  }
  for (const p of job.payments) {
    if (p.week == null) continue
    put(calendarWeekOf(job, p.week) + late, 'in', paymentAmount(job.contract, p.percent))
  }
  return flows
}

export function forecast(startCash: number, flows: Flows): Week[] {
  let closing = startCash
  return flows.map((f, i) => {
    closing = closing + f.in - f.out
    return { index: i + 1, date: weekStart(i + 1), in: f.in, out: f.out, closing }
  })
}
