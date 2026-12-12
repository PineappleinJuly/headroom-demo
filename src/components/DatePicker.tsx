import { useState } from 'react'
import chevron from '../assets/figma/chevron-input.svg'
import { dateParts, longDate, makeDate, MONTH_NAMES, type ISODate } from '../engine/dates'
import { Button } from './Button'
import { Wheel } from './Field'
import { Sheet, SheetActions } from './Sheet'
import styles from './Field.module.css'
import own from './DatePicker.module.css'

// Only the years the sample forecast covers (Nov 30, 2026 – Feb 28, 2027).
const YEARS = [2026, 2027]

function daysIn(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

function clamp(iso: ISODate, min?: ISODate, max?: ISODate): ISODate {
  if (min && iso < min) return min
  if (max && iso > max) return max
  return iso
}

/**
 * Date field: shows "Jan 18, 2027" and opens an iOS-style date wheel (month, day,
 * year) in a bottom sheet. Impossible dates such as Feb 30 cannot be picked.
 */
export function DateField({
  id,
  value,
  onChange,
  title,
  min,
  max,
  prefilled = false,
  invalid = false,
  describedBy,
  inline = false,
}: {
  id?: string
  value: ISODate
  onChange: (value: ISODate) => void
  title: string
  min?: ISODate
  max?: ISODate
  prefilled?: boolean
  invalid?: boolean
  describedBy?: string
  /** A compact value-and-chevron button for a settings row, instead of a full-width field. */
  inline?: boolean
}) {
  const [open, setOpen] = useState(false)
  const { year, month, day } = dateParts(value)

  const set = (y: number, m: number, d: number) => {
    const next = makeDate(y, m, Math.min(d, daysIn(y, m)))
    if (next) onChange(clamp(next, min, max))
  }

  const monthOptions = MONTH_NAMES.map((name, i) => ({ value: i + 1, label: name }))
  const dayOptions = Array.from({ length: daysIn(year, month) }, (_, i) => ({ value: i + 1, label: String(i + 1) }))
  const yearOptions = YEARS.map((y) => ({ value: y, label: String(y) }))

  return (
    <>
      <button
        type="button"
        id={id}
        className={
          inline
            ? `${own.inline} ${invalid ? styles.invalid : ''}`
            : `${styles.box} ${styles.boxStep} ${styles.selectBox} ${invalid ? styles.invalid : ''}`
        }
        aria-haspopup="dialog"
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        onClick={() => setOpen(true)}
      >
        <span className={inline ? own.inlineValue : `${styles.select} ${prefilled ? styles.prefilled : ''}`}>
          {longDate(value)}
        </span>
        <img src={chevron} alt="" width={10} height={5} className={inline ? own.inlineChevron : styles.chevron} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title}>
        <div className={own.wheels}>
          <div className={own.band} aria-hidden="true" />
          <div className={own.month}>
            <Wheel band={false} label="Month" options={monthOptions} value={month} onChange={(v) => set(year, Number(v), day)} />
          </div>
          <div className={own.day}>
            <Wheel band={false} label="Day" options={dayOptions} value={day} onChange={(v) => set(year, month, Number(v))} />
          </div>
          <div className={own.year}>
            <Wheel band={false} label="Year" options={yearOptions} value={year} onChange={(v) => set(Number(v), month, day)} />
          </div>
        </div>
        <SheetActions>
          <Button onClick={() => setOpen(false)}>Done</Button>
        </SheetActions>
      </Sheet>
    </>
  )
}
