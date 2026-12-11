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

/** Payment amount in whole dollars (one payment on its own; schedules use paymentAmounts). */
export function paymentAmount(contract: number, pct: number): number {
  return Math.round((contract * pct) / 100)
}

/**
 * Amounts for a whole payment schedule. Each is rounded to the dollar and the rounding
 * remainder goes to the largest payment, so a 100% schedule adds up to the contract exactly.
 */
export function paymentAmounts(contract: number, payments: Pick<PaymentLine, 'percent'>[]): number[] {
  const amounts = payments.map((p) => paymentAmount(contract, p.percent))
  const totalPct = payments.reduce((s, p) => s + p.percent, 0)
  const target = Math.round((contract * totalPct) / 100)
  const diff = target - amounts.reduce((s, a) => s + a, 0)
  if (diff !== 0 && amounts.length > 0) {
    const largest = amounts.indexOf(Math.max(...amounts))
    amounts[largest] += diff
  }
  return amounts
}

/**
 * The one rule every payment schedule must meet, wherever it is edited: whole percents,
 * none negative, adding up to exactly 100%, each with a week inside the job.
 * Returns why a schedule is invalid, or null when it is valid.
 */
export function scheduleIssue(job: Pick<Job, 'start' | 'end' | 'payments'>): string | null {
  const total = job.payments.reduce((s, p) => s + p.percent, 0)
  if (job.payments.some((p) => p.percent < 0 || !Number.isInteger(p.percent))) return 'Use whole percents from 0'
  if (total !== 100) return `Payments add up to ${total}%, not 100%`
  const duration = jobDuration(job)
  if (job.payments.some((p) => p.percent > 0 && (p.week == null || p.week < 1 || p.week > duration))) {
    return 'Every payment needs a week inside the job'
  }
  return null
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
  /** This job's customer payments (deposit included) arrive this many weeks late. Costs do not move. */
  lateWeeks?: number
}

/** Job money that falls outside the 13-week window, by direction. */
export interface Outside {
  in: number
  out: number
}

/**
 * Turn a job and its terms into weekly in/out inside the 13-week window. Money that falls
 * outside the window cannot be counted; it is returned in `outside` so a result can say so
 * instead of quietly ignoring it. Missing amounts or weeks are never assumed.
 */
export function jobCashFlows(job: Job, opts: JobFlowOptions = {}): { flows: Flows; outside: Outside } {
  const flows = emptyFlows()
  const outside: Outside = { in: 0, out: 0 }
  const late = opts.lateWeeks ?? 0
  const put = (calWeek: number, key: 'in' | 'out', value: number) => {
    if (calWeek >= 1 && calWeek <= HORIZON) flows[calWeek - 1][key] += value
    else outside[key] += value
  }
  for (const cost of job.costs) {
    if (cost.amount == null || cost.amount === 0) continue
    const from = Math.min(cost.from, cost.to)
    const to = Math.max(cost.from, cost.to)
    splitCost(cost.amount, to - from + 1).forEach((part, i) => {
      put(calendarWeekOf(job, from + i), 'out', part)
    })
  }
  const amounts = paymentAmounts(job.contract, job.payments)
  job.payments.forEach((p, i) => {
    if (p.week == null) return
    put(calendarWeekOf(job, p.week) + late, 'in', amounts[i])
  })
  return { flows, outside }
}

export function jobFlows(job: Job, opts: JobFlowOptions = {}): Flows {
  return jobCashFlows(job, opts).flows
}

export function forecast(startCash: number, flows: Flows): Week[] {
  let closing = startCash
  return flows.map((f, i) => {
    closing = closing + f.in - f.out
    return { index: i + 1, date: weekStart(i + 1), in: f.in, out: f.out, closing }
  })
}
