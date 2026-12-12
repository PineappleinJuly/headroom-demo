// App state: React context + useReducer, persisted to localStorage.

import { createContext, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { ACCOUNT, ACTIVE_JOBS, ASPEN_WINDOWS, BASELINE, ELM_ATTIC, OAK_DECK, WILLOW_ADDITION } from '../data/fixtures'
import { addFlows, jobFlows, scheduleIssue, type Job } from '../engine/forecast'
import { assessFlows, coverageIssue, type Assessment, type Business, type Terms } from '../engine/scenarios'
import { formFromJob, formToJob, newForm, syncDefaults } from './jobForm'
import type { AppState, AssessmentProject, Flow, Hold, JobForm, Project, Step } from './types'

const STORAGE_KEY = 'headroom-demo'
// Bumped when the sample data changes, so a saved older state starts over with the current samples.
const VERSION = 6

function initialProjects(): Project[] {
  // Saved assessments: within reserve (newest, open by default), below reserve, short on cash.
  const saved: [string, Job, number][] = [
    ['oak', OAK_DECK, 3],
    ['aspen', ASPEN_WINDOWS, 2],
    ['willow', WILLOW_ADDITION, 1],
  ]
  return [
    // A draft left at step 2, so the Drafts group is part of the sample.
    { kind: 'draft' as const, id: 'elm', name: ELM_ATTIC.name, form: formFromJob(ELM_ATTIC), step: 2 as const, savedAt: 4 },
    ...saved.map(([id, job, savedAt]) => ({
      kind: 'assessment' as const,
      id,
      name: job.name,
      form: formFromJob(job),
      active: false,
      hold: null,
      savedAt,
    })),
    ...ACTIVE_JOBS.map((j) => ({
      kind: 'preset' as const,
      id: j.id,
      name: j.name,
      contract: j.contract,
      holdPlan: j.holdPlan,
      hold: null,
    })),
  ]
}

export function initialState(): AppState {
  return {
    version: VERSION,
    connected: true,
    projects: initialProjects(),
    flow: null,
    seen: { intro: false },
  }
}

export type Action =
  | { type: 'reset' }
  | { type: 'setConnected'; connected: boolean }
  | { type: 'clearProjects' }
  | { type: 'restoreSamples' }
  | { type: 'startFlow' }
  | { type: 'resumeDraft'; id: string }
  | { type: 'openSaved'; id: string }
  | { type: 'updateForm'; patch: Partial<JobForm>; confirm?: string[]; touched?: boolean }
  | { type: 'setStep'; step: Step }
  | { type: 'setTerms'; terms: Terms | null }
  | { type: 'saveDraft' }
  | { type: 'discardFlow' }
  | { type: 'deleteProject'; id: string }
  | { type: 'saveAssessment'; id: string; job: Job }
  | { type: 'markActive'; id: string; hold: Hold | null }
  | { type: 'markInactive'; id: string }
  | { type: 'setHold'; id: string; hold: Hold | null }
  | { type: 'markSeen'; key: keyof AppState['seen'] }

let idCounter = 0
export function newId(): string {
  idCounter += 1
  return `p${Date.now().toString(36)}${idCounter}`
}

function updateProject(state: AppState, id: string, fn: (p: Project) => Project): AppState {
  return { ...state, projects: state.projects.map((p) => (p.id === id ? fn(p) : p)) }
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'reset':
      return initialState()
    case 'setConnected':
      return { ...state, connected: action.connected }
    case 'restoreSamples': {
      // Bring back the sample assessments (within reserve, below reserve, short on cash) that are missing.
      const missing = initialProjects().filter((p) => !state.projects.some((q) => q.id === p.id))
      return { ...state, projects: [...state.projects, ...missing] }
    }
    case 'clearProjects':
      // Jobs already under way are part of the sample business and its forecast, so they stay.
      return { ...state, projects: state.projects.filter((p) => p.kind === 'preset'), flow: null }
    case 'startFlow':
      return { ...state, flow: { projectId: null, form: newForm(), step: 1, dirty: false, terms: null } }
    case 'resumeDraft': {
      const p = state.projects.find((x) => x.id === action.id)
      if (!p || p.kind !== 'draft') return state
      // Nothing has changed yet: leaving without edits keeps the draft as it is, without asking.
      return { ...state, flow: { projectId: p.id, form: p.form, step: p.step, dirty: false, terms: null } }
    }
    case 'openSaved': {
      const p = state.projects.find((x) => x.id === action.id)
      if (!p || p.kind !== 'assessment') return state
      return { ...state, flow: { projectId: p.id, form: p.form, step: 3, dirty: true, terms: null } }
    }
    case 'updateForm': {
      if (!state.flow) return state
      const confirmed = action.confirm
        ? Array.from(new Set([...state.flow.form.confirmed, ...action.confirm]))
        : state.flow.form.confirmed
      const form = syncDefaults({ ...state.flow.form, ...action.patch, confirmed })
      const dirty = state.flow.dirty || action.touched !== false
      return { ...state, flow: { ...state.flow, form, dirty, terms: null } }
    }
    case 'setStep':
      return state.flow ? { ...state, flow: { ...state.flow, step: action.step } } : state
    case 'setTerms':
      return state.flow ? { ...state, flow: { ...state.flow, terms: action.terms } } : state
    case 'saveDraft': {
      const flow = state.flow
      if (!flow) return state
      const existing = flow.projectId ? state.projects.find((p) => p.id === flow.projectId) : undefined
      const draft: Project = {
        kind: 'draft',
        id: existing?.kind === 'draft' ? existing.id : newId(),
        name: flow.form.name.trim() || 'Untitled job',
        form: flow.form,
        step: flow.step,
        savedAt: Date.now(),
      }
      const others = state.projects.filter((p) => p.id !== draft.id)
      return { ...state, flow: null, projects: [draft, ...others] }
    }
    case 'discardFlow':
      // Drops the work in progress only. A resumed draft stays in Projects as it was saved.
      return { ...state, flow: null }
    case 'deleteProject':
      return { ...state, projects: state.projects.filter((p) => p.id !== action.id) }
    case 'saveAssessment': {
      // Never store a schedule that does not add up, or a job the forecast cannot count.
      if (scheduleIssue(action.job) || coverageIssue(action.job)) return state
      const existing = state.projects.find((p) => p.id === action.id)
      const project: AssessmentProject = {
        kind: 'assessment',
        id: action.id,
        name: action.job.name,
        form: formFromJob(action.job),
        active: existing?.kind === 'assessment' ? existing.active : false,
        hold: existing?.kind === 'assessment' ? existing.hold : null,
        savedAt: Date.now(),
      }
      const others = state.projects.filter((p) => p.id !== action.id)
      return { ...state, flow: null, projects: [project, ...others] }
    }
    case 'markActive':
      return updateProject(state, action.id, (p) =>
        p.kind === 'assessment' ? { ...p, active: true, hold: action.hold } : p,
      )
    case 'markInactive':
      // Back to a saved assessment: out of the Home forecast, and any hold is released.
      return updateProject(state, action.id, (p) => (p.kind === 'assessment' ? { ...p, active: false, hold: null } : p))
    case 'setHold':
      return updateProject(state, action.id, (p) => (p.kind === 'draft' ? p : { ...p, hold: action.hold }))
    case 'markSeen':
      return { ...state, seen: { ...state.seen, [action.key]: true } }
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppState
      if (parsed.version === VERSION) {
        // The app always reopens on Home, so keep unfinished new-job work as a draft in Projects.
        const flow = parsed.flow
        const resumable =
          flow?.dirty && (!flow.projectId || parsed.projects.find((p) => p.id === flow.projectId)?.kind === 'draft')
        return resumable ? reducer(parsed, { type: 'saveDraft' }) : { ...parsed, flow: null }
      }
    }
  } catch {
    // Storage can be unavailable (private mode); start fresh.
  }
  return initialState()
}

