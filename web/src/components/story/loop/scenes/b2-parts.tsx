// Beats 2 and 3 share these (B13, lane S2): the five buckets' layout, their icons and trays, the 18 signals in bucket
// order with what the thread says about each, and small helpers. One layout for both, so beat 2's poster and beat 3's
// first frame are the same picture (the hand-off is the buckets' tokens, at the same place and size).
import type { ReactElement } from 'react'
import type { BucketId, Thread } from '../data'
import { C, FONT_TEXT, tf } from '../engine/kit'
import { figs } from '../figs'

export const BUCKETS: BucketId[] = ['recent', 'time', 'calendar', 'weather', 'now']
/** Each bucket's centre: told apart by place and icon, never by colour. */
export const BX = [160, 380, 600, 820, 1040]
export const TRAY = { top: 584, bottom: 724, w: 196 }
export const BADGE_Y = 524
/** The tokens' size in a tray. */
export const TOKEN_S = 0.92
const PITCH_X = 80
const PITCH_Y = 43

/** Appendix B's buckets, for when loop.figs.json has not landed yet. */
const DEFAULT_KEYS: Record<BucketId, string[]> = {
  recent: ['c1', 'c7', 'c14', 'c28', 'c7_place', 'neigh_c7'],
  time: ['hour', 'dow', 'weekend'],
  calendar: ['festival', 'event', 'crowd'],
  weather: ['monsoon', 'rain_1d', 'rain_7d'],
  now: ['backlog', 'verified_28d', 'lights_out'],
}

export interface Sig { key: string; bucket: BucketId; b: number; j: number; n: number; name: string; before?: number; after?: number; moved: boolean }

/** The 18 signals in bucket order: the buckets from loop.figs.json, before and after only where the thread names them. */
export function signalsOf(thread: Thread): Sig[] {
  const fb = (figs as unknown as { signals?: { buckets?: { id: BucketId; keys: string[] }[]; names?: Record<string, string> } }).signals
  const keysOf = (id: BucketId) => fb?.buckets?.find((x) => x.id === id)?.keys ?? DEFAULT_KEYS[id]
  const out: Sig[] = []
  BUCKETS.forEach((id, b) => {
    const ks = keysOf(id)
    ks.forEach((key, j) => {
      const s = thread.signals.find((x) => x.key === key)
      const moved = s?.before !== undefined && s?.after !== undefined && s.before !== s.after
      out.push({ key, bucket: id, b, j, n: ks.length, name: s?.name ?? fb?.names?.[key] ?? '', before: s?.before, after: s?.after, moved })
    })
  })
  return out
}

/** A token's resting place in its tray: two to a row, from the floor up; a lone last token sits in the middle. */
export function slotOf(s: Sig): [number, number] {
  const row = Math.floor(s.j / 2)
  const lone = s.j === s.n - 1 && s.n % 2 === 1
  const col = lone ? 0 : (s.j % 2 === 0 ? -0.5 : 0.5)
  return [BX[s.b] + col * PITCH_X, TRAY.bottom - 32 - row * PITCH_Y]
}

/** A figure or a label, or '' while its key has not landed (dev throws; the element is then not drawn). */
export function safe(f: () => string): string {
  try {
    return f()
  } catch {
    return ''
  }
}

/** The number at the head of a label ("18 signals" gives 18), and the words after it. */
export function splitCount(label: string): { n: number; unit: string } {
  const m = label.match(/^([\d,]+)\s*(.*)$/)
  if (!m) return { n: NaN, unit: label }
  return { n: Number(m[1].replace(/,/g, '')), unit: m[2] }
}

export const grouped = (n: number) => Math.round(n).toLocaleString('en-IN')

/** A value as the screen writes it: whole numbers plain, shares to two places. */
export const valueOf = (v: number) => (Number.isInteger(v) ? String(v) : Math.abs(v) < 1 ? v.toFixed(2) : v.toFixed(1))

