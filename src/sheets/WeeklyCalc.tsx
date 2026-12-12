import { useState } from 'react'
import { shortDate } from '../engine/dates'
import { money, signedMoney } from '../engine/format'
import { ACTIVE_JOBS } from '../data/fixtures'
import { jobFlows } from '../engine/forecast'
import { useNav, type Scenario } from '../app/navigator'
import { useScenario } from '../app/scenario'
import { useStore } from '../app/store'
import { Button } from '../components/Button'
import { InfoButton, TitleBlock } from '../components/Bits'
import { SheetHeader } from '../components/Header'
import { Block, Card, Screen } from '../components/Screen'
import { Sheet, SheetActions } from '../components/Sheet'
import styles from './WeeklyCalc.module.css'

/** Weekly breakdown: full-height sheet with the 13-week table behind a result. */
export function WeeklyCalc({ scenario }: { scenario: Scenario }) {
  const nav = useNav()
  const { derived } = useStore()
  const resolved = useScenario(scenario)
  const [howOpen, setHowOpen] = useState(false)
  if (!resolved) return null

  const { result, job, business } = resolved
  const low = result.summary.lowest
  const short = low.closing < 0
  const existing = derived.activeCount - (resolved.view?.active ? 1 : 0)
  const costs = job ? job.costs.reduce((s, c) => s + (c.amount ?? 0), 0) : 0
  const jobWeeks = job ? jobFlows(job) : []
  const jobIn = jobWeeks.reduce((s, f) => s + f.in, 0)
  const jobOut = jobWeeks.reduce((s, f) => s + f.out, 0)

  return (
    <Screen gap={16} label="Weekly breakdown">
      <SheetHeader label="Close" onPress={() => nav.pop()} />
      <Block>
        <Card gap={16}>
          <TitleBlock
            title="Weekly breakdown"
            info={<InfoButton label="How this is calculated" onClick={() => setHowOpen(true)} />}
            helper="Closing cash = last week’s closing cash + money in − money out."
          />
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Week of</th>
                <th scope="col">In</th>
                <th scope="col">Out</th>
                <th scope="col">Closing</th>
              </tr>
            </thead>
            <tbody>
              <tr className={styles.opening}>
                <th scope="row" colSpan={3}>
                  Opening cash · Nov 30
                </th>
                <td className={styles.closing}>{money(business.startCash)}</td>
              </tr>
              {result.weeks.map((w) => (
                <tr key={w.index} className={w.index === low.index ? styles.lowest : undefined}>
                  <th scope="row">
                    {shortDate(w.date)}
                  </th>
                  <td className={styles.in}>{signedMoney(w.in)}</td>
                  <td>{w.out ? signedMoney(-w.out) : '$0'}</td>
                  <td className={styles.closing}>{money(w.closing)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={styles.note}>
            Highlighted: your lowest projected week-end balance{short ? ', below $0' : ''}.
          </p>
          <p className={styles.scope}>
            In and Out combine the sample business forecast (regular costs and active jobs)
            {job ? ` with this job: ${money(jobIn)} in and ${money(jobOut)} out across these weeks` : ''}. Weekly totals
            can hide a shortfall within a week.
          </p>
        </Card>
      </Block>

      <Sheet open={howOpen} onClose={() => setHowOpen(false)} title="How this is calculated">
        <div className={styles.how}>
          <p>
            {job
              ? `Based on ${money(business.startCash)} starting cash, ${existing} existing ${existing === 1 ? 'job' : 'jobs'}, a ${money(job.contract)} contract with ${money(costs)} of new-job costs, a ${money(business.reserve)} reserve and on-time customer payments.`
              : `Based on ${money(business.startCash)} starting cash, ${derived.activeCount} active jobs (including ${ACTIVE_JOBS.length} already under way), a ${money(business.reserve)} reserve and on-time customer payments.`}
          </p>
          <p>Closing cash = prior cash + receipts − costs. Preset numbers; no AI-generated calculations.</p>
        </div>
        <SheetActions>
          <Button onClick={() => setHowOpen(false)}>Got it</Button>
        </SheetActions>
      </Sheet>
    </Screen>
  )
}
