import { Fragment, useMemo, useState } from 'react'
import { jobWeekDate, shortDate } from '../engine/dates'
import { money } from '../engine/format'
import { paymentAmounts, type Job } from '../engine/forecast'
import { applyTerms, coverageIssue, lateTest, shortfallCause, suggestions, termsOf, type Suggestion } from '../engine/scenarios'
import type { Status } from '../engine/status'
import { formToJob } from '../app/jobForm'
import { useNav, type Scenario } from '../app/navigator'
import { useScenario } from '../app/scenario'
import { newId, useStore } from '../app/store'
import { Button } from '../components/Button'
import { Figure, InfoButton, TitleBlock } from '../components/Bits'
import { Chart, ChartLegend } from '../components/Chart'
import { TaskHeader } from '../components/Header'
import { Block, Card, Divider, Screen } from '../components/Screen'
import { TabBar } from '../components/TabBar'
import { Sheet, SheetActions, SheetText } from '../components/Sheet'
import { Tag } from '../components/Tag'
import { HoldFundsSheet, MarkActiveSheet, ReleaseHoldSheet } from '../sheets/HoldSheets'
import { DiscardJobSheet, UnsavedSheet } from '../sheets/UnsavedSheet'
import styles from './Result.module.css'

/** One status heading per state; the numbers below carry the detail. */
const HEADLINE: Record<Status, string> = {
  ok: 'Projected above your reserve',
  caution: 'Projected below your reserve',
  short: 'Projected cash shortfall',
}

export const ASSUMPTIONS =
  'Sample forecast as of Nov 30, 2026, through Feb 28, 2027. Assumes payments arrive on time and costs don’t change. Weekly totals can hide a shortfall within a week.'

/** Keep a date like "Dec 21" on one line. */
const keep = (text: string) => text.replace(/ /g, '\u00a0')

export function suggestionTitle(s: Suggestion, originalStart: string): string {
  switch (s.kind) {
    case 'progress':
      return `Try the progress payment in the week of ${keep(shortDate(jobWeekDate(s.terms.start, s.terms.progressWeek)))}`
    case 'deposit':
      return `Try a ${s.terms.deposit}% deposit`
    case 'start':
      return `Try starting ${keep(shortDate(s.terms.start))} instead of ${keep(shortDate(originalStart))}`
  }
}

/** What else changes with a suggestion, so the tradeoff is visible ("$16,800 upfront instead of $9,600 …"). */
function suggestionDetail(s: Suggestion, job: Job): string {
  const next = applyTerms(job, s.terms)
  if (s.kind === 'deposit') {
    const amounts = paymentAmounts(job.contract, job.payments)
    const nextAmounts = paymentAmounts(next.contract, next.payments)
    const i = job.payments.findIndex((p) => p.id === 'deposit')
    const others = next.payments
      .map((p, k) => (p.id === 'deposit' || p.percent === job.payments[k].percent ? null : `${p.name.toLowerCase()} ${p.percent}%`))
      .filter(Boolean)
    return `${money(nextAmounts[i])} upfront instead of ${money(amounts[i])}${others.length ? `; ${others.join(', ')}` : ''}.`
  }
  if (s.kind === 'progress') return `Job week ${s.terms.progressWeek} instead of week ${termsOf(job).progressWeek}.`
  return 'Costs and payments move with the start.'
}

/**
 * Result of a check: 03 short on cash, 03c below reserve, 03b within reserve.
 * With a projectId it reopens a saved project (03d).
 */
