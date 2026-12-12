import { useEffect, useRef, useState, type ReactNode } from 'react'
import infoRing from '../assets/figma/info-ring.svg'
import relay20 from '../assets/figma/relay-icon.svg'
import relay24 from '../assets/figma/relay-icon-24.svg'
import { money } from '../engine/format'
import styles from './Bits.module.css'

/** ⓘ: 18px ring with a 44 × 44 tap target. */
export function InfoButton({
  label,
  onClick,
  glyph = 'i',
}: {
  label: string
  onClick: () => void
  /** "i" for background, "!" for a caution the reader should know before acting. */
  glyph?: 'i' | '!'
}) {
  return (
    <button type="button" className={styles.info} onClick={onClick} aria-label={label}>
      <img src={infoRing} alt="" width={16} height={16} className={styles.infoRing} />
      <span className={styles.infoI} aria-hidden="true">
        {glyph}
      </span>
    </button>
  )
}

/** Label-and-value row: muted Regular label, SemiBold (or Bold) value. */
export function DetailRow({ label, value, bold = false }: { label: string; value: ReactNode; bold?: boolean }) {
  return (
    <div className={styles.detail}>
      <span className={styles.detailLabel}>{label}</span>
      <span className={bold ? styles.detailValueBold : styles.detailValue}>{value}</span>
    </div>
  )
}

export function Details({ children, indent = false }: { children: ReactNode; indent?: boolean }) {
  return <div className={`${styles.details} ${indent ? styles.indent : ''}`}>{children}</div>
}

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/** Count a figure up from $0 once, then follow later changes directly. */
export function useCountUp(target: number, { delay = 0, duration = 800, animate = true } = {}): number {
  const [value, setValue] = useState(animate && !reducedMotion() ? 0 : target)
  const done = useRef(!animate || reducedMotion())
  useEffect(() => {
    if (done.current) {
      setValue(target)
      return
    }
    let raf = 0
    const startAt = performance.now() + delay
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - startAt) / duration))
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(Math.round(target * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
      else done.current = true
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, delay, duration])
  return value
}

/** 44px figure (Titillium SemiBold), optically shifted left so "$" lines up with labels. */
export function Figure({ value, animate = false, delay = 400 }: { value: number; animate?: boolean; delay?: number }) {
  const shown = useCountUp(value, { animate, delay })
  return (
    <p className="figure" aria-label={money(value)}>
      <span aria-hidden="true">{money(shown)}</span>
    </p>
  )
}

/** Relay app icon. Stand-in traced in Figma; replace with Relay's official SVG. */
export function RelayIcon({ size }: { size: 20 | 24 }) {
  return <img src={size === 20 ? relay20 : relay24} alt="Relay" width={size} height={size} className={styles.relay} />
}

/** Gray panel with the Relay icon, used in the hold sheets. */
export function RelayPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.relayPanel}>
      <div className={styles.relayHeader}>
        <span>{title}</span>
        <RelayIcon size={24} />
      </div>
      <p className={styles.relayText}>{children}</p>
    </div>
  )
}

/** Line item on the read-only step cards (costs, payments). */
export function LineItem({
  name,
  detail,
  value,
  tone = 'ink',
  onClick,
  id,
}: {
  name: string
  detail: ReactNode
  value: ReactNode
  tone?: 'ink' | 'in' | 'error'
  onClick?: () => void
  id?: string
}) {
  const content = (
    <>
      <span className={styles.lineText}>
        <span className={styles.lineName}>{name}</span>
        <span className={styles.lineDetail}>{detail}</span>
      </span>
      <span className={`${styles.lineValue} ${styles[`tone_${tone}`]}`}>{value}</span>
    </>
  )
  if (onClick) {
    return (
      <button type="button" id={id} className={`${styles.line} ${styles.lineButton}`} onClick={onClick}>
        {content}
      </button>
    )
  }
  return (
    <div id={id} className={styles.line}>
      {content}
    </div>
  )
}

/** Card title with a one-line helper, and an optional action on the right. */
export function TitleBlock({
  title,
  helper,
  info,
  action,
}: {
  title: string
  helper?: string
  info?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className={styles.titleRow}>
      <div className={styles.titleBlock}>
        <div className={styles.titleLine}>
          <h2 className={styles.title}>{title}</h2>
          {info}
        </div>
        {helper && <p className={styles.helper}>{helper}</p>}
      </div>
      {action}
    </div>
  )
}

export function CardTitle({ children }: { children: ReactNode }) {
  return <h2 className={styles.title}>{children}</h2>
}
