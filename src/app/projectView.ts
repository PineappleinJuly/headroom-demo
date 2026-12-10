// What a Projects row and the saved-result screen show for each project.

import { assess, type Assessment } from '../engine/scenarios'
import type { Job } from '../engine/forecast'
import type { Status } from '../engine/status'
import { holdPlanForJob } from './hold'
import type { Derived } from './store'
import type { Hold, Project } from './types'

export interface ProjectView {
  project: Project
  name: string
  contract: number | null
  active: boolean
  draft: boolean
  /** Assessment shown for this project: the job against the rest of the business. */
  assessment: Assessment | null
  status: Status | null
  hold: Hold | null
  holdPlan: Hold | null
  job: Job | null
}

export function viewProject(project: Project, derived: Derived): ProjectView {
  if (project.kind === 'draft') {
    return {
      project,
      name: project.name,
      contract: null,
      active: false,
      draft: true,
      assessment: null,
      status: null,
      hold: null,
      holdPlan: null,
      job: null,
    }
  }
  if (project.kind === 'preset') {
    // Already part of the business: its result is the Home forecast.
    return {
      project,
      name: project.name,
      contract: project.contract,
      active: true,
      draft: false,
      assessment: derived.home,
      status: derived.home.summary.status,
      hold: project.hold,
      holdPlan: project.holdPlan,
      job: null,
    }
  }
  const job = derived.jobOf(project)
  // An active job is already in the Home forecast; an assessment is checked against it.
  const assessment = project.active ? derived.home : assess(derived.businessWithout(project.id), job)
  return {
    project,
    name: project.name,
    contract: job.contract,
    active: project.active,
    draft: false,
    assessment,
    status: assessment.summary.status,
    hold: project.hold,
    holdPlan: holdPlanForJob(job),
    job,
  }
}

/** Drafts first, then assessments, then active jobs; newest first within each group. */
export function sortProjects(list: ProjectView[]): ProjectView[] {
  const rank = (v: ProjectView) => (v.draft ? 0 : v.active ? 2 : 1)
  const time = (v: ProjectView) => (v.project.kind === 'preset' ? 0 : v.project.savedAt)
  return list
    .map((v, i) => ({ v, i }))
    .sort((a, b) => rank(a.v) - rank(b.v) || time(b.v) - time(a.v) || a.i - b.i)
    .map(({ v }) => v)
}
