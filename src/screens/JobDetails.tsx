import { useEffect, useId } from 'react'
import { MONTH_NAMES } from '../engine/dates'
import { plural } from '../engine/format'
import { checkDetails, FIELDS } from '../app/jobForm'
import { useNav } from '../app/navigator'
import { useStore } from '../app/store'
import type { JobForm } from '../app/types'
import { Button } from '../components/Button'
import { Field, Input, Select } from '../components/Field'
import { TaskHeader } from '../components/Header'
import { Block, Card, Screen } from '../components/Screen'
import { useCloseFlow } from '../sheets/CloseConfirm'
import styles from './Steps.module.css'

const MONTH_OPTIONS = MONTH_NAMES.map((m, i) => ({ value: i + 1, label: m }))
// Year offers the current year to two years ahead.
const YEAR_OPTIONS = [2026, 2027, 2028].map((y) => ({ value: y, label: String(y) }))

function formatContract(text: string): string {
  const digits = text.replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '')
  return digits ? Number(digits).toLocaleString('en-US') : ''
}

/** 02 · Job details (step 1 of 3). */
export function JobDetails() {
  const { state, dispatch } = useStore()
  const nav = useNav()
  const { requestClose, sheet } = useCloseFlow()
  const ids = { name: useId(), contract: useId(), start: useId(), end: useId() }

  useEffect(() => {
    if (state.flow && state.flow.step !== 1) dispatch({ type: 'setStep', step: 1 })
  }, [state.flow, dispatch])

  if (!state.flow) return null
  const form = state.flow.form
  const check = checkDetails(form)
  const prefilled = (field: string) => !form.confirmed.includes(field)
  const shown = (field: keyof typeof check.errors, ...fields: string[]) =>
    fields.some((f) => form.confirmed.includes(f)) ? check.errors[field] : undefined

  const set = (patch: Partial<JobForm>, ...confirm: string[]) =>
    dispatch({ type: 'updateForm', patch, confirm })

  const next = () => {
    dispatch({ type: 'updateForm', patch: {}, confirm: [...FIELDS] })
    nav.push({ name: 'costs' })
  }

  return (
    <Screen label="Job details, step 1 of 3">
      <TaskHeader step={1} onPress={requestClose} />
      <Block>
        <Card gap={16}>
          <Field label="Job name" htmlFor={ids.name} error={shown('name', 'name')}>
            <Input
              id={ids.name}
              value={form.name}
              prefilled={prefilled('name')}
              onChange={(e) => set({ name: e.target.value }, 'name')}
              autoComplete="off"
              enterKeyHint="next"
            />
          </Field>
          <Field label="Contract value" htmlFor={ids.contract} error={shown('contract', 'contract')}>
            <Input
              id={ids.contract}
              value={form.contract ? `$${form.contract}` : ''}
              placeholder="$0"
              inputMode="numeric"
              prefilled={prefilled('contract')}
              onChange={(e) => set({ contract: formatContract(e.target.value) }, 'contract')}
              autoComplete="off"
            />
          </Field>
          <DateField
            id={ids.start}
            label="Proposed start date"
            day={form.startDay}
            month={form.startMonth}
            year={form.startYear}
            prefilled={{
              day: prefilled('startDay'),
              month: prefilled('startMonth'),
              year: prefilled('startYear'),
            }}
            error={shown('startDay', 'startDay', 'startMonth', 'startYear')}
            onDay={(v) => set({ startDay: v }, 'startDay')}
            onMonth={(v) => set({ startMonth: v }, 'startMonth')}
            onYear={(v) => set({ startYear: v }, 'startYear')}
          />
          <DateField
            id={ids.end}
            label="Expected end date"
            day={form.endDay}
            month={form.endMonth}
            year={form.endYear}
            prefilled={{ day: prefilled('endDay'), month: prefilled('endMonth'), year: prefilled('endYear') }}
            error={shown('endDay', 'endDay', 'endMonth', 'endYear', 'startDay', 'startMonth', 'startYear')}
            onDay={(v) => set({ endDay: v }, 'endDay')}
            onMonth={(v) => set({ endMonth: v }, 'endMonth')}
            onYear={(v) => set({ endYear: v }, 'endYear')}
          />
          <div className={styles.duration}>
            <span>Duration</span>
            <strong>{check.duration ? plural(check.duration, 'week', 'weeks') : '–'}</strong>
          </div>
        </Card>
      </Block>
      <Block>
        <Button onClick={next} disabled={!check.valid}>
          Review costs
        </Button>
      </Block>
      {sheet}
    </Screen>
  )
}

/** Three inputs in one row: day (typed), month and year (native pickers). */
function DateField({
  id,
  label,
  day,
  month,
  year,
  prefilled,
  error,
  onDay,
  onMonth,
  onYear,
}: {
  id: string
  label: string
  day: string
  month: number
  year: number
  prefilled: { day: boolean; month: boolean; year: boolean }
  error?: string
  onDay: (v: string) => void
  onMonth: (v: number) => void
  onYear: (v: number) => void
}) {
  return (
    <Field label={label} htmlFor={id} error={error}>
      <div className={styles.dateRow}>
        <Input
          id={id}
          className={styles.day}
          value={day}
          inputMode="numeric"
          maxLength={2}
          aria-label={`${label}, day`}
          prefilled={prefilled.day}
          invalid={!!error}
          onChange={(e) => onDay(e.target.value.replace(/[^0-9]/g, ''))}
          autoComplete="off"
        />
        <Select
          className={styles.month}
          value={month}
          options={MONTH_OPTIONS}
          label={`${label}, month`}
          title={`${label} · Month`}
          prefilled={prefilled.month}
          onChange={(v) => onMonth(Number(v))}
        />
        <Select
          className={styles.year}
          value={year}
          options={YEAR_OPTIONS}
          label={`${label}, year`}
          title={`${label} · Year`}
          prefilled={prefilled.year}
          onChange={(v) => onYear(Number(v))}
        />
      </div>
    </Field>
  )
}
