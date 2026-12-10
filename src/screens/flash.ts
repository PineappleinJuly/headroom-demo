import styles from './Steps.module.css'

/** Scroll to a row with missing information and briefly mark it. (Haptics are native-only.) */
export function flashRow(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  el.classList.remove(styles.flash)
  void el.offsetWidth
  el.classList.add(styles.flash)
}
