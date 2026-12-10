import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import chevron from '../assets/figma/chevron-input.svg'
import styles from './Field.module.css'

type Size = 'step' | 'sheet'

/** Label above a field. Step form: Bold 12. Edit sheets: Medium 12 muted. */
export function FieldLabel({ htmlFor, size, children }: { htmlFor?: string; size: Size; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className={size === 'step' ? styles.labelStep : styles.labelSheet}>
      {children}
    </label>
  )
}

export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} className={styles.error} role="alert">
      {children}
    </p>
  )
}

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: Size
  /** Value the owner has not confirmed yet: gray. */
  prefilled?: boolean
  invalid?: boolean
  suffix?: ReactNode
}

export function Input({ size = 'step', prefilled = false, invalid = false, suffix, className, ...rest }: InputProps) {
  return (
    <div
      className={`${styles.box} ${size === 'step' ? styles.boxStep : styles.boxSheet} ${invalid ? styles.invalid : ''} ${className ?? ''}`}
    >
      <input className={`${styles.input} ${prefilled ? styles.prefilled : ''}`} aria-invalid={invalid || undefined} {...rest} />
      {suffix && <span className={styles.suffix}>{suffix}</span>}
    </div>
  )
}

interface SelectProps {
  id?: string
  value: string | number
  options: { value: string | number; label: string }[]
  onChange: (value: string) => void
  size?: Size
  prefilled?: boolean
  invalid?: boolean
  className?: string
  label?: string
  describedBy?: string
}

/** Dropdown: a native select (the iOS picker on a phone) with a 10 × 5 chevron. */
export function Select({
  id,
  value,
  options,
  onChange,
  size = 'step',
  prefilled = false,
  invalid = false,
  className,
  label,
  describedBy,
}: SelectProps) {
  return (
    <div
      className={`${styles.box} ${size === 'step' ? styles.boxStep : styles.boxSheet} ${styles.selectBox} ${invalid ? styles.invalid : ''} ${className ?? ''}`}
    >
      <select
        id={id}
        className={`${styles.select} ${prefilled ? styles.prefilled : ''}`}
        value={value}
        aria-label={label}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <img src={chevron} alt="" width={10} height={5} className={styles.chevron} />
    </div>
  )
}

/** A form field: label, control, error. */
export function Field({
  label,
  size = 'step',
  error,
  children,
  htmlFor,
  hint,
  className,
}: {
  label: string
  size?: Size
  error?: string
  hint?: ReactNode
  children: ReactNode
  htmlFor?: string
  className?: string
}) {
  const errorId = useId()
  return (
    <div className={`${size === 'step' ? styles.fieldStep : styles.fieldSheet} ${className ?? ''}`}>
      <FieldLabel htmlFor={htmlFor} size={size}>
        {label}
      </FieldLabel>
      {children}
      {error ? <FieldError id={errorId}>{error}</FieldError> : hint ? <p className={styles.hint}>{hint}</p> : null}
    </div>
  )
}

/** Progress-payment stepper: two 40 × 40 white buttons with − and +, the week in the middle. */
export function Stepper({
  value,
  min,
  max,
  onChange,
  format,
  label,
}: {
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  format: (value: number) => string
  label: string
}) {
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <button
        type="button"
        className={styles.stepButton}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Earlier"
      >
        <span className={styles.bar} />
      </button>
      <output className={styles.stepValue} aria-live="polite">
        {format(value)}
      </output>
      <button
        type="button"
        className={styles.stepButton}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Later"
      >
        <span className={styles.bar} />
        <span className={`${styles.bar} ${styles.barV}`} />
      </button>
    </div>
  )
}
