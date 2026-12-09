// Beat 3's own props (B13, lane S2), in the cast's cut paper (flat shapes, no outlines, the map's tones for depth): the
// calendar, the sheet's rows, and the three rule cards (each a pair of small pictures, never a sentence).
import type { ReactElement } from 'react'
import { Bin, Citizen, Lamp, Stall } from '../cast'
import { C, FONT_TEXT, tf } from '../engine/kit'
import { figs } from '../figs'

export interface Day { date: string; monsoon: boolean; festival: string | null }
export interface Row { place: string; slot: string; x: number[]; y: number | null }

interface History { calendar: Day[]; rows: Row[]; test?: { days: number } }
export const H = (figs as unknown as { history: History }).history

/** The calendar's strip. */
export const CAL = { x0: 40, x1: 820, y: 84, h: 34 }
/** The sheet: 18 cells in five groups, then the last column. */
export const SHEET = { x0: 40, x1: 820, top: 170, bottom: 690, cell: 32, gap: 10, lastGap: 18, lastW: 134, row0: 256, rows: 288, rowsEnd: 636 }
export const cellX = (i: number, b: number) => SHEET.x0 + 6 + i * SHEET.cell + b * SHEET.gap
export const LAST_X = SHEET.x0 + 6 + 18 * SHEET.cell + 4 * SHEET.gap + SHEET.lastGap

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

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

/** The calendar from the history's first day to its last: months under it, the monsoon as a hatched band, festivals as marks. */
export function Calendar({ uid, festO, ns, from, to }: { uid: string; festO: (k: number) => number; ns: number; from?: string; to?: string }): ReactElement {
  const days = H.calendar
  const n = Math.max(1, days.length)
  const dw = (CAL.x1 - CAL.x0) / n
  const wet = runs(days, (d) => (d.monsoon ? 'm' : null))
  const fests = runs(days, (d) => d.festival)
  const months: { i: number; m: string }[] = []
  days.forEach((d, i) => {
    const [, mm, dd] = d.date.split('-')
    if (i === 0 || dd === '01') months.push({ i, m: MONTHS[Number(mm) - 1] })
  })
  return (
    <g>
      <defs>
        <pattern id={`${uid}-rain`} width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <rect width={10} height={10} fill={C.map.major} />
          <path d="M3 0 V6" stroke={C.haze} strokeWidth={2.5} strokeLinecap="round" />
        </pattern>
      </defs>
      <rect x={CAL.x0} y={CAL.y} width={CAL.x1 - CAL.x0} height={CAL.h} rx={8} fill={C.map.minor} />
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
            <rect x={x} y={CAL.y} width={w} height={CAL.h} fill={C.accent2} opacity={0.85} />
            <path d={`M${x + w / 2} ${CAL.y - 26} l9 9 l-9 9 l-9 -9 z`} fill={C.accent2} />
          </g>
        )
      })}
      {months.map(({ i, m }, k) => {
        // the first day and the last are written as dates (from loop.json); the months between by name
        const first = k === 0 && from
        const last = k === months.length - 1 && to
        return (
          <g key={i}>
            <rect x={CAL.x0 + i * dw - 1} y={CAL.y + CAL.h} width={2.5} height={10} fill={C.haze} />
            {!last && <text x={CAL.x0 + i * dw + 6} y={CAL.y + CAL.h + 40} fontFamily={FONT_TEXT} fontWeight={700} fontSize={ns * 0.9} fill={C.fg} opacity={0.82}>{first ? from : m}</text>}
          </g>
        )
      })}
      {to && <text x={CAL.x1} y={CAL.y + CAL.h + 40} textAnchor="end" fontFamily={FONT_TEXT} fontWeight={700} fontSize={ns * 0.9} fill={C.fg} opacity={0.82}>{to}</text>}
    </g>
  )
}

/** Where the last `k` days start on the calendar. */
export const tailX = (k: number) => CAL.x1 - (k * (CAL.x1 - CAL.x0)) / Math.max(1, H.calendar.length)
/** The monsoon's middle, for its little cloud. */
export function monsoonMid(): number | null {
  const d = H.calendar
  const a = d.findIndex((x) => x.monsoon)
  if (a < 0) return null
  let b = a
  while (b + 1 < d.length && d[b + 1].monsoon) b++
  return CAL.x0 + ((a + b + 1) / 2) * ((CAL.x1 - CAL.x0) / d.length)
}

