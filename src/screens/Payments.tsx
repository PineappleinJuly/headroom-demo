import { useEffect, useState } from 'react'
import { jobWeekDate, shortDate } from '../engine/dates'
import { money, signedMoney } from '../engine/format'
import { paymentAmounts } from '../engine/forecast'
import { checkDetails, firstMissingPayment, totalPercent } from '../app/jobForm'
import { useNav } from '../app/navigator'
import { useStore } from '../app/store'
import { Button } from '../components/Button'
import { InfoButton, LineItem, TitleBlock } from '../components/Bits'
import { TaskHeader } from '../components/Header'
import { Block, Card, Divider, Screen } from '../components/Screen'
import { Sheet, SheetActions, SheetText } from '../components/Sheet'
import { useCloseFlow } from '../sheets/CloseConfirm'
import { flashRow } from './flash'

/** 02c · Payments (step 3 of 3): deposit, progress and final payments. */
export function Payments() {
  const { state, dispatch } = useStore()
  const nav = useNav()
  const { requestClose, sheet } = useCloseFlow()
  // Payment rules open once on the first visit to step 3, then only from the ⓘ.
  const [rulesOpen, setRulesOpen] = useState(() => !state.seen.paymentRules)

  useEffect(() => {
    if (!state.seen.paymentRules) dispatch({ type: 'markSeen', key: 'paymentRules' })
  }, [state.seen.paymentRules, dispatch])
  useEffect(() => {
    if (state.flow && state.flow.step !== 3) dispatch({ type: 'setStep', step: 3 })
  }, [state.flow, dispatch])

  if (!state.flow) return null
  const form = state.flow.form
  const { contract: contractValue, start } = checkDetails(form)
  const contract = contractValue ?? 0
  const pct = totalPercent(form)
  const amounts = paymentAmounts(contract, form.payments)

  const next = () => {
    const missing = firstMissingPayment(form)
    if (missing) return flashRow(`payment-${missing}`)
    dispatch({ type: 'updateForm', patch: {} })
    nav.push({ name: 'result' })
  }

  return (
    <Screen label="Payments, step 3 of 3">
      <TaskHeader step={3} onPress={requestClose} onBack={() => nav.pop()} />
      <Block>
        <Card>
          <TitleBlock
            title="Expected customer payments"
            info={<InfoButton label="Payment rules" onClick={() => setRulesOpen(true)} />}
            helper="Dates are the week you expect each payment to clear."
            action={
              <Button variant="secondary" onClick={() => nav.push({ name: 'editPayments' })}>
                Edit
              </Button>
            }
          />
          {form.payments.map((p, i) =>
            p.week == null ? (
              <LineItem
                key={p.id}
                id={`payment-${p.id}`}
                name={p.name}
                detail={`${p.percent}% of contract · no date set`}
                value="Date needed"
                tone="error"
                onClick={() => nav.push({ name: 'editPayments' })}
              />
            ) : (
              <LineItem
                key={p.id}
                id={`payment-${p.id}`}
                name={p.name}
                detail={`${start ? shortDate(jobWeekDate(start, p.week)) : `Week ${p.week}`} · ${p.percent}% of contract`}
                value={signedMoney(amounts[i])}
                tone="in"
              />
            ),
          )}
          <Divider />
          <LineItem
            name="Total"
            detail={`${money(amounts.reduce((a, b) => a + b, 0))} of ${money(contract)} scheduled · ${pct}%`}
            value={money(amounts.reduce((s, a) => s + a, 0))}
          />
        </Card>
      </Block>
      <Block>
        <Button onClick={next}>See cash impact</Button>
      </Block>

      <Sheet open={rulesOpen} onClose={() => setRulesOpen(false)} title="Payment rules">
        <SheetText>Payment rules vary by state. Check your local limits before you agree to terms.</SheetText>
        <SheetActions>
          <Button onClick={() => setRulesOpen(false)}>Got it</Button>
        </SheetActions>
      </Sheet>
      {sheet}
    </Screen>
  )
}
