import { useEffect, useId, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import chevron from '../assets/figma/chevron-input.svg'
import { Button } from './Button'
import { Sheet, SheetActions } from './Sheet'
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

export interface PickerOption {
  value: string | number
  /** Shown in the field and as the main text of a wheel row. */
  label: string
  /** Secondary text on the wheel row, e.g. "Week 2". */
  detail?: string
}

interface SelectProps {
  id?: string
  value: string | number
  options: PickerOption[]
  onChange: (value: string) => void
  /** Title of the picker sheet, e.g. "Labor and subs · From". */
  title: string
  size?: Size
  prefilled?: boolean
  invalid?: boolean
  className?: string
  label?: string
  describedBy?: string
}

/**
 * A picker field: tapping it opens a bottom sheet with a scroll wheel (native
 * scrolling with snap), so long lists stay readable on a phone. The 10 × 5
 * chevron marks it as a choice rather than a text field.
 */
export function Select({
  id,
  value,
  options,
  onChange,
  title,
  size = 'step',
  prefilled = false,
  invalid = false,
  className,
  label,
  describedBy,
}: SelectProps) {
  const [open, setOpen] = useState(false)
  const current = options.find((o) => String(o.value) === String(value))
  return (
    <>
      <button
        type="button"
        id={id}
        className={`${styles.box} ${size === 'step' ? styles.boxStep : styles.boxSheet} ${styles.selectBox} ${invalid ? styles.invalid : ''} ${className ?? ''}`}
        aria-label={label ? `${label}: ${current?.label ?? ''}` : undefined}
        aria-describedby={describedBy}
        aria-haspopup="dialog"
        aria-invalid={invalid || undefined}
        onClick={() => setOpen(true)}
      >
        <span className={`${styles.select} ${prefilled ? styles.prefilled : ''}`}>{current?.label ?? ''}</span>
        <img src={chevron} alt="" width={10} height={5} className={styles.chevron} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title}>
        <Wheel options={options} value={value} onChange={onChange} />
        <SheetActions>
          <Button onClick={() => setOpen(false)}>Done</Button>
        </SheetActions>
      </Sheet>
    </>
  )
}

const ROW = 44
const VISIBLE = 5

/** iOS-style wheel: a scroll list that snaps each row to the center band. Selection follows the scroll. */
export function Wheel({
  options,
  value,
  onChange,
  band = true,
  label,
}: {
  options: PickerOption[]
  value: string | number
  onChange: (value: string) => void
  /** Draw the gray center band (off when several wheels share one band). */
  band?: boolean
  label?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const index = Math.max(
    0,
    options.findIndex((o) => String(o.value) === String(value)),
  )
  const [centered, setCentered] = useState(index)
  const timer = useRef<number | undefined>(undefined)
  const uid = useId()

  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = index * ROW
    // Only on open: later scrolling drives the value.
  }, [])

  // If the value is changed from outside (e.g. a day clamped to a shorter month), follow it.
  useEffect(() => {
    const el = ref.current
    if (!el || Math.round(el.scrollTop / ROW) === index) return
    el.scrollTo({ top: index * ROW, behavior: 'smooth' })
  }, [index])

  const onScroll = () => {
    const el = ref.current
    if (!el) return
    const i = Math.min(options.length - 1, Math.max(0, Math.round(el.scrollTop / ROW)))
    setCentered(i)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (String(options[i].value) !== String(value)) onChange(String(options[i].value))
    }, 120)
  }

  return (
    <div className={band ? styles.wheelWrap : styles.wheelColumn} style={{ height: ROW * VISIBLE }}>
      {band && <div className={styles.wheelBand} style={{ top: ROW * 2, height: ROW }} aria-hidden="true" />}
      <div
        ref={ref}
        className={styles.wheel}
        role="listbox"
        aria-label={label}
        aria-activedescendant={`${uid}-${centered}`}
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={(e) => {
          const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
          if (!step || !ref.current) return
          e.preventDefault()
          ref.current.scrollTo({ top: (centered + step) * ROW, behavior: 'smooth' })
        }}
        style={{ paddingBlock: ROW * 2 }}
      >
        {options.map((o, i) => (
          <div
            key={String(o.value)}
            id={`${uid}-${i}`}
            role="option"
            aria-selected={i === centered}
            className={`${styles.wheelRow} ${i === centered ? styles.wheelRowOn : ''}`}
            style={{ height: ROW, opacity: Math.max(0.25, 1 - Math.abs(i - centered) * 0.3) }}
            onClick={() => ref.current?.scrollTo({ top: i * ROW, behavior: 'smooth' })}
          >
            <span>{o.label}</span>
            {o.detail && <span className={styles.wheelDetail}>{o.detail}</span>}
          </div>
        ))}
      </div>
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
  compact = false,
  valueLabel,
}: {
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  format: (value: number) => string
  label: string
  /** Small white stepper for a settings row. */
  compact?: boolean
  /** Spoken value when the visible one is abbreviated ("Wk 3"). */
  valueLabel?: (value: number) => string
}) {
  return (
    <div className={`${styles.stepper} ${compact ? styles.stepperCompact : ''}`} role="group" aria-label={label}>
      <button
        type="button"
        className={styles.stepButton}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Earlier"
      >
        <span className={styles.bar} />
      </button>
      <output className={styles.stepValue} aria-live="polite" aria-label={valueLabel?.(value)}>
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
