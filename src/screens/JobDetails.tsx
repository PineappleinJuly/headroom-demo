import { useEffect, useId } from 'react'
import { dateParts, makeDate, type ISODate } from '../engine/dates'
import { plural } from '../engine/format'
import { checkDetails, FIELDS } from '../app/jobForm'
import { useLeaveGuard, useNav } from '../app/navigator'
import { useStore } from '../app/store'
import type { JobForm } from '../app/types'
import { Button } from '../components/Button'
import { DateField } from '../components/DatePicker'
import { Field, Input } from '../components/Field'
import { TaskHeader } from '../components/Header'
import { Block, Card, Screen } from '../components/Screen'
import { useCloseFlow } from '../sheets/CloseConfirm'
import { revealFirstProblem } from './flash'
import styles from './Steps.module.css'

function formatContract(text: string): string {
  const digits = text.replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '')
  return digits ? Number(digits).toLocaleString('en-US') : ''
}

/** 02 · Job details (step 1 of 3). */
export function JobDetails() {
  const { state, dispatch } = useStore()
  const nav = useNav()
  const { requestClose, sheet } = useCloseFlow()
  // Swiping back from step 1 leaves the flow, so it behaves like the close button.
  useLeaveGuard(() => {
    requestClose()
    return false
  })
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
    // Confirming every field shows its message; then go to the first one that needs fixing.
    if (!check.valid) return void requestAnimationFrame(revealFirstProblem)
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
          <JobDateField
            id={ids.start}
            label="Proposed start date"
            day={form.startDay}
            month={form.startMonth}
            year={form.startYear}
            prefilled={prefilled('startDay')}
            error={shown('startDay', 'startDay')}
            onPick={(iso) => {
              const d = dateParts(iso)
              set({ startDay: String(d.day), startMonth: d.month, startYear: d.year }, 'startDay', 'startMonth', 'startYear')
            }}
          />
          <JobDateField
            id={ids.end}
            label="Expected end date"
            day={form.endDay}
            month={form.endMonth}
            year={form.endYear}
            prefilled={prefilled('endDay')}
            error={shown('endDay', 'endDay', 'startDay')}
            onPick={(iso) => {
              const d = dateParts(iso)
              set({ endDay: String(d.day), endMonth: d.month, endYear: d.year }, 'endDay', 'endMonth', 'endYear')
            }}
          />
          <div className={styles.duration}>
            <span>Duration</span>
            <strong>{check.duration ? plural(check.duration, 'week', 'weeks') : '–'}</strong>
          </div>
        </Card>
      </Block>
      <Block>
        <Button onClick={next}>
          Review costs
        </Button>
      </Block>
      {sheet}
    </Screen>
  )
}

/** One date field that opens the date wheel; stored as day, month and year on the form. */
function JobDateField({
  id,
  label,
  day,
  month,
  year,
  prefilled,
  error,
  onPick,
}: {
  id: string
  label: string
  day: string
  month: number
  year: number
  prefilled: boolean
  error?: string
  onPick: (iso: ISODate) => void
}) {
  const value = makeDate(year, month, Number(day) || 1) ?? makeDate(year, month, 1)!
  return (
    <Field label={label} htmlFor={id} error={error}>
      <DateField id={id} title={label} value={value} prefilled={prefilled} invalid={!!error} onChange={onPick} />
    </Field>
  )
}
