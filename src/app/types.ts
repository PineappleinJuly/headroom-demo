import type { ISODate } from '../engine/dates'
import type { CostLine, PaymentLine } from '../engine/forecast'
import type { Terms } from '../engine/scenarios'
import type { HoldPlan } from '../data/fixtures'

/** Funds Relay sets aside for a job (a concept assumption, not a Relay feature). */
export type Hold = HoldPlan

/** The new-job form. Values the owner has not confirmed yet render as prefilled (gray). */
export interface JobForm {
  name: string
  contract: string
  startDay: string
  startMonth: number
  startYear: number
  endDay: string
  endMonth: number
  endYear: number
  /** Fields the owner has typed in or confirmed. */
  confirmed: string[]
  costs: CostLine[]
  payments: PaymentLine[]
  /** Contract value the default costs were made from; defaults follow it until edited. */
  defaultsFor: { contract: number; start: ISODate; end: ISODate } | null
  costsEdited: boolean
  paymentsEdited: boolean
}

export type Step = 1 | 2 | 3

/** The task flow in progress: Add a new job, or re-opened from Projects. */
export interface Flow {
  /** Project this flow saves into (an existing assessment or draft), if any. */
  projectId: string | null
  form: JobForm
  step: Step
  /** Something was typed or confirmed: closing asks to save a draft. */
  dirty: boolean
  /** Terms on the adjust screen (kept when going back to the result). */
  terms: Terms | null
}

export interface PresetProject {
  kind: 'preset'
  id: string
  name: string
  contract: number
  holdPlan: HoldPlan
  hold: Hold | null
}

export interface AssessmentProject {
  kind: 'assessment'
  id: string
  name: string
  form: JobForm
  active: boolean
  hold: Hold | null
  savedAt: number
}

export interface DraftProject {
  kind: 'draft'
  id: string
  name: string
  form: JobForm
  step: Step
  savedAt: number
}

export type Project = PresetProject | AssessmentProject | DraftProject

export interface AppState {
  version: number
  connected: boolean
  projects: Project[]
  flow: Flow | null
  seen: { paymentRules: boolean; aboutEstimate: boolean; intro: boolean }
}
