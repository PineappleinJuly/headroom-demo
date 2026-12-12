import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { shortDate, type ISODate } from '../engine/dates'
import { money, moneyK } from '../engine/format'
import legendWith from '../assets/figma/legend-with.svg'
import legendWithout from '../assets/figma/legend-without.svg'
import styles from './Chart.module.css'

export interface ChartPoint {
  date: ISODate
  closing: number
}

interface Props {
  points: ChartPoint[]
  reserve: number
  height: number
  /** Home draws a smooth monotone curve; result charts draw straight weekly segments. */
  variant: 'home' | 'result'
  /** Closing balances without the new job (dashed gray), result charts only. */
  without?: number[]
  label: string
}

const LEFT = 36
/** Room after the last week so a low point there keeps its whole marker. */
const RIGHT = 14
const TICK = 20_000
const GREEN = '#0B8A5F'
const RED = '#EF4444'

/** Monotone cubic interpolation (Fritsch–Carlson): no overshoot between weeks. */
function monotonePath(xs: number[], ys: number[]): string {
  const n = xs.length
  if (n < 2) return ''
  const dx: number[] = []
  const slope: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx.push(xs[i + 1] - xs[i])
    slope.push((ys[i + 1] - ys[i]) / dx[i])
  }
  const m: number[] = [slope[0]]
  for (let i = 1; i < n - 1; i++) {
    m.push(slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2)
  }
  m.push(slope[n - 2])
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      m[i] = 0
      m[i + 1] = 0
      continue
    }
    const a = m[i] / slope[i]
    const b = m[i + 1] / slope[i]
    const h = a * a + b * b
    if (h > 9) {
      const t = 3 / Math.sqrt(h)
      m[i] = t * a * slope[i]
      m[i + 1] = t * b * slope[i]
    }
  }
  let d = `M${xs[0]},${ys[0]}`
  for (let i = 0; i < n - 1; i++) {
    const c1x = xs[i] + dx[i] / 3
    const c1y = ys[i] + (m[i] * dx[i]) / 3
    const c2x = xs[i + 1] - dx[i] / 3
    const c2y = ys[i + 1] - (m[i + 1] * dx[i]) / 3
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${xs[i + 1]},${ys[i + 1]}`
  }
  return d
}

function linePath(xs: number[], ys: number[]): string {
  return xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x},${ys[i]}`).join(' ')
}

/** Four date labels, one every four weeks on the 13-week view. */
function labelIndexes(n: number): number[] {
  if (n <= 4) return Array.from({ length: n }, (_, i) => i)
  const out = new Set<number>()
  for (let i = 0; i < n; i += 4) out.add(i)
  out.add(n - 1)
  const list = [...out].sort((a, b) => a - b)
  // Drop a label that would crowd the last one.
  if (list.length > 2 && list[list.length - 1] - list[list.length - 2] < 2) list.splice(list.length - 2, 1)
  return list
}

/**
 * 13-week cash chart: dashed grid at $0/$20k/$40k/$60k, the reserve as a 2pt ink
 * line with its tag, the forecast line (green, red below $0) and a ringed low point.
 */
