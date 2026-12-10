import signal from '../assets/figma/signal.svg'
import wifi from '../assets/figma/wifi.svg'
import battery from '../assets/figma/battery.svg'
import styles from './PhoneFrame.module.css'

/** iOS status bar, drawn only in the desktop phone frame. No home indicator. */
export function StatusBar() {
  return (
    <div className={styles.statusBar} aria-hidden="true">
      <span className={styles.island} />
      <span className={styles.time}>9:41</span>
      <img src={signal} alt="" width={18} height={12} className={styles.signal} />
      <img src={wifi} alt="" width={17} height={12} className={styles.wifi} />
      <img src={battery} alt="" width={27} height={13} className={styles.battery} />
    </div>
  )
}
