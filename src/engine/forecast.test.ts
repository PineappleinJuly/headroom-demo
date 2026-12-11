import { describe, expect, it } from 'vitest'
import { ACCOUNT, ASPEN_WINDOWS, BASELINE, NEW_JOB_PREFILL, OAK_DECK, WILLOW_ADDITION } from '../data/fixtures'
import { calendarWeek, durationWeeks, shortDate, weekStart } from './dates'
import { addFlows, forecast, jobCashFlows, jobFlows, paymentAmounts, scheduleIssue, splitCost, type Job } from './forecast'
import { money, signedMoney } from './format'
import {
  applyTerms,
  assess,
  assessFlows,
  coverageIssue,
  defaultCosts,
  defaultPayments,
  lateTest,
  maxDeposit,
  shortfallCause,
  suggestions,
  termsOf,
  type Business,
} from './scenarios'
import { statusOf, summary } from './status'

const business: Business = { startCash: ACCOUNT.startCash, reserve: ACCOUNT.reserve, flows: BASELINE }

function mapleJob(): Job {
  const duration = durationWeeks(NEW_JOB_PREFILL.start, NEW_JOB_PREFILL.end)
  return {
    ...NEW_JOB_PREFILL,
    costs: defaultCosts(NEW_JOB_PREFILL.contract, duration),
    payments: defaultPayments(duration),
  }
}

const label = (s: { lowest: { closing: number; date: string } }) =>
  `${money(s.lowest.closing)} · ${shortDate(s.lowest.date)}`

describe('dates', () => {
  it('counts weeks from Mon Nov 30, 2026', () => {
    expect(calendarWeek('2026-11-30')).toBe(1)
    expect(calendarWeek('2026-12-07')).toBe(2)
    expect(calendarWeek('2027-02-22')).toBe(13)
    expect(shortDate(weekStart(4))).toBe('Dec 21')
  })
  it('measures job duration in weeks', () => {
    expect(durationWeeks('2026-12-07', '2027-01-18')).toBe(6)
  })
})

describe('format', () => {
  it('uses a true minus sign and no cents', () => {
    expect(money(-12000)).toBe('−$12,000')
    expect(money(42000.4)).toBe('$42,000')
    expect(signedMoney(6000)).toBe('+$6,000')
    expect(signedMoney(-7000)).toBe('−$7,000')
  })
})

describe('forecast', () => {
  it('closing = previous closing + in − out', () => {
    const weeks = forecast(100, [
      { in: 50, out: 20 },
      { in: 0, out: 200 },
    ])
    expect(weeks.map((w) => w.closing)).toEqual([130, -70])
  })

  it('splits costs evenly in whole dollars', () => {
    expect(splitCost(30000, 5)).toEqual([6000, 6000, 6000, 6000, 6000])
    expect(splitCost(100, 3)).toEqual([33, 33, 34])
  })

  it('uses strict status comparisons', () => {
    expect(statusOf(-1, 10000)).toBe('short')
    expect(statusOf(0, 10000)).toBe('caution')
    expect(statusOf(10000, 10000)).toBe('ok')
  })
})

describe('golden: Home (01)', () => {
  const home = assessFlows(business)
  it('starts from $42,000 and dips to $20,000 on Dec 21', () => {
    expect(home.weeks.map((w) => w.closing)).toEqual([
      38000, 32000, 26000, 20000, 24000, 30000, 34000, 36000, 39000, 44000, 48000, 50000, 54000,
    ])
    expect(label(home.summary)).toBe('$20,000 · Dec 21')
    expect(home.summary.status).toBe('ok')
  })
})

