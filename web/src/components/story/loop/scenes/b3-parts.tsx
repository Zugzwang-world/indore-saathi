// Beat 3's own props (B13, lane S2), in the cast's cut paper (flat shapes, no outlines, the map's tones for depth): the
// calendar, the sheet's rows, and the three rule cards (each a pair of the cast's pictures, never a sentence).
import type { ReactElement } from 'react'
import { Bin, Citizen, Lamp, Pothole, Rain, Stall } from '../cast'
import { C, FONT_TEXT } from '../engine/kit'
import { figs } from '../figs'

export interface Day { date: string; monsoon: boolean; festival: string | null }
export interface Row { place: string; slot: string; x: number[]; y: number | null }

interface History { calendar: Day[]; rows: Row[]; test?: { days: number } }
export const H = (figs as unknown as { history: History }).history

/** The calendar's strip, over the sheet and as wide. */
export const CAL = { x0: 20, x1: 800, y: 78, h: 46 }
/** The sheet, the beat's hero (60 % of the docked stage): 18 cells in five groups, then the last column. */
export const SHEET = { x0: 20, x1: 800, top: 196, bottom: 850, cell: 30, gap: 10, lastGap: 16, lastW: 170, icons: 246, row0: 306, rows: 336, rowsEnd: 790 }
export const cellX = (i: number, b: number) => SHEET.x0 + 6 + i * SHEET.cell + b * SHEET.gap
export const LAST_X = SHEET.x0 + 6 + 18 * SHEET.cell + 4 * SHEET.gap + SHEET.lastGap
/** The calendar's words: its first and last day only (the months between are ticks), "Monsoon", the test's nights. */
export const CAL_U = 40

/** Runs of days that share a value (the monsoon, each festival). */
function runs(days: Day[], key: (d: Day) => string | null): { from: number; to: number; v: string }[] {
  const out: { from: number; to: number; v: string }[] = []
  days.forEach((d, i) => {
    const v = key(d)
    if (!v) return
    const last = out[out.length - 1]
    if (last && last.v === v && last.to === i - 1) last.to = i
    else out.push({ from: i, to: i, v })
  })
  return out
}

/** The calendar from the history's first day to its last: month ticks, the monsoon as a hatched band, festivals as marks. */
export function Calendar({ uid, festO, from, to }: { uid: string; festO: (k: number) => number; from?: string; to?: string }): ReactElement {
  const days = H.calendar
  const n = Math.max(1, days.length)
  const dw = (CAL.x1 - CAL.x0) / n
  const wet = runs(days, (d) => (d.monsoon ? 'm' : null))
  const fests = runs(days, (d) => d.festival)
  const ticks = days.map((d, i) => (i > 0 && d.date.endsWith('-01') ? i : -1)).filter((i) => i > 0)
  return (
    <g>
      <defs>
        <pattern id={`${uid}-rain`} width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <rect width={14} height={14} fill={C.map.major} />
          <path d="M4 1 V10" stroke={C.haze} strokeWidth={3.5} strokeLinecap="round" />
        </pattern>
      </defs>
      <rect x={CAL.x0} y={CAL.y} width={CAL.x1 - CAL.x0} height={CAL.h} rx={10} fill={C.map.minor} />
      {wet.map((r) => (
        <rect key={r.from} x={CAL.x0 + r.from * dw} y={CAL.y} width={(r.to - r.from + 1) * dw} height={CAL.h} fill={`url(#${uid}-rain)`} />
      ))}
      {fests.map((r, k) => {
        const o = festO(k)
        if (o <= 0) return null
        const x = CAL.x0 + r.from * dw
        const w = (r.to - r.from + 1) * dw
        return (
          <g key={r.from} opacity={o}>
            <rect x={x} y={CAL.y} width={w} height={CAL.h} fill={C.accent2} />
            <path d={`M${x + w / 2} ${CAL.y - 34} l13 13 l-13 13 l-13 -13 z`} fill={C.accent2} />
          </g>
        )
      })}
      {ticks.map((i) => <rect key={i} x={CAL.x0 + i * dw - 1.5} y={CAL.y + CAL.h} width={3} height={12} fill={C.haze} />)}
      {from && <text x={CAL.x0} y={CAL.y + CAL.h + 46} fontFamily={FONT_TEXT} fontWeight={800} fontSize={CAL_U} fill={C.fg}>{from}</text>}
      {to && <text x={CAL.x1} y={CAL.y + CAL.h + 46} textAnchor="end" fontFamily={FONT_TEXT} fontWeight={800} fontSize={CAL_U} fill={C.fg}>{to}</text>}
    </g>
  )
}

/** Where the last `k` days start on the calendar. */
export const tailX = (k: number) => CAL.x1 - (k * (CAL.x1 - CAL.x0)) / Math.max(1, H.calendar.length)
/** The monsoon's middle, for its name. */
export function monsoonMid(): number | null {
  const d = H.calendar
  const a = d.findIndex((x) => x.monsoon)
  if (a < 0) return null
  let b = a
  while (b + 1 < d.length && d[b + 1].monsoon) b++
  return CAL.x0 + ((a + b + 1) / 2) * ((CAL.x1 - CAL.x0) / d.length)
}

