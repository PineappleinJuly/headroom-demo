import { useMemo, useState } from 'react'
import { shortDate } from '../engine/dates'
import { money } from '../engine/format'
import { useNav } from '../app/navigator'
import { sortProjects, viewProject, type ProjectView } from '../app/projectView'
import { useStore } from '../app/store'
import { Button } from '../components/Button'
import { AppHeader } from '../components/Header'
import { Block, Card, Screen } from '../components/Screen'
import { Sheet, SheetActions, SheetText } from '../components/Sheet'
import { TabBar } from '../components/TabBar'
import { Tag } from '../components/Tag'
import { ConnectFirstSheet, DemoSheet } from '../sheets/AppSheets'
import { HoldFundsSheet, MarkActiveSheet, ReleaseHoldSheet } from '../sheets/HoldSheets'
import styles from './Projects.module.css'

type SheetState =
  | { kind: 'saved'; name: string }
  | { kind: 'markActive'; id: string }
  | { kind: 'release'; id: string }
  | { kind: 'hold'; id: string }
  | { kind: 'actions'; id: string }
  | { kind: 'demo' }
  | { kind: 'connect' }
  | null

/** 05 · Projects: one list of drafts, saved assessments and active jobs. */
export function Projects({ savedName }: { openId?: string; savedName?: string }) {
  const { state, dispatch, derived } = useStore()
  const nav = useNav()
  const views = useMemo(
    () => sortProjects(state.projects.map((p) => viewProject(p, derived))),
    [state.projects, derived],
  )
  const [sheet, setSheet] = useState<SheetState>(savedName ? { kind: 'saved', name: savedName } : null)
  const [lastSheet, setLastSheet] = useState<SheetState>(sheet)
  const show = (s: SheetState) => {
    setSheet(s)
    if (s) setLastSheet(s)
  }
  const close = () => setSheet(null)
  const byId = (id: string) => views.find((v) => v.project.id === id)

  const addJob = () => {
    if (!state.connected) return show({ kind: 'connect' })
    dispatch({ type: 'startFlow' })
    nav.push({ name: 'job' })
  }

  const target = lastSheet && 'id' in lastSheet ? byId(lastSheet.id) : undefined

  return (
    <Screen
      gap={16}
      tabBar
      label="Projects"
      overlay={<TabBar active="projects" onSelect={(tab) => tab === 'home' && nav.reset({ name: 'home' })} />}
    >
      <AppHeader onAvatar={() => show({ kind: 'demo' })} onAddJob={addJob} />
      <Block>
        {views.length === 0 ? (
          <Card gap={12}>
            <h2 className={styles.emptyTitle}>No projects yet</h2>
            <p className={styles.emptyText}>
              Check a new job against your cash before you commit. Saved assessments and active jobs appear here.
            </p>
            <div>
              <Button variant="outline" onClick={addJob}>
                Add a new job
              </Button>
            </div>
          </Card>
        ) : (
          <div className={styles.groups}>
            {(
              [
                ['Drafts', views.filter((v) => v.draft)],
                ['Assessments', views.filter((v) => !v.draft && !v.active)],
                ['Active jobs', views.filter((v) => v.active)],
              ] as const
            )
              .filter(([, list]) => list.length > 0)
              .map(([title, list]) => (
                <section key={title} className={styles.group} aria-label={title}>
                  <div className={styles.groupHeader}>
                    <h2 className={styles.groupTitle}>{title}</h2>
                    <span className={styles.groupCount}>{list.length}</span>
                  </div>
                  <ul className={styles.list}>
                    {list.map((v) => (
                      <ProjectCard
                        key={v.project.id}
                        view={v}
                        onOpen={() => {
                          if (v.project.kind === 'draft') {
                            dispatch({ type: 'resumeDraft', id: v.project.id })
                            const step = v.project.step
                            nav.push({ name: step === 1 ? 'job' : step === 2 ? 'costs' : 'payments' })
                            return
                          }
                          nav.push({ name: 'result', projectId: v.project.id })
                        }}
                        onActions={() => show({ kind: 'actions', id: v.project.id })}
                      />
                    ))}
                  </ul>
                </section>
              ))}
          </div>
        )}
      </Block>

      <Sheet open={sheet?.kind === 'actions'} onClose={close} title={target?.name ?? ''}>
        <SheetActions>
          {target && !target.active ? (
            <Button onClick={() => show({ kind: 'markActive', id: target.project.id })}>Mark as active</Button>
          ) : target?.hold ? (
            <Button onClick={() => show({ kind: 'release', id: target.project.id })}>Release hold</Button>
          ) : target?.holdPlan ? (
            <Button onClick={() => show({ kind: 'hold', id: target.project.id })}>Hold funds</Button>
          ) : null}
          <Button
            variant="sheetSecondary"
            onClick={() => {
              close()
              if (target) nav.push({ name: 'result', projectId: target.project.id })
            }}
          >
            View details
          </Button>
        </SheetActions>
      </Sheet>
      <Sheet open={sheet?.kind === 'saved'} onClose={close} title="Saved to Projects">
        <SheetText>
          {lastSheet?.kind === 'saved' ? lastSheet.name : ''} is saved as an assessment. It is not counted in your Home
          overview until you mark it as active.
        </SheetText>
        <SheetActions>
          <Button onClick={close}>Got it</Button>
        </SheetActions>
      </Sheet>
      <MarkActiveSheet
        open={sheet?.kind === 'markActive'}
        name={target?.name ?? ''}
        plan={target?.holdPlan ?? null}
        summary={target?.assessment?.summary}
        reserve={derived.business.reserve}
        onClose={close}
        onConfirm={(withHold) => {
          if (!target) return
          dispatch({ type: 'markActive', id: target.project.id, hold: withHold ? target.holdPlan : null })
          close()
        }}
      />
      <ReleaseHoldSheet
        open={sheet?.kind === 'release'}
        name={target?.name ?? ''}
        hold={target?.hold ?? null}
        onClose={close}
        onConfirm={() => {
          if (target) dispatch({ type: 'setHold', id: target.project.id, hold: null })
          close()
        }}
      />
      <HoldFundsSheet
        open={sheet?.kind === 'hold'}
        name={target?.name ?? ''}
        plan={target?.holdPlan ?? null}
        onClose={close}
        onConfirm={() => {
          if (target) dispatch({ type: 'setHold', id: target.project.id, hold: target.holdPlan })
          close()
        }}
      />
      <DemoSheet open={sheet?.kind === 'demo'} onClose={close} />
      <ConnectFirstSheet open={sheet?.kind === 'connect'} onClose={close} />
    </Screen>
  )
}

