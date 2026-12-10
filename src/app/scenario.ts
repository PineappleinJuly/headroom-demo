// Resolve what a result, adjust or weekly screen is showing.

import { useMemo } from 'react'
import { assess, assessFlows, type Assessment, type Business } from '../engine/scenarios'
import type { Job } from '../engine/forecast'
import { formToJob, isComplete } from './jobForm'
import type { Scenario } from './navigator'
import { viewProject, type ProjectView } from './projectView'
import { useStore } from './store'

export interface ResolvedScenario {
  /** Job being checked (null for an existing job that is part of the baseline). */
  job: Job | null
  name: string
  /** The rest of the business the job is checked against. */
  business: Business
  result: Assessment
  /** The business without the job (dashed "Without it" line). */
  without: Assessment
  view: ProjectView | null
}

export function useScenario(scenario: Scenario): ResolvedScenario | null {
  const { state, derived } = useStore()
  return useMemo(() => {
    if (scenario.kind === 'flow') {
      const flow = state.flow
      if (!flow || !isComplete(flow.form)) return null
      const job = formToJob(flow.form)
      const business = flow.projectId ? derived.businessWithout(flow.projectId) : derived.business
      return { job, name: job.name, business, result: assess(business, job), without: assessFlows(business), view: null }
    }
    const project = state.projects.find((p) => p.id === scenario.id)
    if (!project || project.kind === 'draft') return null
    const view = viewProject(project, derived)
    if (project.kind === 'preset') {
      return {
        job: null,
        name: project.name,
        business: derived.business,
        result: derived.home,
        without: derived.home,
        view,
      }
    }
    const business = derived.businessWithout(project.id)
    const job = view.job!
    return { job, name: project.name, business, result: assess(business, job), without: assessFlows(business), view }
  }, [scenario, state.flow, state.projects, derived])
}
