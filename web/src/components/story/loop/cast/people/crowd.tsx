// A crowd (B14 CAST-P, the lead's list 2): any number of people from a count and a seed, in ART's mix of skins and
// cloth (kurta, saree, kameez with a dupatta, shirts; caps, braids, buns, beards; height and build varied). Each
// breathes, shifts its weight, blinks and glances on `life`, never in step. `lit` of them hold a lit phone up (S4's
// Day 90: nineteen); the rest keep their phones in their pockets. Rows go back in depth: smaller, higher and a little
// dimmer. One RimFilter for the whole crowd. Pure: a picture of life. Feet of the front row at y; x is the middle.
import { useId, type ReactElement } from 'react'
import { RimFilter } from '../../art'
import { hash, sway } from '../../kit'
import { smooth01 } from '../things/base'
import { turnLag, turnToLight } from './acting'
import type { Pose } from '../things/base'
import { blinkAt } from './acts'
import { LOOK, rimAt } from './look'
import { POSE, walk } from './poses'
import { FIGURE_K, Figure, keyAngle, phoneSpot, type Dress, type Light } from './rig'

const CL = LOOK.cloth
const WEAR = [CL.marigold, CL.rose, CL.sky, CL.slate, CL.rani, CL.leaf, CL.red, CL.cotton, CL.indigo, CL.khaki, CL.maroon]
const pick = <T,>(a: readonly T[], u: number): T => a[Math.min(a.length - 1, Math.floor(u * a.length))]

/** Person i of a crowd of this seed: how they are dressed. Same seed, same crowd. */
export function crowdDress(i: number, seed = 1): Dress {
  const h = (k: number) => hash(seed * 7919 + i, k)
  const skin = LOOK.skin[Math.floor(h(1) * LOOK.skin.length)]
  const woman = h(2) < 0.5
  const top = pick(WEAR, h(3)).base
  const other = pick(WEAR, (h(4) + 0.37) % 1).base
  const build = Math.round(h(5) * 5 - 2)
  if (woman) {
    const saree = h(6) < 0.4
    return saree
      ? { skin, hair: LOOK.hair[h(7) < 0.85 ? 0 : 1], hairKind: 'bun', top, topKind: 'saree', legs: top, drape: top, trim: LOOK.print.motif, earrings: true, sleeve: 'short', build }
      : { skin, hair: LOOK.hair[0], hairKind: h(7) < 0.6 ? 'braid' : 'bun', top, topKind: 'kameez', legs: h(8) < 0.6 ? CL.cotton.base : other, drape: other, trim: h(9) < 0.5 ? LOOK.print.motif : undefined, earrings: true, sleeve: h(9) < 0.5 ? 'three' : 'long', build: build - 1, bag: h(10) < 0.3 ? LOOK.wood.base : undefined }
  }
  const kurta = h(6) < 0.45
  const grey = h(11) < 0.15
  return {
    skin, hair: grey ? LOOK.hair[3] : LOOK.hair[h(7) < 0.5 ? 0 : 1], hairKind: h(12) < 0.2 ? 'cap' : 'short', hat: pick(WEAR, h(13)).shade,
    top: kurta ? (h(8) < 0.6 ? CL.cotton.lit : top) : top, topKind: kurta ? 'kurta' : 'shirt',
    legs: kurta ? CL.cotton.base : pick([CL.indigo, CL.slate, CL.khaki], h(9)).base,
    jacket: kurta && h(10) < 0.3 ? other : undefined, beard: h(14) < 0.35 || grey, build: build + 1, bag: h(15) < 0.2 ? LOOK.wood.base : undefined,
  }
}

export interface CrowdProps {
  x: number
  y: number
  s?: number
  /** How many people. */
  count: number
  seed?: number
  /** The clock for breathing, glances and blinks (ms). */
  life?: number
  /** How many hold a lit phone up (the first `lit` in a seeded order); glow 0..1 for their screens. */
  lit?: number
  glow?: number
  /** Width the crowd spreads over (units at s 1), and how many rows deep. */
  w?: number
  rows?: number
  /** 1 all face right, -1 all left, 0 mixed (most towards `facing`'s default, the right). */
  facing?: number
  /** The crowd's light; its key's side is required (one rim for the crowd, from the key's side of its middle). */
  light: Light
  o?: number
  /** A light they turn toward from `at` (on life's clock; a WalkingCrowd's on t): a ripple out from its x (turnToLight). */
  turnTo?: { x: number; at: number }
}

interface Member { i: number; x: number; y: number; s: number; row: number; flip: boolean; litAt: number; h: number }

