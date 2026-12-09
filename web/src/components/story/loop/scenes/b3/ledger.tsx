// Beat 3's end frame (B14 S2, list 6 and the lead's addendum): how the history is built, in one picture you can read.
// Across the top, the half year as a strip from FIGS's first night to its last: BCC's event nights as lit marks sized by
// the event, the last four weeks shaded and kept back to test the model, tonight one warm mark just past the end. Under
// it, a ledger of FIGS's real rows, one night each (its date once), its place, its 18 lights lit or dark from its values,
// its time slot and a warm bar for the reports there that night; tonight's three rows come in as the newest lines.
// Every label is one <text> (two lines as tspans), so a name's lines read as one piece.
import type { ReactNode } from 'react'
import { LABEL, LAMP, GLASS, TIME } from '../../art'
import { figs } from '../../figs'
import { phase } from '../../kit'
import type { Summit } from '../../data'
import { beadState, dayOf, slotOf } from './row'

const H = figs.history
/** The history's rows shown: one per night, across the range FIGS's rows hold (short place names, so the column is narrow). */
const PICK = ['2026-07-03|BCC Gate 2', '2026-07-18|BCC Food Court', '2026-07-26|56 Dukan', '2026-09-05|BCC Food Court',
  '2026-09-19|Chhatri Bagh', '2026-09-27|56 Dukan']
const ROWS = PICK.map((p) => H.rows.find((r) => `${r.date}|${r.place}` === p)).filter((r): r is (typeof H.rows)[number] => !!r)
const TEST_WORDS = 'Kept back to test the model'

/** The layout, in the history bay's units (the last shot frames x -70 to 1670 and y 20 to 1000). */
export const LEDGER = {
  dateR: 120, place: 145, x0: 450, dx: 32, gap: 34, r: 7, slot: 1165, barX: 1375, barMax: 120,
  y0: 520, pitch: 40, tonightGap: 8,
  strip: { l: 145, r: 1345, y: 312, h: 14, above: 296, below: 358 },
  tiers: [480, 440, 400],
}
const GROUPS = [6, 3, 3, 3, 3]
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
const DAY = 86400000
const ms = (d: string) => Date.parse(`${d}T00:00:00Z`)
const span = ms(H.to) - ms(H.from) + DAY
const xOf = (d: string) => LEDGER.strip.l + ((ms(d) - ms(H.from)) / span) * (LEDGER.strip.r - LEDGER.strip.l)
const yMax = Math.max(1, ...ROWS.map((q) => q.y ?? 0))
export const rowY = (j: number) => LEDGER.y0 + j * LEDGER.pitch + (j >= ROWS.length ? LEDGER.tonightGap : 0)

/** One label, one or two lines (two as tspans of one <text>), in the art's label style. */
function Text({ x, y, lines, size = 30, anchor = 'middle', amber, muted, o = 1, weight = 800 }: {
  x: number; y: number; lines: string[]; size?: number; anchor?: 'start' | 'middle' | 'end'; amber?: boolean; muted?: boolean; o?: number; weight?: number
}) {
  if (o <= 0) return null
  const s = Math.max(LABEL.min, size), lead = s * 1.33
  const top = y - lead * (lines.length - 1)
  const body = (k: string): ReactNode => lines.map((ln, q) => <tspan key={k + q} x={x} y={top + q * lead}>{ln}</tspan>)
  const common = { fontFamily: LABEL.font, fontWeight: weight, fontSize: s, textAnchor: anchor, style: { fontVariantNumeric: 'tabular-nums' as const } }
  const Hh = LABEL.halo
  return (
    <g opacity={o * (muted ? 0.78 : 1)} pointerEvents="none">
      <text {...common} fill="none" stroke={Hh.color} strokeOpacity={Hh.wideO} strokeWidth={s * Hh.wide} strokeLinejoin="round">{body('w')}</text>
      <text {...common} fill={amber ? LABEL.amber : LABEL.cream}>{body('f')}</text>
    </g>
  )
}
const split = (name: string) => {
  const w = name.split(' ')
  return w.length < 3 ? [name] : [w.slice(0, Math.ceil(w.length / 2)).join(' '), w.slice(Math.ceil(w.length / 2)).join(' ')]
}

