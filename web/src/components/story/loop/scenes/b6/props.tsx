// Beat 6's own props (B14 S4): the memory (the half year's nights plus tonight, as a ribbon and as an orbit round the
// loop), the night window, the scalloped arch, the label. Every count comes from the files: the nights from
// figs.history (from, to, days), BCC's event nights from summit.history.events, the models' windows from summit.plan.train.
import type { ReactElement } from 'react'
import { LAMP, Label as ArtLabel, NightWindow as ArtNightWindow, WOOD, mixLab } from '../../art'
import { GROUND, SAFE_H, SAFE_W } from '../../engine/kit'
import { RING_STAGE } from '../../engine/types'
import { figs } from '../../figs'
import { summit } from '../../data'
import { SHOT } from '../../cast'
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

/** A tile's size at s 1 (CAST-T's NightTile, 36 x 42, at the beat's scale): 15 wide, 17.6 tall. */
export const TILE = { k: 0.42, w: 36 * 0.42, h: 42 * 0.42 }

/**
 * The wall: the half year as a wall of lit windows in real depth. The near row holds the newest nights, each window
 * large enough to hold its own small lit evening (NightScene); every row behind is older and smaller, more windows to a
 * row, so the far rows fall away small. The near row keeps one slot open at its centre: tonight's place. Row 0 is the
 * near row.
 */
const WALL = { x: SAFE_W / 2, near: 604, span: 1300, narrow: 0.05, sizes: [5.4, 3.7, 2.5, 1.7, 1.18, 0.84, 0.6, 0.44] }
const winW = (s: number) => TILE.w * s
const winH = (s: number) => TILE.h * s * 1.12
const NEAR_SLOTS = 11 // ten nights and tonight's gap
export const GAP = (NEAR_SLOTS - 1) / 2
const LAYOUT = (() => {
  const rows: { s: number; n: number; dx: number; y: number; first: number; count: number }[] = []
  let left = NIGHTS_N // nights still to place, newest first
  let y = WALL.near
  for (let r = 0; left > 0; r++) {
    const s = WALL.sizes[Math.min(r, WALL.sizes.length - 1)] * (r >= WALL.sizes.length ? Math.pow(0.8, r - WALL.sizes.length + 1) : 1)
    const span = WALL.span * (1 - WALL.narrow * r)
    const n = r === 0 ? NEAR_SLOTS : Math.max(3, Math.round(span / (winW(s) * 1.32)))
    const count = Math.min(left, r === 0 ? n - 1 : n)
    if (r > 0) y -= (winH(rows[r - 1].s) + winH(s)) / 2 + 0.2 * winH(s)
    rows.push({ s, n, dx: span / n, y, first: left - count, count })
    left -= count
  }
  return rows
})()
export const ROWS = LAYOUT.length
export const rowOf = (i: number) => (i >= NIGHTS_N ? 0 : LAYOUT.findIndex((q) => i >= q.first))
/** Where night i stands on the wall; s in NightWindow's units. Tonight in the gap is larger than its row. */
export function ribbonAt(i: number): { x: number; y: number; s: number } {
  const r = rowOf(i)
  const q = LAYOUT[r]
  let k: number
  if (i >= NIGHTS_N) k = GAP
  else if (r === 0) { const j = i - q.first; k = j < GAP ? j : j + 1 }
  else k = i - q.first + (q.n - q.count) / 2 // a short far row stands centred
  return { x: WALL.x + (k - (q.n - 1) / 2) * q.dx, y: q.y, s: i >= NIGHTS_N ? (q.s * 1.18) / 1.4 : q.s }
}

/** LOOP's ring track on the stage at its large size (ring/geom.ts at k 1, RING_STAGE's box 2r across 1,000 units). */
const RU = RING_STAGE.r / 500
const TRACK = { cx: RING_STAGE.x, cy: RING_STAGE.y + 22 * RU, rx: 410 * RU, ry: 410 * 0.585 * RU }
/** The orbit round the large loop: close round its track, clear of its stations and names, at the track's tilt. */
export const ORBIT = { cx: TRACK.cx, cy: TRACK.cy + 10, rx: TRACK.rx + 196, ry: TRACK.ry + 138 }
/** Where tonight comes to rest: at the History stop's angle (54 degrees on LOOP's ring), so it joins the history. */
const TH0 = -(36 * Math.PI) / 180

/**
 * The orbit in depth: each night's window is large at the front and small at the back, spaced by its size, so every
 * night of the half year is on it. Angles are measured clockwise from tonight; the depth is the screen's. Solved once.
 */