/** Where each member stands (relative to the crowd's x, y), back rows first. */
function members({ count, seed = 1, w = 600, rows = 2, facing = 0, lit = 0 }: CrowdProps): Member[] {
  const per = Math.ceil(count / rows)
  const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => hash(seed, a + 500) - hash(seed, b + 500))
  const litRank = new Map(order.map((m, k) => [m, k]))
  const out: Member[] = []
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / per)
    const k = i - row * per
    const n = Math.min(per, count - row * per)
    const depth = 1 - row * 0.12
    const jitter = (hash(seed, i * 3 + 1) - 0.5) * (w / Math.max(1, n)) * 0.6
    const x = ((k + 0.5) / n - 0.5) * w * depth + jitter + (row % 2) * (w / Math.max(1, n)) * 0.5
    const flip = facing > 0 ? false : facing < 0 ? true : hash(seed, i * 3 + 2) < 0.3
    const hgt = 0.93 + hash(seed, i * 3 + 3) * 0.13
    out.push({ i, x, y: -row * 26, s: depth * hgt, row, flip, litAt: (litRank.get(i) ?? 0) < lit ? 1 : 0, h: hash(seed, i * 7 + 9) })
  }
  return out.sort((a, b) => b.row - a.row || a.x - b.x)
}

/** A member's pose at life: breathing, weight, glances, blinks; a lit phone held up if they have one. */
function memberPose(m: Member, seed: number, life: number, glow: number): Pose {
  const sd = seed * 31 + m.i * 7
  const breath = 0.5 + 0.5 * Math.sin((life / (3300 + m.h * 900)) * Math.PI * 2 + m.h * 6.28)
  const hip = 0.6 * sway(sd + 1, life, 0.1)
  const glance = sway(sd + 2, life, 0.06)
  const base: Pose = {
    breath, hip, blink: blinkAt(life, sd % 97), turn: 0.5 * glance, eyes: 0.8 * glance, tilt: 3 * sway(sd + 3, life, 0.05),
    mouth: 0.25 + 0.3 * sway(sd + 4, life, 0.04), brow: -0.15, legF: 4 + 3 * hip, legB: -3 + 2 * hip,
    armF: 6 + 3 * sway(sd + 5, life, 0.08), armB: -6, elbowF: 10, elbowB: 8,
  }
  if (!m.litAt) return base
  return { ...base, ...POSE.phoneUp, glow, turn: 0.1 * glance, eyes: 0.8, tilt: 7, mouth: 0.3, brow: 0 }
}

/** A crowd from a count and a seed, idling on life. */
export function Crowd(props: CrowdProps): ReactElement {
  const { x, y, s = 1, seed = 1, life = 0, glow = 1, light, o } = props
  const id = 'pc' + useId().replace(/:/g, '')
  const time = light.time ?? 'night'
  const ms = members(props)
  return (
    <g opacity={o}>
      <defs>
        <RimFilter id={id} rim={light.color ?? rimAt(time)} w={s < 0.6 ? LOOK.rim.wide : s < 1.45 ? LOOK.rim.middle : LOOK.rim.close} light={keyAngle(light, x)} o={LOOK.rim.o * (light.rim ?? 0.8)} />
      </defs>
      {ms.map((m) => (
        <Figure
          key={m.i}
          x={x + m.x * s}
          y={y + m.y * s}
          s={s * m.s}
          flip={m.flip}
          dress={crowdDress(m.i, seed)}
          pose={turned(memberPose(m, seed, life, glow), props.turnTo, life, x + m.x * s, m.flip, seed * 53 + m.i)}
          light={{ ...light, filter: id, k: (light.k ?? FIGURE_K) - m.row * 0.08 }}
        />
      ))}
    </g>
  )
}

/** Blend two poses (numbers) by k. */
function mixPose(a: Pose, b: Pose, k: number): Pose {
  if (k <= 0) return a
  if (k >= 1) return { ...a, ...b }
  const out: Pose = { ...a }
  for (const key in b) out[key] = (a[key] ?? 0) + ((b[key] ?? 0) - (a[key] ?? 0)) * k
  return out
}

/** A member's pose turned toward a light (turnTo), after its lag in the ripple; else as it was. */
function turned(p: Pose, to: { x: number; at: number } | undefined, t: number, mx: number, flip: boolean, sd: number): Pose {
  if (!to) return p
  const at = to.at + turnLag(mx, to.x, sd)
  if (t < at) return p
  const toward = Math.sign(to.x - mx || 1) * (flip ? -1 : 1)
  const tl = turnToLight(t, toward, 0, at)
  const head: Pose = { turn: tl.turn, eyes: tl.eyes, eyesY: tl.eyesY, tilt: (p.tilt ?? 0) * 0.3 + (tl.tilt ?? 0), lid: tl.lid, mouth: Math.max(p.mouth ?? 0, tl.mouth ?? 0), brow: tl.brow, hip: (p.hip ?? 0) + (tl.hip ?? 0) }
  if (toward < 0 && !p.phone) Object.assign(head, { armB: tl.armB, elbowB: tl.elbowB })
  return mixPose(p, head, smooth01((t - at) / 220))
}

