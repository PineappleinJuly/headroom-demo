import { useState } from 'react'
import { UnsavedSheet } from './UnsavedSheet'
import { jobWeekDate, shortDate } from '../engine/dates'
import { money } from '../engine/format'
import { paymentAmounts, type PaymentLine } from '../engine/forecast'
import { checkDetails } from '../app/jobForm'
import { useLeaveGuard, useNav } from '../app/navigator'
import { newId, useStore } from '../app/store'
import { Button } from '../components/Button'
import { LineItem } from '../components/Bits'
import { Field, FieldError, Input, Select } from '../components/Field'
import { SheetHeader } from '../components/Header'
import { Block, Card, Divider, Screen } from '../components/Screen'
import { SwipeRow } from '../components/SwipeRow'
import { revealFirstProblem } from '../screens/flash'
import styles from './EditSheets.module.css'

const BUILT_IN = new Set(['deposit', 'progress', 'completion'])
const NO_WEEK = ''

/** Edit payments: same sheet pattern as Edit costs. Percentages must add up to 100%. */
export function EditPayments() {
  const { state, dispatch } = useStore()
  const nav = useNav()
  const form = state.flow?.form
  const [rows, setRows] = useState<PaymentLine[]>(() => form?.payments ?? [])
  const [edited, setEdited] = useState<Set<string>>(() => new Set(form?.paymentsEdited ? rows.map((r) => r.id) : []))
  const [leaving, setLeaving] = useState(false)
  const dirty = !!form && JSON.stringify(rows) !== JSON.stringify(form.payments)
  // Cancel or an edge swipe with unsaved edits asks first.
  useLeaveGuard(() => {
    if (!dirty) return true
    setLeaving(true)
    return false
  })
  if (!form) return null

  const { contract, duration, start } = checkDetails(form)
  const weekOptions = [
    { value: NO_WEEK, label: 'No date' },
    ...Array.from({ length: Math.max(13, duration ?? 13) }, (_, i) => ({
      value: String(i + 1),
      label: start ? shortDate(jobWeekDate(start, i + 1)) : `Week ${i + 1}`,
      detail: `Week ${i + 1}`,
    })),
  ]
  const total = rows.reduce((s, r) => s + r.percent, 0)
  const amounts = paymentAmounts(contract ?? 0, rows)
  const valid = total === 100 && rows.every((r) => r.name.trim())

  const update = (id: string, patch: Partial<PaymentLine>) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)))
    setEdited((e) => new Set(e).add(id))
  }

  const save = () => {
    if (!valid) return revealFirstProblem()
    dispatch({ type: 'updateForm', patch: { payments: rows, paymentsEdited: true } })
    nav.pop({ force: true })
  }

  return (
    <Screen gap={16} label="Edit payments">
      <SheetHeader label="Cancel" onPress={() => nav.pop()} />
      <Block>
        <Card>
          {rows.map((r, i) => (
            <SwipeRow
              key={r.id}
              enabled={!BUILT_IN.has(r.id)}
              onDelete={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}
            >
              <div className={styles.group}>
                {BUILT_IN.has(r.id) ? (
                  <h3 className={styles.rowName}>{r.name}</h3>
                ) : (
                  <input
                    className={styles.nameInput}
                    value={r.name}
                    aria-label="Payment name"
                    aria-invalid={!r.name.trim() || undefined}
                    onChange={(e) => update(r.id, { name: e.target.value })}
                  />
                )}
                <div className={styles.inputs}>
                  <Field label="Date" size="sheet" className={styles.week}>
                    <Select
                      size="sheet"
                      value={r.week == null ? NO_WEEK : String(r.week)}
                      options={weekOptions}
                      label={`${r.name} date`}
                      title={`${r.name} · Date`}
                      prefilled={!edited.has(r.id)}
                      onChange={(v) => update(r.id, { week: v === NO_WEEK ? null : Number(v) })}
                    />
                  </Field>
                  <Field label="% of contract" size="sheet" className={styles.percent}>
                    <Input
                      size="sheet"
                      value={`${r.percent}%`}
                      inputMode="numeric"
                      aria-label={`${r.name} percent of contract`}
                      prefilled={!edited.has(r.id)}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/[^0-9]/g, '')
                        update(r.id, { percent: Math.min(100, Number(digits || 0)) })
                      }}
                    />
                  </Field>
                  <Field label="Amount" size="sheet" className={styles.grow}>
                    <span className={styles.readonly}>{money(amounts[i])}</span>
                  </Field>
                </div>
              </div>
            </SwipeRow>
          ))}
          <Divider />
          <div className={styles.group}>
            <LineItem
              name="Total"
              detail={total === 100 ? '100% of the contract scheduled' : undefined}
              value={money(amounts.reduce((s, a) => s + a, 0))}
            />
            {total !== 100 && <FieldError>Payments must add up to 100%</FieldError>}
          </div>
          <div>
            <Button
              variant="secondary"
              onClick={() => {
                const id = newId()
                setRows((rs) => [...rs, { id, name: 'New payment', percent: 0, week: null }])
                setEdited((e) => new Set(e).add(id))
              }}
            >
              Add a payment
            </Button>
          </div>
        </Card>
      </Block>
      <Block className={styles.save}>
        <Button onClick={save}>
          Save
        </Button>
      </Block>
      <UnsavedSheet
        open={leaving}
        title="Save your changes?"
        text="You changed the payments but haven’t saved them. If you leave now, the changes will be lost."
        saveLabel="Save changes"
        canSave={valid}
        onSave={() => {
          setLeaving(false)
          save()
        }}
        onDiscard={() => {
          setLeaving(false)
          nav.pop({ force: true })
        }}
        onClose={() => setLeaving(false)}
      />
    </Screen>
  )
}
