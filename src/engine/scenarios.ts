// What-if scenarios: default terms, changed terms, suggestions and the late-payment test.
// Every number here comes from forecast(); nothing is estimated another way.

import { addDays, addWeeks, calendarWeek, daysBetween, HORIZON, weekStart, type ISODate } from './dates'
import {
  addFlows,
  forecast,
  jobDuration,
  jobFlows,
  splitCost,
  type CostLine,
  type Flows,
  type Job,
  type PaymentLine,
  type Week,
} from './forecast'
import { summary, type Summary } from './status'

/** The business the job is checked against: cash today, reserve, existing flows. */
export interface Business {
  startCash: number
  reserve: number
  flows: Flows
}

export interface Assessment {
  weeks: Week[]
  summary: Summary
}

export function assessFlows(business: Business, extra?: Flows): Assessment {
  const weeks = forecast(business.startCash, extra ? addFlows(business.flows, extra) : business.flows)
  return { weeks, summary: summary(weeks, business.reserve) }
}

export function assess(business: Business, job: Job, lateWeeks = 0): Assessment {
  return assessFlows(business, jobFlows(job, { lateWeeks }))
}

// ---------------------------------------------------------------------------
// Defaults for a new job

export const DEFAULT_MATERIALS_SHARE = 0.3 // job week 1
export const DEFAULT_LABOR_SHARE = 0.5 // job weeks 2 to the end
export const DEFAULT_PAYMENTS = { deposit: 10, progress: 40, completion: 50 }
export const DEPOSIT_LIMIT = 30

export function defaultCosts(contract: number, duration: number): CostLine[] {
  return [
    { id: 'materials', name: 'Materials', amount: Math.round(contract * DEFAULT_MATERIALS_SHARE), from: 1, to: 1 },
    {
      id: 'labor',
      name: 'Labor and subs',
      amount: Math.round(contract * DEFAULT_LABOR_SHARE),
      from: Math.min(2, duration),
      to: duration,
    },
  ]
}

/** Progress payment about two thirds of the way through: week 4 of a 6-week job. */
export function defaultProgressWeek(duration: number): number {
  return Math.max(1, Math.min(duration, Math.round((duration * 2) / 3)))
}

export function defaultPayments(duration: number): PaymentLine[] {
  return [
    { id: 'deposit', name: 'Deposit', percent: DEFAULT_PAYMENTS.deposit, week: 1 },
    { id: 'progress', name: 'Progress payment', percent: DEFAULT_PAYMENTS.progress, week: defaultProgressWeek(duration) },
    { id: 'completion', name: 'Completion', percent: DEFAULT_PAYMENTS.completion, week: duration },
  ]
}

// ---------------------------------------------------------------------------
// Terms (the levers on the adjust screen)

export interface Terms {
  deposit: number // percent
  progressWeek: number
  start: ISODate
}

export function termsOf(job: Job): Terms {
  const deposit = job.payments.find((p) => p.id === 'deposit')
  const progress = job.payments.find((p) => p.id === 'progress')
  return { deposit: deposit?.percent ?? 0, progressWeek: progress?.week ?? 1, start: job.start }
}

/**
 * Apply terms to a job. A different deposit is balanced by the completion payment
 * so the schedule still adds up to 100%. Moving the start moves the end date by the
 * same amount; costs and payments keep their job weeks.
 */
export function applyTerms(job: Job, terms: Terms): Job {
  const current = termsOf(job)
  const shift = daysBetween(job.start, terms.start)
  const depositDelta = terms.deposit - current.deposit
  const payments = job.payments.map((p) => {
    if (p.id === 'deposit') return { ...p, percent: terms.deposit }
    if (p.id === 'progress') return { ...p, week: terms.progressWeek }
    if (p.id === 'completion') return { ...p, percent: Math.max(0, p.percent - depositDelta) }
    return p
  })
  return { ...job, start: terms.start, end: addDays(job.end, shift), payments }
}

// ---------------------------------------------------------------------------
// Explanations

export interface Cause {
  /** Job costs that leave the bank before the first payment after the deposit. */
  costsBefore: number
  /** Date that payment arrives. */
  date: ISODate
}

/** "$30,000 of costs go out before your first progress payment arrives on Dec 28." */
export function shortfallCause(job: Job): Cause | null {
  const dated = job.payments.filter((p) => p.week != null && p.percent > 0).sort((a, b) => a.week! - b.week!)
  const firstProgress = dated.find((p) => p.week! > 1)
  if (!firstProgress) return null
  let costsBefore = 0
  for (const c of job.costs) {
    if (c.amount == null) continue
    const from = Math.min(c.from, c.to)
    const to = Math.max(c.from, c.to)
    splitCost(c.amount, to - from + 1).forEach((part, i) => {
      if (from + i < firstProgress.week!) costsBefore += part
    })
  }
  if (costsBefore <= 0) return null
  return { costsBefore, date: weekStart(calendarWeek(job.start) + firstProgress.week! - 1) }
}

// ---------------------------------------------------------------------------
// Suggestions ("What would help")

export type SuggestionKind = 'progress' | 'deposit' | 'start'

export interface Suggestion {
  kind: SuggestionKind
  terms: Terms
  result: Summary
}

/**
 * Single changes that keep cash above the reserve, each tested alone:
 * the latest earlier progress week, the smallest deposit within the limit,
 * and the earliest later start inside the forecast window.
 */
export function suggestions(business: Business, job: Job, max = 2): Suggestion[] {
  const base = termsOf(job)
  const out: Suggestion[] = []
  const tryTerms = (kind: SuggestionKind, terms: Terms) => {
    const result = assess(business, applyTerms(job, terms)).summary
    // Only suggest changes that leave real room above the reserve, not a $0 margin.
    if (result.status !== 'ok' || result.headroom <= 0) return false
    out.push({ kind, terms, result })
    return true
  }
  for (let w = base.progressWeek - 1; w >= 1; w--) {
    if (tryTerms('progress', { ...base, progressWeek: w })) break
  }
  for (let d = base.deposit + 1; d <= DEPOSIT_LIMIT; d++) {
    if (tryTerms('deposit', { ...base, deposit: d })) break
  }
  const lastStartWeek = HORIZON - jobDuration(job) + 1
  for (let k = 1; calendarWeek(addWeeks(base.start, k)) <= lastStartWeek; k++) {
    if (tryTerms('start', { ...base, start: addWeeks(base.start, k) })) break
  }
  return out.slice(0, max)
}

// ---------------------------------------------------------------------------
// Late-payment test

export interface LateCase {
  lateWeeks: number
  result: Summary
}

export function lateTest(business: Business, job: Job): LateCase[] {
  return [0, 1, 2].map((lateWeeks) => ({ lateWeeks, result: assess(business, job, lateWeeks).summary }))
}