const DEPTH = { min: 0.3, pow: 1.5, gap: 4, steps: 1440, tonight: 3 }
/** Two bands of nights round the loop, side by side: each window twice the size one band would allow. */
const BAND_N = Math.ceil(NIGHTS_N / 2)
const depthAt = (phi: number) => (1 + Math.cos(phi)) / 2
const ORBIT_TABLE = (() => {
  const TAU = Math.PI * 2
  const slots = BAND_N + DEPTH.tonight
  const per = (max: number) => {
    const out: number[] = []
    for (let k = 0; k < DEPTH.steps; k++) {
      const a = ((k + 0.5) / DEPTH.steps) * TAU + TH0
      const dx = ORBIT.rx * Math.cos(a), dy = ORBIT.ry * Math.sin(a), L = Math.hypot(dx, dy)
      const s = DEPTH.min + (max - DEPTH.min) * Math.pow(depthAt(a), DEPTH.pow)
      out.push(((L * TAU) / DEPTH.steps) / ((36 * Math.abs(dx) / L + 42 * Math.abs(dy) / L + DEPTH.gap) * s))
    }
    return out
  }
  let lo = 0.1, hi = 3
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
  const theta = Array.from({ length: BAND_N }, (_, i) => angleAt(DEPTH.tonight / 2 + 0.5 + i))
  return { max, theta }
})()

/**
 * Which orbit slot each night takes: the wall curves round as it stands, so a row's left half goes one way round from
 * tonight and its right half the other, the near row nearest tonight and the far row furthest; inside each half, the
 * window nearest the centre stays nearest tonight. No window crosses another on the way.
 */
const SLOT = (() => {
  const out = new Array<number>(NIGHTS_N).fill(0)
  let left = 0, right = NIGHTS_N - 1
  for (let r = 0; r < ROWS; r++) {
    const row = NIGHTS.filter((n) => !n.tonight && rowOf(n.i) === r).map((n) => ({ i: n.i, x: ribbonAt(n.i).x }))
    const l = row.filter((q) => q.x < WALL.x).sort((a, b) => b.x - a.x)
    const rt = row.filter((q) => q.x >= WALL.x).sort((a, b) => a.x - b.x)
    for (const q of l) out[q.i] = left++
    for (const q of rt) out[q.i] = right--
  }
  return out
})()

/** The night's angle on the orbit, clockwise on screen from tonight (tonight 0). */
export const thetaOf = (i: number) => (i >= NIGHTS_N ? 0 : ORBIT_TABLE.theta[Math.floor(SLOT[i] / 2)])
/** Tonight on the orbit: about two and a half times the nights beside it (NightWindow draws tonight 1.4 times). */
const TONIGHT_S = (2.5 / 1.4) * (DEPTH.min + (ORBIT_TABLE.max - DEPTH.min) * Math.pow(depthAt(TH0), DEPTH.pow)) / TILE.k
/** Where night i sits on the orbit; s in NightWindow's units, d 1 at the front, 0 at the back. */
export function orbitAt(i: number): { x: number; y: number; s: number; d: number } {
  const phi = thetaOf(i) + TH0
  const d = depthAt(phi)
  const tile = DEPTH.min + (ORBIT_TABLE.max - DEPTH.min) * Math.pow(d, DEPTH.pow)
  const s = i >= NIGHTS_N ? TONIGHT_S : tile / TILE.k
  // Tonight stands just outside the track's line of nights, so its larger window clears the History station.
  // The two bands: the even slots inside, the odd outside, half a window's height either side of the line; tonight on it.
  const off = i >= NIGHTS_N ? 0 : (SLOT[i] % 2 ? 1 : -1) * 0.62 * 42 * tile
  return { x: ORBIT.cx - (ORBIT.rx + off) * Math.sin(phi), y: ORBIT.cy + (ORBIT.ry + off * 0.75) * Math.cos(phi), s, d }
}
/** The memory at rest round the loop: every other night dimmed, so tonight is the brightest thing. */
export const REST = { lit: 0.5, o: 0.72 }

// ------------------------------------------------------------------ the night window

/** The night outside: blue hour over BCC (ART's firstLight), its afterglow low, the forecourt lit by its lamps. */
const EVE = { top: '#3A3F78', low: '#B07898', glow: '#F0B07A', hall: '#22193A', ground: '#7A5560', speck: '#140F22', win: '#FFD58A' }

/**
 * One past night's small lit evening, seen through its window's glass (x, y the glass's top-left): the sky at blue
 * hour, BCC's hall on the skyline with its windows lit, a lamp and its pool, people as specks; an event night has its
 * string of lights, a crowd and a burst over the hall. Varied by the night (hash), deterministic.
 */
