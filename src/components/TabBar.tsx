import { useState } from 'react'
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

/** Floating glass tab bar. Cash and Payments are shown but not built in this demo. */
export function TabBar({ active, onSelect }: { active: TabId; onSelect: (tab: 'home' | 'projects') => void }) {
  const [notice, setNotice] = useState(false)
  return (
    <>
      {notice && (
        <div className={styles.notice} role="status" onAnimationEnd={() => setNotice(false)}>
          Not in this demo
        </div>
      )}
      <nav className={`${styles.bar} liquid-glass`} aria-label="Tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`${styles.tab} ${tab.id === active ? `${styles.active} glass-rim` : ''}`}
            aria-current={tab.id === active ? 'page' : undefined}
            onClick={() => {
              if (tab.built) onSelect(tab.id as 'home' | 'projects')
              else setNotice(true)
            }}
          >
            <img src={tab.icon} alt="" width={24} height={24} />
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </>
  )
}
