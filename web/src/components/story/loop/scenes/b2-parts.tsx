// Beats 2 and 3 share these (B13, lane S2): the five buckets' layout, their icons and trays, the 18 signals in bucket
// order with what the thread says about each, and small helpers. One layout for both, so beat 2's poster and beat 3's
// first frame are the same picture (the hand-off is the buckets' tokens, at the same place and size).
import type { ReactElement } from 'react'
import { CUT, Glow, Part, box, wrap } from '../cast'
import { iconOf } from '../cast/draw'
import type { AgentId } from '../../../../../shared/types'
import type { BucketId, Thread } from '../data'
import { C, FONT_TEXT, tf } from '../engine/kit'
import { figs } from '../figs'

export const BUCKETS: BucketId[] = ['recent', 'time', 'calendar', 'weather', 'now']
/** Each bucket's centre: told apart by place and icon, never by colour. */
export const BX = [136, 368, 600, 832, 1064]
export const TRAY = { top: 500, bottom: 764, w: 220 }
export const BADGE_Y = TRAY.top
/** The tokens' size in a tray: 100 by 53 units, so the drop reads from the back of a hall. The trays stay inside x 18 to
 * 1182, so the 3 % push never takes them past the safe area's edge (the docked stage can show exactly 1200 wide). */
export const TOKEN_S = 1.32
const PITCH_X = 103
const PITCH_Y = 58
/** The bucket names' size, and the lowest any word on these two beats goes (the docked stage shows a unit at 0.7 px). */
export const NAME_U = 42
export const MIN_U = 36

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
  return [BX[s.b] + col * PITCH_X, TRAY.bottom - 42 - row * PITCH_Y]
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
      <path d={`M${x - w / 2} ${top} L${x - w / 2 + 6} ${bottom - 14} Q${x - w / 2 + 8} ${bottom} ${x - w / 2 + 24} ${bottom} H${x + w / 2 - 24} Q${x + w / 2 - 8} ${bottom} ${x + w / 2 - 6} ${bottom - 14} L${x + w / 2} ${top} Z`} fill={C.map.building} />
      <rect x={x - w / 2 - 6} y={top - 8} width={w + 12} height={14} rx={7} fill={C.map.major} />
      <circle cx={x} cy={BADGE_Y} r={44} fill={C.map.minor} />
      <BucketIcon id={BUCKETS[b]} x={x} y={BADGE_Y} s={1.05} />
      <text x={x} y={bottom + 50} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={800} fontSize={ns} fill={C.fg}>
        {names.map((line, i) => (
          <tspan key={i} x={x} dy={i === 0 ? 0 : ns * 1.06}>{line}</tspan>
        ))}
      </text>
    </g>
  )
}

/** The models' violet light rising in a filled bucket, behind its tokens: no words, the signals are for the models. Beat 2
 * lights the five left to right at its end (the way beat 3's row reads); beat 3 starts from it and lets it go. */
export function ModelGlow({ b, o }: { b: number; o: number }): ReactElement | null {
  if (o <= 0) return null
  return <Glow x={BX[b]} y={TRAY.bottom - 96} r={150} ry={124} color={C.model} o={o} k={1.4} />
}

/** A tray's front lip, drawn over its tokens so they sit in it. */
export function TrayLip({ b, o = 1, rise = 0 }: { b: number; o?: number; rise?: number }): ReactElement | null {
  if (o <= 0) return null
  const x = BX[b]
  const w = TRAY.w
  return <rect x={x - w / 2 + 4} y={TRAY.bottom - 16 + rise} width={w - 8} height={16} rx={8} fill={C.map.major} opacity={o} />
}

/** A bucket's name (or any short label) on at most two lines that fit a tray. */
export function trayLines(name: string, n = 9): string[] {
  if (name.length <= n) return [name]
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

/** A map pin and a clock, about 30 units (s scales them), for the chip's place and slot. */
export function Pin({ x, y, s = 1 }: { x: number; y: number; s?: number }): ReactElement {
  return (
    <g transform={tf(x, y, s)}>
      <path d="M0 14 C-6 6 -12 0 -12 -7 a12 12 0 0 1 24 0 C12 0 6 6 0 14 z" fill={C.accent} />
      <circle cx={0} cy={-7} r={4.5} fill={C.accentInk} />
    </g>
  )
}

export function Clock({ x, y, s = 1 }: { x: number; y: number; s?: number }): ReactElement {
  return (
    <g transform={tf(x, y, s)}>
      <circle r={13} fill="none" stroke={C.fg} strokeWidth={3.5} />
      <path d="M0 -7 V0 L6 4" fill="none" stroke={C.fg} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

/** His chip as beat 2's hero, about its centre: the cast's amber chip in cut paper, its agent's tag, his words large
 * (four lines of about 16 characters at 46 units). Returns its size so the scene can place things round it. */
export const HERO = { font: 46, lh: 56, n: 16, lines: 4, pad: 30, tag: 92 }
export function heroSize(words: string): { w: number; h: number; lines: string[] } {
  const lines = wrap(words, HERO.n, HERO.lines)
  const longest = Math.max(8, ...lines.map((l) => l.length))
  const w = HERO.tag + longest * HERO.font * 0.52 + HERO.pad
  return { w, h: lines.length * HERO.lh + HERO.pad * 1.6, lines }
}
export function HeroChip({ x, y, s = 1, words, tags = [], o = 1 }: { x: number; y: number; s?: number; words: string; tags?: AgentId[]; o?: number }): ReactElement {
  const { w, h, lines } = heroSize(words)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <Glow x={0} y={0} r={w * 0.72} ry={h * 0.62} o={0.55} />
      <Part p={CUT} r="chip" d={box(-w / 2, -h / 2, w, h, 26)} />
      {tags.slice(0, 2).map((id, i) => (
        <g key={id} transform={tf(-w / 2 + 50, -h / 2 + 56 + i * 70)}>
          <circle r={32} fill={C.accentInk} />
          <path d={iconOf(id)} transform="translate(-25 -25) scale(3.1)" fill="none" stroke={C.agent[id]} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <text fontFamily={FONT_TEXT} fontWeight={800} fontSize={HERO.font} fill={C.accentInk}>
        {lines.map((l, i) => (
          <tspan key={i} x={-w / 2 + HERO.tag} y={-h / 2 + HERO.pad * 0.8 + HERO.lh * (i + 0.8)}>{l}</tspan>
        ))}
      </text>
    </g>
  )
}
