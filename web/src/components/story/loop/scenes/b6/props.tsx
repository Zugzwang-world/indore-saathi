// Beat 6's own props (B14 S4): the memory (the half year's nights plus tonight, as a ribbon and as an orbit round the
// loop), the night window, the scalloped arch, the label. Every count comes from the files: the nights from
// figs.history (from, to, days), BCC's event nights from summit.history.events, the models' windows from summit.plan.train.
import { memo, type ReactElement } from 'react'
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
 * The wall: the half year as the city remembers it. In front, eighteen nights large enough to tell apart, each its own
 * small lit evening through ART's window (BCC's event nights with their crowd and string lights, an ordinary evening,
 * rain, a festival, a match): eight in the near row with one slot opening at its centre for tonight, ten behind. Every
 * other night of the half year falls back into a texture of small dim windows behind them, a facade the full width of
 * the wall (no pyramid). Row 0 is the near row; rows from 2 are the texture, its newest row lowest.
 */
export type NightKind = 'bcc' | 'evening' | 'rain' | 'festival' | 'match'
const WALL = { x: SAFE_W / 2, near: 640, span: 1340, s0: 7.4, s1: 5.6, tex: 1.2, texCols: 27 }
const winH = (s: number) => TILE.h * s * 1.12
const NEAR_N = 18
const NEAR_SET = (() => {
  const past = NIGHTS.filter((n) => !n.tonight)
  const ev = past.filter((n) => n.size > 0).slice(-6)
  const rest = past.filter((n) => n.size === 0).slice(-(NEAR_N - ev.length))
  return [...ev, ...rest].sort((a, b) => a.i - b.i).map((n) => n.i)
})()
const NEAR_AT = new Map(NEAR_SET.map((i, j) => [i, j]))
const BACK_N = 10 // the older ten stand behind; the newest eight in front
const FRONT_N = NEAR_SET.length - BACK_N
export const GAP = FRONT_N / 2 // tonight's slot, at the near row's centre
const TEXTURE = NIGHTS.filter((n) => !n.tonight && !NEAR_AT.has(n.i)).map((n) => n.i).reverse() // newest first
const TEX_AT = new Map(TEXTURE.map((i, k) => [i, k]))
/** The far rows: the same framed pictures, each row smaller, wider and darker, receding until the count is only implied. */
const FAR = (() => {
  const rows: { n: number; s: number; span: number; o: number; from: number }[] = []
  let left = TEXTURE.length, s = 4.2, span = WALL.span, o = 0.95, from = 0
  while (left > 0) {
    const n = Math.min(left, Math.floor(span / (12.6 * s * 1.75)))
    rows.push({ n, s, span, o, from }); left -= n; from += n
    s *= 0.74; span *= 0.97; o *= 0.6
  }
  return rows
})()
const farRow = (k: number) => FAR.findIndex((r) => k < r.from + r.n)
export const ROWS = 2 + FAR.length
const ROW_Y = (() => {
  const y = [WALL.near, WALL.near - (winH(WALL.s0) + winH(WALL.s1)) / 2 - 0.12 * winH(WALL.s1)]
  let top = y[1] - winH(WALL.s1) / 2 - 22
  for (const r of FAR) { y.push(top - winH(r.s) / 2); top -= winH(r.s) * 1.22 }
  return y
})()
export const rowOf = (i: number): number => {
  if (i >= NIGHTS_N) return 0
  const j = NEAR_AT.get(i)
  if (j !== undefined) return j < BACK_N ? 1 : 0
  return 2 + farRow(TEX_AT.get(i) ?? 0)
}
/** How far back night i's row has receded into the dark on the wall (1 near, toward 0 far). */
export const wallO = (i: number): number => (rowOf(i) < 2 ? 1 : FAR[rowOf(i) - 2].o)
/** A night's kind, for its small evening: BCC's event nights as themselves; the rest of the near nights in turn. */
const KINDS: NightKind[] = ['evening', 'rain', 'festival', 'match']
export function kindOf(i: number): NightKind {
  const n = NIGHTS[i]
  if (!n || n.size > 0 || n.tonight) return 'bcc'
  const j = NEAR_AT.get(i)
  return KINDS[((j ?? i) * 3 + 1) % KINDS.length]
}
/** Is night i one of the eighteen pictures (else part of the texture)? */
export const isNear = (i: number) => NEAR_AT.has(i)
/**
 * Where night i stands on the wall; s in NightWindow's units. `open` 0..1: the near row's neighbours shuffle apart to
 * make tonight's slot (0 closed, evenly spaced; 1 the gap open at the centre). Tonight in the gap is larger than its row.
 */