export function Chart({ points, reserve, height, variant, without, label }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(305)
  // The low point's halo pulses three times when the chart comes into view (once per visit).
  const [pulse, setPulse] = useState(false)
  useEffect(() => {
    const el = wrapRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPulse(true)
          io.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const gradId = useId()

  useLayoutEffect(() => {
    const el = wrapRef.current
    if (el) setWidth(el.clientWidth || 305)
  }, [])
  useEffect(() => {
    const el = wrapRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth || 305))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const values = points.map((p) => p.closing)
  const all = [...values, ...(without ?? []), reserve]
  const maxValue = Math.max(...all)
  // Below $0 the axis gets its own negative gridline (−$20k), so the shortfall reads against a tick.
  const minValue = Math.floor(Math.min(0, ...all) / TICK) * TICK
  const top = variant === 'home' ? 28 : 30
  const bottom = 26
  // Ticks are $0–$60k as on Home; a higher line may run into the top padding.
  let maxTick = 3 * TICK
  let scale = (height - top - bottom) / (maxTick - minValue)
  if ((maxValue - maxTick) * scale > top - 8) {
    maxTick = Math.ceil(maxValue / TICK) * TICK
    scale = (height - top - bottom) / (maxTick - minValue)
  }
  const y = (v: number) => top + (maxTick - v) * scale
  const yZero = y(0)
  const n = points.length
  const step = n > 1 ? (width - LEFT - RIGHT) / (n - 1) : 0
  const xs = points.map((_, i) => LEFT + i * step)
  const ys = values.map(y)
  const path = variant === 'home' ? monotonePath(xs, ys) : linePath(xs, ys)
  const hasNegative = values.some((v) => v < 0)

  let low = 0
  values.forEach((v, i) => {
    if (v < values[low]) low = i
  })
  const lowX = xs[low]
  const lowY = ys[low]
  const lowColor = values[low] < 0 ? RED : GREEN
  const lowText = `${money(values[low])} · ${shortDate(points[low].date)}`
  const lowTextWidth = lowText.length * 6.1
  const roomBelow = lowY + 24 < yZero - 4 || lowY + 24 < height - 22
  const labelBelow = roomBelow && values[low] >= 0
  const labelRight = lowX + 17 + lowTextWidth <= width
  const ticks: number[] = []
  for (let v = minValue; v <= maxTick; v += TICK) ticks.push(v)

  const reserveY = y(reserve)
  const tagText = `Reserve ${moneyK(reserve)}`
  const tagW = tagText.length * 6.3 + 16
  const tagH = 21

  // Low-point label: try beside/under the point, then under it, then above it, and use the
  // first spot that keeps clear of the reserve line, its tag and the chart edges.
  const labelX = labelRight ? lowX + 17 : lowX - 17
  const labelLeft = labelRight ? labelX : labelX - lowTextWidth
  const overTag = labelLeft + lowTextWidth >= width - tagW - 4
  const clear = (baseline: number) => {
    const top = baseline - 11
    const bottom = baseline + 3
    const hitsLine = top <= reserveY + 2 && bottom >= reserveY - 2
    const hitsTag = overTag && top <= reserveY + tagH / 2 && bottom >= reserveY - tagH / 2
    return !hitsLine && !hitsTag && top >= 0 && bottom <= height - 20
  }
  const candidates = [labelBelow ? lowY + 13 : lowY + 4, lowY + 22, lowY - 12, lowY - 22]
  const lowLabel = {
    x: labelX,
    y: candidates.find(clear) ?? candidates[0],
    anchor: labelRight ? ('start' as const) : ('end' as const),
  }

  return (
    <div ref={wrapRef} className={styles.wrap} style={{ height }}>
      <svg width={width} height={height} role="img" aria-label={label} className={styles.svg}>
        <defs>
          <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={height}>
            <stop offset={yZero / height} stopColor={GREEN} />
            <stop offset={yZero / height} stopColor={hasNegative ? RED : GREEN} />
          </linearGradient>
        </defs>

        {ticks.map((v) => (
          <g key={v}>
            <line x1={LEFT} x2={width} y1={y(v) - 0.5} y2={y(v) - 0.5} stroke="#D6DADE" strokeDasharray="3 4" />
            <text x={0} y={y(v)} dominantBaseline="middle" className={styles.axis}>
              {moneyK(v)}
            </text>
          </g>
        ))}

        <line x1={LEFT} x2={width} y1={reserveY} y2={reserveY} stroke="#131416" strokeWidth={2} />

        {without && (
          <path
            d={linePath(xs, without.map(y))}
            fill="none"
            stroke="#9CA3AF"
            strokeWidth={1.5}
            strokeDasharray="2 4"
            strokeLinejoin="round"
          />
        )}

        <path
          d={path}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={styles.line}
        />

        <g transform={`translate(${width - tagW}, ${reserveY - tagH / 2})`}>
          <rect width={tagW} height={tagH} rx={8} fill="#131416" />
          <text x={tagW / 2} y={tagH / 2 + 0.5} textAnchor="middle" dominantBaseline="middle" className={styles.tag}>
            {tagText}
          </text>
        </g>

        <g className={styles.low}>
          <circle cx={lowX} cy={lowY} r={14} fill={lowColor} fillOpacity={0.16} />
          {pulse && <circle cx={lowX} cy={lowY} r={14} fill={lowColor} className={styles.pulse} />}
          <circle cx={lowX} cy={lowY} r={6} fill="#fff" stroke={lowColor} strokeWidth={2} />
          <circle cx={lowX} cy={lowY} r={3} fill={lowColor} />
          <text x={lowLabel.x} y={lowLabel.y} textAnchor={lowLabel.anchor} className={styles.annotation}>
            {lowText}
          </text>
        </g>

        {labelIndexes(n).map((i, k, list) => {
          const first = k === 0
          const last = k === list.length - 1 && i === n - 1
          return (
            <text
              key={i}
              x={first ? xs[i] - 5 : last ? xs[i] + RIGHT : xs[i]}
              y={height - 6}
              textAnchor={first ? 'start' : last ? 'end' : 'middle'}
              className={styles.axis}
            >
              {shortDate(points[i].date)}
            </text>
          )
        })}
      </svg>
    </div>
  )
}

/** Chart legend for result charts: "With this job" solid green, "Without it" dashed gray. */
export function ChartLegend() {
  return (
    <div className={styles.legend}>
      <span className={styles.legendItem}>
        <img src={legendWith} alt="" width={16} height={2} />
        With this job
      </span>
      <span className={styles.legendItem}>
        <img src={legendWithout} alt="" width={16} height={1.5} />
        Without it
      </span>
    </div>
  )
}