function NightScene({ x, y, w, h, i, size, k }: { x: number; y: number; w: number; h: number; i: number; size: number; k: number }): ReactElement {
  const r = (n: number) => hash(i, n)
  const gy = y + h * (0.7 + 0.06 * r(1)) // the ground line
  const hx0 = x + w * (0.08 + 0.1 * r(2)), hx1 = x + w * (0.92 - 0.1 * r(3))
  const ht = gy - h * (0.16 + 0.06 * r(4))
  const lampX = x + w * (r(5) < 0.5 ? 0.18 : 0.82)
  const lampY = gy - h * 0.34
  const people = size > 0 ? 5 + size * 3 : 1 + Math.floor(r(6) * 3)
  const sp = Math.max(0.6, w * 0.022)
  return (
    <g>
      <rect x={x} y={y} width={w} height={gy - y} fill={EVE.top} />
      <rect x={x} y={y + (gy - y) * 0.4} width={w} height={(gy - y) * 0.6} fill={EVE.low} opacity={0.7} />
      <rect x={x} y={y + (gy - y) * 0.78} width={w} height={(gy - y) * 0.22} fill={EVE.glow} opacity={0.55} />
      {size > 0 && <path d={BURST} transform={`translate(${(x + w * (0.3 + 0.4 * r(7))).toFixed(1)} ${(y + h * 0.18).toFixed(1)}) scale(${(w / 60).toFixed(3)})`} fill="#FFF3E6" opacity={0.9} />}
      {/* The hall: a low body, its pediment, a row of lit windows. */}
      <path d={`M${hx0} ${gy}V${ht}L${(hx0 + hx1) / 2} ${ht - h * 0.06}L${hx1} ${ht}V${gy}Z`} fill={EVE.hall} />
      {Array.from({ length: 5 }, (_, j) => (
        <rect key={j} x={hx0 + ((hx1 - hx0) * (j + 0.5)) / 5 - w * 0.025} y={ht + h * 0.04} width={w * 0.05} height={h * 0.07} fill={EVE.win} opacity={0.55 + 0.4 * r(10 + j)} />
      ))}
      {size > 0 && <path d={`M${hx0} ${ht + h * 0.02}Q${(hx0 + hx1) / 2} ${ht + h * 0.12} ${hx1} ${ht + h * 0.02}`} stroke={EVE.win} strokeWidth={Math.max(0.6, w * 0.018)} strokeDasharray={`${(w * 0.02).toFixed(2)} ${(w * 0.045).toFixed(2)}`} fill="none" />}
      <rect x={x} y={gy} width={w} height={y + h - gy} fill={EVE.ground} />
      <ellipse cx={lampX} cy={gy + h * 0.06} rx={w * 0.3} ry={h * 0.07} fill={LAMP.warm} opacity={0.7} />
      <rect x={lampX - w * 0.008} y={lampY} width={Math.max(0.5, w * 0.016)} height={gy - lampY} fill={EVE.speck} />
      <circle cx={lampX} cy={lampY} r={w * 0.09} fill={LAMP.warm} opacity={0.3} />
      <circle cx={lampX} cy={lampY} r={w * 0.035} fill={LAMP.amber} />
      {Array.from({ length: people }, (_, j) => {
        const px = x + w * (0.1 + 0.8 * r(20 + j)), py = gy + h * (0.02 + 0.1 * r(40 + j))
        return (
          <g key={j} fill={EVE.speck}>
            <rect x={px - sp} y={py - sp * 4.2} width={sp * 2} height={sp * 3.4} rx={sp} />
            <circle cx={px} cy={py - sp * 5} r={sp * 0.9} />
          </g>
        )
      })}
      {k < 1 && <rect x={x} y={y} width={w} height={h} fill={EVE.speck} opacity={0.55 * (1 - k)} />}
    </g>
  )
}

/**
 * One night: ART's NightWindow (art/things.tsx: frame, four panes, sill, the light spilling down), 15 x 17.6 at s 1,
 * centred. lit 0..1 lights it; i varies a past night's brightness; ev 0..1 brings an event night forward (brighter, as
 * large as its size, a soft glow); flare 0..1 a passing burst of light; scene 0..1 shows the night's own small evening
 * through the glass (the wall's near rows, where a window is large enough to hold one).
 */
