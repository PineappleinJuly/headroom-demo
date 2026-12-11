// Helpers for the three-step new-job form. No React here.

import { NEW_JOB_PREFILL } from '../data/fixtures'
import { dateParts, durationWeeks, makeDate, type ISODate } from '../engine/dates'
import { parseMoney } from '../engine/format'
import type { Job } from '../engine/forecast'
import { coverageIssue, defaultCosts, defaultPayments } from '../engine/scenarios'
import type { JobForm } from './types'

export const FIELDS = ['name', 'contract', 'startDay', 'startMonth', 'startYear', 'endDay', 'endMonth', 'endYear'] as const

export function newForm(): JobForm {
  const s = dateParts(NEW_JOB_PREFILL.start)
  const e = dateParts(NEW_JOB_PREFILL.end)
  const form: JobForm = {
    name: NEW_JOB_PREFILL.name,
    contract: NEW_JOB_PREFILL.contract.toLocaleString('en-US'),
    startDay: String(s.day),
    startMonth: s.month,
    startYear: s.year,
    endDay: String(e.day),
    endMonth: e.month,
    endYear: e.year,
    confirmed: [],
    costs: [],
    payments: [],
    defaultsFor: null,
    costsEdited: false,
    paymentsEdited: false,
  }
  return syncDefaults(form)
}

export function formFromJob(job: Job): JobForm {
  const s = dateParts(job.start)
  const e = dateParts(job.end)
  return {
    name: job.name,
    contract: job.contract.toLocaleString('en-US'),
    startDay: String(s.day),
    startMonth: s.month,
    startYear: s.year,
    endDay: String(e.day),
    endMonth: e.month,
    endYear: e.year,
    confirmed: [...FIELDS],
    costs: job.costs,
    payments: job.payments,
    defaultsFor: { contract: job.contract, start: job.start, end: job.end },
    costsEdited: true,
    paymentsEdited: true,
  }
}

function parseDay(text: string): number | null {
  if (!/^\d{1,2}$/.test(text.trim())) return null
  const n = Number(text)
  return n >= 1 && n <= 31 ? n : null
}

export interface DetailErrors {
  name?: string
  contract?: string
  startDay?: string
  endDay?: string
}

export interface DetailCheck {
  errors: DetailErrors
  start: ISODate | null
  end: ISODate | null
  contract: number | null
  duration: number | null
  valid: boolean
}

export function checkDetails(form: JobForm): DetailCheck {
  const errors: DetailErrors = {}
  if (!form.name.trim()) errors.name = 'Enter a job name'
  const contract = parseMoney(form.contract)
  if (contract == null || contract <= 0) errors.contract = 'Enter the contract value'

  let start: ISODate | null = null
  let end: ISODate | null = null
  const sd = parseDay(form.startDay)
  const ed = parseDay(form.endDay)
  if (sd == null) errors.startDay = 'Enter a day from 1 to 31'
  else {
    start = makeDate(form.startYear, form.startMonth, sd)
    if (!start) errors.startDay = 'Enter a valid date'
  }
  if (ed == null) errors.endDay = 'Enter a day from 1 to 31'
  else {
    end = makeDate(form.endYear, form.endMonth, ed)
    if (!end) errors.endDay = 'Enter a valid date'
  }
  if (start && end && end <= start) errors.endDay = 'End date must be after start date'
  // The whole job must fall inside the sample forecast, or its money could not be counted.
  else if (start && end) {
    const outside = coverageIssue({ start, end })
    if (outside) errors.endDay = outside
  }

  const duration = start && end && end > start ? durationWeeks(start, end) : null
  return { errors, start, end, contract, duration, valid: Object.keys(errors).length === 0 }
}

/**
 * Keep the prefilled cost and payment defaults in step with the job details
 * until the owner edits them (costs 80% of the contract; payments 10/40/50).
 */
export function syncDefaults(form: JobForm): JobForm {
  const check = checkDetails(form)
  if (!check.valid || check.contract == null || !check.start || !check.end || check.duration == null) return form
  const key = { contract: check.contract, start: check.start, end: check.end }
  const same =
    form.defaultsFor &&
    form.defaultsFor.contract === key.contract &&
    form.defaultsFor.start === key.start &&
    form.defaultsFor.end === key.end
  if (same) return form
  return {
    ...form,
    defaultsFor: key,
    costs: form.costsEdited ? form.costs : defaultCosts(check.contract, check.duration),
    payments: form.paymentsEdited ? form.payments : defaultPayments(check.duration),
  }
}

export function firstMissingCost(form: JobForm): string | null {
  return form.costs.find((c) => c.amount == null)?.id ?? null
}

export function firstMissingPayment(form: JobForm): string | null {
  return form.payments.find((p) => p.week == null)?.id ?? null
}

/** The job the engine runs on. Only call with valid details. */
export function formToJob(form: JobForm): Job {
  const check = checkDetails(form)
  if (!check.valid || !check.start || !check.end || check.contract == null) {
    throw new Error('Job details are not complete')
  }
  return {
    name: form.name.trim(),
    contract: check.contract,
    start: check.start,
    end: check.end,
    costs: form.costs,
    payments: form.payments,
  }
}

export function isComplete(form: JobForm): boolean {
  return checkDetails(form).valid && !firstMissingCost(form) && !firstMissingPayment(form)
}

export function totalCosts(form: JobForm): number | null {
  if (form.costs.some((c) => c.amount == null)) return null
  return form.costs.reduce((sum, c) => sum + (c.amount ?? 0), 0)
}

export function totalPercent(form: JobForm): number {
  return form.payments.reduce((sum, p) => sum + p.percent, 0)
}
