// Beat 3's end frame (B14 S2, the lead's addendum to list 5): the history as a ledger you can read. FIGS's real rows,
// large, one under another down the nights: each row's 18 lights lit or dark from its values, grouped under the five
// vessels' names; a column of warm bars for the reports that night, their lengths from the rows' counts; the night of
// each row at its left (the time axis). The rows past the first screenful fade off. Batched: one path of lit lights,
// one of dark, one of bars.
import { LAMP, GLASS } from '../../art'
import { figs } from '../../figs'
import { phase } from '../../kit'
import { Label, MUTED } from '../b2/props'
import { beadState, dayOf } from './row'

const ROWS = figs.history.rows
/** The ledger's layout in the history bay: the rows' centre x, the first row's y, the pitch, the bars' left and length. */
export const LEDGER = { x0: 340, dx: 32, gap: 46, y0: 352, pitch: 19.5, r: 7, barX: 1136, barMax: 150, show: 14, fade: 4 }
const GROUPS = [6, 3, 3, 3, 3]
/** Light i's x: 34 apart, 30 more between the five groups (wider than a row strip, so the names stand apart). */
const lx = (i: number) => {
  let b = 0, n = GROUPS[0]
  while (i >= n) n += GROUPS[++b]
  return LEDGER.x0 + i * LEDGER.dx + b * LEDGER.gap
}
const groupX = GROUPS.map((n, b) => {
  const a = GROUPS.slice(0, b).reduce((p, q) => p + q, 0)
  return (lx(a) + lx(a + n - 1)) / 2
})
const r1 = (n: number) => Math.round(n * 10) / 10
const dot = (x: number, y: number, r: number) => `M${r1(x - r)} ${r1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`
const yMax = Math.max(1, ...ROWS.map((q) => q.y ?? 0))

/** A name on one line, or two when it is long. */
function lines(name: string): string[] {
  const w = name.split(' ')
  if (w.length < 3) return [name]
  const h = Math.ceil(w.length / 2)
  return [w.slice(0, h).join(' '), w.slice(h).join(' ')]
}

/** k 0..1 brings it in (the rows drop into place top first). `names` are the five vessels' names, in order. */
export function Ledger({ t, at, names, col }: { t: number; at: number; names: string[]; col: string }) {
  const k = phase(t, at, 600, 'out')
  if (k <= 0) return null
  const n = LEDGER.show + LEDGER.fade
  let lit = '', dark = '', bars = ''
  const rowO: number[] = []
  for (let j = 0; j < Math.min(n, ROWS.length); j++) {
    const row = ROWS[j]
    const y = LEDGER.y0 + j * LEDGER.pitch
    const o = j < LEDGER.show ? 1 : 1 - (j - LEDGER.show + 1) / (LEDGER.fade + 1)
    rowO.push(o * phase(t, at + j * 25, 300, 'out'))
    if (rowO[j] <= 0) continue
    row.x.forEach((v, i) => {
      const d = dot(lx(i), y, LEDGER.r)
      if (beadState(v, i) === 'lit') lit += d
      else dark += d
    })
    const w = (LEDGER.barMax * (row.y ?? 0)) / yMax
    if (w > 0) bars += `M${LEDGER.barX} ${r1(y - 5)}h${r1(w)}v10h${r1(-w)}z`
  }
  // the fading rows share the batched paths, so they fade through a mask of bands
  return (
    <g opacity={k}>
      {/* the five names over their columns, and the bars' heading */}
      {names.map((nm, b) => lines(nm).map((ln, q, all) => (
        <Label key={`${b}-${q}`} x={groupX[b]} y={LEDGER.y0 - 22 - 28 * (all.length - 1 - q)} text={ln} size={26} weight={800} />
      )))}
      {[col.slice(0, col.indexOf(' ')), col.slice(col.indexOf(' ') + 1)].map((ln, q) => (
        <Label key={`c${q}`} x={LEDGER.barX} y={LEDGER.y0 - 22 - 28 * (1 - q)} text={ln} size={26} weight={800} anchor="start" fill={LAMP.amber} />
      ))}
      <defs>
        <linearGradient id="s2-ledger-fade" x1="0" y1={LEDGER.y0} x2="0" y2={LEDGER.y0 + n * LEDGER.pitch} gradientUnits="userSpaceOnUse">
          <stop offset={LEDGER.show / n} stopColor="#fff" stopOpacity={1} />
          <stop offset={1} stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id="s2-ledger-mask" maskUnits="userSpaceOnUse" x={0} y={0} width={1600} height={1000}>
          <rect x={0} y={0} width={1600} height={1000} fill="url(#s2-ledger-fade)" />
        </mask>
      </defs>
      <g mask="url(#s2-ledger-mask)">
        <path d={dark} fill={GLASS.dark} stroke={GLASS.reflect} strokeWidth={0.8} strokeOpacity={0.35} />
        <path d={lit} fill="#FFE2A8" />
        <path d={bars} fill={LAMP.amber} opacity={0.9} />
        {/* the night of each row, down the left: the time axis */}
        {ROWS.slice(0, n).map((row, j) => j % 2 === 0 && (
          <Label key={j} x={LEDGER.x0 - 22} y={LEDGER.y0 + j * LEDGER.pitch + 9} text={dayOf(row.date)} size={26} anchor="end" fill={MUTED} />
        ))}
      </g>
    </g>
  )
}
