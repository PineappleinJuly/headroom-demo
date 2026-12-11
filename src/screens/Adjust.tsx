import { useEffect, useRef, useState } from 'react'
import { calendarWeek, daysBetween, jobWeekDate, shortDate, WEEK0, addWeeks } from '../engine/dates'
import { money, signedMoney } from '../engine/format'
import { jobDuration, paymentAmount } from '../engine/forecast'
import { applyTerms, assess, DEPOSIT_LIMIT, lateTest, termsOf, type Terms } from '../engine/scenarios'
import { STATUS_LABEL, type Summary } from '../engine/status'
import { formToJob } from '../app/jobForm'
import { useLeaveGuard, useNav } from '../app/navigator'
import { newId, useStore } from '../app/store'
import { Button } from '../components/Button'
import { CardTitle, DetailRow, Details, Figure, InfoButton } from '../components/Bits'
import { DateField } from '../components/DatePicker'
import { Field, Input, Stepper } from '../components/Field'
import { TaskHeader } from '../components/Header'
import { Block, Card, Divider, Screen } from '../components/Screen'
import { Sheet, SheetActions, SheetText } from '../components/Sheet'
import { Tag } from '../components/Tag'
import { UnsavedSheet } from '../sheets/UnsavedSheet'
import styles from './Adjust.module.css'

const LAST_START = addWeeks(WEEK0, 12)

function shiftText(weeks: number): string {
  if (weeks === 0) return 'Costs and payments keep their weekly pattern from the start date.'
  const n = Math.abs(weeks)
  const amount = n === 1 ? 'one week' : `${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] ?? n} weeks`
  return `The start moves ${amount} ${weeks > 0 ? 'later' : 'earlier'}. Costs follow the same weekly pattern.`
}

