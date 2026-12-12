// Mock data for a fictional contractor. This is the only invented data in the demo:
// everything shown on a result screen is computed from it by src/engine.

import type { Flows, Job } from '../engine/forecast'
import type { ISODate } from '../engine/dates'

export const ACCOUNT = {
  name: 'Relay Checking',
  last4: '4417',
  startCash: 42_000,
  reserve: 10_000,
}

/**
 * Existing business for the next 13 weeks (Nov 30, 2026 to Feb 22, 2027):
 * draws and final payments from the three active jobs coming in, and crew,
 * subs, materials and overhead going out. Weekly totals as Relay would see them.
 * Closing balances: 38k, 32k, 26k, 20k (low, Dec 21), 24k … 54k.
 */
const BASELINE_IN = [3000, 2000, 4000, 3000, 14000, 12000, 10000, 8000, 9000, 11000, 9500, 7500, 9500]
const BASELINE_OUT = [7000, 8000, 10000, 9000, 10000, 6000, 6000, 6000, 6000, 6000, 5500, 5500, 5500]

export const BASELINE: Flows = BASELINE_IN.map((v, i) => ({ in: v, out: BASELINE_OUT[i] }))

/** The next cost Relay would set aside if the owner asks to hold funds for an existing job. */
export interface HoldPlan {
  amount: number
  date: ISODate
  costName: string
  then?: { weekly: number; costName: string }
}

export interface ActiveJobFixture {
  id: string
  name: string
  contract: number
  holdPlan: HoldPlan
}

/** Jobs already under way. Their flows are part of BASELINE. */
export const ACTIVE_JOBS: ActiveJobFixture[] = [
  {
    id: 'birch',
    name: 'Birch bathroom reno',
    contract: 48_000,
    holdPlan: {
      amount: 6_000,
      date: '2026-12-14',
      costName: 'tile and fixtures',
      then: { weekly: 2_500, costName: 'labor' },
    },
  },
  {
    id: 'cedar',
    name: 'Cedar patio & fence',
    contract: 22_000,
    holdPlan: {
      amount: 7_000,
      date: '2026-12-14',
      costName: 'materials',
      then: { weekly: 2_000, costName: 'labor' },
    },
  },
  {
    id: 'pine',
    name: 'Pine basement finish',
    contract: 64_000,
    holdPlan: {
      amount: 8_000,
      date: '2026-12-28',
      costName: 'finish materials',
      then: { weekly: 2_500, costName: 'labor' },
    },
  },
]

/** Saved assessment that is already in Projects when the demo starts (within reserve). */
export const OAK_DECK: Job = {
  name: 'Oak deck build',
  contract: 38_000,
  start: '2027-01-04',
  end: '2027-02-01',
  costs: [
    { id: 'materials', name: 'Materials', amount: 18_000, from: 1, to: 1 },
    { id: 'labor', name: 'Labor and subs', amount: 12_000, from: 2, to: 3 },
  ],
  payments: [
    { id: 'deposit', name: 'Deposit', percent: 10, week: 1 },
    { id: 'progress', name: 'Progress payment', percent: 40, week: 3 },
    { id: 'completion', name: 'Completion', percent: 50, week: 4 },
  ],
}

/** Saved assessment that is below the reserve (yellow in Projects). */
export const ASPEN_WINDOWS: Job = {
  name: 'Aspen window replacement',
  contract: 32_000,
  start: '2026-12-14',
  end: '2027-01-11',
  costs: [
    { id: 'materials', name: 'Windows and trim', amount: 16_000, from: 1, to: 1 },
    { id: 'labor', name: 'Labor and subs', amount: 9_000, from: 2, to: 4 },
  ],
  payments: [
    { id: 'deposit', name: 'Deposit', percent: 10, week: 1 },
    { id: 'progress', name: 'Progress payment', percent: 40, week: 3 },
    { id: 'completion', name: 'Completion', percent: 50, week: 4 },
  ],
}

/** Saved assessment that is short on cash (red in Projects). */
export const WILLOW_ADDITION: Job = {
  name: 'Willow home addition',
  contract: 96_000,
  start: '2026-12-07',
  end: '2027-02-01',
  costs: [
    { id: 'materials', name: 'Foundation and framing', amount: 24_000, from: 1, to: 2 },
    { id: 'labor', name: 'Labor and subs', amount: 48_000, from: 3, to: 8 },
  ],
  payments: [
    { id: 'deposit', name: 'Deposit', percent: 10, week: 1 },
    { id: 'progress', name: 'Progress payment', percent: 40, week: 5 },
    { id: 'completion', name: 'Completion', percent: 50, week: 8 },
  ],
}

/** Unfinished check saved as a draft (step 2 of 3), so Projects shows a draft card from the start. */
export const ELM_ATTIC: Job = {
  name: 'Elm attic conversion',
  contract: 28_000,
  start: '2027-01-11',
  end: '2027-02-08',
  costs: [
    { id: 'materials', name: 'Materials', amount: 9_000, from: 1, to: 1 },
    { id: 'labor', name: 'Labor and subs', amount: 10_000, from: 2, to: 4 },
  ],
  payments: [
    { id: 'deposit', name: 'Deposit', percent: 10, week: 1 },
    { id: 'progress', name: 'Progress payment', percent: 40, week: 3 },
    { id: 'completion', name: 'Completion', percent: 50, week: 4 },
  ],
}

/** Values prefilled in the new-job form (gray until the owner confirms them). */
export const NEW_JOB_PREFILL = {
  name: 'Maple kitchen remodel',
  contract: 60_000,
  start: '2026-12-07',
  end: '2027-01-18',
}
