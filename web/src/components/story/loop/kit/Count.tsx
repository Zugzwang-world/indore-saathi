// B14 KIT: a figure that counts up to fig()'s own string and lands. Fixed-width digits (tabular figures, and the digits
// it has not reached yet held as invisible zeros), so the figure never moves sideways while it counts. At k = 1 it is
// exactly `to`, character for character.
import { eased } from './move'

const NUM = /\d[\d,]*(?:\.\d+)?/

/** Where the counting ends and the landing's settle begins, as a share of k. */
const LAND = 0.82

interface Part { pad: string; shown: string }

/** The first number in `to` at progress e (0 to 1), and the invisible zeros that keep its width. */
export function countText(to: string, e: number): { before: string; num: Part | null; after: string } {
  const m = NUM.exec(to)
  if (!m) return { before: to, num: null, after: '' }
  const tok = m[0]
  const before = to.slice(0, m.index)
  const after = to.slice(m.index + tok.length)
  if (e >= 1) return { before, num: { pad: '', shown: tok }, after }
  const dot = tok.indexOf('.')
  const dec = dot < 0 ? 0 : tok.length - dot - 1
  const grouped = tok.includes(',')
  const v = Number(tok.replace(/,/g, '')) * Math.max(0, e)
  let s = v.toFixed(dec)
  if (grouped) {
    const [i, f] = s.split('.')
    s = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f !== undefined ? '.' + f : '')
  }
  // Hold the width of the final figure: the missing leading characters as invisible ones of the same kind.
  const want = tok.slice(0, Math.max(0, tok.length - s.length)).replace(/\d/g, '0')
  return { before, num: { pad: want, shown: s }, after }
}

/**
 * A figure counting up to `to` (fig()'s string) as k goes from 0 to 1, at (x, y), `size` units tall. It eases in, counts,
 * and lands at k = 0.82 with a small settle of its size (its place never moves). `anchor` defaults to middle.
 */
export function Count(p: {
  to: string
  k: number
  x: number
  y: number
  size: number
  anchor?: 'start' | 'middle' | 'end'
  fill?: string
  weight?: number
  font?: string
}) {
  const k = Math.max(0, Math.min(1, p.k))
  const e = k >= LAND ? 1 : eased('inOut', k / LAND)
  const { before, num, after } = countText(p.to, e)
  const s = k > LAND && k < 1 ? (k - LAND) / (1 - LAND) : 0
  const pop = s > 0 ? 1 + 0.045 * Math.sin(Math.PI * Math.min(1, s * 1.25)) * (1 - s) : 1
  const tr = pop !== 1 ? `translate(${p.x} ${p.y}) scale(${pop.toFixed(4)}) translate(${-p.x} ${-p.y})` : undefined
  return (
    <text
      x={p.x}
      y={p.y}
      transform={tr}
      fontSize={p.size}
      fontWeight={p.weight ?? 800}
      fontFamily={p.font ?? "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"}
      fill={p.fill ?? '#FFF3E6'}
      textAnchor={p.anchor ?? 'middle'}
      style={{ fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum" 1' }}
    >
      {before}
      {num && num.pad ? <tspan fillOpacity={0} aria-hidden="true">{num.pad}</tspan> : null}
      {num ? num.shown : null}
      {after}
    </text>
  )
}