/** The bucket's icon, about 64 units across, centred on its origin: cream line drawing, the amber only where light is. */
export function BucketIcon({ id, x, y, s = 1, o = 1 }: { id: BucketId; x: number; y: number; s?: number; o?: number }): ReactElement | null {
  if (o <= 0) return null
  const st = { fill: 'none', stroke: C.fg, strokeWidth: 4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  let body: ReactElement
  if (id === 'recent') {
    // three report slips, stacked: the reports already in
    body = (
      <g>
        <rect x={-14} y={-26} width={36} height={26} rx={6} {...st} opacity={0.55} />
        <rect x={-20} y={-14} width={36} height={26} rx={6} fill={C.surface} stroke={C.fg} strokeWidth={4} opacity={0.8} />
        <rect x={-26} y={-2} width={36} height={26} rx={6} fill={C.surface} stroke={C.fg} strokeWidth={4} />
        <path d="M-18 8 H2 M-18 16 H-6" {...st} strokeWidth={3} />
      </g>
    )
  } else if (id === 'time') {
    body = (
      <g>
        <circle r={25} {...st} />
        <path d="M0 -14 V0 L10 7" {...st} />
      </g>
    )
  } else if (id === 'calendar') {
    body = (
      <g>
        <rect x={-24} y={-20} width={48} height={44} rx={6} {...st} />
        <path d="M-24 -8 H24 M-12 -27 V-14 M12 -27 V-14" {...st} />
        <circle cx={-10} cy={4} r={3} fill={C.fg} />
        <circle cx={2} cy={4} r={3} fill={C.fg} />
        <path d="M12 14 l2.5 -6 l2.5 6 l-2.5 4 z" fill={C.accent2} stroke={C.accent2} strokeWidth={2} strokeLinejoin="round" />
        <circle cx={-10} cy={15} r={3} fill={C.fg} />
      </g>
    )
  } else if (id === 'weather') {
    body = (
      <g>
        <path d="M-20 4 a12 12 0 0 1 4 -23 a16 16 0 0 1 29 4 a10 10 0 0 1 7 19 z" {...st} />
        <path d="M-12 13 l-4 10 M0 13 l-4 10 M12 13 l-4 10" {...st} strokeWidth={3.5} />
      </g>
    )
  } else {
    // the old city's street lamp: what the city has on its hands right now
    body = (
      <g>
        <path d="M-4 26 V-12 Q-4 -22 8 -22 H14" {...st} />
        <path d="M8 -22 l3 -6 h8 l3 6 z" {...st} strokeWidth={3} />
        <path d="M10 -16 h10 l-2 10 h-6 z" fill={C.accent} stroke={C.fg} strokeWidth={3} strokeLinejoin="round" />
        <path d="M-14 26 H6" {...st} />
      </g>
    )
  }
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      {body}
    </g>
  )
}

/** A bucket: a round badge with its icon over an open tray. The tokens are drawn by the scene, inside the tray. */
export function Tray({ b, o = 1, rise = 0, names, ns }: { b: number; o?: number; rise?: number; names: string[]; ns: number }): ReactElement | null {
  if (o <= 0) return null
  const x = BX[b]
  const w = TRAY.w
  const { top, bottom } = TRAY
  // cut paper: the tray's back, the tokens sit in it (drawn by the scene), its front lip in front; no outlines
  return (
    <g opacity={o} transform={rise ? `translate(0 ${rise.toFixed(1)})` : undefined}>
      <path d={`M${x - w / 2} ${top} L${x - w / 2 + 14} ${bottom - 14} Q${x - w / 2 + 16} ${bottom} ${x - w / 2 + 30} ${bottom} H${x + w / 2 - 30} Q${x + w / 2 - 16} ${bottom} ${x + w / 2 - 14} ${bottom - 14} L${x + w / 2} ${top} Z`} fill={C.map.building} />
      <rect x={x - w / 2 - 6} y={top - 8} width={w + 12} height={12} rx={6} fill={C.map.major} />
      <circle cx={x} cy={BADGE_Y} r={38} fill={C.map.minor} />
      <BucketIcon id={BUCKETS[b]} x={x} y={BADGE_Y} s={0.92} />
      <text x={x} y={bottom + 42} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={700} fontSize={ns} fill={C.fg}>
        {names.map((line, i) => (
          <tspan key={i} x={x} dy={i === 0 ? 0 : ns * 1.1}>{line}</tspan>
        ))}
      </text>
    </g>
  )
}

/** A tray's front lip, drawn over its tokens so they sit in it. */
export function TrayLip({ b, o = 1, rise = 0 }: { b: number; o?: number; rise?: number }): ReactElement | null {
  if (o <= 0) return null
  const x = BX[b]
  const w = TRAY.w
  return <rect x={x - w / 2 + 10} y={TRAY.bottom - 16 + rise} width={w - 20} height={16} rx={8} fill={C.map.major} opacity={o} />
}

/** A bucket's name on at most two lines that fit a tray. */
export function trayLines(name: string): string[] {
  if (name.length <= 12) return [name]
  const w = name.split(' ')
  let best = [name]
  let diff = Infinity
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(' ')
    const c = w.slice(i).join(' ')
    if (Math.max(a.length, c.length) < diff) {
      diff = Math.max(a.length, c.length)
      best = [a, c]
    }
  }
  return best
}

/** A time slot as the screen writes it ("21-24" gives "21:00 to 24:00"). */
export const hoursOf = (s: string) => `${s.slice(0, 2)}:00 to ${s.slice(3, 5)}:00`

/** A map pin and a clock, about 30 units, for the chip's place and slot. */
export function Pin({ x, y }: { x: number; y: number }): ReactElement {
  return (
    <g transform={tf(x, y)}>
      <path d="M0 14 C-6 6 -12 0 -12 -7 a12 12 0 0 1 24 0 C12 0 6 6 0 14 z" fill={C.accent} />
      <circle cx={0} cy={-7} r={4.5} fill={C.accentInk} />
    </g>
  )
}

export function Clock({ x, y }: { x: number; y: number }): ReactElement {
  return (
    <g transform={tf(x, y)}>
      <circle r={13} fill="none" stroke={C.fg} strokeWidth={3.5} />
      <path d="M0 -7 V0 L6 4" fill="none" stroke={C.fg} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}
