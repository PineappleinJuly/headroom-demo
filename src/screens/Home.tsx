import { useEffect, useRef, useState } from 'react'
import chevron from '../assets/figma/chevron.svg'
import { ACCOUNT } from '../data/fixtures'
import { shortDate } from '../engine/dates'
import { money } from '../engine/format'
import { summary } from '../engine/status'
import { useNav } from '../app/navigator'
import { useStore } from '../app/store'
import { Button } from '../components/Button'
import { Chart } from '../components/Chart'
import { AppHeader } from '../components/Header'
import { RelayIcon } from '../components/Bits'
import { Block, Card, Screen } from '../components/Screen'
import { Sheet } from '../components/Sheet'
import { TabBar } from '../components/TabBar'
import { Tag } from '../components/Tag'
import { ConnectDemoSheet, ConnectFirstSheet, DemoSheet } from '../sheets/AppSheets'
import styles from './Home.module.css'

const HORIZONS = [4, 8, 13] as const

/** 01 · Cash insights. Cash, status, reserve, the 13-week forecast and the tab bar. */
export function Home() {
  const { state, dispatch, derived } = useStore()
  const nav = useNav()
  const [horizon, setHorizon] = useState<(typeof HORIZONS)[number]>(13)
  const [sheet, setSheet] = useState<'horizon' | 'demo' | 'connect' | 'connectDemo' | null>(null)
  const chartBox = useRef<HTMLDivElement>(null)
  const [chartHeight, setChartHeight] = useState(405)

  useEffect(() => {
    const el = chartBox.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setChartHeight(Math.max(220, Math.floor(el.clientHeight))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [state.connected])

  const addJob = () => {
    if (!state.connected) return setSheet('connect')
    dispatch({ type: 'startFlow' })
    nav.push({ name: 'job' })
  }

  const { home, activeCount, held, availableCash } = derived
  // The status always reflects all 13 weeks, even on a shorter view.
  const full = home.summary
  const shown = home.weeks.slice(0, horizon)
  const shownLow = summary(shown, ACCOUNT.reserve).lowest

  return (
    <Screen
      gap={16}
      tabBar
      label="Home"
      overlay={<TabBar active="home" onSelect={(tab) => tab === 'projects' && nav.reset({ name: 'projects' })} />}
    >
      <AppHeader onAvatar={() => setSheet('demo')} onAddJob={addJob} />

      {!state.connected ? (
        <Block>
          <Card gap={12}>
            <h2 className={styles.cardTitle}>Connect your Relay account</h2>
            <p className={styles.para}>
              See your available cash and a 13-week forecast. Headroom only reads your balance and never moves money
              without your confirmation.
            </p>
            <div>
              <Button variant="outline" onClick={() => setSheet('connectDemo')}>
                Connect Relay account
              </Button>
            </div>
          </Card>
        </Block>
      ) : (
        <>
          <Block>
            <div className={styles.overview}>
              <div className={styles.labelRow}>
                <span className={styles.label}>Available business cash</span>
                <span className={styles.source}>
                  <RelayIcon size={20} />
                  <span>Checking ••{ACCOUNT.last4}</span>
                </span>
              </div>
              <p className={`figure ${styles.cash}`}>{money(availableCash)}</p>
              {held > 0 ? (
                <>
                  <div className={styles.statusRow}>
                    <Tag status={full.status} />
                  </div>
                  <div className={styles.facts}>
                    <span className={styles.fact}>
                      <span className={styles.factLabel}>Reserve</span>
                      <span className={styles.factValue}>{money(ACCOUNT.reserve)}</span>
                    </span>
                    <span className={styles.fact}>
                      <span className={styles.factLabel}>Held in Relay</span>
                      <span className={styles.factValue}>{money(held)}</span>
                    </span>
                  </div>
                </>
              ) : (
                <div className={styles.statusRow}>
                  <Tag status={full.status} />
                  <span className={styles.fact}>
                    <span className={styles.factLabel}>Minimum reserve</span>
                    <span className={styles.factValue}>{money(ACCOUNT.reserve)}</span>
                  </span>
                </div>
              )}
            </div>
          </Block>

          <Block className={styles.grow}>
            <Card gap={12} className={styles.chartCard}>
              <div className={styles.titleRow}>
                <button
                  type="button"
                  className={styles.horizon}
                  onClick={() => setSheet('horizon')}
                  aria-haspopup="dialog"
                >
                  Next {horizon} weeks
                  <img src={chevron} alt="" width={11} height={6.5} className={styles.chevron} />
                </button>
                <Button variant="secondary" className={styles.pill} onClick={() => nav.reset({ name: 'projects' })}>
                  Based on {activeCount} active {activeCount === 1 ? 'job' : 'jobs'}
                </Button>
              </div>
              <div ref={chartBox} className={styles.chartBox}>
                <Chart
                  variant="home"
                  points={shown}
                  reserve={ACCOUNT.reserve}
                  height={chartHeight}
                  label={`Forecast of closing cash for the next ${horizon} weeks. Lowest: ${money(shownLow.closing)} on ${shortDate(shownLow.date)}. Reserve ${money(ACCOUNT.reserve)}.`}
                />
              </div>
            </Card>
          </Block>
        </>
      )}

      <Sheet open={sheet === 'horizon'} onClose={() => setSheet(null)} title="Forecast horizon" gap={4} indentTitle>
        <div className={styles.options} role="radiogroup" aria-label="Forecast horizon">
          {HORIZONS.map((h) => (
            <button
              key={h}
              type="button"
              role="radio"
              aria-checked={h === horizon}
              className={`${styles.option} ${h === horizon ? styles.optionSelected : ''}`}
              onClick={() => {
                setHorizon(h)
                setSheet(null)
              }}
            >
              Next {h} weeks
            </button>
          ))}
        </div>
      </Sheet>
      <DemoSheet open={sheet === 'demo'} onClose={() => setSheet(null)} />
      <ConnectFirstSheet open={sheet === 'connect'} onClose={() => setSheet(null)} />
      <ConnectDemoSheet open={sheet === 'connectDemo'} onClose={() => setSheet(null)} />
    </Screen>
  )
}
