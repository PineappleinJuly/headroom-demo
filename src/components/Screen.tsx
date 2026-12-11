import { forwardRef, type ReactNode } from 'react'
import styles from './Screen.module.css'

export type Background = 'teal' | 'risk' | 'caution'

interface Props {
  background?: Background
  /** Gap between the header and the blocks below it. */
  gap?: number
  /** Leave room for the floating tab bar. */
  tabBar?: boolean
  /** Fixed layer over the scroll area (tab bar). */
  overlay?: ReactNode
  children: ReactNode
  label?: string
}

/** One app screen: a scroll area on the gradient background. */
export const Screen = forwardRef<HTMLDivElement, Props>(function Screen(
  { background = 'teal', gap = 24, tabBar = false, overlay, children, label },
  ref,
) {
  return (
    <section className={styles.screen} aria-label={label}>
      <div ref={ref} className={styles.scroll}>
        <div
          className={`${styles.content} ${styles[background]} ${tabBar ? styles.withTabBar : ''}`}
          style={{ gap }}
        >
          {children}
        </div>
      </div>
      <div className={styles.topFade} aria-hidden="true" />
      {overlay}
    </section>
  )
})

/** 24px page margin around a block. */
export function Block({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`${styles.block} ${className ?? ''}`}>{children}</div>
}

/** White card: radius 16, padding 20, no stroke, no shadow. */
export function Card({
  children,
  gap = 24,
  className,
  padding,
}: {
  children: ReactNode
  gap?: number
  className?: string
  padding?: string
}) {
  return (
    <div className={`${styles.card} ${className ?? ''}`} style={{ gap, padding }}>
      {children}
    </div>
  )
}

export function Divider() {
  return <div className={styles.divider} role="separator" />
}
