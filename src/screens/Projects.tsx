import { useEffect, useMemo, useState } from 'react'
import { shortDate } from '../engine/dates'
import { money } from '../engine/format'
import { useNav } from '../app/navigator'
import { sortProjects, viewProject, type ProjectView } from '../app/projectView'
import { useStore } from '../app/store'
import { Button } from '../components/Button'
import { InfoButton, RelayPanel } from '../components/Bits'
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
  | { kind: 'deactivate'; id: string }
  | { kind: 'aboutAssessments' }
  | { kind: 'aboutActive' }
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
  // Cards start collapsed: name, amount and risk tag. One card opens at a time to show its facts
  // and actions; a project just saved from a check opens on arrival.
  const [expanded, setExpanded] = useState<string | null>(openId ?? null)
  const toggle = (id: string) => setExpanded((prev) => (prev === id ? null : id))
  const [sheet, setSheet] = useState<SheetState>(savedName ? { kind: 'saved', name: savedName } : null)
  const [lastSheet, setLastSheet] = useState<SheetState>(sheet)
  // "Saved to Projects" shows once: drop it from the route so coming back from details doesn't repeat it.
  useEffect(() => {
    if (savedName) nav.replace({ name: 'projects', openId }, { animate: false })
  }, [savedName, openId, nav])
  const show = (s: SheetState) => {
    setSheet(s)
    if (s) setLastSheet(s)
  }
  const close = () => setSheet(null)
  const byId = (id: string) => views.find((v) => v.project.id === id)

  const startJob = () => {
    dispatch({ type: 'startFlow' })
    nav.push({ name: 'job' })
  }
  const addJob = () => {
    if (!state.connected) return show({ kind: 'connect' })
    startJob()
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
        <h1 className={styles.pageTitle}>Projects</h1>
      </Block>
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
              // Assessments stays as an empty group (with a way to start one) when there are none.
              .filter(([title, list]) => list.length > 0 || (title === 'Assessments' && !views.some((v) => v.draft)))
              .map(([title, list]) => (
                <section key={title} className={styles.group} aria-label={title}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitleLine}>
                      <h2 className={styles.groupTitle}>{title}</h2>
                      {title !== 'Drafts' && (
                        <InfoButton
                          glyph="!"
                          label={`About ${title.toLowerCase()}`}
                          onClick={() => show({ kind: title === 'Assessments' ? 'aboutAssessments' : 'aboutActive' })}
                        />
                      )}
                    </span>
                    <span className={styles.groupCount}>{list.length}</span>
                  </div>
                  {title === 'Active jobs' && (
                    <p className={styles.groupNote}>
                      Business low point with these jobs:{' '}
                      <strong className="nowrap">{money(derived.home.summary.lowest.closing)}</strong> ·{' '}
                      <span className="nowrap">week of {shortDate(derived.home.summary.lowest.date)}</span>
                    </p>
                  )}
                  {list.length === 0 && (
                    <div className={styles.emptyCard}>
                      <p className={styles.emptyText}>
                        No assessments yet. Check a new job against your cash before you agree to it.
                      </p>
                      <div>
                        <Button variant="outline" onClick={addJob}>
                          Add a new job
                        </Button>
                      </div>
                    </div>
                  )}
                  <ul className={styles.list}>
                    {list.map((v) => (
                      <ProjectCard
                        key={v.project.id}
                        view={v}
                        open={expanded === v.project.id}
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
                        onHold={() => show({ kind: 'hold', id: v.project.id })}
                        onRelease={() => show({ kind: 'release', id: v.project.id })}
                        onMore={
                          // Jobs already under way (from Relay) have no secondary actions here; a draft's
                          // only one, delete, has its own button.
                          v.project.kind === 'preset' || v.draft
                            ? undefined
                            : () => show({ kind: 'actions', id: v.project.id })
                        }
                        onDelete={() => show({ kind: 'deleteDraft', id: v.project.id })}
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
            <Button
              onClick={() => {
                close()
                dispatch({ type: 'openSaved', id: target.project.id })
                nav.push({ name: 'adjust' })
              }}
            >
              Compare terms
            </Button>
          ) : target?.project.kind === 'assessment' ? (
            <Button onClick={() => show({ kind: 'deactivate', id: target.project.id })}>
              Move back to assessments
            </Button>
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
      <Sheet
        open={sheet?.kind === 'deactivate'}
        onClose={close}
        title={`Move ${target?.name ?? 'this job'} back to assessments?`}
      >
        <SheetText>
          It leaves your Home overview and 13-week forecast. Use this if you added it by mistake or the job won’t go
          ahead. You can add it again later.
        </SheetText>
        {target?.hold && (
          <RelayPanel title="Hold in Relay is released">
            The {money(target.hold.amount)} held for {target.hold.costName} becomes available to spend, and your
            available cash on Home rises by the same amount.
          </RelayPanel>
        )}
        <SheetActions>
          <Button onClick={close}>Keep active</Button>
          <Button
            variant="sheetSecondary"
            onClick={() => {
              if (target) dispatch({ type: 'markInactive', id: target.project.id })
              close()
            }}
          >
            Move to assessments
          </Button>
        </SheetActions>
      </Sheet>
      <Sheet open={sheet?.kind === 'aboutAssessments'} onClose={close} title="About assessments">
        <SheetText>
          Assessments are checked, not in your forecast yet. Each one is checked against your active jobs, so it updates
          when you add or remove one.
        </SheetText>
        <SheetActions>
          <Button onClick={close}>Got it</Button>
        </SheetActions>
      </Sheet>
      <Sheet open={sheet?.kind === 'aboutActive'} onClose={close} title="About active jobs">
        <SheetText>
          Active jobs are in your forecast. Their tags show the whole business with all active jobs, not each job
          alone.
        </SheetText>
        <SheetActions>
          <Button onClick={close}>Got it</Button>
        </SheetActions>
      </Sheet>
      <Sheet open={sheet?.kind === 'saved'} onClose={close} title="Saved to Projects">
        <SheetText>
          {lastSheet?.kind === 'saved' ? lastSheet.name : ''} isn’t counted in Home until you add it to your forecast.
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
      <ConnectFirstSheet open={sheet?.kind === 'connect'} onClose={close} onConnected={startJob} />
    </Screen>
  )
}

/**
 * One project card, using progressive disclosure. Collapsed (the default), the header shows the
 * name with a chevron, then the contract amount and the risk tag. Tapping the header opens the
 * card in place, on the same white surface: a hairline, the lowest closing balance as the anchor,
 * the two cash facts in one soft panel, and View details / Add to forecast. ⋯ joins the chevron at
 * the top right while open. The header never moves.
 */
function ProjectCard({
  view,
  open,
  onToggle,
  onDetails,
  onMarkActive,
  onHold,
  onRelease,
  onMore,
  onDelete,
}: {
  view: ProjectView
  open: boolean
  onToggle: () => void
  onDetails: () => void
  onMarkActive: () => void
  onHold: () => void
  onRelease: () => void
  onMore?: () => void
  /** Drafts: delete, after a confirmation. */
  onDelete: () => void
}) {
  const { project, status, assessment, active, hold } = view
  const s = assessment?.summary
  const draft = view.draft && project.kind === 'draft' ? project : null
  const detailsId = `project-${project.id}-details`
  // An active job's own facts: what is held for it and its next cost. Its cash result is the whole
  // business, shown once above the group, so it is not repeated on each row.
  const plan = hold ?? view.holdPlan
  const facts: [string, string][] = !s
    ? []
    : active
      ? [
          ...(plan ? [[capitalize(plan.costName), `${money(plan.amount)} · ${shortDate(plan.date)}`] as [string, string]] : []),
          ['Held in Relay', hold ? money(hold.amount) : 'None'],
        ]
      : [
          [s.headroom >= 0 ? 'Above your reserve' : 'Below your reserve', money(Math.abs(s.headroom))],
          s.weeksBelowZero > 0
            ? ['Weeks below $0', `${s.weeksBelowZero} of 13`]
            : ['Weeks below reserve', `${s.weeksBelowReserve} of 13`],
        ]

  if (draft) {
    // A draft has no result yet: tapping it continues where it was left.
    return (
      <li className={styles.card}>
        <button type="button" className={styles.header} onClick={onDetails}>
          <span className={styles.nameRow}>
            <span className={styles.name}>{view.name}</span>
          </span>
          <span className={styles.draftRow}>
            <span className={styles.draftMeta}>Draft · Step {draft.step} of 3</span>
            <span className={styles.continue}>
              Continue
              <Chevron />
            </span>
          </span>
        </button>
        <DeleteButton name={view.name} onClick={onDelete} />
      </li>
    )
  }

  return (
    <li className={`${styles.card} ${open ? styles.open : ''}`}>
      <div className={styles.headerWrap}>
        <button
          type="button"
          className={styles.header}
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={detailsId}
        >
          <span className={styles.nameRow}>
            <span className={styles.name}>{view.name}</span>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={styles.toggle}>
              <path
                d="M2.5 4.5 6 8l3.5-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className={styles.amountRow}>
            <span className={styles.amountText}>
              <span className={styles.amount}>{money(view.contract ?? 0)}</span>
              <span className={styles.amountUnit}>contract</span>
            </span>
            {status && <Tag status={status} />}
          </span>
        </button>
        {/* ⋯ appears beside the chevron only while open; its own target, outside the header button. */}
        {onMore && <MoreButton name={view.name} onClick={onMore} className={styles.headerMore} hidden={!open} />}
      </div>

      {/* Always rendered so height and opacity can transition; inert while closed. */}
      <div id={detailsId} className={styles.reveal} inert={!open}>
        <div className={styles.revealInner}>
          <div className={styles.details}>
            {s && !active && (
              <div className={styles.low}>
                <span className={styles.lowLabel}>Lowest projected balance</span>
                <span className={styles.lowLine}>
                  <span className={styles.lowValue}>{money(s.lowest.closing)}</span>
                  <span className={styles.lowDate}>week of {shortDate(s.lowest.date)}</span>
                </span>
              </div>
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
              {!active ? (
                <Button variant="outline" className={styles.pill} onClick={onMarkActive}>
                  Add to forecast
                </Button>
              ) : hold ? (
                <Button variant="outline" className={styles.pill} onClick={onRelease}>
                  Release hold
                </Button>
              ) : view.holdPlan ? (
                <Button variant="outline" className={styles.pill} onClick={onHold}>
                  Hold funds
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </li>
  )
}

/** ⋯ secondary actions for one project. */
function MoreButton({
  name,
  onClick,
  className,
  hidden = false,
}: {
  name: string
  onClick: () => void
  className?: string
  hidden?: boolean
}) {
  return (
    <button
      type="button"
      className={`${styles.more} ${hidden ? styles.moreHidden : ''} ${className ?? ''}`}
      onClick={onClick}
      aria-label={`More actions for ${name}`}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
    >
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="4" cy="9" r="1.5" fill="currentColor" />
        <circle cx="9" cy="9" r="1.5" fill="currentColor" />
        <circle cx="14" cy="9" r="1.5" fill="currentColor" />
      </svg>
    </button>
  )
}

/** A draft's one secondary action: a quiet trash icon that opens the delete confirmation. */
function DeleteButton({ name, onClick }: { name: string; onClick: () => void }) {
  return (
    <button type="button" className={`${styles.more} ${styles.draftDelete}`} onClick={onClick} aria-label={`Delete ${name}`}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path
          d="M3 4.75h12M7.25 4.75V3.5c0-.41.34-.75.75-.75h2c.41 0 .75.34.75.75v1.25M4.75 4.75l.6 9.1c.05.79.71 1.4 1.5 1.4h4.3c.79 0 1.45-.61 1.5-1.4l.6-9.1M7.5 7.75v4.5M10.5 7.75v4.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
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

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
