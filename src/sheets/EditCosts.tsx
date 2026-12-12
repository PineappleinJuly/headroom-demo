import { useState } from 'react'
import { UnsavedSheet } from './UnsavedSheet'
import { jobWeekDate, shortDate } from '../engine/dates'
import { money, parseMoney, percent } from '../engine/format'
import type { CostLine } from '../engine/forecast'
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

const BUILT_IN = new Set(['materials', 'labor'])

/** Edit costs: full-height sheet over step 2. Cancel discards; Save returns with new totals. */
export function EditCosts() {
  const { state, dispatch } = useStore()
  const nav = useNav()
  const form = state.flow?.form
  const [rows, setRows] = useState<CostLine[]>(() => form?.costs ?? [])
  const [edited, setEdited] = useState<Set<string>>(() => new Set(form?.costsEdited ? rows.map((r) => r.id) : []))
  const [leaving, setLeaving] = useState(false)
  const dirty = !!form && JSON.stringify(rows) !== JSON.stringify(form.costs)
  // Cancel or an edge swipe with unsaved edits asks first.
  useLeaveGuard(() => {
    if (!dirty) return true
    setLeaving(true)
    return false
  })
  if (!form) return null

  const { duration: jobWeeks, start } = checkDetails(form)
  const duration = jobWeeks ?? 13
  // Dates for each job week; the week number stays as secondary text in the picker.
  const weekOptions = Array.from({ length: Math.max(26, duration) }, (_, i) => ({
    value: i + 1,
    label: start ? shortDate(jobWeekDate(start, i + 1)) : `Week ${i + 1}`,
    detail: `Week ${i + 1}`,
  }))
  const contract = checkDetails(form).contract ?? 0
  const invalid = rows.some((r) => r.from > r.to || !r.name.trim())
  const total = rows.some((r) => r.amount == null) ? null : rows.reduce((s, r) => s + (r.amount ?? 0), 0)
  const margin = total == null ? null : contract - total

  const update = (id: string, patch: Partial<CostLine>) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)))
    setEdited((e) => new Set(e).add(id))
  }

  const save = () => {
    if (invalid) return revealFirstProblem()
    dispatch({ type: 'updateForm', patch: { costs: rows, costsEdited: true } })
    nav.pop({ force: true })
  }

  return (
    <Screen gap={16} label="Edit costs">
      <SheetHeader label="Cancel" onPress={() => nav.pop()} />
      <Block>
        <Card>
          {rows.map((r) => (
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
                    aria-label="Cost name"
                    aria-invalid={!r.name.trim() || undefined}
                    onChange={(e) => update(r.id, { name: e.target.value })}
                  />
                )}
                <div className={styles.inputs}>
                  <Field label="Amount" size="sheet" className={styles.grow}>
                    <Input
                      size="sheet"
                      value={r.amount == null ? '' : money(r.amount)}
                      placeholder="$0"
                      inputMode="numeric"
                      aria-label={`${r.name} amount`}
                      prefilled={!edited.has(r.id)}
                      onChange={(e) => update(r.id, { amount: parseMoney(e.target.value) })}
                    />
                  </Field>
                  <Field label="From" size="sheet" className={styles.week}>
                    <Select
                      size="sheet"
                      value={r.from}
                      options={weekOptions}
                      label={`${r.name} from`}
                      title={`${r.name} · From`}
                      prefilled={!edited.has(r.id)}
                      invalid={r.from > r.to}
                      onChange={(v) => update(r.id, { from: Number(v) })}
                    />
                  </Field>
                  <Field label="To" size="sheet" className={styles.week}>
                    <Select
                      size="sheet"
                      value={r.to}
                      options={weekOptions}
                      label={`${r.name} to`}
                      title={`${r.name} · To`}
                      prefilled={!edited.has(r.id)}
                      invalid={r.from > r.to}
                      onChange={(v) => update(r.id, { to: Number(v) })}
                    />
                  </Field>
                </div>
                {r.from > r.to && <FieldError>From must come before To</FieldError>}
              </div>
            </SwipeRow>
          ))}
          <Divider />
          <LineItem
            name="Total estimated costs"
            detail={
              margin == null
                ? 'Needs more information'
                : margin >= 0
                  ? `${money(margin)} left after entered job costs\u00a0(${percent(contract ? (margin / contract) * 100 : 0)})`
                  : `Costs are ${money(-margin)} more than the contract`
            }
            value={total == null ? 'N/A' : money(-total)}
          />
          <div>
            <Button
              variant="secondary"
              onClick={() => {
                const id = newId()
                setRows((rs) => [...rs, { id, name: 'New cost', amount: null, from: 1, to: 1 }])
                setEdited((e) => new Set(e).add(id))
              }}
            >
              Add a cost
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
        text="You changed the costs but haven’t saved them. If you leave now, the changes will be lost."
        saveLabel="Save changes"
        canSave={!invalid}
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