export function ribbonAt(i: number, open = 1): { x: number; y: number; s: number } {
  const r = rowOf(i)
  if (i >= NIGHTS_N) return { x: WALL.x, y: ROW_Y[0], s: (WALL.s0 * 1.16) / 1.4 }
  if (r === 0) {
    const j = (NEAR_AT.get(i) ?? 0) - BACK_N
    const dx = WALL.span / (FRONT_N + 1)
    const closed = WALL.x + (j - (FRONT_N - 1) / 2) * dx * 1.04
    const k = j < GAP ? j : j + 1
    const opened = WALL.x + (k - FRONT_N / 2) * dx
    return { x: closed + (opened - closed) * open, y: ROW_Y[0], s: WALL.s0 }
  }
  if (r === 1) {
    const j = NEAR_AT.get(i) ?? 0
    const dx = (WALL.span * 0.9) / BACK_N
    return { x: WALL.x + (j - (BACK_N - 1) / 2) * dx, y: ROW_Y[1], s: WALL.s1 }
  }
  const F = FAR[r - 2]
  const k = (TEX_AT.get(i) ?? 0) - F.from
  const col = F.n - 1 - k
  const dx = F.span / Math.max(F.n, 8)
  return { x: WALL.x + (col - (F.n - 1) / 2) * dx, y: ROW_Y[r], s: F.s }
}


/** LOOP's ring track on the stage at its large size (ring/geom.ts at k 1, RING_STAGE's box 2r across 1,000 units). */
const RU = RING_STAGE.r / 500
/** ENGINE's `ring.scale` on 6.1: the large loop at 1.25 times RING_STAGE, so the track (and the nights on it) scale with it. */
export const RING_SCALE = 1.35
const TRACK = { cx: RING_STAGE.x, cy: RING_STAGE.y + 22 * RU * RING_SCALE, rx: 410 * RU * RING_SCALE, ry: 410 * 0.585 * RU * RING_SCALE }
/** The orbit round the large loop: close round its track, clear of its stations and names, at the track's tilt. */
export const ORBIT = { cx: TRACK.cx, cy: TRACK.cy + 6, rx: TRACK.rx + 50, ry: TRACK.ry + 36 } // the nights ring the loop just outside its floor, inside its stop names
/** Where tonight comes to rest: at the History stop's angle (54 degrees on LOOP's ring), so it joins the history. */
const TH0 = -(36 * Math.PI) / 180
/** Tonight parks just past the History stop, outside the track, so the stop and its name stay clear of its picture. */
const TONIGHT_TH = TH0 - 0.45, TONIGHT_OFF = 30 // in the ribbon just past the History stop, clear of its name

/**
 * The orbit in depth: each night's window is large at the front and small at the back, spaced by its size, so every
 * night of the half year is on it. Angles are measured clockwise from tonight; the depth is the screen's. Solved once.
 */
const DEPTH = { min: 0.17, pow: 1, gap: 3, steps: 1440, tonight: 6 }
/** Two bands of nights round the loop, side by side: each window twice the size one band would allow. */
const BAND_N = NIGHTS_N // one band, evenly spaced along the track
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
  let lo = 0.02, hi = 3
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
  // One ordered stream: the half year round the loop by date, the newest night next to tonight, the oldest on its
  // other side, so the windows fill the track in one sweep from tonight.
  const out = new Array<number>(NIGHTS_N).fill(0)
  for (let i = 0; i < NIGHTS_N; i++) out[i] = NIGHTS_N - 1 - i
  return out
})()

