// Beat 3's end frame (B14 S2, list 6 and the lead's addendum): how the history is built, in one picture you can read.
// Across the top, the half year as a strip from FIGS's first night to its last: BCC's event nights as lit marks sized by
// the event, tonight one warm mark just past the end (no test weeks: the founder removed them). Under
// it, a ledger of FIGS's real rows, one night each (its date once), its place, its 18 lights lit or dark from its values,
// its time slot and a warm bar for the reports there that night; tonight's three rows come in as the newest lines.
// Every label is one <text> (two lines as tspans), so a name's lines read as one piece.
import type { ReactNode } from 'react'
import { LABEL, LAMP, GLASS, TIME } from '../../art'
import { figs } from '../../figs'
import { Glow, phase } from '../../kit'
import type { Summit } from '../../data'
import { beadState, dayOf } from './row'
import { Icon } from '../../cast'
import { Bead, WOOD } from '../b2/props'

/** A ledger row as a thing on the counter (ART's chapter pass): a wooden rail a vessel's group, its 18 marbles seated in
 *  it; `warm` turns the lit ones amber (tonight's). */
const GROUPS5 = [[0, 5], [6, 8], [9, 11], [12, 14], [15, 17]]
/** Plain column icons (M7 #6), 16-unit line drawings: a report, a clock, a calendar page, a cloud, a skyline. */
const PLAIN: Record<BucketId, string> = {
  recent: 'M4 1.5h8v13H4zM6 5h4M6 8h4M6 11h2.5',
  time: 'M8 1.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M8 4.5V8l2.5 1.5',
  calendar: 'M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3',
  weather: 'M4.5 12.5h7a3 3 0 0 0 0-6a4 4 0 0 0-7.6 1.2A2.4 2.4 0 0 0 4.5 12.5z',
  now: 'M1.5 14.5h13M3 14.5V8h3v6.5M6 14.5V4h4v10.5M10 14.5V7h3v7.5',
}
function LedgerRow({ y, x: vals, warm = false }: { y: number; x: number[]; warm?: boolean }) {
  const r = LEDGER.r
  return (
    <g>
      {GROUPS5.map(([a, z]) => (
        <g key={a}>
          <rect x={lx(a) - r - 5} y={y + 2} width={lx(z) - lx(a) + 2 * r + 10} height={12} rx={3} fill={WOOD.shade} />
          <rect x={lx(a) - r - 5} y={y + 2} width={lx(z) - lx(a) + 2 * r + 10} height={2.5} rx={1} fill={WOOD.base} />
        </g>
      ))}
      {vals.map((v, i) => {
        const st = beadState(v, i)
        return <Bead key={i} x={lx(i)} y={y} s={r / 15} state={st === 'lit' ? (warm ? 'amber' : 'lit') : 'dark'} glow={warm ? 0.7 : 0.35} rest={false} />
      })}
    </g>
  )
}
import type { BucketId } from '../../data'

const H = figs.history
/** The history's rows shown: one per night, across the range FIGS's rows hold (short place names, so the column is narrow). */
const PICK = ['2026-07-03|BCC Gate 2', '2026-07-18|BCC Food Court', '2026-09-05|BCC Food Court', '2026-09-19|Chhatri Bagh',
  '2026-09-27|56 Dukan']
const ROWS = PICK.map((p) => H.rows.find((r) => `${r.date}|${r.place}` === p)).filter((r): r is (typeof H.rows)[number] => !!r)

