import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import styles from './Sheet.module.css'

const EXIT_MS = 220

function portalTarget(): HTMLElement {
  return document.getElementById('phone-viewport') ?? document.body
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Bottom sheet: scrim (ink 35%), white panel with 28 top radius and a 36 × 5 handle,
 * anchored to the bottom and growing upward. Closes with the scrim, a swipe down
 * on the handle, Escape, or its own buttons. Focus is trapped inside and restored.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  gap = 12,
  indentTitle = false,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  gap?: number
  /** Horizon sheet: title lines up with the option text (16 in). */
  indentTitle?: boolean
}) {
  const [rendered, setRendered] = useState(open)
  const [leaving, setLeaving] = useState(false)
  const [drag, setDrag] = useState(0)
  const panelRef = useRef<HTMLDivElement>(null)
  const restoreRef = useRef<Element | null>(null)
  const dragStart = useRef<number | null>(null)
  const titleId = useId()
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  // Keep the sheet mounted while it animates out.
  useEffect(() => {
    if (open) {
      setRendered(true)
      setLeaving(false)
      setDrag(0)
      return
    }
    if (!rendered) return
    setLeaving(true)
    const t = window.setTimeout(() => {
      setRendered(false)
      setLeaving(false)
    }, EXIT_MS)
    return () => window.clearTimeout(t)
  }, [open, rendered])

  // Focus management.
  useEffect(() => {
    if (!open) return
    restoreRef.current = document.activeElement
    panelRef.current?.focus({ preventScroll: true })
    return () => {
      const el = restoreRef.current as HTMLElement | null
      if (el && typeof el.focus === 'function') el.focus({ preventScroll: true })
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeRef.current()
      }
      if (e.key === 'Tab' && panelRef.current) {
        const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [open])

  if (!rendered) return null

  const onPointerDown = (e: React.PointerEvent) => {
    dragStart.current = e.clientY
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragStart.current == null) return
    setDrag(Math.max(0, e.clientY - dragStart.current))
  }
  const onPointerUp = () => {
    if (dragStart.current == null) return
    dragStart.current = null
    if (drag > 80) onClose()
    else setDrag(0)
  }

  return createPortal(
    <div className={`${styles.layer} ${leaving ? styles.leaving : ''}`}>
      <div className={styles.scrim} onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ gap, transform: drag ? `translateY(${drag}px)` : undefined, transition: drag ? 'none' : undefined }}
      >
        <div
          className={styles.grabberRow}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <span className={styles.grabber} />
        </div>
        <div className={`${styles.header} ${indentTitle ? styles.indent : ''}`}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
        </div>
        {children}
      </div>
    </div>,
    portalTarget(),
  )
}

/** Paragraph in a sheet: Medium 14, muted, 150% line height. */
export function SheetText({ children }: { children: ReactNode }) {
  return <p className={styles.text}>{children}</p>
}

/** Buttons at the bottom of a sheet, 24 below the text (12 gap + 12 spacer). */
export function SheetActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>
}