export function NightWindow({ x, y, s = 1, i = 0, lit = 0, ev = 0, size = 0, tonight, flare = 0, o = 1, halo = 1, scene = 0 }: {
  x: number; y: number; s?: number; i?: number; lit?: number; ev?: number; size?: number; tonight?: boolean; flare?: number; o?: number; halo?: number; scene?: number
  /** Kept for the scenes' calls; ART's window needs no shared gradient. */
  sky?: string
}): ReactElement | null {
  if (o <= 0.001) return null
  const big = tonight ? 1.4 : size === 3 ? 1.3 : size === 2 ? 1.15 : 1
  const k = s * (1 + (big - 1) * (tonight ? 1 : ev))
  const on = tonight ? 1 : Math.max(lit, ev)
  const sc = k * TILE.k
  const w = 30 * sc, h = 38 * sc
  const f = Math.max(2, w * 0.09)
  const warm = tonight ? LAMP.amber : size > 0 ? mixLab(LAMP.warm, LAMP.amber, 0.7) : LAMP.warm
  const vary = 0.82 + 0.18 * hash(i, 6) // past nights are not all equally lit
  const burst = tonight ? 1 : size > 0 ? Math.max(0.6, ev) : 0
  const sceneK = Math.min(1, Math.max(0, scene))
  return (
    <g opacity={o}>
      {!tonight && ev > 0.05 && halo > 0 && <Glow x={x} y={y} r={22 * k * halo} color={LAMP.amber} k={0.45 * ev} />}
      {(tonight || flare > 0.02) && <Glow x={x} y={y} r={(tonight ? 40 : 30) * k} color={tonight ? LAMP.amber : LAMP.glass} k={tonight ? 0.5 + 0.3 * flare : 0.6 * flare} />}
      <ArtNightWindow x={x - w / 2} y={y - h / 2} w={w} h={h} k={Math.min(1, on * (tonight ? 1 : vary))} warm={warm} />
      {sceneK > 0.02 ? (
        <g>
          <g opacity={sceneK}>
            <NightScene x={x - w / 2} y={y - h / 2} w={w} h={h} i={i} size={size} k={Math.min(1, on * vary + flare * 0.3)} />
          </g>
          {/* The panes' wood over the evening, as ART's window has it. */}
          <rect x={x - f * 0.3} y={y - h / 2} width={f * 0.6} height={h} fill={WOOD.shade} opacity={sceneK} />
          <rect x={x - w / 2} y={y - h / 2 + h * 0.45 - f * 0.3} width={w} height={f * 0.6} fill={WOOD.shade} opacity={sceneK} />
          {flare > 0.02 && <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={LAMP.glass} opacity={0.35 * flare} />}
        </g>
      ) : burst > 0 ? (
        <path d={size === 3 || tonight ? BURST_L : BURST} transform={`translate(${(x - w * 0.24).toFixed(1)} ${(y - h * 0.24).toFixed(1)}) scale(${(sc * 0.62).toFixed(4)})`}
          fill="#FFF3E6" opacity={0.85 * burst} />
      ) : null}
    </g>
  )
}

/** Kept for the scenes' one call per scene; ART's window needs no shared gradient. */
export function NightSky(_: { id: string }): ReactElement | null {
  return null
}
/** An event night's burst in its top pane (NightTile's star marks, as light). */
const BURST = 'M0 -6 L1.8 -1.8 L6 -1.8 L2.6 1 L3.8 5.4 L0 2.8 L-3.8 5.4 L-2.6 1 L-6 -1.8 L-1.8 -1.8 Z'
const BURST_L = 'M0 -9 L2.5 -2.8 L9 -2.8 L3.8 1.3 L5.6 7.7 L0 4.1 L-5.6 7.7 L-3.8 1.3 L-9 -2.8 L-2.5 -2.8 Z'

// ------------------------------------------------------------------ the arch and the label

/**
 * A thought cloud closed round its picture: a squircle (its foot a little under the ground line at y, its top at
 * y - h) with a ring of soft bumps all round, the bottom too, so it reads as the chief's thought, not a doorway.
 */
export function archPath(x: number, y: number, w: number, h: number, bumps = 22): string {
  const pad = 14
  const a = w / 2, b = (h + pad) / 2, cy = y + pad - b
  const n = 4
  const pt = (th: number) => {
    const c = Math.cos(th), s = Math.sin(th)
    return [x + a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), cy + b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]
  }
  const P = Array.from({ length: bumps }, (_, k) => pt(-Math.PI / 2 + (2 * Math.PI * k) / bumps))
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`
  for (let k = 1; k <= bumps; k++) {
    const p = P[k % bumps], q = P[k - 1]
    const r = Math.hypot(p[0] - q[0], p[1] - q[1]) * 0.6
    d += ` A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${p[0].toFixed(1)} ${p[1].toFixed(1)}`
  }
  return `${d} Z`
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