/** The layout, in the history bay's units (the last shot frames x -70 to 1670 and y 20 to 1000). */
export const LEDGER = {
  labelR: 525, x0: 560, dx: 30, gap: 30, r: 9, barX: 1215, barMax: 130,
  y0: 500, pitch: 50, tonightGap: 58,
  strip: { l: 145, r: 1345, y: 300, h: 14, above: 288, below: 346 },
  tiers: [444, 410, 376],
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
/** A time slot as two hours, "18–21". */
const short = (slot: string) => slot.replace('-', '–')
const r1 = (n: number) => Math.round(n * 10) / 10
const dot = (x: number, y: number, r: number) => `M${r1(x - r)} ${r1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`
const DAY = 86400000
const ms = (d: string) => Date.parse(`${d}T00:00:00Z`)
const span = ms(H.to) - ms(H.from) + DAY
const xOf = (d: string) => LEDGER.strip.l + ((ms(d) - ms(H.from)) / span) * (LEDGER.strip.r - LEDGER.strip.l)
const yMax = Math.max(1, ...ROWS.map((q) => q.y ?? 0))
export const rowY = (j: number) => LEDGER.y0 + j * LEDGER.pitch + (j >= ROWS.length ? LEDGER.tonightGap : 0)

/** One label, one or two lines (two as tspans of one <text>), in the art's label style. */
export function Text({ x, y, lines, size = 32, anchor = 'middle', amber, muted, o = 1, weight = 800, lead: leadK = 1.33 }: {
  x: number; y: number; lines: string[]; size?: number; anchor?: 'start' | 'middle' | 'end'; amber?: boolean; muted?: boolean; o?: number; weight?: number
  lead?: number
}) {
  if (o <= 0) return null
  const s = Math.max(LABEL.min, size), lead = s * leadK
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

export function Ledger({ t, at, tonightAt, names, col, tonight, sm, fig, say }: {
  t: number; at: number; tonightAt: number; names: string[]; col: string; tonight: string; sm: Summit; fig: (k: string) => string
  say: (k: string) => string
}) {
  const k = phase(t, at, 600, 'out')
  if (k <= 0) return null
  const S = LEDGER.strip
  const tonightX = sm.evening.date ? xOf(sm.evening.date) : S.r + 90
  const reps = sm.reports
  const tonO = (i: number) => phase(t, tonightAt + i * 140, 450, 'out')
  const tiers = LEDGER.tiers
  return (
    <g opacity={k}>
      {/* the board under it all, so the bay's arches do not cut the table */}
      {/* a band in front of the wall (the wall stays behind it, so the scale reads) */}
      <rect x={110} y={262} width={1380} height={rowY(ROWS.length + 2) + 34 - 262} rx={14} fill={TIME.machine.far} opacity={0.86} />
      <Glow x={800} y={560} r={760} color={LAMP.warm} k={0.15} />
      <Glow x={(LEDGER.x0 + lx(17)) / 2} y={rowY(ROWS.length + 1)} r={420} color={LAMP.glass} k={0.35 * tonO(1)} />
      {/* the strip: the half year, its event nights, and tonight past its end */}
      <rect x={S.l} y={S.y} width={S.r - S.l} height={S.h} rx={S.h / 2} fill={WOOD.shade} />
      <rect x={S.l + 4} y={S.y} width={S.r - S.l - 8} height={3} rx={1.5} fill={WOOD.base} />
      {(sm.history.events ?? []).map((e) => <circle key={e.date} cx={r1(xOf(e.date) + 2.4)} cy={S.y + S.h / 2} r={2 + 1.6 * e.size} fill="#FFE2A8" opacity={0.95} />)}
      <circle cx={tonightX} cy={S.y + S.h / 2} r={11} fill={LAMP.amber} />
      <circle cx={tonightX} cy={S.y + S.h / 2} r={22} fill={LAMP.amber} opacity={0.25} />
      <Text x={tonightX} y={S.above} lines={[tonight]} amber />
      <Text x={S.l} y={S.below} lines={[fig('HISTORY_FROM_SHORT')]} anchor="start" muted />
      <Text x={S.r - 24} y={S.below} lines={[fig('HISTORY_TO_SHORT')]} anchor="end" muted />
      <Text x={tonightX} y={S.below} lines={[say('tonight_day')]} amber />
      {/* the five names over their columns: Weather a tier up, so no two names share a line's room */}
      {/* the five vessels of beat 2 as the columns' heads, on one tier */}
      {(['recent', 'time', 'calendar', 'weather', 'now'] as BucketId[]).map((id, b) => (
        <g key={id} transform={`translate(${groupX[b]} ${tiers[0] - 18})`}><Icon d={PLAIN[id]} size={44} color={LABEL.cream} w={1.6} /></g>
      ))}
      <Text x={LEDGER.barX} y={tiers[0]} lines={[col.slice(0, col.indexOf(' ')), col.slice(col.indexOf(' ') + 1)]} anchor="start" amber />
      {/* the rows: the night once, the place, the lights, the slot, the bar */}
      {ROWS.map((row, j) => (
        <g key={j}>
          <LedgerRow y={rowY(j)} x={row.x} />
          <Text x={LEDGER.labelR} y={rowY(j) + 11} lines={[`${dayOf(row.date)} · ${row.place} · ${short(row.slot)}`]} anchor="end" weight={700} />
          {/* reports that night, as the number (the file's own count) */}
          <Text x={LEDGER.barX + 52} y={rowY(j) + 11} lines={[String(row.y ?? 0)]} amber weight={900} />
        </g>
      ))}
      {/* tonight: the newest lines, warm */}
      {reps.map((rep, i) => {
        const y = rowY(ROWS.length + i), o = tonO(i)
        if (o <= 0 || !rep.values) return null
        return (
          <g key={rep.id} opacity={o}>
            <rect x={LEDGER.x0 - 24} y={y - 22} width={lx(17) - LEDGER.x0 + 48} height={44} rx={8} fill={LAMP.glass} opacity={0.2} />
            <LedgerRow y={y} x={rep.values.after} warm />
            {i === 0 && <Text x={LEDGER.labelR} y={y - 40} lines={[tonight]} anchor="end" amber />}
            <Text x={LEDGER.labelR} y={y + 11} lines={[`${rep.place} · ${short(rep.slot)}`]} anchor="end" amber weight={900} />
          </g>
        )
      })}
    </g>
  )
}
