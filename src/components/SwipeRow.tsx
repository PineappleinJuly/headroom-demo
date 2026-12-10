import { useRef, useState, type ReactNode } from 'react'
import styles from './SwipeRow.module.css'

const REVEAL = 88

/** A row that can be swiped left to reveal Delete (rows added in the edit sheets). */
export function SwipeRow({ children, onDelete, enabled }: { children: ReactNode; onDelete: () => void; enabled: boolean }) {
  const [offset, setOffset] = useState(0)
  const start = useRef<{ x: number; y: number; base: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  if (!enabled) return <>{children}</>

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={styles.delete}
        onClick={onDelete}
        tabIndex={offset ? 0 : -1}
        aria-hidden={offset ? undefined : true}
      >
        Delete
      </button>
      <div
        className={styles.content}
        style={{ transform: `translateX(${offset}px)`, transition: dragging ? 'none' : undefined }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('input, select, button')) return
          start.current = { x: e.clientX, y: e.clientY, base: offset }
        }}
        onPointerMove={(e) => {
          if (!start.current) return
          const dx = e.clientX - start.current.x
          if (Math.abs(dx) < 6 || Math.abs(e.clientY - start.current.y) > Math.abs(dx)) return
          setDragging(true)
          setOffset(Math.max(-REVEAL, Math.min(0, start.current.base + dx)))
        }}
        onPointerUp={() => {
          if (!start.current) return
          start.current = null
          setDragging(false)
          setOffset((o) => (o < -REVEAL / 2 ? -REVEAL : 0))
        }}
        onPointerCancel={() => {
          start.current = null
          setDragging(false)
          setOffset(0)
        }}
      >
        {children}
      </div>
    </div>
  )
}
