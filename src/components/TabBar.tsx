import { useEffect, useState } from 'react'
import { GlassSurface } from './LiquidGlass'
import homeIcon from '../assets/figma/tab-home.svg'
import cashIcon from '../assets/figma/tab-cash.svg'
import projectsIcon from '../assets/figma/tab-projects.svg'
import paymentsIcon from '../assets/figma/tab-payments.svg'
import styles from './TabBar.module.css'

export type TabId = 'home' | 'cash' | 'projects' | 'payments'

const TABS: { id: TabId; label: string; icon: string; built: boolean }[] = [
  { id: 'home', label: 'Home', icon: homeIcon, built: true },
  { id: 'cash', label: 'Cash', icon: cashIcon, built: false },
  { id: 'projects', label: 'Projects', icon: projectsIcon, built: true },
  { id: 'payments', label: 'Payments', icon: paymentsIcon, built: false },
]

// Remembered across screens so the capsule can spring from the last tab to the new one.
let lastIndex: number | null = null

/** Floating glass tab bar. Cash and Payments are shown but not built in this demo. */
export function TabBar({ active, onSelect }: { active: TabId; onSelect: (tab: 'home' | 'projects') => void }) {
  const [notice, setNotice] = useState(false)
  const index = TABS.findIndex((t) => t.id === active)
  const [shown, setShown] = useState(lastIndex ?? index)
  const [moving, setMoving] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setMoving(shown !== index)
      setShown(index)
    })
    lastIndex = index
    return () => cancelAnimationFrame(id)
  }, [index])

  return (
    <>
      {notice && (
        <div className={styles.notice} role="status" onAnimationEnd={() => setNotice(false)}>
          Not in this demo
        </div>
      )}
      <GlassSurface as="nav" className={styles.bar} aria-label="Tabs">
        {/* Flat selected state: a plain translucent fill, no glass layers, rim or shadow. */}
        <span
          className={`${styles.indicator} ${moving ? styles.moving : ''}`}
          style={{ transform: `translateX(${shown * 100}%)` }}
          onAnimationEnd={() => setMoving(false)}
          aria-hidden="true"
        />
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`${styles.tab} ${tab.id === active ? styles.active : ''} ${tab.built ? '' : styles.unbuilt}`}
            aria-current={tab.id === active ? 'page' : undefined}
            aria-label={tab.built ? undefined : `${tab.label}, not in this demo`}
            onClick={() => {
              if (tab.built) onSelect(tab.id as 'home' | 'projects')
              else setNotice(true)
            }}
          >
            {!tab.built && (
              <span className={styles.soon} aria-hidden="true">
                Soon
              </span>
            )}
            <img src={tab.icon} alt="" width={24} height={24} />
            <span>{tab.label}</span>
          </button>
        ))}
      </GlassSurface>
    </>
  )
}
