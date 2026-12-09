// Beat 6's own props (B14 S4): the memory (the half year's nights plus tonight, as a ribbon and as an orbit round the
// loop), the night window, the scalloped arch, the label. Every count comes from the files: the nights from
// figs.history (from, to, days), BCC's event nights from summit.history.events, the models' windows from summit.plan.train.
import type { ReactElement } from 'react'
import { LAMP, NIGHT, Label as ArtLabel } from '../../art'
import { GROUND, SAFE_H, SAFE_W } from '../../engine/kit'
import { RING_STAGE } from '../../engine/types'
import { figs } from '../../figs'
import { summit } from '../../data'
import { NightTile, SHOT, type NightKind } from '../../cast'
import { Glow, hash } from '../../kit'

/** The world's scale at BCC in this beat: SETS's wide shot, a person 90 units tall on the ground line (CAST's SHOT.wide). */
export const WORLD = { s: SHOT.wide }
/** How big a thing standing at y is on BCC's near ground (SETS's own rule, bcc.tsx): 1 on the ground line. */
export const sAt = (y: number) => 1 + (y - GROUND) * 0.0024

// ------------------------------------------------------------------ the nights

export interface Night {
  /** 0 the half year's first night; NIGHTS_N - 1 its last; NIGHTS_N tonight. */
  i: number
  date: string
  /** BCC's event that night: 0 none, 1 small, 2 medium, 3 large. */
  size: number
  tonight?: boolean
}

const DAY = 86400000
const dayOf = (s: string) => Date.parse(`${s}T00:00:00Z`)
const H = (figs as unknown as { history?: { from?: string; to?: string; days?: number } }).history ?? {}
const FROM = H.from ?? '2026-06-03'
const DAYS = H.days ?? 180
const EVENTS = new Map((summit.history.events ?? []).map((e) => [e.date, e.size]))

export const NIGHTS_N = DAYS
export const NIGHTS: Night[] = [
  ...Array.from({ length: DAYS }, (_, i) => {
    const date = new Date(dayOf(FROM) + i * DAY).toISOString().slice(0, 10)
    return { i, date, size: EVENTS.get(date) ?? 0 }
  }),
  { i: DAYS, date: summit.evening.date || '2026-12-14', size: 3, tonight: true },
]

/** The models' memories: the event nights inside each checkpoint's training days (summit.plan.train), by date. */
function inside(w?: { from: string; to: string }): Night[] {
  if (!w) return []
  return NIGHTS.filter((n) => !n.tonight && n.size > 0 && n.date >= w.from && n.date <= w.to)
}
export const SEEN1 = inside(summit.plan.train?.day1)
export const SEEN90 = inside(summit.plan.train?.day90)

// ------------------------------------------------------------------ where the nights stand

/**
 * The half year before it wraps: the nights in rows of 26, oldest at the top left, the newest at the bottom right; the
 * last row is two short, so tonight takes the slot after the last cream night (one more). Each window 33 x 39: large
 * enough to read as a window with a night in it.
 */
export const RIBBON = { cols: 26, x0: SAFE_W * 0.5 - 12.5 * 46, pitchX: 46, y0: 196, pitchY: 56, s: 0.92 / 0.42 }
export const rowOf = (i: number) => Math.floor(Math.min(i, NIGHTS_N) / RIBBON.cols)
export const ROWS = rowOf(NIGHTS_N) + 1
export function ribbonAt(i: number): { x: number; y: number; s: number } {
  const j = Math.min(i, NIGHTS_N)
  return { x: RIBBON.x0 + (j % RIBBON.cols) * RIBBON.pitchX, y: RIBBON.y0 + rowOf(j) * RIBBON.pitchY, s: RIBBON.s }
}

/** The orbit round the large loop: an ellipse seen a little from above, tonight at the front (bottom centre). */
// Concentric with LOOP's ring track (its centre sits 0.044 r below the stage's), at the track's tilt (0.585).
export const ORBIT = { cx: RING_STAGE.x, cy: RING_STAGE.y + 0.044 * RING_STAGE.r, rx: SAFE_W * 0.406, ry: Math.min(SAFE_W * 0.406 * 0.585, SAFE_H - RING_STAGE.y - 80) }

/**
 * The orbit in depth: each night's window is large at the front (about NightTile 0.85, tonight 1.4 times that) and small
 * at the back (0.22), and the windows are spaced by their size, so the front holds few large nights and the back many
 * small ones; every night of the half year is on it. Solved once, here: the front size that fits them all round.
 */
