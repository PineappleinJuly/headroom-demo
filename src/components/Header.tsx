import closeButton from '../assets/figma/close-button.svg'
import backButton from '../assets/figma/back-button.svg'
import { Button } from './Button'
import styles from './Header.module.css'

/** 36px glass circle (avatar, close and back buttons). */
function GlassButton({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.glass} onClick={onClick} aria-label={label}>
      <img src={icon} alt="" className={styles.glassArt} width={72} height={72} />
    </button>
  )
}

/** Home and Projects header: avatar on the left, "Add a new job" on the right. */
export function AppHeader({ onAvatar, onAddJob }: { onAvatar: () => void; onAddJob: () => void }) {
  return (
    <header className={`${styles.header} ${styles.app}`}>
      <button type="button" className={`${styles.glass} ${styles.avatar}`} onClick={onAvatar} aria-label="Profile and demo settings">
        US
      </button>
      <Button variant="primarySmall" onClick={onAddJob}>
        Add a new job
      </Button>
    </header>
  )
}

/** Task-flow header: glass close (or back) button, and the step progress bar on steps 1–3. */
export function TaskHeader({
  kind = 'close',
  onPress,
  step,
}: {
  kind?: 'close' | 'back'
  onPress: () => void
  step?: 1 | 2 | 3
}) {
  return (
    <header className={styles.header}>
      <div className={styles.row}>
        <GlassButton
          icon={kind === 'close' ? closeButton : backButton}
          label={kind === 'close' ? 'Close' : 'Back'}
          onClick={onPress}
        />
        {step && (
          <div
            className={styles.progress}
            role="progressbar"
            aria-label="Step"
            aria-valuemin={1}
            aria-valuemax={3}
            aria-valuenow={step}
            aria-valuetext={`Step ${step} of 3`}
          >
            {[1, 2, 3].map((n) => (
              <span key={n} className={`${styles.segment} ${n <= step ? styles.done : ''}`} />
            ))}
          </div>
        )}
      </div>
    </header>
  )
}

/** Full-height sheet header: one secondary button (Cancel or Close), no title. */
export function SheetHeader({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <header className={styles.header}>
      <div className={styles.row}>
        <Button variant="secondary" onClick={onPress}>
          {label}
        </Button>
      </div>
    </header>
  )
}
