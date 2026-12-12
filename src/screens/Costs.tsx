import { useEffect } from 'react'
import { jobWeekDate, shortDate, type ISODate } from '../engine/dates'
import { money, percent } from '../engine/format'
import { splitCost } from '../engine/forecast'
import { checkDetails, firstMissingCost, totalCosts } from '../app/jobForm'
import { useNav } from '../app/navigator'
import { useStore } from '../app/store'
import { Button } from '../components/Button'
import { LineItem, TitleBlock } from '../components/Bits'
import { TaskHeader } from '../components/Header'
import { Block, Card, Divider, Screen } from '../components/Screen'
import { useCloseFlow } from '../sheets/CloseConfirm'
import { flashRow } from './flash'

/** "Dec 7", or "Dec 14 – Jan 11 · about $6,000 a week" for a cost spread over weeks. */
export function costWhenText(start: ISODate, from: number, to: number, amount: number | null): string {
  if (from === to) return shortDate(jobWeekDate(start, from))
  const weeks = to - from + 1
  const each = amount != null ? ` · about\u00a0${money(splitCost(amount, weeks)[0])}\u00a0a\u00a0week` : ''
  return `${shortDate(jobWeekDate(start, from))} – ${shortDate(jobWeekDate(start, to))}${each}`
}

/** 02b · Costs (step 2 of 3): read-only list with Edit, total and margin. */
export function Costs() {
  const { state, dispatch } = useStore()
  const nav = useNav()
  const { requestClose, sheet } = useCloseFlow()

  useEffect(() => {
    if (state.flow && state.flow.step !== 2) dispatch({ type: 'setStep', step: 2 })
  }, [state.flow, dispatch])

  if (!state.flow) return null
  const form = state.flow.form
  const { contract: contractValue, start } = checkDetails(form)
  const contract = contractValue ?? 0
  const total = totalCosts(form)
  const margin = total != null ? contract - total : null

  const next = () => {
    const missing = firstMissingCost(form)
    if (missing) return flashRow(`cost-${missing}`)
    dispatch({ type: 'updateForm', patch: {} })
    nav.push({ name: 'payments' })
  }

  return (
    <Screen label="Costs, step 2 of 3">
      <TaskHeader step={2} onPress={requestClose} onBack={() => nav.pop()} />
      <Block>
        <Card>
          <TitleBlock
            title="When you expect to pay"
            helper="Include materials, labor and other job costs."
            action={
              <Button variant="secondary" onClick={() => nav.push({ name: 'editCosts' })}>
                Edit
              </Button>
            }
          />
          {form.costs.map((c) =>
            c.amount == null ? (
              <LineItem
                key={c.id}
                id={`cost-${c.id}`}
                name={c.name}
                detail="Add a cost, or confirm $0"
                value="Missing"
                tone="error"
                onClick={() => nav.push({ name: 'editCosts' })}
              />
            ) : (
              <LineItem
                key={c.id}
                id={`cost-${c.id}`}
                name={c.name}
                detail={start ? costWhenText(start, c.from, c.to, c.amount) : ''}
                value={money(-c.amount)}
              />
            ),
          )}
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
        </Card>
      </Block>
      <Block>
        <Button onClick={next}>Review payments</Button>
      </Block>
      {sheet}
    </Screen>
  )
}
