// Mark as active (05-ii), Release hold (05-v) and Hold funds sheets.

import { shortDate } from '../engine/dates'
import { money } from '../engine/format'
import { holdSentence } from '../app/hold'
import type { Hold } from '../app/types'
import { Button } from '../components/Button'
import { RelayPanel } from '../components/Bits'
import { Sheet, SheetActions, SheetText } from '../components/Sheet'
import { Tag } from '../components/Tag'
import type { Summary } from '../engine/status'
import styles from './HoldSheets.module.css'

const HOLD_NOTE = 'Held funds stay in your account but are not available to spend. Release anytime.'

/** Warning shown before activating a job that is below the reserve or short on cash. */
function RiskWarning({ summary, reserve }: { summary: Summary; reserve: number }) {
  if (summary.status === 'ok') return null
  const when = `${money(summary.lowest.closing)} on ${shortDate(summary.lowest.date)}`
  return (
    <div className={`${styles.warning} ${styles[summary.status]}`} role="alert">
      <Tag status={summary.status} onTint />
      <p className={styles.warningText}>
        {summary.status === 'short'
          ? `Lowest balance ${when}. Cash is below $0 for ${summary.weeksBelowZero} of 13 weeks.`
          : `Lowest balance ${when}, ${money(reserve - summary.lowest.closing)} under your ${money(reserve)} reserve, for ${summary.weeksBelowReserve} of 13 weeks.`}
      </p>
    </div>
  )
}

export function MarkActiveSheet({
  open,
  name,
  plan,
  summary,
  reserve,
  onClose,
  onConfirm,
}: {
  open: boolean
  name: string
  plan: Hold | null
  /** The job's assessment; below reserve or short on cash shows a warning. */
  summary?: Summary
  reserve?: number
  onClose: () => void
  onConfirm: (withHold: boolean) => void
}) {
  return (
    <Sheet open={open} onClose={onClose} title={`Mark ${name} as active?`}>
      <SheetText>It will count in your Home overview and 13-week forecast.</SheetText>
      {summary && reserve != null && <RiskWarning summary={summary} reserve={reserve} />}
      {plan && (
        <RelayPanel title="Hold funds in Relay">
          {holdSentence(plan)} {HOLD_NOTE}
        </RelayPanel>
      )}
      <SheetActions>
        {plan && (
          <Button onClick={() => onConfirm(true)}>Mark active and hold funds</Button>
        )}
        <Button variant={plan ? 'sheetSecondary' : 'primary'} onClick={() => onConfirm(false)}>
          Mark active only
        </Button>
      </SheetActions>
    </Sheet>
  )
}

export function ReleaseHoldSheet({
  open,
  name,
  hold,
  onClose,
  onConfirm,
}: {
  open: boolean
  name: string
  hold: Hold | null
  onClose: () => void
  onConfirm: () => void
}) {
  if (!hold) return null
  const weekly = hold.then ? ` The weekly ${money(hold.then.weekly)} for ${hold.then.costName} stops being set aside too.` : ''
  return (
    <Sheet open={open} onClose={onClose} title={`Release the hold on ${name}?`}>
      <SheetText>
        {money(hold.amount)} becomes available to spend. Your available cash on Home rises by {money(hold.amount)}; the
        job stays active and the forecast does not change.
      </SheetText>
      <div className={`${styles.warning} ${styles.caution}`} role="alert">
        <p className={styles.warningTitle}>The {hold.costName} cost is still due {shortDate(hold.date)}</p>
        <p className={styles.warningText}>
          This money was set aside to pay it. If you spend it on something else, you may not have enough when the
          cost is due.{weekly}
        </p>
      </div>
      <SheetActions>
        <Button onClick={onClose}>Keep hold</Button>
        <Button variant="sheetSecondary" onClick={onConfirm}>
          Release {money(hold.amount)}
        </Button>
      </SheetActions>
    </Sheet>
  )
}

export function HoldFundsSheet({
  open,
  name,
  plan,
  onClose,
  onConfirm,
}: {
  open: boolean
  name: string
  plan: Hold | null
  onClose: () => void
  onConfirm: () => void
}) {
  if (!plan) return null
  return (
    <Sheet open={open} onClose={onClose} title={`Hold funds for ${name}?`}>
      <SheetText>Your available cash on Home drops by {money(plan.amount)}. The forecast does not change.</SheetText>
      <RelayPanel title="Hold funds in Relay">
        {holdSentence(plan)} {HOLD_NOTE}
      </RelayPanel>
      <SheetActions>
        <Button onClick={onConfirm}>Hold funds</Button>
        <Button variant="sheetSecondary" onClick={onClose}>
          Not now
        </Button>
      </SheetActions>
    </Sheet>
  )
}