/** The night's angle on the orbit, clockwise on screen from tonight (tonight 0). */
export const thetaOf = (i: number) => (i >= NIGHTS_N ? 0 : ORBIT_TABLE.theta[SLOT[i]])
/** Tonight on the orbit: about two and a half times the nights beside it (NightWindow draws tonight 1.4 times). */
const TONIGHT_S = 2.7 // one small lit night in the ribbon (about 60 units of glass), the brightest in it
/** Where night i sits on the orbit; s in NightWindow's units, d 1 at the front, 0 at the back. */
export function orbitAt(i: number): { x: number; y: number; s: number; d: number } {
  const phi = i >= NIGHTS_N ? TONIGHT_TH : thetaOf(i) + TH0
  const d = depthAt(phi)
  const tile = DEPTH.min + (ORBIT_TABLE.max - DEPTH.min) * Math.pow(d, DEPTH.pow)
  const s = i >= NIGHTS_N ? TONIGHT_S : tile / TILE.k
  // Tonight stands just outside the track's line of nights, so its larger window clears the History station.
  // The two bands: the even slots inside, the odd outside, half a window's height either side of the line; tonight on it.
  const off = i >= NIGHTS_N ? TONIGHT_OFF : 0
  return { x: ORBIT.cx - (ORBIT.rx + off) * Math.sin(phi), y: ORBIT.cy + (ORBIT.ry + off * 0.75) * Math.cos(phi), s, d }
}
/** The memory at rest round the loop: every other night dimmed, so tonight is the brightest thing. */
export const REST = { lit: 0.5, o: 0.72 }

// ------------------------------------------------------------------ the night window

/** The night outside: blue hour over BCC (ART's firstLight), its afterglow low, the forecourt lit by its lamps. */
const EVE = { top: '#2A3A6E', low: '#8A7088', glow: '#C98C86', hall: '#141A34', ground: '#5E4C54', speck: '#140F22', win: '#FFD58A', rain: '#2B3150', drop: '#B9C8EA', flood: '#F4F7FF' }
const FEST = ['#FFC861', '#FF7A8A', '#7FE0C0', '#FFE6A0']

/**
 * One past night's small lit evening, seen through its window's glass (x, y the glass's top-left), told apart by its
 * kind: BCC's event night (the hall lit, string lights, a crowd, a burst over it), an ordinary evening (a lamp, two or
 * three people), rain (a darker sky, slanting rain, umbrellas, the lamp's light smeared on the wet ground), a festival
 * (strings of coloured lights, diyas along the ground, people out), a match (a floodlight's beam, a row of watchers).
 */