const DEPTH = { min: 0.2, pow: 2.5, gap: 6, steps: 1440 }
const ORBIT_TABLE = (() => {
  const TAU = Math.PI * 2
  const slots = NIGHTS_N + 2 // tonight takes two slots, centred at the front
  const per = (max: number) => {
    const out: number[] = []
    for (let k = 0; k < DEPTH.steps; k++) {
      const a = ((k + 0.5) / DEPTH.steps) * TAU
      const dx = ORBIT.rx * Math.cos(a), dy = ORBIT.ry * Math.sin(a), L = Math.hypot(dx, dy)
      const s = DEPTH.min + (max - DEPTH.min) * Math.pow((1 + Math.cos(a)) / 2, DEPTH.pow)
      out.push(((L * TAU) / DEPTH.steps) / ((36 * Math.abs(dx) / L + 42 * Math.abs(dy) / L + DEPTH.gap) * s))
    }
    return out
  }
  let lo = 0.2, hi = 3
  for (let n = 0; n < 28; n++) {
    const mid = (lo + hi) / 2
    if (per(mid).reduce((a, b) => a + b, 0) > slots) lo = mid
    else hi = mid
  }
  const max = lo
  const cum = [0]
  for (const v of per(max)) cum.push(cum[cum.length - 1] + v)
  const angleAt = (c: number) => {
    let k = 0
    while (k < DEPTH.steps - 1 && cum[k + 1] < c) k++
    const f = (c - cum[k]) / Math.max(1e-9, cum[k + 1] - cum[k])
    return ((k + Math.min(1, Math.max(0, f))) / DEPTH.steps) * TAU
  }
  const theta = Array.from({ length: NIGHTS_N }, (_, i) => angleAt(1.5 + i))
  return { max, theta }
})()

/** The night's angle, clockwise on screen from the bottom: tonight 0, the oldest just after it, the newest just before. */
export const thetaOf = (i: number) => (i >= NIGHTS_N ? 0 : ORBIT_TABLE.theta[i])
/** Where night i sits on the orbit; s in NightWindow's units, d 1 at the front, 0 at the back. */
export function orbitAt(i: number): { x: number; y: number; s: number; d: number } {
  const th = thetaOf(i)
  const d = (1 + Math.cos(th)) / 2
  const tile = DEPTH.min + (ORBIT_TABLE.max - DEPTH.min) * Math.pow(d, DEPTH.pow)
  return { x: ORBIT.cx - ORBIT.rx * Math.sin(th), y: ORBIT.cy + ORBIT.ry * Math.cos(th), s: tile / TILE.k, d }
}

// ------------------------------------------------------------------ the night window

/** A tile's size at s 1 (CAST-T's NightTile, 36 x 42, at the beat's scale): 15 wide, 17.6 tall. */
export const TILE = { k: 0.42, w: 36 * 0.42, h: 42 * 0.42 }

/**
 * One night: CAST-T's NightTile (panel 06's window, the piece S2's wall uses), 15 x 17.6 at s 1, centred. lit 0..1 lights
 * it; i varies a past night's brightness (panel 06: 0.55 to 0.95); ev 0..1 brings an event night forward (brighter, and
 * as large as its size: small 1, medium 1.25, large 1.6) with a soft glow; flare 0..1 a passing burst of light.
 */
export function NightWindow({ x, y, s = 1, i = 0, lit = 0, ev = 0, size = 0, tonight, flare = 0, o = 1, halo = 1, sky }: {
  x: number; y: number; s?: number; i?: number; lit?: number; ev?: number; size?: number; tonight?: boolean; flare?: number; o?: number; halo?: number
  /** The id of NightSky's gradient (one per scene); without it the glass is one flat night colour. */
  sky?: string
}): ReactElement | null {
  if (o <= 0.001) return null
  const big = tonight ? 1.4 : size === 3 ? 1.3 : size === 2 ? 1.15 : 1
  const k = s * (1 + (big - 1) * (tonight ? 1 : ev))
  const on = tonight ? 1 : Math.max(lit, ev)
  const kind: NightKind = tonight ? 'tonight' : size === 3 ? 'large' : size > 0 ? 'event' : 'plain'
  const base = 0.55 + 0.35 * hash(i, 6)
  const glow = base + (1 - base) * ev
  const burst = tonight ? 1 : size > 0 ? Math.max(0.55, ev) : 0
  return (
    <g opacity={o}>
      {!tonight && ev > 0.05 && halo > 0 && <Glow x={x} y={y} r={22 * k * halo} color={LAMP.glass} k={0.4 * ev} />}
      {flare > 0.02 && <Glow x={x} y={y} r={30 * k} color={tonight ? LAMP.amber : LAMP.glass} k={0.6 * flare} />}
      <NightTile x={x} y={y} s={k * TILE.k} kind={kind} lit={on} glow={tonight ? undefined : glow} />
      {/* The glass: a night in it. Sky, a star, the city's roofline with its lit windows; an event night's burst over it. */}
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(k * TILE.k).toFixed(4)})`}>
        <rect x={-14.5} y={-17.5} width={29} height={35} rx={2.5} fill={sky ? `url(#${sky})` : NIGHT_GLASS[1]} />
        <rect x={-14.5} y={2} width={29} height={15.5} fill={LAMP.amber} opacity={(tonight ? 0.5 : 0.18) * (0.4 + 0.6 * on)} />
        <circle cx={-9 + 18 * hash(i, 2)} cy={-14 + 8 * hash(i, 3)} r={1.4} fill="#FFF3E6" opacity={0.5 + 0.5 * on} />
        {burst > 0 && (
          <path d={size === 3 || tonight ? BURST_L : BURST} transform="translate(0 -5)" fill={tonight ? LAMP.amber : LAMP.glass} opacity={burst} />
        )}
        <path d={ROOFLINE} fill={NIGHT} opacity={0.94} />
        <path d={ROOF_WINDOWS} fill={LAMP.warm} opacity={0.35 + 0.65 * on} />
      </g>
    </g>
  )
}

