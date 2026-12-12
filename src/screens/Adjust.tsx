import { useEffect, useRef, useState } from 'react'
import { calendarWeek, daysBetween, HORIZON, jobWeekDate, shortDate, WEEK0, weekStart } from '../engine/dates'
import { money, signedMoney } from '../engine/format'
import { jobDuration, paymentAmount, paymentAmounts } from '../engine/forecast'
import { applyTerms, assess, DEPOSIT_LIMIT, lateTest, maxDeposit, termsOf, type Terms } from '../engine/scenarios'
import type { Summary } from '../engine/status'
import { formToJob } from '../app/jobForm'
import { useLeaveGuard, useNav } from '../app/navigator'
import { newId, useStore } from '../app/store'
import { Button } from '../components/Button'
import { CardTitle, DetailRow, Details, Figure, InfoButton } from '../components/Bits'
import { DateField } from '../components/DatePicker'
import { Input, Stepper } from '../components/Field'
import { TaskHeader } from '../components/Header'
import { Block, Card, Divider, Screen } from '../components/Screen'
import { Sheet, SheetActions, SheetText } from '../components/Sheet'
import { Tag } from '../components/Tag'
import { UnsavedSheet } from '../sheets/UnsavedSheet'
import styles from './Adjust.module.css'


function shiftText(weeks: number): string {
  if (weeks === 0) return 'Costs and payments keep their weekly pattern from the start date.'
  const n = Math.abs(weeks)
  const amount = n === 1 ? 'one week' : `${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] ?? n} weeks`
  return `The start moves ${amount} ${weeks > 0 ? 'later' : 'earlier'}. Costs follow the same weekly pattern.`
}

/** Allocation colors: deposit, progress and completion, then a few more for added payments. */
const PAYMENT_COLORS: Record<string, string> = { deposit: '#A9CBBB', progress: '#548E76', completion: '#164C38' }
const EXTRA_COLORS = ['#7FAF9A', '#2F6B54', '#C9DDD3']
function paymentColor(id: string, index: number): string {
  return PAYMENT_COLORS[id] ?? EXTRA_COLORS[index % EXTRA_COLORS.length]
}

function lowestText(s: Summary): string {
  return `${money(s.lowest.closing)} · week of ${shortDate(s.lowest.date)}`
}