export function Ledger({ t, at, tonightAt, names, col, tonight, sm, fig }: {
  t: number; at: number; tonightAt: number; names: string[]; col: string; tonight: string; sm: Summit; fig: (k: string) => string
}) {
  const k = phase(t, at, 600, 'out')
  if (k <= 0) return null
  const S = LEDGER.strip
  const tonightX = sm.evening.date ? xOf(sm.evening.date) : S.r + 90
  // the history's rows, batched: lit, dark, bars
  let lit = '', dark = '', bars = ''
  ROWS.forEach((row, j) => {
    const y = rowY(j)
    row.x.forEach((v, i) => { const d = dot(lx(i), y, LEDGER.r); if (beadState(v, i) === 'lit') lit += d; else dark += d })
    const w = (LEDGER.barMax * (row.y ?? 0)) / yMax
    if (w > 0) bars += `M${LEDGER.barX} ${r1(y - 6)}h${r1(w)}v12h${r1(-w)}z`
  })
  const reps = sm.reports
  const tonO = (i: number) => phase(t, tonightAt + i * 140, 450, 'out')
  const tiers = LEDGER.tiers
  return (
    <g opacity={k}>
      {/* the board under it all, so the bay's arches do not cut the table */}
      <rect x={-30} y={268} width={1660} height={rowY(ROWS.length + 2) + 34 - 268} rx={10} fill={TIME.machine.far} opacity={0.94} />
      {/* the strip: the half year, its event nights, its test weeks, and tonight past its end */}
      <rect x={S.l} y={S.y} width={S.r - S.l} height={S.h} rx={S.h / 2} fill={GLASS.dark} stroke={GLASS.reflect} strokeOpacity={0.4} strokeWidth={1} />
      <rect x={xOf(H.test.from)} y={S.y - 6} width={S.r - xOf(H.test.from)} height={S.h + 12} rx={4} fill={LAMP.glass} opacity={0.22} />
      {(sm.history.events ?? []).map((e) => <circle key={e.date} cx={r1(xOf(e.date) + 2.4)} cy={S.y + S.h / 2} r={2 + 1.6 * e.size} fill="#FFE2A8" opacity={0.95} />)}
      <circle cx={tonightX} cy={S.y + S.h / 2} r={11} fill={LAMP.amber} />
      <circle cx={tonightX} cy={S.y + S.h / 2} r={22} fill={LAMP.amber} opacity={0.25} />
      <Text x={S.r} y={S.above} lines={[TEST_WORDS]} anchor="end" muted />
      <Text x={tonightX} y={S.above} lines={[tonight]} amber />
      <Text x={S.l} y={S.below} lines={[fig('HISTORY_FROM_SHORT')]} anchor="start" muted />
      <Text x={S.r} y={S.below} lines={[fig('HISTORY_TO_SHORT')]} anchor="end" muted />
      {sm.evening.date && <Text x={tonightX} y={S.below} lines={[dayOf(sm.evening.date)]} amber />}
      {/* the five names over their columns: Weather a tier up, so no two names share a line's room */}
      {names.map((nm, b) => {
        const ls = split(nm)
        const y = b === 3 ? tiers[2] : tiers[0]
        return <Text key={b} x={groupX[b]} y={y} lines={ls} />
      })}
      <Text x={LEDGER.barX} y={tiers[0]} lines={[col.slice(0, col.indexOf(' ')), col.slice(col.indexOf(' ') + 1)]} anchor="start" amber />
      {/* the rows: the night once, the place, the lights, the slot, the bar */}
      <path d={dark} fill={GLASS.dark} stroke={GLASS.reflect} strokeWidth={0.8} strokeOpacity={0.35} />
      <path d={lit} fill="#FFE2A8" />
      <path d={bars} fill={LAMP.amber} opacity={0.9} />
      {ROWS.map((row, j) => (
        <g key={j}>
          <Text x={LEDGER.dateR} y={rowY(j) + 10} lines={[dayOf(row.date)]} anchor="end" muted />
          <Text x={LEDGER.place} y={rowY(j) + 10} lines={[row.place]} anchor="start" weight={700} />
          <Text x={LEDGER.slot} y={rowY(j) + 10} lines={[slotOf(row.slot)]} anchor="start" muted weight={700} />
        </g>
      ))}
      {/* tonight: the newest lines, warm */}
      {reps.map((rep, i) => {
        const y = rowY(ROWS.length + i), o = tonO(i)
        if (o <= 0 || !rep.values) return null
        let l = '', d = ''
        rep.values.after.forEach((v, c) => { const p = dot(lx(c), y, LEDGER.r); if (beadState(v, c) === 'lit') l += p; else d += p })
        return (
          <g key={rep.id} opacity={o}>
            <rect x={LEDGER.place - 12} y={y - 17} width={LEDGER.slot + 190 - LEDGER.place} height={34} rx={6} fill={LAMP.amber} opacity={0.14} />
            <path d={d} fill={GLASS.dark} stroke={LAMP.amber} strokeWidth={0.8} strokeOpacity={0.5} />
            <path d={l} fill={LAMP.amber} />
            {i === 0 && <Text x={LEDGER.dateR} y={y + 10} lines={[tonight]} anchor="end" amber />}
            <Text x={LEDGER.place} y={y + 10} lines={[rep.place]} anchor="start" weight={800} />
            <Text x={LEDGER.slot} y={y + 10} lines={[slotOf(rep.slot)]} anchor="start" muted weight={700} />
          </g>
        )
      })}
    </g>
  )
}