describe('golden: Maple kitchen remodel (02–04)', () => {
  const maple = mapleJob()

  it('fills the Figma defaults for a $60,000, 6-week job', () => {
    expect(maple.costs.map((c) => [c.name, c.amount, c.from, c.to])).toEqual([
      ['Materials', 18000, 1, 1],
      ['Labor and subs', 30000, 2, 6],
    ])
    expect(maple.payments.map((p) => [p.name, p.percent, p.week])).toEqual([
      ['Deposit', 10, 1],
      ['Progress payment', 40, 4],
      ['Completion', 50, 6],
    ])
  })

  it('places job weeks on the calendar', () => {
    const flows = jobFlows(maple)
    expect(flows[1]).toEqual({ in: 6000, out: 18000 }) // Dec 7: deposit, materials
    expect(flows[4]).toEqual({ in: 24000, out: 6000 }) // Dec 28: progress payment
    expect(flows[6]).toEqual({ in: 30000, out: 6000 }) // Jan 11: completion
  })

  it('as entered: short on cash, −$4,000 on Dec 21 (03)', () => {
    const { summary: s } = assess(business, maple)
    expect(label(s)).toBe('−$4,000 · Dec 21')
    expect(s.status).toBe('short')
    expect(s.weeksBelowReserve).toBe(2)
    expect(s.weeksBelowZero).toBe(1)
  })

  it('states the cause: $30,000 of costs before the Dec 28 progress payment', () => {
    expect(shortfallCause(maple)).toEqual({ costsBefore: 30000, date: '2026-12-28' })
  })

  it('suggests job week 2 for the progress payment, and a Jan 4 start', () => {
    const list = suggestions(business, maple)
    expect(list.map((s) => s.kind)).toEqual(['progress', 'start'])
    expect(list[0].terms.progressWeek).toBe(2)
    expect(label(list[0].result)).toBe('$18,000 · Dec 28')
    expect(list[1].terms.start).toBe('2027-01-04')
    expect(label(list[1].result)).toBe('$12,000 · Jan 18')
  })

  it('late-payment test after "Try": progress payment in job week 2 (04b)', () => {
    const job = applyTerms(maple, { ...termsOf(maple), progressWeek: 2 })
    expect(lateTest(business, job).map((c) => `${label(c.result)} ${c.result.status}`)).toEqual([
      '$18,000 · Dec 28 ok',
      '$8,000 · Dec 14 caution',
      '−$4,000 · Dec 21 short',
    ])
  })

  it('late-payment test after "Try": start Jan 4 (04)', () => {
    const job = applyTerms(maple, { ...termsOf(maple), start: '2027-01-04' })
    expect(job.end).toBe('2027-02-15')
    expect(lateTest(business, job).map((c) => `${label(c.result)} ${c.result.status}`)).toEqual([
      '$12,000 · Jan 18 ok',
      '$9,000 · Jan 25 caution',
      '$8,000 · Feb 1 caution',
    ])
  })

  it('a higher deposit is balanced by the completion payment', () => {
    const job = applyTerms(maple, { ...termsOf(maple), deposit: 20 })
    expect(job.payments.map((p) => p.percent)).toEqual([20, 40, 40])
    expect(assess(business, job).summary.status).toBe('caution')
  })

  it('a payment with no week is never assumed to arrive', () => {
    const job = { ...maple, payments: maple.payments.map((p) => (p.id === 'completion' ? { ...p, week: null } : p)) }
    expect(jobFlows(job)[6]).toEqual({ in: 0, out: 6000 })
  })
})

describe('golden: Oak deck build (03b, 05, 01c)', () => {
  it('is within reserve: $13,800 on Jan 11', () => {
    const { summary: s, weeks } = assess(business, OAK_DECK)
    expect(label(s)).toBe('$13,800 · Jan 11')
    expect(s.status).toBe('ok')
    expect(s.headroom).toBe(3800)
    expect(s.weeksBelowReserve).toBe(0)
    expect(weeks[12].closing).toBe(62000)
  })

  it('marking it active adds its flows to Home', () => {
    const home = summary(forecast(ACCOUNT.startCash, addFlows(BASELINE, jobFlows(OAK_DECK))), ACCOUNT.reserve)
    expect(label(home)).toBe('$13,800 · Jan 11')
  })
})

describe('golden: saved assessments below reserve and short on cash (05-viii)', () => {
  it('Aspen window replacement is below reserve: $4,200 on Dec 21', () => {
    const { summary: s } = assess(business, ASPEN_WINDOWS)
    expect(label(s)).toBe('$4,200 · Dec 21')
    expect(s.status).toBe('caution')
    expect(s.headroom).toBe(-5800)
    expect(s.weeksBelowReserve).toBe(1)
  })

  it('Willow home addition is short on cash: −$6,400 on Dec 28', () => {
    const { summary: s } = assess(business, WILLOW_ADDITION)
    expect(label(s)).toBe('\u2212$6,400 · Dec 28')
    expect(s.status).toBe('short')
  })
})

