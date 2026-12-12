import { useEffect, useMemo, useRef, useState } from 'react'
import qrcode from 'qrcode-generator'
import { NavProvider, SHEET_ROUTES, useNav, type Route } from './navigator'
import { StoreProvider, useStore } from './store'
import { StatusBar } from './StatusBar'
import { LiquidGlassFilter } from '../components/LiquidGlass'
import styles from './PhoneFrame.module.css'
import motion from './motion.module.css'
import { Home } from '../screens/Home'
import { Projects } from '../screens/Projects'
import { JobDetails } from '../screens/JobDetails'
import { Costs } from '../screens/Costs'
import { Payments } from '../screens/Payments'
import { Result } from '../screens/Result'
import { Adjust } from '../screens/Adjust'
import { EditCosts } from '../sheets/EditCosts'
import { EditPayments } from '../sheets/EditPayments'
import { WeeklyCalc } from '../sheets/WeeklyCalc'

const DEVICE_W = 393
const DEVICE_H = 852
/** Full screen, no frame: a phone in portrait, or a phone held sideways. Same query as the CSS. */
const PHONE_QUERY = '(max-width: 480px), (max-height: 500px) and (pointer: coarse)'

function useDeviceScale(): number {
  const get = () => {
    if (typeof window === 'undefined' || window.matchMedia?.(PHONE_QUERY).matches) return 1
    return Math.min(1, (window.innerHeight - 48) / DEVICE_H)
  }
  const [scale, setScale] = useState(get)
  useEffect(() => {
    const onResize = () => setScale(get())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return scale
}

function screenFor(route: Route) {
  switch (route.name) {
    case 'home':
      return <Home />
    case 'projects':
      return <Projects openId={route.openId} savedName={route.savedName} />
    case 'job':
      return <JobDetails />
    case 'costs':
      return <Costs />
    case 'payments':
      return <Payments />
    case 'result':
      return <Result projectId={route.projectId} />
    case 'adjust':
      return <Adjust />
    case 'editCosts':
      return <EditCosts />
    case 'editPayments':
      return <EditPayments />
    case 'weekly':
      return <WeeklyCalc scenario={route.scenario} />
  }
}

/** Screens: only the top of the stack is rendered; it animates in by how it arrived. */
function Router() {
  const nav = useNav()
  const { top, motion: how, stack } = nav
  const enter =
    how === 'push' ? (SHEET_ROUTES.has(top.name) ? motion.enterSheet : motion.enterPush) : how === 'pop' ? motion.enterPop : ''

  // Swipe from the left edge goes back.
  const start = useRef<{ x: number; y: number } | null>(null)
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const scale = rect.width / e.currentTarget.offsetWidth || 1
    if ((e.clientX - rect.left) / scale < 24 && stack.length > 1) start.current = { x: e.clientX, y: e.clientY }
  }
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!start.current) return
    const dx = e.clientX - start.current.x
    const dy = Math.abs(e.clientY - start.current.y)
    start.current = null
    if (dx > 70 && dy < 60 && !document.querySelector('[role="dialog"]')) nav.pop()
  }

  return (
    <div
      className={motion.routes}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (start.current = null)}
    >
      <div key={stack.length + ':' + top.name} className={`${motion.route} ${enter}`}>
        {screenFor(top)}
      </div>
    </div>
  )
}

function QrCode() {
  const url = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : ''
  const svg = useMemo(() => {
    const qr = qrcode(0, 'M')
    qr.addData(url)
    qr.make()
    return qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true })
  }, [url])
  return <div className={styles.qr} role="img" aria-label="QR code to open this demo on a phone" dangerouslySetInnerHTML={{ __html: svg }} />
}

/** Desktop-only panel outside the phone: what this is, a QR code, and demo controls. */
function SidePanel() {
  const { state, dispatch } = useStore()
  const nav = useNav()
  // The empty-Projects view can be undone without resetting the whole demo.
  const hasAssessments = state.projects.some((p) => p.kind !== 'preset')
  return (
    <aside className={styles.panel}>
      <div className={styles.brand}>Headroom</div>
      <p className={styles.lede}>
        Check a new renovation job against your whole business’s cash before you commit. A concept extension of
        Relay Cash Insights.
      </p>
      <div className={styles.qrCard}>
        <QrCode />
        <p className={styles.qrText}>
          <strong>Open on your phone</strong>
          Scan to use the demo full screen.
        </p>
      </div>
      <div className={styles.controls}>
        <span className={styles.controlsTitle}>Demo</span>
        <button
          type="button"
          className={styles.link}
          onClick={() => {
            dispatch({ type: 'reset' })
            nav.reset({ name: 'home' })
          }}
        >
          Reset demo
        </button>
        <button
          type="button"
          className={styles.link}
          onClick={() => {
            dispatch({ type: 'setConnected', connected: !state.connected })
            nav.reset({ name: 'home' })
          }}
        >
          {state.connected ? 'Show Relay not connected' : 'Connect Relay again'}
        </button>
        <button
          type="button"
          className={styles.link}
          onClick={() => {
            dispatch({ type: hasAssessments ? 'clearProjects' : 'restoreSamples' })
            nav.reset({ name: 'projects' })
          }}
        >
          {hasAssessments ? 'Show empty Projects' : 'Bring back sample assessments'}
        </button>
      </div>
      <p className={styles.note}>
        Mock data for a fictional contractor. Every figure is calculated, week by week, from that data. The Relay
        connection and fund holds are a concept assumption, not a Relay feature.
      </p>
    </aside>
  )
}

function Stage() {
  const scale = useDeviceScale()
  return (
    <div className={styles.stage}>
      <div className={styles.deviceSlot} style={{ width: DEVICE_W * scale, height: DEVICE_H * scale }}>
        <div className={styles.device} style={{ transform: scale === 1 ? undefined : `scale(${scale})` }}>
          <div id="phone-viewport" className={styles.viewport}>
            <LiquidGlassFilter />
            <StatusBar />
            <Router />
          </div>
        </div>
      </div>
      <SidePanel />
    </div>
  )
}

export function App() {
  return (
    <StoreProvider>
      <NavProvider>
        <Stage />
      </NavProvider>
    </StoreProvider>
  )
}