/** The sheet's rows: each a strip, each cell's shade its value against its column; the last column, reports that night. */
export function Rows({ at, pitch }: { at: (i: number) => number; pitch: number }): ReactElement {
  const rows = H.rows
  const cols = 18
  const max = Array.from({ length: cols }, (_, j) => Math.max(0, ...rows.map((r) => Number(r.x[j]) || 0)))
  const ys = rows.map((r) => (typeof r.y === 'number' ? r.y : null))
  const maxY = Math.max(0, ...ys.map((y) => y ?? 0))
  const hasY = ys.some((y) => y !== null)
  const h = Math.max(4, pitch - 4)
  const groupOf = (j: number) => (j < 6 ? 0 : 1 + Math.floor((j - 6) / 3))
  return (
    <g>
      {rows.map((r, i) => {
        const p = at(i)
        if (p <= 0) return null
        const y = SHEET.rows + i * pitch
        const dy = (1 - p) * -pitch * 2
        return (
          <g key={i} opacity={p} transform={dy ? `translate(0 ${dy.toFixed(1)})` : undefined}>
            <rect x={SHEET.x0 + 4} y={y} width={SHEET.x1 - SHEET.x0 - 8} height={h} rx={4} fill={C.map.building} />
            {r.x.slice(0, cols).map((v, j) => {
              const k = max[j] > 0 ? (Number(v) || 0) / max[j] : 0
              if (k <= 0) return null
              return <rect key={j} x={cellX(j, groupOf(j)) + 2} y={y + 2} width={SHEET.cell - 4} height={h - 4} rx={3} fill={C.fg} opacity={0.12 + 0.66 * k} />
            })}
            {hasY && r.y !== null && r.y > 0 && maxY > 0 ? (
              <rect x={LAST_X + 6} y={y + 2} width={Math.max(8, (SHEET.lastW - 14) * (r.y / maxY))} height={h - 4} rx={3} fill={C.accent} opacity={0.92} />
            ) : (
              <circle cx={LAST_X + 14} cy={y + h / 2} r={3.5} fill={C.haze} />
            )}
          </g>
        )
      })}
    </g>
  )
}

// ------------------------------------------------------------------ the rule cards

/** Face down, the cards gather over the sheet's rows at this size and sink under them, where they fade out. */
export const CARD = { w: 236, h: 136, y: 590, s: 0.8, xs: [170, 410, 650] }
/** Where the cards are shown first, large, over a veiled sheet. */
export const BIG = { y: 480, s: 1.5, xs: [235, 600, 965] }

/** A small drawn arrow between a card's two pictures: cause, then what follows. */
const Then = () => <path d="M-14 0 H10 M2 -8 L11 0 L2 8" fill="none" stroke={C.fg} strokeOpacity={0.6} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

/** The picture pairs, all the cast's: a stall at night and a full bin; rain and a pothole; a dark street lamp and a woman
 * walking alone. */
function Pair({ k }: { k: number }): ReactElement {
  if (k === 0) {
    return (
      <g>
        <Stall x={-58} y={40} s={0.42} bulb={1} />
        <Then />
        <Bin x={60} y={40} s={0.72} />
      </g>
    )
  }
  if (k === 1) {
    return (
      <g>
        <Rain x={-58} y={-14} s={0.62} />
        <Then />
        <Pothole x={60} y={14} s={0.64} />
      </g>
    )
  }
  return (
    <g>
      <Lamp x={-62} y={44} s={0.3} on={0} />
      <Then />
      <Citizen x={58} y={44} s={0.36} look={1} walk={0.9} nophone rim={0} />
    </g>
  )
}

/** A rule card, about its centre: face up shows its pair; face down shows the back, a row of scalloped arches. */
export function RuleCard({ k, x, y, sx, face, uid, s = 1 }: { k: number; x: number; y: number; sx: number; face: boolean; uid: string; s?: number }): ReactElement | null {
  if (sx <= 0.01) return null
  const { w, h } = CARD
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(sx * s).toFixed(4)} ${s.toFixed(4)})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill={face ? C.map.building : C.bubbleCitizen} />
      {face ? (
        <g>
          <clipPath id={`${uid}-card-${k}`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} /></clipPath>
          <g clipPath={`url(#${uid}-card-${k})`}><Pair k={k} /></g>
        </g>
      ) : (
        <path d={`M-92 ${h / 2 - 24} ${[0, 1, 2, 3].map(() => 'v-52 a20 20 0 0 1 40 0 v52').join(' m8 0 ')}`} fill="none" stroke={C.haze} strokeOpacity={0.6} strokeWidth={4} />
      )}
    </g>
  )
}