/**
 * One project as a statistic card: name, the contract amount as the headline figure, the status
 * tag with the low point, then two facts. Every card has the same parts, so they line up. Tapping
 * the card opens its details; the ⋯ button opens its actions.
 */
function ProjectCard({
  view,
  onOpen,
  onActions,
}: {
  view: ProjectView
  onOpen: () => void
  onActions: () => void
}) {
  const { project, status, assessment, active, hold } = view
  const s = assessment?.summary
  // Only the exceptions are tinted; within-reserve cards stay white. The tag carries the words.
  const tinted = status === 'caution' || status === 'short'
  const facts: [string, string][] = !s
    ? []
    : [
        [s.headroom >= 0 ? 'Above your reserve' : 'Below your reserve', money(Math.abs(s.headroom))],
        active
          ? ['Held in Relay', hold ? `${money(hold.amount)} · ${shortDate(hold.date)}` : 'None']
          : s.weeksBelowZero > 0
            ? ['Weeks below $0', `${s.weeksBelowZero} of 13`]
            : ['Weeks below reserve', `${s.weeksBelowReserve} of 13`],
      ]

  return (
    <li className={`${styles.card} ${tinted ? styles[`tint_${status}`] : ''}`}>
      <button
        type="button"
        className={styles.cardMain}
        onClick={onOpen}
        aria-label={`${view.name}, ${view.draft ? 'draft' : 'view details'}`}
      >
        <span className={styles.name}>{view.name}</span>
        <span className={styles.amountRow}>
          <span className={styles.amount}>{view.contract != null ? money(view.contract) : '—'}</span>
          <span className={styles.amountUnit}>contract</span>
        </span>
        {view.draft && project.kind === 'draft' ? (
          <span className={styles.lowRow}>
            <span className={styles.draftTag}>Draft</span>
            <span className={styles.lowText}>Step {project.step} of 3 · tap to continue</span>
          </span>
        ) : (
          s &&
          status && (
            <span className={styles.lowRow}>
              <Tag status={status} onTint={tinted} />
              <span className={styles.lowText}>
                Lowest {money(s.lowest.closing)} · {shortDate(s.lowest.date)}
              </span>
            </span>
          )
        )}
        {facts.length > 0 && (
          <span className={styles.facts}>
            {facts.map(([label, value]) => (
              <span key={label} className={styles.fact}>
                <span className={styles.factLabel}>{label}</span>
                <span className={styles.factValue}>{value}</span>
              </span>
            ))}
          </span>
        )}
      </button>
      {!view.draft && (
        <button type="button" className={styles.more} onClick={onActions} aria-label={`Actions for ${view.name}`}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <circle cx="4" cy="9" r="1.6" fill="currentColor" />
            <circle cx="9" cy="9" r="1.6" fill="currentColor" />
            <circle cx="14" cy="9" r="1.6" fill="currentColor" />
          </svg>
        </button>
      )}
    </li>
  )
}
