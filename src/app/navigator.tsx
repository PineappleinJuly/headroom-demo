// A small hand-written stack navigator. Screens push and pop; the two built
// tabs (Home, Projects) are roots. Full-height sheets are routes that slide up.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

export type Scenario = { kind: 'flow' } | { kind: 'project'; id: string }

export type Route =
  | { name: 'home' }
  | { name: 'projects'; openId?: string; savedName?: string }
  | { name: 'job' }
  | { name: 'costs' }
  | { name: 'payments' }
  | { name: 'result'; projectId?: string }
  | { name: 'adjust' }
  | { name: 'editCosts' }
  | { name: 'editPayments' }
  | { name: 'weekly'; scenario: Scenario }

export type Tab = 'home' | 'projects'

/** Routes that open as full-height sheets (slide up) instead of pushing in from the side. */
export const SHEET_ROUTES = new Set<Route['name']>(['editCosts', 'editPayments', 'weekly'])

interface NavValue {
  stack: Route[]
  top: Route
  /** How the top screen arrived, for its entry animation. */
  motion: 'push' | 'pop' | 'none'
  push: (route: Route) => void
  /** Go back. A screen with unsaved work can intercept this (see useLeaveGuard) unless forced. */
  pop: (opts?: { force?: boolean }) => void
  /** The top screen's guard: return false to stay (it shows its own "unsaved" prompt). */
  setGuard: (guard: (() => boolean) | null) => void
  /** Go to a tab root, optionally with params, clearing the stack. */
  reset: (route: Route) => void
  /** Replace the top screen. `animate: false` only updates its params, e.g. to drop a one-time message. */
  replace: (route: Route, opts?: { animate?: boolean }) => void
}

const NavContext = createContext<NavValue | null>(null)

export function NavProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<Route[]>([{ name: 'home' }])
  const [motion, setMotion] = useState<NavValue['motion']>('none')
  const guardRef = useRef<(() => boolean) | null>(null)
  const setGuard = useCallback((guard: (() => boolean) | null) => {
    guardRef.current = guard
  }, [])

  const push = useCallback((route: Route) => {
    guardRef.current = null
    setMotion('push')
    setStack((s) => [...s, route])
  }, [])
  const pop = useCallback((opts?: { force?: boolean }) => {
    if (!opts?.force && guardRef.current && !guardRef.current()) return
    guardRef.current = null
    setMotion('pop')
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s))
  }, [])
  const reset = useCallback((route: Route) => {
    guardRef.current = null
    setMotion('none')
    setStack([route])
  }, [])
  const replace = useCallback((route: Route, opts?: { animate?: boolean }) => {
    if (opts?.animate !== false) setMotion('push')
    setStack((s) => [...s.slice(0, -1), route])
  }, [])

  const value = useMemo(
    () => ({ stack, top: stack[stack.length - 1], motion, push, pop, reset, replace, setGuard }),
    [stack, motion, push, pop, reset, replace, setGuard],
  )
  return <NavContext.Provider value={value}>{children}</NavContext.Provider>
}

export function useNav(): NavValue {
  const value = useContext(NavContext)
  if (!value) throw new Error('useNav must be used inside NavProvider')
  return value
}

/**
 * Register what happens when the user tries to leave this screen (back button or edge
 * swipe). Return true to leave; return false after opening an "unsaved changes" prompt.
 */
export function useLeaveGuard(guard: () => boolean) {
  const { setGuard } = useNav()
  const ref = useRef(guard)
  useEffect(() => {
    ref.current = guard
  })
  useEffect(() => {
    setGuard(() => ref.current())
    return () => setGuard(null)
  }, [setGuard])
}
