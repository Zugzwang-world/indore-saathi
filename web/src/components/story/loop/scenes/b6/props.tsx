// Beat 6's own props (B14 S4): the memory (the half year's nights plus tonight, as a ribbon and as an orbit round the
// loop), the night window, the scalloped arch, the label. Every count comes from the files: the nights from
// figs.history (from, to, days), BCC's event nights from summit.history.events, the models' windows from summit.plan.train.
import type { ReactElement } from 'react'
import { LAMP, Label as ArtLabel } from '../../art'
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
 * The half year before it wraps: the nights in rows of 30, oldest at the top left, the newest at the bottom right, and
 * tonight in the last row's empty slot. Large enough to read as nights (each window 28 x 40 at the grid's scale).
 */
export const RIBBON = { cols: 30, x0: SAFE_W * 0.5 - 15 * 42, pitchX: 42, y0: 240, pitchY: 64, s: 1.85 }
export function ribbonAt(i: number): { x: number; y: number; s: number } {
  const last = i >= NIGHTS_N
  const row = last ? Math.floor((NIGHTS_N - 1) / RIBBON.cols) : Math.floor(i / RIBBON.cols)
  const col = last ? RIBBON.cols : i % RIBBON.cols
  return { x: RIBBON.x0 + col * RIBBON.pitchX, y: RIBBON.y0 + row * RIBBON.pitchY, s: i === NIGHTS_N ? RIBBON.s * 1.15 : RIBBON.s }
}

/** The orbit round the large loop: an ellipse seen a little from above, tonight at the front (bottom centre). */
// Concentric with LOOP's ring track (its centre sits 0.044 r below the stage's), at the track's tilt (0.585).
export const ORBIT = { cx: RING_STAGE.x, cy: RING_STAGE.y + 0.044 * RING_STAGE.r, rx: SAFE_W * 0.406, ry: Math.min(SAFE_W * 0.406 * 0.585, SAFE_H - RING_STAGE.y - 80) }
/** The night's angle, clockwise on screen from the bottom: tonight 0, the oldest just after it, the newest just before. */
export const thetaOf = (i: number) => (i === NIGHTS_N ? 0 : ((i + 1) / (NIGHTS_N + 1)) * Math.PI * 2)
export function orbitAt(i: number): { x: number; y: number; s: number; d: number } {
  const th = thetaOf(i)
  const d = (1 + Math.cos(th)) / 2 // 1 at the front, 0 at the back
  return { x: ORBIT.cx - ORBIT.rx * Math.sin(th), y: ORBIT.cy + ORBIT.ry * Math.cos(th), s: (0.7 + 0.6 * d) * (i === NIGHTS_N ? 1.6 : 1), d }
}

// ------------------------------------------------------------------ the night window

/** A tile's size at s 1 (CAST-T's NightTile, 36 x 42, at the beat's scale): 15 wide, 17.6 tall. */
export const TILE = { k: 0.42, w: 36 * 0.42, h: 42 * 0.42 }

/**
 * One night: CAST-T's NightTile (panel 06's window, the piece S2's wall uses), 15 x 17.6 at s 1, centred. lit 0..1 lights
 * it; i varies a past night's brightness (panel 06: 0.55 to 0.95); ev 0..1 brings an event night forward (brighter, and
 * as large as its size: small 1, medium 1.25, large 1.6) with a soft glow; flare 0..1 a passing burst of light.
 */
export function NightWindow({ x, y, s = 1, i = 0, lit = 0, ev = 0, size = 0, tonight, flare = 0, o = 1, halo = 1 }: {
  x: number; y: number; s?: number; i?: number; lit?: number; ev?: number; size?: number; tonight?: boolean; flare?: number; o?: number; halo?: number
}): ReactElement | null {
  if (o <= 0.001) return null
  const big = tonight ? 1.4 : size === 3 ? 1.6 : size === 2 ? 1.25 : 1
  const k = s * (1 + (big - 1) * (tonight ? 1 : ev))
  const on = tonight ? 1 : Math.max(lit, ev)
  const kind: NightKind = tonight ? 'tonight' : size === 3 ? 'large' : size > 0 ? 'event' : 'plain'
  const base = 0.55 + 0.35 * hash(i, 6)
  const glow = base + (1 - base) * ev
  return (
    <g opacity={o}>
      {!tonight && ev > 0.05 && halo > 0 && <Glow x={x} y={y} r={22 * k * halo} color={LAMP.glass} k={0.4 * ev} />}
      {flare > 0.02 && <Glow x={x} y={y} r={30 * k} color={tonight ? LAMP.amber : LAMP.glass} k={0.6 * flare} />}
      <NightTile x={x} y={y} s={k * TILE.k} kind={kind} lit={on} glow={tonight ? undefined : glow} />
    </g>
  )
}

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