describe('QA P0-01: changing terms never changes the money that exists', () => {
  const receipts = (job: Job) => {
    const { flows, outside } = jobCashFlows(job)
    return flows.reduce((s, f) => s + f.in, 0) + outside.in
  }

  it('10/80/10 schedule, deposit raised to 30%: total stays the $60,000 contract', () => {
    const base = mapleJob()
    base.payments = base.payments.map((p) => ({ ...p, percent: { deposit: 10, progress: 80, completion: 10 }[p.id]! }))
    const job = applyTerms(base, { ...termsOf(base), deposit: 30 })
    expect(job.payments.map((p) => p.percent)).toEqual([30, 70, 0])
    expect(scheduleIssue(job)).toBeNull()
    expect(receipts(job)).toBe(60000)
  })

  it('a deposit above what the other payments hold is capped, never invented', () => {
    const base = mapleJob()
    base.payments = base.payments.map((p) => ({ ...p, percent: { deposit: 90, progress: 5, completion: 5 }[p.id]! }))
    expect(maxDeposit(base)).toBe(30)
    const job = applyTerms(base, { ...termsOf(base), deposit: 30 })
    expect(job.payments.reduce((s, p) => s + p.percent, 0)).toBe(100)
  })

  it('every deposit from 0 to the limit keeps 100% for each saved job', () => {
    for (const job of [mapleJob(), OAK_DECK, ASPEN_WINDOWS, WILLOW_ADDITION]) {
      for (let d = 0; d <= maxDeposit(job); d++) {
        const next = applyTerms(job, { ...termsOf(job), deposit: d })
        expect(scheduleIssue(next)).toBeNull()
        expect(receipts(next)).toBe(job.contract)
      }
    }
  })

  it('odd-dollar contracts reconcile to the dollar', () => {
    const amounts = paymentAmounts(60001, [{ percent: 33 }, { percent: 33 }, { percent: 34 }])
    expect(amounts.reduce((s, a) => s + a, 0)).toBe(60001)
  })

  it('suggestions only use valid schedules', () => {
    for (const s of suggestions(business, WILLOW_ADDITION, 3)) {
      expect(scheduleIssue(applyTerms(WILLOW_ADDITION, s.terms))).toBeNull()
    }
  })
})

describe('QA P0-02: a job outside the forecast is never assessed as fine', () => {
  it('a June 2027 job is outside coverage', () => {
    expect(coverageIssue({ start: '2027-06-07', end: '2027-07-19' })).toMatch(/sample forecast covers/)
  })

  it('a job ending after Feb 28, 2027 is outside coverage', () => {
    expect(coverageIssue({ start: '2027-01-18', end: '2027-03-15' })).not.toBeNull()
  })

  it('the sample jobs are inside coverage', () => {
    for (const job of [mapleJob(), OAK_DECK, ASPEN_WINDOWS, WILLOW_ADDITION]) expect(coverageIssue(job)).toBeNull()
  })

  it('money pushed past the window by a late payment is reported, not dropped', () => {
    const late = lateTest(business, OAK_DECK)
    expect(late[0].pastWindow).toBe(0)
    const twoLate = late[2]
    const counted = assess(business, OAK_DECK, 2).weeks.reduce((s, w) => s + w.in, 0)
    const baselineIn = BASELINE.reduce((s, f) => s + f.in, 0)
    expect(counted - baselineIn + twoLate.pastWindow).toBe(OAK_DECK.contract)
  })
})

describe('QA P0-02: step 1 blocks dates outside the forecast before any data entry', () => {
  it('June–July 2027 shows the coverage message and is not valid', async () => {
    const { newForm, checkDetails } = await import('../app/jobForm')
    const form = { ...newForm(), startMonth: 6, startYear: 2027, startDay: '7', endMonth: 7, endYear: 2027, endDay: '19' }
    const check = checkDetails(form)
    expect(check.valid).toBe(false)
    expect(check.errors.endDay).toMatch(/sample forecast covers Nov 30, 2026 to Feb 28, 2027/)
  })
})
