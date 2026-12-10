import { STATUS_LABEL, type Status } from '../engine/status'
import styles from './Tag.module.css'

/** Status tag: a small rounded rectangle, information only (never a button). */
export function Tag({ status, className }: { status: Status; className?: string }) {
  return <span className={`${styles.tag} ${styles[status]} ${className ?? ''}`}>{STATUS_LABEL[status]}</span>
}

/** 8px status dot with a text label for screen readers. Draft is gray. */
export function StatusDot({ status }: { status: Status | 'draft' }) {
  const label = status === 'draft' ? 'Draft' : STATUS_LABEL[status]
  return (
    <span className={`${styles.dot} ${styles[`dot_${status}`]}`} role="img" aria-label={label} />
  )
}
