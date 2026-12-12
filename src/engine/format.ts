// Money formatting. Whole dollars, thousands separators, a true minus sign (U+2212).

export const MINUS = '−'

export function money(value: number): string {
  const rounded = Math.round(value)
  const abs = Math.abs(rounded).toLocaleString('en-US')
  return rounded < 0 ? `${MINUS}$${abs}` : `$${abs}`
}

/** "+$6,000" for money in, "−$7,000" for money out. Zero shows as "$0". */
export function signedMoney(value: number): string {
  const rounded = Math.round(value)
  if (rounded === 0) return '$0'
  return rounded > 0 ? `+${money(rounded)}` : money(rounded)
}

/** Axis ticks: "$20k". */
export function moneyK(value: number): string {
  const k = Math.round(value / 1000)
  return `${k < 0 ? '\u2212' : ''}$${Math.abs(k)}k`
}

export function percent(value: number): string {
  return `${Math.round(value)}%`
}

/** Parse what someone typed into a money field: "$60,000" → 60000. Empty → null. */
export function parseMoney(text: string): number | null {
  const cleaned = text.replace(/[^0-9.]/g, '')
  if (cleaned === '') return null
  const n = Number(cleaned)
  return Number.isFinite(n) ? Math.round(n) : null
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}