// ---- the walking crowd ---------------------------------------------------------------------------------------------

type Pt = { x: number; y: number }

export interface WalkingCrowdProps extends CrowdProps {
  /** The walk's clock (ms since the first group set off). life still drives breath and blinks. */
  t: number
  /** Where they set off (scene units; put it off frame); or `path`, the points they walk through before their places round (x, y). */
  from?: Pt
  path?: Pt[]
  /** ms between groups setting off (default 650). */
  stagger?: number
  /** ms a stride (two steps) at the crowd's pace (default 1100); each walker is about 15% either side, from the seed. */
  period?: number
  /** The largest cluster (default 4: clusters of two to four; 3: two or three), with gaps between clusters. */
  cluster?: number
  /**
   * Depth rows (0 default, as before; 1 full): each further row of `rows` (1 to 3) sets off a little later, walks a
   * little slower, and is drawn smaller, higher, dimmer and cooler (it sinks toward the time's night).
   */
  depth?: number
  /** How big the step bob is (default 1; 2 reads at the wide shot). */
  bob?: number
  /** Arrival: units (at s 1) each walker carries past their place before stepping back to it (default 0: a plain ease in). */
  overshoot?: number
  /** Units (at s 1) each walker strays either side of the path, drifting as they go (default 0): a group on a curved road reads as people. */
  spread?: number
  /**
   * A rope or a doorway: the scene x where they halt, each row in turn, queued behind each other (30 units apart); with
   * `release` (on t) they walk on to their places, row by row. Without release they wait there.
   */
  stopAt?: number
  release?: number
}

interface Walker { m: Member; start: number; f: number; ph: number; bob: number; look: number; lat: number; q: number }

/** Who sets off when: leaders (whose place is furthest along) first, in loose clusters with gaps between. */
function walkers(props: WalkingCrowdProps, ms: Member[], dir: number): Walker[] {
  const { seed = 1, stagger = 650, cluster = 4, depth = 0 } = props
  const order = [...ms].sort((a, b) => dir * (b.x - a.x))
  const out: Walker[] = []
  let at = 0
  let g = 0
  while (g < order.length) {
    const gh = hash(seed * 17 + g, 3)
    const size = 2 + Math.floor(gh * Math.max(1, cluster - 1))
    const gf = 1 + (hash(seed * 17 + g, 5) - 0.5) * 0.16 // the cluster's own pace
    for (let j = 0; j < size && g + j < order.length; j++) {
      const m = order[g + j]
      const h = (k: number) => hash(seed * 131 + m.i, k)
      out.push({
        m, start: at + j * 140 + h(1) * 160 + depth * m.row * 280, f: gf * (1 + (h(2) - 0.5) * 0.18) * (1 - 0.1 * depth * m.row),
        ph: h(3) * Math.PI * 2, bob: 0.7 + h(4) * 0.7, look: h(5) < 0.5 ? 1 : -1, lat: (h(8) - 0.5) * 2 + (j % 2 ? 0.35 : -0.35), q: 0,
      })
    }
    g += size
    at += stagger * (0.7 + 0.6 * hash(seed * 17 + g, 7)) * (size / 3) + (hash(seed * 17 + g, 9) < 0.3 ? stagger * 0.8 : 0)
  }
  // the queue at a stop: in each row, by when they set off
  const rows = new Map<number, Walker[]>()
  for (const w of out) rows.set(w.m.row, [...(rows.get(w.m.row) ?? []), w])
  for (const r of rows.values()) r.sort((a, b) => a.start - b.start).forEach((w, k) => { w.q = k })
  return out
}

/** A point, the heading and the unit normal along a polyline at distance d. */
function along(pts: Pt[], d: number): { x: number; y: number; dx: number; nx: number; ny: number } {
  let left = Math.max(0, d)
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i]
    const L = Math.hypot(b.x - a.x, b.y - a.y)
    if (left <= L || i === pts.length - 1) {
      const k = L > 0 ? Math.min(1, left / L) : 1
      const n = L > 0 ? L : 1
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, dx: b.x - a.x, nx: -(b.y - a.y) / n, ny: (b.x - a.x) / n }
    }
    left -= L
  }
  return { x: pts[0].x, y: pts[0].y, dx: 1, nx: 0, ny: 1 }
}

