import closeIcon from '../assets/figma/close-icon.svg'
import backIcon from '../assets/figma/back-icon.svg'
import { Button } from './Button'
import { GlassButton as Glass } from './LiquidGlass'
import styles from './Header.module.css'

/** 36px glass circle (avatar, close and back buttons). */
function GlassButton({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <Glass className={styles.glass} onClick={onClick} aria-label={label}>
      <img src={icon} alt="" className={styles.glassIcon} width={36} height={36} />
    </Glass>
  )
}

/** Home and Projects header: avatar on the left, "Add a new job" on the right. */
export function AppHeader({ onAvatar, onAddJob }: { onAvatar: () => void; onAddJob: () => void }) {
  return (
    <header className={`${styles.header} ${styles.app}`}>
      <Glass className={`${styles.glass} ${styles.avatar}`} onClick={onAvatar} aria-label="Profile and demo settings">
        <span>US</span>
      </Glass>
      {/* Always visible inside the phone: this is a demo on sample data. Opens the demo menu. */}
      <button type="button" className={styles.demoChip} onClick={onAvatar}>
        Demo · Sample data
      </button>
      <Button variant="primarySmall" onClick={onAddJob}>
        Add a new job
      </Button>
    </header>
  )
}

const STEP_NAMES = ['Job details', 'Costs', 'Payments'] as const

/**
 * Task-flow header: glass close (or back) button, and on steps 1–3 the named step and its
 * progress bar. From step 2 on, back goes to the previous step and close sits at the right.
 */
export function TaskHeader({
  kind = 'close',
  onPress,
  step,
  onBack,
}: {
  kind?: 'close' | 'back'
  onPress: () => void
  step?: 1 | 2 | 3
  /** Steps 2–3: go back to the previous step, keeping everything entered. */
  onBack?: () => void
}) {
  return (
    <header className={styles.header}>
      <div className={styles.row}>
        {onBack ? (
          <GlassButton icon={backIcon} label={`Back to ${STEP_NAMES[(step ?? 2) - 2].toLowerCase()}`} onClick={onBack} />
        ) : (
          <GlassButton
            icon={kind === 'close' ? closeIcon : backIcon}
            label={kind === 'close' ? 'Close' : 'Back'}
            onClick={onPress}
          />
        )}
        {step && (
          <div className={styles.progress}>
            <div
              className={styles.segments}
              role="progressbar"
              aria-label="Step"
              aria-valuemin={1}
              aria-valuemax={3}
              aria-valuenow={step}
              aria-valuetext={`Step ${step} of 3: ${STEP_NAMES[step - 1]}`}
            >
              {[1, 2, 3].map((n) => (
                <span key={n} className={`${styles.segment} ${n <= step ? styles.done : ''}`} />
              ))}
            </div>
            <span className={styles.stepName} aria-hidden="true">
              Step {step} of 3 · {STEP_NAMES[step - 1]}
            </span>
          </div>
        )}
        {onBack && (
          <span className={styles.end}>
            <GlassButton icon={closeIcon} label="Close" onClick={onPress} />
          </span>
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