// ---------------------------------------------------------------------------
// Derived data

export interface Derived {
  /** The business as Home sees it: baseline plus jobs marked active. */
  business: Business
  home: Assessment
  activeCount: number
  held: number
  availableCash: number
  /** Business without one assessment, to check that job against the rest. */
  businessWithout: (projectId: string) => Business
  jobOf: (project: AssessmentProject) => Job
}

function derive(state: AppState): Derived {
  const assessments = state.projects.filter((p): p is AssessmentProject => p.kind === 'assessment')
  const jobs = new Map(assessments.map((p) => [p.id, formToJob(p.form)]))
  const activeJobs = assessments.filter((p) => p.active)
  const flowsExcept = (id: string | null) =>
    addFlows(BASELINE, ...activeJobs.filter((p) => p.id !== id).map((p) => jobFlows(jobs.get(p.id)!)))
  const business: Business = { startCash: ACCOUNT.startCash, reserve: ACCOUNT.reserve, flows: flowsExcept(null) }
  const held = state.projects.reduce((sum, p) => sum + (p.kind !== 'draft' && p.hold ? p.hold.amount : 0), 0)
  return {
    business,
    home: assessFlows(business),
    activeCount: state.projects.filter((p) => p.kind === 'preset' || (p.kind === 'assessment' && p.active)).length,
    held,
    availableCash: ACCOUNT.startCash - held,
    businessWithout: (id) => ({ ...business, flows: flowsExcept(id) }),
    jobOf: (p) => jobs.get(p.id)!,
  }
}

// ---------------------------------------------------------------------------

interface StoreValue {
  state: AppState
  dispatch: Dispatch<Action>
  derived: Derived
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore: the demo still works without persistence.
    }
  }, [state])
  const derived = useMemo(() => derive(state), [state])
  const value = useMemo(() => ({ state, dispatch, derived }), [state, derived])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore must be used inside StoreProvider')
  return value
}

export function useFlow(): Flow {
  const { state } = useStore()
  if (!state.flow) throw new Error('No task flow in progress')
  return state.flow
}