/** A night's sky inside the window: deep at the top, violet, warmer at the city line. */
const NIGHT_GLASS = ['#2A2A66', '#6A5490', '#E39A7C'] as const
/** One gradient for every window in a scene (objectBoundingBox: it fits each window's glass). */
export function NightSky({ id }: { id: string }): ReactElement {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={NIGHT_GLASS[0]} />
        <stop offset="0.55" stopColor={NIGHT_GLASS[1]} />
        <stop offset="1" stopColor={NIGHT_GLASS[2]} />
      </linearGradient>
    </defs>
  )
}
/** The city's roofline across the glass's foot (a dome, a tower, flat roofs), in NightTile's units. */
const ROOFLINE = 'M-14.5 17.5V10H-11V7.5H-8V11H-5.5V6Q-3.5 2.5 -1.5 6V9H1V4.5H3V9H5.5V6.5H9V10.5H11.5V8H14.5V17.5Z'
const ROOF_WINDOWS = 'M-10 12h1.6v2h-1.6zM-4.4 9.5h1.6v2h-1.6zM1.6 11h1.6v2h-1.6zM6.4 8.5h1.6v2h-1.6zM12 11.5h1.6v2h-1.6zM-12.6 14.5h1.6v2h-1.6zM7.8 13.5h1.6v2h-1.6z'
/** An event night's burst in its sky (NightTile's star marks, as light). */
const BURST = 'M0 -6 L1.8 -1.8 L6 -1.8 L2.6 1 L3.8 5.4 L0 2.8 L-3.8 5.4 L-2.6 1 L-6 -1.8 L-1.8 -1.8 Z'
const BURST_L = 'M0 -9 L2.5 -2.8 L9 -2.8 L3.8 1.3 L5.6 7.7 L0 4.1 L-5.6 7.7 L-3.8 1.3 L-9 -2.8 L-2.5 -2.8 Z'

// ------------------------------------------------------------------ the arch and the label

/** A scalloped (Indori) arch's outline, its feet at (x - w/2, y) and (x + w/2, y), its crown at y - h. */
export function archPath(x: number, y: number, w: number, h: number, lobes = 5): string {
  const r = w / 2
  const spring = y - h + r // where the arch springs from its jambs
  let d = `M${x - r} ${y} L${x - r} ${spring}`
  for (let i = 0; i < lobes; i++) {
    const a0 = Math.PI + (Math.PI * i) / lobes, a1 = Math.PI + (Math.PI * (i + 1)) / lobes
    const x1 = x + r * Math.cos(a1), y1 = spring + r * Math.sin(a1)
    const lr = (r * Math.PI) / lobes / 2.1
    void a0
    d += ` A${lr.toFixed(1)} ${lr.toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`
  }
  return `${d} L${x + r} ${y} Z`
}

/**
 * One label: ART's one style (Nunito, cream or amber, a soft halo of night, at least 30 units, never a box or outline),
 * centred by default. `dim` for the side that is not the lead (Day 1); `to` a thing it names, by ART's leader.
 */
export function Label({ x, y, size = 30, children, tone = 'cream', anchor = 'middle', weight, o = 1, dim = false, to }: {
  x: number; y: number; size?: number; children: string; tone?: 'cream' | 'amber'; anchor?: 'start' | 'middle' | 'end'; weight?: number; o?: number; dim?: boolean; to?: [number, number]
}): ReactElement | null {
  if (o <= 0.001) return null
  const text = String(children)
  return <ArtLabel x={x} y={y} text={text} size={size} tone={tone} anchor={anchor} weight={weight} o={o * (dim ? 0.7 : 1)} to={to} long={text.trim().split(/\s+/).length > 4} />
}
