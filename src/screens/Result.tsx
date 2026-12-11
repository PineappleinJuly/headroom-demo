import { useMemo, useState } from 'react'
import { jobWeekDate, shortDate } from '../engine/dates'
import { money } from '../engine/format'
import { shortfallCause, suggestions, type Suggestion } from '../engine/scenarios'
import { STATUS_LABEL } from '../engine/status'
import { formToJob } from '../app/jobForm'
import { useNav, type Scenario } from '../app/navigator'
import { useScenario } from '../app/scenario'
import { newId, useStore } from '../app/store'
import { Button } from '../components/Button'
import { CardTitle, DetailRow, Details, Figure } from '../components/Bits'
import { Chart, ChartLegend } from '../components/Chart'
import { TaskHeader } from '../components/Header'
import { Block, Card, Divider, Screen } from '../components/Screen'
import { TabBar } from '../components/TabBar'
import { Tag } from '../components/Tag'
import { HoldFundsSheet, MarkActiveSheet, ReleaseHoldSheet } from '../sheets/HoldSheets'
import { DiscardJobSheet, UnsavedSheet } from '../sheets/UnsavedSheet'
import styles from './Result.module.css'

/** Keep a date like "Dec 21" on one line. */
const keep = (text: string) => text.replace(/ /g, '\u00a0')