/** Distance along a polyline where it first crosses x (or its length). */
function crossing(pts: Pt[], x: number): number {
  let d = 0
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i]
    const L = Math.hypot(b.x - a.x, b.y - a.y)
    if ((a.x - x) * (b.x - x) <= 0 && a.x !== b.x) return d + L * ((x - a.x) / (b.x - a.x))
    d += L
  }
  return d
}

/** One leg of a walk: from distance d0 to d1, setting off at `start`, at speed v (units a ms); the last E units ease out. */
function leg(d0: number, d1: number, start: number, v: number, E: number, t: number): { d: number; vNow: number; end: number } {
  const L = Math.max(0, d1 - d0)
  const e = Math.min(E, L)
  const tLin = (L - e) / v
  const end = start + tLin + (e > 0 ? (2 * e) / v : 0)
  const u = t - start
  if (u <= 0) return { d: d0, vNow: 0, end }
  if (u < tLin) return { d: d0 + v * u, vNow: v, end }
  if (e <= 0) return { d: d1, vNow: 0, end }
  const tau = Math.min(u - tLin, (2 * e) / v)
  return { d: d0 + L - e + v * tau - ((v * v) / (4 * e)) * tau * tau, vNow: Math.max(0, v - ((v * v) / (2 * e)) * tau), end }
}

export interface WalkerAt { i: number; row: number; x: number; y: number; s: number; flip: boolean; pose: Pose; walking: boolean; step: number }

/** A walker at t: where, facing which way, in what pose. */
function walkerAt(w: Walker, props: WalkingCrowdProps, path: Pt[]): WalkerAt {
  const { x, y, s = 1, seed = 1, life = 0, glow = 1, period = 1100, t, bob = 1, overshoot = 0, spread = 0 } = props
  const m = w.m
  const sc = s * m.s
  // everyone sets off from the start (a little spread), through the path, to their own place in the layout
  const jx = (hash(seed * 131 + m.i, 6) - 0.5) * 60 * s
  const pts: Pt[] = [{ x: path[0].x + jx, y: path[0].y + m.y * s }, ...path.slice(1).map((q) => ({ x: q.x, y: q.y + m.y * s })), { x: x + m.x * s, y: y + m.y * s }]
  let L = 0
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)
  const amt = 0.85 * Math.pow(w.f, 0.5)
  const v = ((146 * amt * sc) / period) * w.f // scene units a ms
  const E = 0.5 * 146 * amt * sc // the last step eases over half a stride
  const os = overshoot * sc
  // the legs: to the stop (if any), then on to the place (past it by the overshoot)
  let d = 0, vNow = 0, arrive = 0, final = true
  if (props.stopAt != null) {
    const hold = Math.max(0, crossing(pts, props.stopAt) - w.q * 30 * sc)
    const a = leg(0, hold, w.start, v, E, t)
    const go = props.release != null ? Math.max(a.end, props.release + (props.depth ?? 0) * m.row * 300 + w.q * 160) : Infinity
    if (t < go) { d = a.d; vNow = a.vNow; arrive = a.end; final = false } else {
      const b = leg(hold, L + os, go, v, E, t)
      d = b.d; vNow = b.vNow; arrive = b.end
    }
  } else {
    const a = leg(0, L + os, w.start, v, E, t)
    d = a.d; vNow = a.vNow; arrive = a.end
  }
  const ua = t - arrive
  // the overshoot's step back, over 450 ms
  const back = final && os > 0 && ua > 0 ? smooth01(ua / 450) : 0
  if (final && os > 0 && ua > 0) d = L + os * (1 - back)
  const p0 = along(pts, d)
  // the stray either side of the path, drifting with distance (none at the ends: they reach their places)
  const lat = spread * sc * (w.lat + 0.3 * Math.sin(d / (260 * sc) + w.ph)) * Math.min(1, d / (120 * sc), Math.max(0, L - d) / (120 * sc))
  const px = p0.x + p0.nx * lat
  const py = p0.y + p0.ny * lat * 0.8
  const flip = p0.dx < 0
  const still = memberPose(m, seed, life, glow)
  const ph = w.ph + (Math.PI * 2 * d) / (146 * amt * sc)
  if (t < arrive || (back > 0 && back < 1)) {
    const a = back > 0 ? 0.3 * (1 - back) : amt * (vNow / v)
    const wk = walk(ph, a)
    const pose: Pose = { ...still, ...wk, phone: 0, glow: 0, y: (wk.y ?? 0) * w.bob * bob, lean: back > 0 ? -2 * (1 - back) : 3 * (vNow / v), eyes: 0.2 * (still.eyes ?? 0), eyesY: 0.1, tilt: 0, cloth: -Math.sin(ph) * 6 * a }
    return { i: m.i, row: m.row, x: px, y: py, s: sc, flip, pose, walking: true, step: Math.sin(ph) * a }
  }
  // arrived (at their place or at the stop): a weight shift, a look about, then life (the lit raise their phones, one by one)
  const ua2 = back > 0 ? ua - 450 : ua
  const shift = 0.7 * Math.sin(Math.min(1, ua2 / 700) * Math.PI * 0.5) * w.look
  const look = ua2 < 1800 ? w.look * 0.85 * Math.sin((Math.max(0, ua2) / 1800) * Math.PI) : 0
  const settled: Pose = { ...still, phone: 0, glow: 0, hip: (still.hip ?? 0) * 0.5 + shift, turn: look, eyes: look, tilt: 2 * Math.abs(look) }
  let pose = mixPose(settled, still, smooth01((ua2 - 1600) / 900))
  if (m.litAt && final) {
    const up = smooth01((ua2 - 1700 - m.h * 900) / 500)
    pose = mixPose(pose, { ...POSE.phoneUp, glow }, up)
    if (up < 1) pose = { ...pose, glow: glow * up }
  }
  return { i: m.i, row: m.row, x: px, y: py, s: sc, flip, pose, walking: false, step: 0 }
}