/** The sheet's rows: each a strip, each cell's shade its value against its column; the last column, reports that night. */
export function Rows({ t, at, pitch }: { t: number; at: (i: number) => number; pitch: number }): ReactElement {
  const rows = H.rows
  const cols = 18
  const max = Array.from({ length: cols }, (_, j) => Math.max(0, ...rows.map((r) => Number(r.x[j]) || 0)))
  const ys = rows.map((r) => (typeof r.y === 'number' ? r.y : null))
  const maxY = Math.max(0, ...ys.map((y) => y ?? 0))
  const hasY = ys.some((y) => y !== null)
  const h = Math.max(4, pitch - 3)
  const groupOf = (j: number) => (j < 6 ? 0 : 1 + Math.floor((j - 6) / 3))
  void t
  return (
    <g>
      {rows.map((r, i) => {
        const p = at(i)
        if (p <= 0) return null
        const y = SHEET.rows + i * pitch
        const dy = (1 - p) * -pitch * 2
        return (
          <g key={i} opacity={p} transform={dy ? `translate(0 ${dy.toFixed(1)})` : undefined}>
            <rect x={SHEET.x0 + 4} y={y} width={SHEET.x1 - SHEET.x0 - 8} height={h} rx={3} fill={C.map.building} />
            {r.x.slice(0, cols).map((v, j) => {
              const k = max[j] > 0 ? (Number(v) || 0) / max[j] : 0
              if (k <= 0) return null
              return <rect key={j} x={cellX(j, groupOf(j)) + 2} y={y + 1} width={SHEET.cell - 4} height={h - 2} rx={2} fill={C.fg} opacity={0.1 + 0.62 * k} />
            })}
            {hasY && r.y !== null && r.y > 0 && maxY > 0 ? (
              <rect x={LAST_X + 6} y={y + 1} width={Math.max(6, (SHEET.lastW - 14) * (r.y / maxY))} height={h - 2} rx={2} fill={C.accent} opacity={0.9} />
            ) : (
              <circle cx={LAST_X + 12} cy={y + h / 2} r={2.6} fill={C.haze} />
            )}
          </g>
        )
      })}
    </g>
  )
}

// ------------------------------------------------------------------ the rule cards

export const CARD = { w: 236, h: 136, y: 768, xs: [170, 430, 690] }
/** Where the cards are shown first, large, over a veiled sheet. */
export const BIG = { y: 470, s: 1.35, xs: [250, 600, 950] }

/** A small drawn arrow between a card's two pictures: cause, then what follows. */
const Then = () => <path d="M-14 0 H10 M2 -8 L11 0 L2 8" fill="none" stroke={C.fg} strokeOpacity={0.6} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

function Rain() {
  return (
    <g>
      <path d="M-34 -4 a16 16 0 0 1 6 -30 a22 22 0 0 1 40 6 a14 14 0 0 1 10 26 z" fill={C.haze} />
      {[-22, -6, 10].map((x) => <path key={x} d={`M${x} 6 l-6 16`} stroke={C.ring} strokeWidth={4.5} strokeLinecap="round" />)}
      {[-14, 2, 18].map((x) => <path key={x} d={`M${x} 22 l-5 13`} stroke={C.ring} strokeWidth={4.5} strokeLinecap="round" />)}
    </g>
  )
}

function Pothole() {
  return (
    <g>
      <rect x={-46} y={6} width={92} height={30} rx={6} fill={C.map.major} />
      <path d="M-26 18 q6 -8 18 -6 q10 -6 20 0 q12 2 12 8 q-2 8 -20 8 q-24 2 -30 -10 z" fill={C.bezel} />
      <path d="M-14 22 q14 -4 26 0" stroke={C.ring} strokeOpacity={0.5} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M-40 4 l6 -10 M40 4 l-5 -12" stroke={C.ring} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  )
}

/** The picture pairs: a stall at night and a full bin; rain and a pothole; a dark street lamp and a woman walking alone. */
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
        <g transform={tf(-58, -4)}><Rain /></g>
        <Then />
        <g transform={tf(60, -8)}><Pothole /></g>
      </g>
    )
  }
  return (
    <g>
      <Lamp x={-62} y={44} s={0.3} on={0} />
      <Then />
      <Citizen x={58} y={44} s={0.36} look={1} phone={0} />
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