export function Result({ projectId }: { projectId?: string }) {
  const { state, dispatch } = useStore()
  const nav = useNav()
  const scenario: Scenario = useMemo(() => (projectId ? { kind: 'project', id: projectId } : { kind: 'flow' }), [projectId])
  const resolved = useScenario(scenario)
  const [sheet, setSheet] = useState<'markActive' | 'release' | 'hold' | 'unsaved' | 'confirmDiscard' | 'discussNote' | null>(null)
  const ideas = useMemo(
    () => (resolved?.job && resolved.result.summary.status === 'short' ? suggestions(resolved.business, resolved.job) : []),
    [resolved],
  )
  if (!resolved) return null

  const { job, name, result, without, view } = resolved
  const s = result.summary
  const saved = !!projectId
  const status = s.status
  const background = status === 'short' ? 'risk' : status === 'caution' ? 'caution' : 'teal'
  const lineSuffix = saved && view ? ` · ${view.active ? 'Active' : 'Assessed'}` : ''

  // Closing a new check that is not saved yet asks first (save to Projects or discard).
  const close = () => {
    if (saved) return nav.pop()
    setSheet('unsaved')
  }
  const discard = () => {
    setSheet(null)
    nav.reset(nav.stack[0])
    dispatch({ type: 'discardFlow' })
  }

  // A saved project's details are a drill-down inside the Projects tab: back arrow and tab bar.
  // The new-job flow is a modal task: close button, no tab bar.
  const tabBar = saved ? <TabBar active="projects" onSelect={(tab) => nav.reset({ name: tab })} /> : undefined

  const explore = () => {
    if (saved && projectId) dispatch({ type: 'openSaved', id: projectId })
    nav.push({ name: 'adjust' })
  }

  const saveToProjects = () => {
    if (!state.flow) return
    const id = state.flow.projectId && state.projects.find((p) => p.id === state.flow!.projectId)?.kind === 'assessment'
      ? state.flow.projectId
      : newId()
    const savedJob = formToJob(state.flow.form)
    // A resumed draft becomes this assessment.
    if (state.flow.projectId && state.flow.projectId !== id) dispatch({ type: 'deleteProject', id: state.flow.projectId })
    dispatch({ type: 'saveAssessment', id, job: savedJob })
    nav.reset({ name: 'projects', openId: id, savedName: savedJob.name })
  }

  const weekly = () => nav.push({ name: 'weekly', scenario })
  const reserve = resolved.business.reserve
  // A job whose money falls outside the forecast cannot be judged; never show it as fine.
  const uncovered = !!job && (result.outside.in > 0 || result.outside.out > 0)
  const late = job && !uncovered ? lateTest(resolved.business, job)[1] : null
  const cause = job && status !== 'ok' ? shortfallCause(job) : null
  const risky = status !== 'ok'

  // Reviewing terms leads when cash is tight; saving or adding to the forecast leads when it is not.
  const actions = (() => {
    const compare = job && (
      <Button variant={risky ? 'primary' : 'sheetSecondary'} onClick={explore}>
        Compare terms
      </Button>
    )
    if (!saved) {
      const save = (
        <Button variant={risky ? 'sheetSecondary' : 'primary'} onClick={saveToProjects}>
          Save assessment
        </Button>
      )
      return risky ? [compare, save] : [save, compare]
    }
    if (!view) return []
    if (!view.active) {
      const add = (
        <Button variant={risky ? 'sheetSecondary' : 'primary'} onClick={() => setSheet('markActive')}>
          Add to forecast
        </Button>
      )
      return risky ? [compare, add] : [add, compare]
    }
    if (view.hold) return [<Button key="release" onClick={() => setSheet('release')}>Release hold</Button>]
    if (view.holdPlan) return [<Button key="hold" onClick={() => setSheet('hold')}>Hold funds</Button>]
    return []
  })()

  const resultHeader = (
    <div className={styles.resultHeader}>
      <h1 className={styles.headline}>{uncovered ? 'Outside the sample forecast' : HEADLINE[status]}</h1>
      <p className={styles.jobLine}>
        {name}
        {lineSuffix}
      </p>
    </div>
  )

  const unsavedSheet = !saved && (
    <>
      <UnsavedSheet
        open={sheet === 'unsaved'}
        title="Save this check?"
        text={`${name} isn’t saved yet. If you close now, this check will be lost.`}
        saveLabel="Save assessment"
        discardLabel="Discard"
        onSave={() => {
          setSheet(null)
          saveToProjects()
        }}
        onDiscard={() => setSheet('confirmDiscard')}
        onClose={() => setSheet(null)}
      />
      <DiscardJobSheet open={sheet === 'confirmDiscard'} name={name} onDiscard={discard} onClose={() => setSheet(null)} />
    </>
  )

  const sheets = view && (
    <>
      <MarkActiveSheet
        open={sheet === 'markActive'}
        name={name}
        plan={view.holdPlan}
        summary={s}
        reserve={resolved.business.reserve}
        onClose={() => setSheet(null)}
        onConfirm={(withHold) => {
          dispatch({ type: 'markActive', id: view.project.id, hold: withHold ? view.holdPlan : null })
          setSheet(null)
          nav.reset({ name: 'projects', openId: view.project.id })
        }}
      />
      <ReleaseHoldSheet
        open={sheet === 'release'}
        name={name}
        hold={view.hold}
        onClose={() => setSheet(null)}
        onConfirm={() => {
          dispatch({ type: 'setHold', id: view.project.id, hold: null })
          setSheet(null)
        }}
      />
      <HoldFundsSheet
        open={sheet === 'hold'}
        name={name}
        plan={view.holdPlan}
        onClose={() => setSheet(null)}
        onConfirm={() => {
          dispatch({ type: 'setHold', id: view.project.id, hold: view.holdPlan })
          setSheet(null)
        }}
      />
    </>
  )

  return (
    <Screen background={background} gap={16} label={`${HEADLINE[status]}: ${name}`} tabBar={saved} overlay={tabBar}>
      <TaskHeader kind={saved ? 'back' : 'close'} onPress={close} />
      {resultHeader}

      {uncovered ? (
        <Block>
          <Card gap={12}>
            <p className={styles.cause}>
              {coverageIssue(job!) ?? 'Part of this job falls outside the sample forecast.'} Its costs and payments
              can’t be counted, so this check can’t say whether the job fits.
            </p>
          </Card>
        </Block>
      ) : (
        <>
          <Block>
            <Card gap={16}>
              <div className={styles.result}>
                <div className={styles.statusRow}>
                  <Tag status={status} className={styles.tagIn} />
                  <Button variant="secondary" onClick={weekly}>
                    View weekly breakdown
                  </Button>
                </div>
                <div className={styles.headroom}>
                  <Figure value={s.lowest.closing} animate />
                  <p className={styles.caption}>
                    Lowest projected balance ·{' '}
                  <span className="nowrap">
                    week of <strong>{shortDate(s.lowest.date)}</strong>
                  </span>
                  </p>
                </div>
                <p className={styles.gap}>
                  <strong>
                    {money(Math.abs(s.headroom))} {s.headroom >= 0 ? 'above' : 'below'}
                  </strong>{' '}
                  your {money(reserve)} reserve
                  {s.weeksBelowReserve > 0 && (
                    <>
                      <br />
                      {/* Weeks below $0 are also below the reserve; both counts are out of 13. */}
                      <span className="nowrap">{s.weeksBelowReserve} of 13 weeks below reserve</span>
                      {s.weeksBelowZero > 0 && <span className="nowrap">, {s.weeksBelowZero} below $0</span>}
                    </>
                  )}
                </p>
              </div>
              {cause && (
                <p className={styles.cause}>
                  <strong>{money(cause.costsBefore)}</strong> of job costs go out before the first progress payment,
                  week of <strong className="nowrap">{shortDate(cause.date)}</strong>.
                </p>
              )}
              {late && (
                <>
                  <Divider />
                  <div className={styles.lateRow}>
                    <div className={styles.lateText}>
                      <p className={styles.lateName}>If paid 1 week late</p>
                      <p className={styles.lateResult}>
                        Lowest {money(late.result.lowest.closing)} ·{' '}
                        <span className="nowrap">week of {shortDate(late.result.lowest.date)}</span>
                      </p>
                    </div>
                    <Tag status={late.result.status} />
                  </div>
                </>
              )}
            </Card>
          </Block>

          <Block>
            <Card gap={12}>
              <h2 className={styles.chartTitle}>Whole-business cash</h2>
              <ChartLegend />
              <Chart
                variant="result"
                points={result.weeks}
                without={without.weeks.map((w) => w.closing)}
                reserve={reserve}
                height={200}
                label={`Whole-business cash with this job. Lowest ${money(s.lowest.closing)} in the week of ${shortDate(s.lowest.date)}.`}
              />
              <p className={styles.footnote}>{ASSUMPTIONS}</p>
            </Card>
          </Block>

          {job && status === 'short' && (
            <Block>
              <Card>
                <TitleBlock
                  title="Changes to discuss"
                  info={
                    <InfoButton glyph="!" label="Before you suggest these" onClick={() => setSheet('discussNote')} />
                  }
                />
                {ideas.length === 0 ? (
                  <p className={styles.footnote}>
                    No single change keeps cash above your reserve. Compare terms to try a combination.
                  </p>
                ) : (
                  ideas.map((idea) => {
                    const title = suggestionTitle(idea, job.start)
                    return (
                      <div key={idea.kind} className={styles.suggestion}>
                        <div className={styles.suggestionText}>
                          <p className={styles.suggestionTitle}>{title}</p>
                          <p className={styles.suggestionResult}>
                            {suggestionDetail(idea, job)} Lowest becomes {money(idea.result.lowest.closing)}.
                          </p>
                        </div>
                        <Button
                          variant="secondary"
                          aria-label={title}
                          onClick={() => {
                            if (saved && projectId) dispatch({ type: 'openSaved', id: projectId })
                            dispatch({ type: 'setTerms', terms: idea.terms })
                            nav.push({ name: 'adjust' })
                          }}
                        >
                          Try
                        </Button>
                      </div>
                    )
                  })
                )}
              </Card>
            </Block>
          )}
        </>
      )}

      {actions.length > 0 && (
        <Block className={styles.actions}>
          {actions.map((a, i) => (
            <Fragment key={i}>{a}</Fragment>
          ))}
        </Block>
      )}
      <Sheet open={sheet === 'discussNote'} onClose={() => setSheet(null)} title="Before you suggest these">
        <SheetText>
          These are scenarios to discuss with your customer, not agreed terms. Deposit and progress-payment rules
          vary by state; this check can’t confirm them.
        </SheetText>
        <SheetActions>
          <Button onClick={() => setSheet(null)}>Got it</Button>
        </SheetActions>
      </Sheet>
      {sheets}
      {unsavedSheet}
    </Screen>
  )
}