function NightSceneRaw({ x, y, w, h, i, kind, k }: { x: number; y: number; w: number; h: number; i: number; kind: NightKind; k: number }): ReactElement {
  const r = (n: number) => hash(i, n)
  const gy = y + h * 0.72 // the ground line
  const hx0 = x + w * 0.12, hx1 = x + w * 0.88, ht = gy - h * 0.2
  const lampX = x + w * (r(5) < 0.5 ? 0.18 : 0.82)
  const lampY = gy - h * 0.34
  const sp = Math.max(0.6, w * 0.022)
  const people = kind === 'bcc' ? 11 : kind === 'match' ? 8 : kind === 'festival' ? 5 : kind === 'rain' ? 2 : 2 + Math.floor(r(6) * 2)
  const rain = kind === 'rain'
  const person = (j: number) => {
    const px = kind === 'match' ? x + w * (0.12 + 0.76 * (j + 0.5) / people) : x + w * (0.1 + 0.8 * r(20 + j))
    const py = gy + h * (kind === 'match' ? 0.05 : 0.02 + 0.1 * r(40 + j))
    return (
      <g key={j} fill={EVE.speck}>
        <rect x={px - sp} y={py - sp * 4.2} width={sp * 2} height={sp * 3.4} rx={sp} />
        <circle cx={px} cy={py - sp * 5} r={sp * 0.9} />
        {rain && <path d={`M${px - sp * 3} ${py - sp * 5.6} A${sp * 3} ${sp * 2.4} 0 0 1 ${px + sp * 3} ${py - sp * 5.6} Z`} fill={j ? '#D96A7A' : '#5E7FD0'} />}
        {kind === 'match' && j % 2 === 0 && <rect x={px - sp * 0.4} y={py - sp * 8.5} width={sp * 0.8} height={sp * 3.6} />}
      </g>
    )
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={gy - y} fill={rain ? EVE.rain : EVE.top} />
      <rect x={x} y={y + (gy - y) * 0.4} width={w} height={(gy - y) * 0.6} fill={EVE.low} opacity={rain ? 0.35 : 0.85} />
      <rect x={x} y={y + (gy - y) * 0.78} width={w} height={(gy - y) * 0.22} fill={EVE.glow} opacity={rain ? 0.25 : 0.7} />
      {kind === 'bcc' && <path d={BURST} transform={`translate(${(x + w * (0.3 + 0.4 * r(7))).toFixed(1)} ${(y + h * 0.18).toFixed(1)}) scale(${(w / 55).toFixed(3)})`} fill="#FFF3E6" opacity={0.95} />}
      {kind === 'match' && (
        <g>
          <path d={`M${x + w * 0.86} ${y + h * 0.16} L${x + w * 0.1} ${gy} L${x + w * 0.62} ${gy} Z`} fill={EVE.flood} opacity={0.22} />
          <rect x={x + w * 0.855} y={y + h * 0.16} width={Math.max(0.6, w * 0.014)} height={gy - y - h * 0.16} fill={EVE.speck} />
          <rect x={x + w * 0.8} y={y + h * 0.12} width={w * 0.12} height={h * 0.05} fill={EVE.flood} />
          <circle cx={x + w * 0.86} cy={y + h * 0.145} r={w * 0.12} fill={EVE.flood} opacity={0.25} />
        </g>
      )}
      {/* The hall: a low body, its pediment, a row of lit windows (BCC's lit brightest). */}
      <path d={`M${hx0} ${gy}V${ht}L${(hx0 + hx1) / 2} ${ht - h * 0.06}L${hx1} ${ht}V${gy}Z`} fill={EVE.hall} />
      {Array.from({ length: 5 }, (_, j) => (
        <rect key={j} x={hx0 + ((hx1 - hx0) * (j + 0.5)) / 5 - w * 0.025} y={ht + h * 0.04} width={w * 0.05} height={h * 0.07} fill={EVE.win} opacity={kind === 'bcc' ? 1 : 0.35 + 0.4 * r(10 + j)} />
      ))}
      {(kind === 'bcc' || kind === 'festival') && [0, 1].map((row) => {
        const y0 = ht + h * (0.02 - row * 0.1)
        return Array.from({ length: 9 }, (_, j) => {
          const u = (j + 0.5) / 9
          return <circle key={`${row}-${j}`} cx={x + w * (0.06 + 0.88 * u)} cy={y0 + h * 0.08 * Math.sin(Math.PI * u)} r={Math.max(0.5, w * 0.012)} fill={kind === 'bcc' ? EVE.win : FEST[(j + row) % FEST.length]} />
        })
      })}
      <rect x={x} y={gy} width={w} height={y + h - gy} fill={rain ? '#3E3550' : EVE.ground} />
      {kind === 'festival' && Array.from({ length: 7 }, (_, j) => (
        <circle key={j} cx={x + w * (0.08 + 0.84 * (j + 0.5) / 7)} cy={gy + h * 0.015} r={Math.max(0.5, w * 0.012)} fill="#FFC861" />
      ))}
      {rain
        ? <rect x={lampX - w * 0.05} y={gy} width={w * 0.1} height={y + h - gy} fill={LAMP.warm} opacity={0.5} />
        : <ellipse cx={lampX} cy={gy + h * 0.06} rx={w * 0.3} ry={h * 0.07} fill={LAMP.warm} opacity={kind === 'match' ? 0.35 : 0.7} />}
      <rect x={lampX - w * 0.008} y={lampY} width={Math.max(0.5, w * 0.016)} height={gy - lampY} fill={EVE.speck} />
      <circle cx={lampX} cy={lampY} r={w * 0.09} fill={LAMP.warm} opacity={0.3} />
      <circle cx={lampX} cy={lampY} r={w * 0.035} fill={LAMP.amber} />
      {Array.from({ length: people }, (_, j) => person(j))}
      {rain && (
        <path d={Array.from({ length: 11 }, (_, j) => { const rx = x + w * ((j + 0.3 * r(60 + j)) / 11), ry = y + h * (0.05 + 0.6 * r(80 + j)); return `M${rx.toFixed(1)} ${ry.toFixed(1)}l${(-w * 0.04).toFixed(1)} ${(h * 0.12).toFixed(1)}` }).join('')}
          stroke={EVE.drop} strokeWidth={Math.max(0.5, w * 0.008)} opacity={0.7} />
      )}
      {k < 1 && <rect x={x} y={y} width={w} height={h} fill={EVE.speck} opacity={0.3 * (1 - k)} />}
    </g>
  )
}
/** Memoised (KIT's frame budget): its caller rounds x, y, w, h and k, so a still or slow window re-renders rarely. */
const NightScene = memo(NightSceneRaw)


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
            <NightScene x={Math.round(x - w / 2)} y={Math.round(y - h / 2)} w={Math.round(w)} h={Math.round(h)} i={i} kind={tonight ? "bcc" : kindOf(i)} k={Math.round(Math.min(1, on * vary + flare * 0.3) * 50) / 50} />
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
