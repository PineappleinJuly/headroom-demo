import { useMemo, useState } from 'react'
import { shortDate } from '../engine/dates'
import { money } from '../engine/format'
import { useNav } from '../app/navigator'
import { sortProjects, viewProject, type ProjectView } from '../app/projectView'
import { useStore } from '../app/store'
import { Button } from '../components/Button'
import { DetailRow, Details } from '../components/Bits'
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
  | { kind: 'demo' }
  | { kind: 'connect' }
  | null

/** 05 · Projects: one list of drafts, saved assessments and active jobs. */
export function Projects({ openId, savedName }: { openId?: string; savedName?: string }) {
  const { state, dispatch, derived } = useStore()
  const nav = useNav()
  const views = useMemo(
    () => sortProjects(state.projects.map((p) => viewProject(p, derived))),
    [state.projects, derived],
  )
  // Open the newest assessment by default (or the newest job checked in Headroom).
  const firstAssessed =
    views.find((v) => !v.draft && !v.active)?.project.id ??
    views.find((v) => v.project.kind === 'assessment')?.project.id ??
    null
  const [open, setOpen] = useState<string | null>(openId ?? firstAssessed)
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
                      <ProjectRow
                        key={v.project.id}
                        view={v}
                        open={open === v.project.id}
                        onToggle={() => {
                          if (v.project.kind === 'draft') {
                            dispatch({ type: 'resumeDraft', id: v.project.id })
                            const step = v.project.step
                            nav.push({ name: step === 1 ? 'job' : step === 2 ? 'costs' : 'payments' })
                            return
                          }
                          setOpen(open === v.project.id ? null : v.project.id)
                        }}
                        onDetails={() => nav.push({ name: 'result', projectId: v.project.id })}
                        onMarkActive={() => show({ kind: 'markActive', id: v.project.id })}
                        onRelease={() => show({ kind: 'release', id: v.project.id })}
                        onHold={() => show({ kind: 'hold', id: v.project.id })}
                      />
                    ))}
                  </ul>
                </section>
              ))}
          </div>
        )}
      </Block>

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
          setOpen(target.project.id)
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

function ProjectRow({
  view,
  open,
  onToggle,
  onDetails,
  onMarkActive,
  onRelease,
  onHold,
}: {
  view: ProjectView
  open: boolean
  onToggle: () => void
  onDetails: () => void
  onMarkActive: () => void
  onRelease: () => void
  onHold: () => void
}) {
  const { project, status, assessment, active, hold } = view
  const s = assessment?.summary
  const expanded = open && !view.draft
  // Only the exceptions are tinted; within-reserve rows stay on the white card. The tag carries the words.
  const tinted = status === 'caution' || status === 'short'

  return (
    <li
      className={`${styles.row} ${tinted ? `${styles.tinted} ${styles[`tint_${status}`]}` : ''}`}
      onClick={(e) => {
        // Tapping anywhere on the row toggles it, except its action buttons.
        const button = (e.target as HTMLElement).closest('button')
        if (button && !button.hasAttribute('data-row-header')) return
        onToggle()
      }}
    >
      <button
        type="button"
        data-row-header
        className={styles.cardHeader}
        aria-expanded={view.draft ? undefined : expanded}
      >
        <span className={styles.rowText}>
          <span className={styles.name}>{view.name}</span>
          <span className={styles.sub}>
            <strong>{view.draft ? 'Draft' : active ? 'Active' : 'Assessed'}</strong>
            <span className={styles.subMuted}>
              {view.draft && project.kind === 'draft'
                ? ` · Step ${project.step} of 3`
                : ` · ${money(view.contract ?? 0)} contract`}
            </span>
          </span>
        </span>
        {status && !view.draft && <Tag status={status} onTint={tinted} />}
      </button>

      {expanded && s && (
        <div className={styles.expanded}>
          <Details>
            <DetailRow
              label="Lowest closing balance"
              value={`${money(s.lowest.closing)} · ${shortDate(s.lowest.date)}`}
            />
            {active ? (
              <DetailRow
                label="Held in Relay"
                value={hold ? `${money(hold.amount)} · ${shortDate(hold.date)}` : 'None'}
              />
            ) : (
              <DetailRow
                label={s.headroom >= 0 ? 'Above your reserve' : 'Below your reserve'}
                value={money(Math.abs(s.headroom))}
              />
            )}
            <DetailRow label="In Home overview" value={active ? 'Yes' : 'Not yet'} />
          </Details>
          <div className={styles.actions}>
            <Button variant={tinted ? 'secondaryWhite' : 'secondary'} onClick={onDetails}>
              View details
            </Button>
            {!active ? (
              <Button variant="outline" onClick={onMarkActive}>
                Mark as active
              </Button>
            ) : hold ? (
              <Button variant="outline" onClick={onRelease}>
                Release hold
              </Button>
            ) : view.holdPlan ? (
              <Button variant="outline" onClick={onHold}>
                Hold funds
              </Button>
            ) : null}
          </div>
        </div>
      )}
    </li>
  )
}