export function suggestionTitle(s: Suggestion, originalStart: string, originalDeposit: number): string {
  switch (s.kind) {
    case 'progress':
      return `Move the progress payment to ${keep(shortDate(jobWeekDate(s.terms.start, s.terms.progressWeek)))} (job week ${s.terms.progressWeek})`
    case 'deposit':
      return `Ask for a ${s.terms.deposit}% deposit instead of ${originalDeposit}%`
    case 'start':
      return `Start ${keep(shortDate(s.terms.start))} instead of ${keep(shortDate(originalStart))}`
  }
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
  const [sheet, setSheet] = useState<'markActive' | 'release' | 'hold' | 'unsaved' | 'confirmDiscard' | null>(null)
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

  const primary = (() => {
    if (!saved) {
      return status === 'short' ? (
        <Button onClick={explore}>Explore different terms</Button>
      ) : (
        <Button onClick={saveToProjects}>Save to Projects</Button>
      )
    }
    if (!view) return null
    if (!view.active) {
      return status === 'short' ? (
        <Button onClick={explore}>Explore different terms</Button>
      ) : (
        <Button onClick={() => setSheet('markActive')}>Mark as active</Button>
      )
    }
    if (view.hold) return <Button onClick={() => setSheet('release')}>Release hold</Button>
    if (view.holdPlan) return <Button onClick={() => setSheet('hold')}>Hold funds</Button>
    return null
  })()

  const headline =
    status === 'short' ? (
      <h1 className={styles.headline}>
        There’s a<span className={styles.line2}>cash gap.</span>
      </h1>
    ) : status === 'caution' ? (
      <h1 className={styles.headline}>It gets tight.</h1>
    ) : (
      <h1 className={styles.headline}>
        You have<span className={styles.line2}>headroom.</span>
      </h1>
    )

  const resultHeader = (
    <div className={status === 'short' ? styles.resultHeaderShort : styles.resultHeader}>
      {headline}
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
        saveLabel="Save to Projects"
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

  if (status === 'short') {
    const cause = job ? shortfallCause(job) : null
    return (
      <Screen background={background} gap={24} label={`${STATUS_LABEL[status]}: ${name}`} tabBar={saved} overlay={tabBar}>
        <TaskHeader kind={saved ? 'back' : 'close'} onPress={close} />
        {resultHeader}
        <Block>
          <Card>
            <div className={styles.result}>
              <div className={styles.statusRow}>
                <Tag status={status} className={styles.tagIn} />
                <Button variant="secondary" onClick={weekly}>
                  Weekly calculations
                </Button>
              </div>
              <div className={styles.headroom}>
                <Figure value={s.lowest.closing} animate />
                <p className={styles.caption}>
                  at the lowest point{'\u00a0·\u00a0'}<strong className="nowrap">{shortDate(s.lowest.date)}</strong>
                </p>
              </div>
            </div>
            <p className={styles.cause}>
              {cause ? (
                <>
                  <strong>{money(cause.costsBefore)}</strong> of costs go out before your first progress payment
                  arrives on <strong className="nowrap">{shortDate(cause.date)}</strong>.
                </>
              ) : (
                <>
                  Costs leave the bank before customer payments arrive. Cash runs out on{' '}
                  <strong className="nowrap">{shortDate(s.lowest.date)}</strong>.
                </>
              )}
            </p>
            <Divider />
            <Details>
              <DetailRow label="Minimum reserve" value={money(resolved.business.reserve)} />
              <DetailRow label="Weeks below reserve" value={`${s.weeksBelowReserve} of 13`} />
              <DetailRow label="Weeks below zero" value={`${s.weeksBelowZero} of 13`} />
            </Details>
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
              reserve={resolved.business.reserve}
              height={200}
              label={`Whole-business cash with this job. Lowest ${money(s.lowest.closing)} on ${shortDate(s.lowest.date)}.`}
            />
            <p className={styles.footnote}>Estimate only. Assumes on-time receipts and unchanged costs.</p>
          </Card>
        </Block>

        {job && (
          <Block>
            <Card>
              <CardTitle>What would help</CardTitle>
              {ideas.length === 0 ? (
                <p className={styles.footnote}>
                  No single change keeps cash above your reserve. Explore different terms to try a combination.
                </p>
              ) : (
                ideas.map((idea) => (
                  <div key={idea.kind} className={styles.suggestion}>
                    <div className={styles.suggestionText}>
                      <p className={styles.suggestionTitle}>
                        {suggestionTitle(idea, job.start, idea.kind === 'deposit' ? (job.payments.find((p) => p.id === 'deposit')?.percent ?? 0) : 0)}
                      </p>
                      <p className={styles.suggestionResult}>
                        Lowest balance becomes {money(idea.result.lowest.closing)} · {STATUS_LABEL[idea.result.status]}
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      aria-label={`Try: ${suggestionTitle(idea, job.start, 0)}`}
                      onClick={() => {
                        if (saved && projectId) dispatch({ type: 'openSaved', id: projectId })
                        dispatch({ type: 'setTerms', terms: idea.terms })
                        nav.push({ name: 'adjust' })
                      }}
                    >
                      Try
                    </Button>
                  </div>
                ))
              )}
            </Card>
          </Block>
        )}

        <Block>{primary}</Block>
        {sheets}
        {unsavedSheet}
      </Screen>
    )
  }

  return (
    <Screen background={background} gap={16} label={`${STATUS_LABEL[status]}: ${name}`} tabBar={saved} overlay={tabBar}>
      <TaskHeader kind={saved ? 'back' : 'close'} onPress={close} />
      {resultHeader}
      <Block>
        <Card>
          <div className={styles.result}>
            <div className={styles.statusRow}>
              <Tag status={status} className={styles.tagIn} />
              <Button variant="secondary" onClick={weekly}>
                Weekly calculations
              </Button>
            </div>
            <div className={styles.headroom}>
              <Figure value={Math.abs(s.headroom)} animate />
              <p className={styles.caption}>
                {s.headroom >= 0 ? 'above' : 'below'} your reserve at the lowest point
              </p>
            </div>
          </div>
          <Divider />
          <Details>
            <DetailRow label="Lowest closing balance" value={`${money(s.lowest.closing)} · ${shortDate(s.lowest.date)}`} />
            <DetailRow label="Minimum reserve" value={money(resolved.business.reserve)} />
            <DetailRow label="Weeks below reserve" value={`${s.weeksBelowReserve} of 13`} />
            {status === 'caution' && <DetailRow label="Weeks below zero" value={`${s.weeksBelowZero} of 13`} />}
          </Details>
          {job && (
            <div>
              <Button variant="secondary" onClick={explore}>
                Explore different terms
              </Button>
            </div>
          )}
        </Card>
      </Block>
      <Block className={styles.primaryGap}>{primary}</Block>
      {sheets}
      {unsavedSheet}
    </Screen>
  )
}
