// What Relay would set aside for a job: its first cost, then the weekly cost after it.
// The hold is a concept assumption for this demo, not an existing Relay feature.

import { calendarWeekOf, splitCost, type Job } from '../engine/forecast'
import { weekStart, shortDate } from '../engine/dates'
import { money } from '../engine/format'
import type { Hold } from './types'

function costLabel(name: string): string {
  const lower = name.trim().toLowerCase()
  return lower.startsWith('labor') ? 'labor' : lower
}

export function holdPlanForJob(job: Job): Hold | null {
  const costs = job.costs
    .filter((c) => c.amount != null && c.amount > 0)
    .sort((a, b) => Math.min(a.from, a.to) - Math.min(b.from, b.to))
  const first = costs[0]
  if (!first || first.amount == null) return null
  const firstWeeks = Math.abs(first.to - first.from) + 1
  const firstWeek = Math.min(first.from, first.to)
  const next = costs[1]
  const nextWeekly =
    next && next.amount != null ? splitCost(next.amount, Math.abs(next.to - next.from) + 1)[0] : null
  return {
    amount: firstWeeks === 1 ? first.amount : splitCost(first.amount, firstWeeks)[0],
    date: weekStart(calendarWeekOf(job, firstWeek)),
    costName: costLabel(first.name),
    then: next && nextWeekly ? { weekly: nextWeekly, costName: costLabel(next.name) } : undefined,
  }
}

/** "Relay sets aside $18,000 for materials due Jan 4, then $6,000 each week for labor." */
export function holdSentence(hold: Hold): string {
  const then = hold.then ? `, then ${money(hold.then.weekly)} each week for ${hold.then.costName}` : ''
  return `Relay sets aside ${money(hold.amount)} for ${hold.costName} due ${shortDate(hold.date)}${then}.`
}
