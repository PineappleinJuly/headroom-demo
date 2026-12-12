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

/**
 * Buttons are never disabled (design rule). Tapping one while something needs fixing brings the
 * first problem into view instead: an invalid field gets focus, an error message is flashed.
 */
export function revealFirstProblem() {
  const root = document.getElementById('phone-viewport') ?? document
  const el = root.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  if (el.matches('input, button, select, textarea')) el.focus({ preventScroll: true })
}