function lowestText(s: Summary): string {
  return `${money(s.lowest.closing)} · ${shortDate(s.lowest.date)}`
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

  const depositShown = depositText ?? String(terms.deposit)
  const depositNumber = Number(depositShown)
  const depositError = depositShown !== '' && depositNumber > DEPOSIT_LIMIT ? `Enter 0–${DEPOSIT_LIMIT}%` : undefined

  const save = () => {
    const existing = flow.projectId ? state.projects.find((p) => p.id === flow.projectId) : undefined
    const id = existing?.kind === 'assessment' ? existing.id : newId()
    // A resumed draft becomes this assessment.
    if (existing?.kind === 'draft') dispatch({ type: 'deleteProject', id: existing.id })
    dispatch({ type: 'saveAssessment', id, job })
    nav.reset({ name: 'projects', openId: id, savedName: job.name })
  }

  const headroomCaption =
    s.status === 'short' ? 'at the lowest point\u00a0·\u00a0' : `${s.headroom >= 0 ? 'above' : 'below'} your reserve at the lowest point\u00a0·\u00a0`

  return (
    <Screen
      ref={scrollRef}
      gap={24}
      label="Adjust and test"
      overlay={
        <div className={`${styles.sticky} ${compact ? styles.stickyOn : ''}`} aria-hidden={!compact}>
          <Tag status={s.status} />
          <span className={styles.stickyFigure}>
            {money(s.status === 'short' ? s.lowest.closing : Math.abs(s.headroom))}
          </span>
          <span className={styles.stickyDate}>{lowestText(s)}</span>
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
                <Figure value={s.status === 'short' ? s.lowest.closing : Math.abs(s.headroom)} />
                <p className={styles.caption}>
                  {headroomCaption}
                  <strong className="nowrap">{shortDate(s.lowest.date)}</strong>
                </p>
              </div>
            </div>
            <Divider />
            <Details>
              <DetailRow bold label="Lowest closing balance" value={lowestText(s)} />
              <DetailRow bold label="Minimum reserve" value={money(business.reserve)} />
              <DetailRow bold label="Change from original" value={change === 0 ? 'No change' : signedMoney(change)} />
            </Details>
          </Card>
        </div>
      </Block>

      <Block>
        <div ref={termsRef}>
        <Card>
          <CardTitle>Change the terms</CardTitle>
          <Field
            label="Deposit"
            htmlFor="deposit"
            error={depositError}
            hint="Deposit limits vary by state. Check yours before you quote."
          >
            <div className={styles.depositRow}>
              <Input
                id="deposit"
                className={styles.depositInput}
                value={depositShown}
                inputMode="numeric"
                maxLength={3}
                suffix="%"
                invalid={!!depositError}
                onChange={(e) => {
                  const text = e.target.value.replace(/[^0-9]/g, '')
                  setDepositText(text)
                  const n = Number(text || 0)
                  if (n <= DEPOSIT_LIMIT) setTerms({ deposit: n })
                }}
                onBlur={() => setDepositText(null)}
              />
              <span className={styles.equals}>= {money(paymentAmount(job.contract, terms.deposit))}</span>
            </div>
          </Field>
          <Field label="Progress payment" hint="Paid at installation. An earlier draw brings cash in sooner.">
            <Stepper
              label="Progress payment week"
              value={terms.progressWeek}
              min={1}
              max={duration}
              format={(w) => `Week ${w} · ${shortDate(jobWeekDate(terms.start, w))}`}
              onChange={(w) => setTerms({ progressWeek: w })}
            />
          </Field>
          <Field
            label="Start date"
            htmlFor="start-date"
            hint={shiftText(Math.round(daysBetween(original.start, terms.start) / 7))}
          >
            <DateField
              id="start-date"
              title="Start date"
              value={terms.start}
              min={WEEK0}
              max={LAST_START}
              onChange={(iso) => {
                if (calendarWeek(iso) >= 1) setTerms({ start: iso })
              }}
            />
          </Field>
        </Card>
        </div>
      </Block>

      <Block>
        <Card>
          <CardTitle>Original vs your terms</CardTitle>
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
                  Same as the original terms. Change the deposit, progress week or start date above to compare.
                </p>
              )
            }
            const column = (side: 'before' | 'after') => {
              const sum = side === 'before' ? o : s
              const mine = side === 'after'
              return (
                <section
                  className={`${styles.side} ${mine ? styles[`side_${s.status}`] : ''}`}
                  aria-label={mine ? 'Your terms' : 'Original'}
                >
                  <p className={mine ? styles.sideTitleMine : styles.sideTitle}>{mine ? 'Your terms' : 'Original'}</p>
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
          <CardTitle>Late payment test</CardTitle>
          {late.map((c, i) => (
            <div key={c.lateWeeks} className={styles.lateGroup}>
              {i > 0 && <Divider />}
              <div className={styles.lateRow}>
                <div className={styles.lateText}>
                  <p className={styles.lateName}>
                    {c.lateWeeks === 0 ? 'On time' : c.lateWeeks === 1 ? '1 week late' : `${c.lateWeeks} weeks late`}
                  </p>
                  <p className={styles.lateResult}>Lowest {lowestText(c.result)}</p>
                </div>
                <Tag status={c.result.status} />
                <span className="visually-hidden">{STATUS_LABEL[c.result.status]}</span>
              </div>
            </div>
          ))}
        </Card>
      </Block>

      <Block>
        <Button onClick={save}>Save to Projects</Button>
      </Block>

      <UnsavedSheet
        open={leaving}
        title="Save your new terms?"
        text={`You changed the terms for ${original.name} but haven’t saved them. If you leave now, the changes will be lost.`}
        saveLabel="Save to Projects"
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
        <SheetText>A forecast is not a guarantee. Payment limits vary by state; this is not legal approval.</SheetText>
        <SheetActions>
          <Button onClick={() => setAboutOpen(false)}>Got it</Button>
        </SheetActions>
      </Sheet>
    </Screen>
  )
}
