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
  | { kind: 'deleteDraft'; id: string }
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
  // Cards start collapsed: name, amount and risk tag. Tapping one shows its facts and actions.
  // A project just saved from a check opens on arrival.
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set(openId ? [openId] : []))
  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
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
                        open={expanded.has(v.project.id)}
                        onToggle={() => toggle(v.project.id)}
                        onDetails={() => {
                          if (v.project.kind === 'draft') {
                            dispatch({ type: 'resumeDraft', id: v.project.id })
                            const step = v.project.step
                            nav.push({ name: step === 1 ? 'job' : step === 2 ? 'costs' : 'payments' })
                            return
                          }
                          nav.push({ name: 'result', projectId: v.project.id })
                        }}
                        onMarkActive={() => show({ kind: 'markActive', id: v.project.id })}
                        onMore={() => show({ kind: 'actions', id: v.project.id })}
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
          {target?.draft ? (
            <Button onClick={() => show({ kind: 'deleteDraft', id: target.project.id })}>Delete draft</Button>
          ) : target && !target.active ? (
            <Button
              onClick={() => {
                close()
                dispatch({ type: 'openSaved', id: target.project.id })
                nav.push({ name: 'adjust' })
              }}
            >
              Explore different terms
            </Button>
          ) : target?.hold ? (
            <Button onClick={() => show({ kind: 'release', id: target.project.id })}>Release hold</Button>
          ) : target?.holdPlan ? (
            <Button onClick={() => show({ kind: 'hold', id: target.project.id })}>Hold funds</Button>
          ) : null}
          <Button variant="sheetSecondary" onClick={close}>
            Cancel
          </Button>
        </SheetActions>
      </Sheet>
      <Sheet open={sheet?.kind === 'deleteDraft'} onClose={close} title="Delete this draft?">
        <SheetText>{target?.name ?? 'This draft'} will be removed from Projects. This can’t be undone.</SheetText>
        <SheetActions>
          <Button onClick={close}>Keep draft</Button>
          <Button
            variant="sheetSecondary"
            onClick={() => {
              if (target) dispatch({ type: 'deleteProject', id: target.project.id })
              close()
            }}
          >
            Delete draft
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
 * One project card. Collapsed, it shows the name, the contract amount (the anchor) and the risk tag.
 * Tapping it reveals the lifecycle and low point, the two cash facts in one soft panel, and the
 * actions. All cards are white; the risk status lives in the tag. Secondary actions sit behind ⋯.
 */
function ProjectCard({
  view,
  open,
  onToggle,
  onDetails,
  onMarkActive,
  onMore,
}: {
  view: ProjectView
  open: boolean
  onToggle: () => void
  onDetails: () => void
  onMarkActive: () => void
  onMore: () => void
}) {
  const { project, status, assessment, active, hold } = view
  const s = assessment?.summary
  const draft = view.draft && project.kind === 'draft' ? project : null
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

  if (draft) {
    // A draft has no result yet: tapping it continues where it was left.
    return (
      <li className={styles.card}>
        <button type="button" className={styles.summary} onClick={onDetails}>
          <span className={styles.name}>{view.name}</span>
          <span className={styles.draftRow}>
            <span className={styles.lifecycle}>Draft · Step {draft.step} of 3</span>
            <span className={styles.continue}>
              Continue
              <Chevron />
            </span>
          </span>
        </button>
        <MoreButton name={view.name} onClick={onMore} />
      </li>
    )
  }

  return (
    <li className={styles.card}>
      <button type="button" className={styles.summary} onClick={onToggle} aria-expanded={open}>
        <span className={styles.name}>{view.name}</span>
        <span className={styles.amountRow}>
          <span className={styles.amountText}>
            <span className={styles.amount}>{money(view.contract ?? 0)}</span>
            <span className={styles.amountUnit}>contract</span>
          </span>
          {status && <Tag status={status} />}
        </span>
      </button>
      <MoreButton name={view.name} onClick={onMore} />

      {open && (
        <div className={styles.details}>
          {s && (
            <p className={styles.lifecycle}>
              {active ? 'Active' : 'Assessed'} · Lowest {money(s.lowest.closing)} · {shortDate(s.lowest.date)}
            </p>
          )}
          {facts.length > 0 && (
            <dl className={styles.facts}>
              {facts.map(([label, value]) => (
                <div key={label} className={styles.fact}>
                  <dt className={styles.factLabel}>{label}</dt>
                  <dd className={styles.factValue}>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className={styles.actions}>
            <button type="button" className={styles.link} onClick={onDetails}>
              View details
              <Chevron />
            </button>
            {!active && (
              <Button variant="outline" className={styles.pill} onClick={onMarkActive}>
                Mark as active
              </Button>
            )}
          </div>
        </div>
      )}
    </li>
  )
}

/** ⋯ secondary actions for one project. */
function MoreButton({ name, onClick }: { name: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.more} onClick={onClick} aria-label={`More actions for ${name}`}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="4" cy="9" r="1.5" fill="currentColor" />
        <circle cx="9" cy="9" r="1.5" fill="currentColor" />
        <circle cx="14" cy="9" r="1.5" fill="currentColor" />
      </svg>
    </button>
  )
}

function Chevron() {
  return (
    <svg width="7" height="12" viewBox="0 0 7 12" aria-hidden="true" className={styles.chevron}>
      <path d="M1 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
