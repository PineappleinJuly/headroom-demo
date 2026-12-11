import { STATUS_LABEL, type Status } from '../engine/status'
import styles from './Tag.module.css'

/**
 * Status tag: a small rounded rectangle, information only (never a button).
 * `onTint` uses a deeper step of the same hue so the tag stays visible on a card tinted in its status color.
 */
export function Tag({ status, onTint, className }: { status: Status; onTint?: boolean; className?: string }) {
  return (
    <span className={`${styles.tag} ${styles[status]} ${onTint ? styles.onTint : ''} ${className ?? ''}`}>
      {STATUS_LABEL[status]}
    </span>
  )
}
