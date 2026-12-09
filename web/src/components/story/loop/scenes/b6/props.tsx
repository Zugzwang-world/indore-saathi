// Beat 6's own props (B14 S4): the memory (the half year's nights plus tonight, as a ribbon and as an orbit round the
// loop), the night window, the scalloped arch, the label. Every count comes from the files: the nights from
// figs.history (from, to, days), BCC's event nights from summit.history.events, the models' windows from summit.plan.train.
import type { ReactElement, ReactNode } from 'react'
import { C, FONT_DISPLAY, GROUND, SAFE_H, SAFE_W } from '../../engine/kit'
import { RING_STAGE } from '../../engine/types'
import { figs } from '../../figs'
import { summit } from '../../data'
import { SHOT } from '../../cast'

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
export const ORBIT = { cx: RING_STAGE.x, cy: RING_STAGE.y, rx: SAFE_W * 0.406, ry: Math.min(RING_STAGE.r + 48, SAFE_H - RING_STAGE.y - 105) }
/** The night's angle, clockwise on screen from the bottom: tonight 0, the oldest just after it, the newest just before. */
export const thetaOf = (i: number) => (i === NIGHTS_N ? 0 : ((i + 1) / (NIGHTS_N + 1)) * Math.PI * 2)
export function orbitAt(i: number): { x: number; y: number; s: number; d: number } {
  const th = thetaOf(i)
  const d = (1 + Math.cos(th)) / 2 // 1 at the front, 0 at the back
  return { x: ORBIT.cx - ORBIT.rx * Math.sin(th), y: ORBIT.cy + ORBIT.ry * Math.cos(th), s: (0.7 + 0.6 * d) * (i === NIGHTS_N ? 1.6 : 1), d }
}

// ------------------------------------------------------------------ the night window

export const NIGHT_COLOR = {
  dark: '#2a2142',
  frame: '#4a3d68',
  lit: '#F5E6C8',
  event: C.kind.event,
  tonight: C.accent,
}

/**
 * One night: a small arched window, 14 x 20 at s 1, centred. lit 0..1 lights it cream; ev 0..1 turns an event night to
 * the event colour (size sets how big it stands: small 1, medium 1.25, large 1.6); flare 0..1 a passing burst of light.
 */
export function NightWindow({ x, y, s = 1, lit = 0, ev = 0, size = 0, tonight, flare = 0, o = 1, halo = 1 }: {
  x: number; y: number; s?: number; lit?: number; ev?: number; size?: number; tonight?: boolean; flare?: number; o?: number; halo?: number
}): ReactElement | null {
  if (o <= 0.001) return null
  const big = tonight ? 1.4 : size === 3 ? 1.6 : size === 2 ? 1.25 : 1
  const k = s * (1 + (big - 1) * (tonight ? 1 : ev))
  const color = tonight ? NIGHT_COLOR.tonight : ev > 0.02 ? mixHex(NIGHT_COLOR.lit, NIGHT_COLOR.event, ev) : NIGHT_COLOR.lit
  const on = tonight ? 1 : Math.max(lit, ev)
  const w = 7 * k, h = 10 * k
  return (
    <g opacity={o}>
      {(on > 0.05 || flare > 0) && halo > 0 && <circle cx={x} cy={y} r={(13 * halo + 10 * flare) * k} fill={color} opacity={0.16 * on + 0.3 * flare} />}
      <path d={`M${x - w} ${y + h} L${x - w} ${y - h + w} A${w} ${w} 0 0 1 ${x + w} ${y - h + w} L${x + w} ${y + h} Z`}
        fill={on > 0.02 ? color : NIGHT_COLOR.dark} fillOpacity={on > 0.02 ? 0.35 + 0.65 * on : 1} stroke={NIGHT_COLOR.frame} strokeWidth={1.2 * k} />
    </g>
  )
}

function mixHex(a: string, b: string, p: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, p)))).join(',')})`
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

/** The beat's text colours (until ART's type tokens land): warm cream, never an outline. */
export const TEXT = { warm: C.fg, soft: '#EADCCB', cool: '#C9C3DC', gold: '#FFD08A' }
export const HALO_ID = 'b6-halo'

/** The soft dark glow behind every label, drawn once in the scene's defs. */
export function LabelDefs(): ReactElement {
  return (
    <defs>
      <filter id={HALO_ID} x="-20%" y="-60%" width="140%" height="220%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="2" result="fat" />
        <feGaussianBlur in="fat" stdDeviation="8" result="soft" />
        <feFlood floodColor="#0d0919" floodOpacity="0.6" />
        <feComposite in2="soft" operator="in" result="halo" />
        <feMerge><feMergeNode in="halo" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs>
  )
}

/** One label in the beat's style: Nunito, warm cream, at least 28 units tall, on a soft dark glow. */
export function Label({ x, y, size = 30, children, color = TEXT.warm, anchor = 'middle', weight = 800, o = 1, rotate = 0 }: {
  x: number; y: number; size?: number; children: ReactNode; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; o?: number; rotate?: number
}): ReactElement | null {
  if (o <= 0.001) return null
  return (
    <text x={x} y={y} fontFamily={FONT_DISPLAY} fontWeight={weight} fontSize={size} fill={color} textAnchor={anchor} opacity={o}
      filter={`url(#${HALO_ID})`} transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}>
      {children}
    </text>
  )
}

/** A short line of light from a figure to its own thing: a thin warm stroke, a bright dot where it touches. */
export function Leader({ x1, y1, x2, y2, o = 1, color = TEXT.gold }: { x1: number; y1: number; x2: number; y2: number; o?: number; color?: string }): ReactElement | null {
  if (o <= 0.001) return null
  const ex = x1 + (x2 - x1) * o, ey = y1 + (y2 - y1) * o
  return (
    <g opacity={Math.min(1, o * 1.5)}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={6} strokeOpacity={0.14} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={2} strokeOpacity={0.8} strokeLinecap="round" />
      <circle cx={ex} cy={ey} r={9} fill={color} opacity={0.25 * o} />
      <circle cx={ex} cy={ey} r={4} fill={color} opacity={o} />
    </g>
  )
}