/** 04 · Adjust and test: change the deposit, progress week or start date, compare, and test late payments. */
export function Adjust() {
  const { state, dispatch, derived } = useStore()
  const nav = useNav()
  const flow = state.flow
  const [aboutOpen, setAboutOpen] = useState(() => !state.seen.aboutEstimate)
  const [depositText, setDepositText] = useState<string | null>(null)
  const [compact, setCompact] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const termsRef = useRef<HTMLDivElement>(null)
  const [leaving, setLeaving] = useState(false)

  // Terms explored on a saved assessment are lost on leaving unless saved, so ask first.
  // (In a new check, going back keeps the terms; closing the result asks instead.)
  const savedProject = flow?.projectId ? state.projects.find((p) => p.id === flow.projectId) : undefined
  const unsavedTerms =
    !!flow?.terms && savedProject?.kind === 'assessment' &&
    JSON.stringify(flow.terms) !== JSON.stringify(termsOf(formToJob(flow.form)))
  useLeaveGuard(() => {
    if (!unsavedTerms) return true
    setLeaving(true)
    return false
  })

  useEffect(() => {
    if (!state.seen.aboutEstimate) dispatch({ type: 'markSeen', key: 'aboutEstimate' })
  }, [state.seen.aboutEstimate, dispatch])

  // The compact result bar shows only while the terms are being changed: after the result
  // card has scrolled away, and until the terms card leaves the screen (the comparison and
  // late-payment cards below show the result themselves).
  useEffect(() => {
    const scroller = scrollRef.current
    const card = cardRef.current
    const terms = termsRef.current
    if (!scroller || !card || !terms) return
    const onScroll = () => {
      const top = scroller.scrollTop
      const resultGone = top > card.offsetTop + card.offsetHeight - 40
      const termsInView = terms.offsetTop + terms.offsetHeight > top + 160
      setCompact(resultGone && termsInView)
    }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => scroller.removeEventListener('scroll', onScroll)
  }, [flow])

  if (!flow) return null
  const original = formToJob(flow.form)
  const business = flow.projectId ? derived.businessWithout(flow.projectId) : derived.business
  const base = termsOf(original)
  const terms: Terms = flow.terms ?? base
  const job = applyTerms(original, terms)
  const duration = jobDuration(original)
  const s = assess(business, job).summary
  const o = assess(business, original).summary
  const late = lateTest(business, job)
  const change = s.lowest.closing - o.lowest.closing

  const setTerms = (patch: Partial<Terms>) => dispatch({ type: 'setTerms', terms: { ...terms, ...patch } })

  // The deposit can only grow by what the other payments can give up, so the total stays 100%.
  const depositMax = maxDeposit(original)
  const depositShown = depositText ?? String(terms.deposit)
  const depositNumber = Number(depositShown)
  const depositError =
    depositShown !== '' && depositNumber > depositMax
      ? `Enter 0–${depositMax}%${depositMax < DEPOSIT_LIMIT ? ' so payments still add up to 100%' : ''}`
      : undefined
  // The latest start that keeps the whole job inside the sample forecast.
  const lastStart = weekStart(HORIZON - duration + 1)
  const schedule = paymentAmounts(job.contract, job.payments)
  const savedPlan = savedProject?.kind === 'assessment'
  const originLabel = savedPlan ? 'Saved plan' : 'As entered'


  const save = () => {
    const existing = flow.projectId ? state.projects.find((p) => p.id === flow.projectId) : undefined
    const id = existing?.kind === 'assessment' ? existing.id : newId()
    // A resumed draft becomes this assessment.
    if (existing?.kind === 'draft') dispatch({ type: 'deleteProject', id: existing.id })
    dispatch({ type: 'saveAssessment', id, job })
    nav.reset({ name: 'projects', openId: id, savedName: job.name })
  }

  return (
    <Screen
      ref={scrollRef}
      gap={24}
      label="Adjust and test"
      overlay={
        <div className={`${styles.sticky} ${compact ? styles.stickyOn : ''}`} aria-hidden={!compact}>
          <Tag status={s.status} />
          <span className={styles.stickyFigure}>
            {money(s.lowest.closing)}
          </span>
          <span className={styles.stickyDate}>week of {shortDate(s.lowest.date)}</span>
        </div>
      }
    >
      <TaskHeader kind="back" onPress={() => nav.pop()} />

      <Block>
        <div ref={cardRef}>
          <Card>
            <div className={styles.result}>
              <div className={styles.statusRow}>
                <Tag status={s.status} />
                <InfoButton label="About this estimate" onClick={() => setAboutOpen(true)} />
              </div>
              <div className={styles.headroom}>
                <Figure value={s.lowest.closing} />
                <p className={styles.caption}>
                  Lowest projected balance · week of <strong className="nowrap">{shortDate(s.lowest.date)}</strong>
                </p>
              </div>
            </div>
            <Divider />
            <Details>
              <DetailRow
                bold
                label={s.headroom >= 0 ? 'Above your reserve' : 'Below your reserve'}
                value={money(Math.abs(s.headroom))}
              />
              <DetailRow bold label="Minimum reserve" value={money(business.reserve)} />
              <DetailRow
                bold
                label={`Change from ${originLabel.toLowerCase()}`}
                value={change === 0 ? 'No change' : signedMoney(change)}
              />
            </Details>
          </Card>
        </div>
      </Block>

      <Block>
        <div ref={termsRef}>
        <Card>
          <CardTitle>Change the terms</CardTitle>

          {/* Editable terms: one grouped settings panel, label left, control right. */}
          <div className={styles.terms}>
            <div className={styles.termRow}>
              <label className={styles.termLabel} htmlFor="start-date">
                Start date
              </label>
              <DateField
                id="start-date"
                inline
                title="Start date"
                value={terms.start}
                min={WEEK0}
                max={lastStart}
                onChange={(iso) => {
                  if (calendarWeek(iso) >= 1) setTerms({ start: iso })
                }}
              />
            </div>
            <div className={styles.termRow}>
              <div className={styles.termText}>
                <label className={styles.termLabel} htmlFor="deposit">
                  Deposit
                </label>
                <span className={depositError ? styles.termError : styles.termSub} id="deposit-sub">
                  {depositError ?? money(paymentAmount(job.contract, terms.deposit))}
                </span>
              </div>
              <Input
                id="deposit"
                className={styles.depositInput}
                value={depositShown}
                inputMode="numeric"
                maxLength={3}
                suffix="%"
                invalid={!!depositError}
                aria-describedby="deposit-sub"
                onChange={(e) => {
                  const text = e.target.value.replace(/[^0-9]/g, '')
                  setDepositText(text)
                  const n = Number(text || 0)
                  if (n <= depositMax) setTerms({ deposit: n })
                }}
                onBlur={() => setDepositText(null)}
              />
            </div>
            <div className={styles.termRow}>
              <div className={styles.termText}>
                <span className={styles.termLabel}>Progress payment</span>
                <span className={styles.termSub}>week of {shortDate(jobWeekDate(terms.start, terms.progressWeek))}</span>
              </div>
              <Stepper
                compact
                label="Progress payment week"
                value={terms.progressWeek}
                min={1}
                max={duration}
                format={(w) => `Wk ${w}`}
                valueLabel={(w) => `Job week ${w}, week of ${shortDate(jobWeekDate(terms.start, w))}`}
                onChange={(w) => setTerms({ progressWeek: w })}
              />
            </div>
          </div>

          {/* Calculated payment schedule: proportional allocation bar and one row per payment. */}
          <div className={styles.schedule}>
            <div className={styles.scheduleHead}>
              <span className={styles.scheduleTitle}>Payment schedule</span>
              <span className={styles.scheduleTotal}>{money(job.contract)}</span>
            </div>
            <div className={styles.allocation} aria-hidden="true">
              {job.payments.map((p, i) => (
                <span
                  key={p.id}
                  className={styles.segment}
                  style={{ flexGrow: p.percent, background: paymentColor(p.id, i), marginLeft: p.percent > 0 ? undefined : -3 }}
                />
              ))}
            </div>
            <ul className={styles.scheduleRows}>
              {job.payments.map((p, i) => (
                <li key={p.id} className={styles.scheduleRow}>
                  <span className={styles.dot} style={{ background: paymentColor(p.id, i) }} aria-hidden="true" />
                  <span className={styles.scheduleText}>
                    <span className={styles.scheduleName}>
                      {p.name} · {p.percent}%
                    </span>
                    <span className={styles.scheduleWhen}>
                      {p.week != null ? `Week of ${shortDate(jobWeekDate(terms.start, p.week))}` : 'No date set'}
                    </span>
                  </span>
                  <span className={styles.scheduleValue}>{money(schedule[i])}</span>
                </li>
              ))}
            </ul>
            {schedule.reduce((x, y) => x + y, 0) !== job.contract && (
              <p className={styles.termError}>
                Payments add up to {money(schedule.reduce((x, y) => x + y, 0))}, not {money(job.contract)}.
              </p>
            )}
          </div>

          <div className={styles.termNotes}>
            <p>Deposit limits vary by state. Check yours before you quote.</p>
            <p>Choose when you expect the progress payment to clear.</p>
            <p>{shiftText(Math.round(daysBetween(original.start, terms.start) / 7))}</p>
          </div>
        </Card>
        </div>
      </Block>

      <Block>
        <Card>
          <CardTitle>{originLabel} vs your terms</CardTitle>
          {(() => {
            const rows = [
              { label: 'Start', unchanged: 'start', before: shortDate(base.start), after: shortDate(terms.start) },
              { label: 'Deposit', unchanged: 'deposit', before: `${base.deposit}%`, after: `${terms.deposit}%` },
              {
                label: 'Progress',
                unchanged: 'progress',
                before: `Week ${base.progressWeek}`,
                after: `Week ${terms.progressWeek}`,
              },
            ]
            const changed = rows.filter((r) => r.before !== r.after)
            const same = rows.filter((r) => r.before === r.after)
            if (changed.length === 0) {
              return (
                <p className={styles.noChange}>
                  {savedPlan
                    ? 'Change a term to compare it with your saved plan.'
                    : 'Change a term above to compare it with the terms you entered.'}
                </p>
              )
            }
            const column = (side: 'before' | 'after') => {
              const sum = side === 'before' ? o : s
              const mine = side === 'after'
              return (
                <section
                  className={`${styles.side} ${mine ? styles[`side_${s.status}`] : ''}`}
                  aria-label={mine ? 'Your terms' : originLabel}
                >
                  <p className={mine ? styles.sideTitleMine : styles.sideTitle}>{mine ? 'Your terms' : originLabel}</p>
                  {changed.map((r) => (
                    <div key={r.label} className={styles.sideItem}>
                      <span className={styles.sideLabel}>{r.label}</span>
                      <span className={styles.sideValue}>{r[side]}</span>
                    </div>
                  ))}
                  <span className={styles.sideRule} />
                  <div className={styles.sideItem}>
                    <span className={styles.sideLabel}>Lowest balance</span>
                    <span className={styles.sideFigure}>{money(sum.lowest.closing)}</span>
                  </div>
                  <Tag status={sum.status} onTint={mine} className={styles.sideTag} />
                </section>
              )
            }
            return (
              <>
                <div className={styles.sides}>
                  {column('before')}
                  {column('after')}
                </div>
                <p className={`${styles.delta} ${change > 0 ? styles.up : change < 0 ? styles.down : ''}`}>
                  {change !== 0 && (
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                      <path
                        d={change > 0 ? 'M2 11.5 6 7.5l2.5 2.5L14 4.5M10 4.5h4v4' : 'M2 4.5 6 8.5 8.5 6 14 11.5M10 11.5h4v-4'}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                  {change === 0
                    ? 'Same lowest balance'
                    : `${money(Math.abs(change))} ${change > 0 ? 'higher' : 'lower'} lowest balance`}
                </p>
                {same.length > 0 && (
                  <>
                    <Divider />
                    <p className={styles.unchanged}>
                      Unchanged: {same.map((r) => `${r.label} ${r.after}`).join(' · ')}
                    </p>
                  </>
                )}
              </>
            )
          })()}
        </Card>
      </Block>

      <Block>
        <Card>
          <CardTitle>If this job’s payments arrive late</CardTitle>
          <p className={styles.lateScope}>
            Moves this job’s deposit and other payments later. Its costs and your other jobs stay as planned.
          </p>
          {late.map((c, i) => (
            <div key={c.lateWeeks} className={styles.lateGroup}>
              {i > 0 && <Divider />}
              <div className={styles.lateRow}>
                <div className={styles.lateText}>
                  <p className={styles.lateName}>
                    {c.lateWeeks === 0 ? 'On time' : c.lateWeeks === 1 ? '1 week late' : `${c.lateWeeks} weeks late`}
                  </p>
                  <p className={styles.lateResult}>
                    Lowest {lowestText(c.result)}
                    {c.pastWindow > 0 && ` · ${money(c.pastWindow)} moves past Feb 28, outside this forecast`}
                  </p>
                </div>
                <Tag status={c.result.status} />
              </div>
            </div>
          ))}
        </Card>
      </Block>

      <Block>
        <Button onClick={save}>Save assessment</Button>
      </Block>

      <UnsavedSheet
        open={leaving}
        title="Save your new terms?"
        text={`You changed the terms for ${original.name} but haven’t saved them. If you leave now, the changes will be lost.`}
        saveLabel="Save assessment"
        onSave={() => {
          setLeaving(false)
          save()
        }}
        onDiscard={() => {
          setLeaving(false)
          dispatch({ type: 'setTerms', terms: null })
          nav.pop({ force: true })
        }}
        onClose={() => setLeaving(false)}
      />

      <Sheet open={aboutOpen} onClose={() => setAboutOpen(false)} title="About this estimate">
        <SheetText>
          A forecast is not a guarantee. It uses weekly totals from a sample forecast as of Nov 30, 2026. Deposit and
          payment limits vary by state; this is not legal approval.
        </SheetText>
        <SheetActions>
          <Button onClick={() => setAboutOpen(false)}>Got it</Button>
        </SheetActions>
      </Sheet>
    </Screen>
  )
}