/**
 * Every walker of a WalkingCrowd at t, back rows first: where they are, their scale, facing and pose, whether they are
 * walking and their step (-1..1). For a scene that draws its own figures on the same walk (the arrival's crews).
 */
export function walkersAt(props: WalkingCrowdProps): WalkerAt[] {
  const { x, y, t } = props
  const path: Pt[] = props.path ?? [props.from ?? { x: x - 900, y }]
  const dir = Math.sign(x - path[0].x) || 1
  const ws = walkers(props, members(props), dir)
  const drawn = ws.filter((w) => t >= w.start).map((w) => walkerAt(w, props, path))
  return drawn.sort((p, q) => q.row - p.row || p.y - q.y || p.x - q.x)
}

/**
 * A crowd that walks in (6.3, the closing): each member with their own gait phase, pace (15% either side) and bob, in
 * loose clusters with gaps, along `path` (or from `from`) to their place in the same layout Crowd uses at (x, y); the
 * last step eases (and with `overshoot`, carries past and steps back), then a weight shift and a look about before they
 * settle into life (and the `lit` raise their phones, one by one). `depth` makes `rows` depth rows; `stopAt` and
 * `release` hold them at a rope or a doorway; `spread` lets them stray either side of the path. Pure: a picture of t and
 * life. One RimFilter for the crowd. With none of the new props it walks exactly as it did.
 */
export function WalkingCrowd(props: WalkingCrowdProps): ReactElement {
  const { x, s = 1, seed = 1, light, o, t, depth = 0 } = props
  const id = 'pw' + useId().replace(/:/g, '')
  const time = light.time ?? 'night'
  return (
    <g opacity={o}>
      <defs>
        <RimFilter id={id} rim={light.color ?? rimAt(time)} w={s < 0.6 ? LOOK.rim.wide : s < 1.45 ? LOOK.rim.middle : LOOK.rim.close} light={keyAngle(light, x)} o={LOOK.rim.o * (light.rim ?? 0.8)} />
      </defs>
      {walkersAt(props).map((a) => (
        <Figure
          key={a.i}
          x={a.x}
          y={a.y}
          s={a.s}
          flip={a.flip}
          dress={crowdDress(a.i, seed)}
          pose={turned(a.pose, props.turnTo, t, a.x, a.flip, seed * 53 + a.i)}
          light={{ ...light, filter: id, k: (light.k ?? FIGURE_K) - a.row * 0.08 * (1 + depth * 0.5), ...(depth > 0 && a.row > 0 ? { night: Math.min(1, (light.night ?? 0) + 0.16 * depth * a.row) } : {}) }}
        />
      ))}
    </g>
  )
}


/** Where the crowd's lit phones are in the scene (for the scene's Lights layer). */
export function crowdPhones(props: CrowdProps): { x: number; y: number }[] {
  const { x, y, s = 1, seed = 1, life = 0, glow = 1 } = props
  return members(props).filter((m) => m.litAt).map((m) => phoneSpot({ x: x + m.x * s, y: y + m.y * s, s: s * m.s, pose: memberPose(m, seed, life, glow), flip: m.flip }))
}
