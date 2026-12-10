import { STATUS_LABEL, type Status } from '../engine/status'
import styles from './Tag.module.css'

/** Status tag: a small rounded rectangle, information only (never a button). */
export function Tag({ status, className }: { status: Status; className?: string }) {
  return <span className={`${styles.tag} ${styles[status]} ${className ?? ''}`}>{STATUS_LABEL[status]}</span>
}
