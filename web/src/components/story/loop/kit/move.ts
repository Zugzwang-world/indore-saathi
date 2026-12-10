// B14 KIT: motion that reads like film, every value a pure function of t (ms). No state, no Date.now(), no Math.random():
// the same frame every time it is drawn, forwards, backwards or shuffled. Read loop/kit/README.md first.
import { clamp01, ease as siteEase, lerp } from '../engine/motion'
import { OFF } from './diag'

// ---------------------------------------------------------------- eases

/** The kit's named eases. `back` and `soft` pass 1 a little (for things, never for text or numbers). */
export type EaseName = 'linear' | 'in' | 'out' | 'inOut' | 'smooth' | 'site' | 'snap' | 'soft' | 'back' | 'outIn'

const backOut = (s: number) => (u: number) => 1 + (s + 1) * (u - 1) ** 3 + s * (u - 1) ** 2
const EASES: Record<EaseName, (u: number) => number> = {
  linear: (u) => u,
  in: (u) => u * u * u,
  out: (u) => 1 - (1 - u) ** 3,
  inOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2),
  smooth: (u) => u * u * (3 - 2 * u),
  site: siteEase,
  snap: (u) => (u >= 1 ? 1 : (1 - 2 ** (-10 * u)) / (1 - 2 ** -10)),
  soft: backOut(1.0), // about 4 % past the end
  back: backOut(1.70158), // about 10 % past the end
  outIn: (u) => (u < 0.5 ? (1 - (1 - 2 * u) ** 3) / 2 : 0.5 + (2 * u - 1) ** 3 / 2),
}

/** An eased value of u in [0, 1] (clamped). */
export function eased(name: EaseName | undefined, u: number): number {
  const x = clamp01(u)
  if (x <= 0) return 0
  if (x >= 1) return 1
  return (EASES[name ?? 'inOut'] ?? EASES.inOut)(x)
}

/** Progress of a phase from `start` over `dur` ms, eased by name (default inOut). */
export function phase(t: number, start: number, dur: number, name: EaseName = 'inOut'): number {
  if (dur <= 0) return t >= start ? 1 : 0
  return eased(name, (t - start) / dur)
}

// ---------------------------------------------------------------- spring, anticipate, settle, squash

export interface SpringOptions { from?: number; to?: number; stiffness?: number; damping?: number }

/**
 * A spring released at `start` (ms), from `from` (0) to `to` (1), at rest when released: the closed form of a damped
 * oscillator of mass 1. Defaults (stiffness 200, damping 14) pass the end by about 17 % and settle in about a second.
 * damping >= 2 * sqrt(stiffness) never passes the end.
 */
export function spring(t: number, start: number, o: SpringOptions = {}): number {
  const from = o.from ?? 0
  const to = o.to ?? 1
  if (t <= start) return from
  const k = Math.max(1e-6, o.stiffness ?? 200)
  const c = Math.max(0, o.damping ?? 14)
  const s = (t - start) / 1000
  const w0 = Math.sqrt(k)
  const z = c / (2 * w0)
  const d = from - to
  let x: number
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z)
    x = Math.exp(-z * w0 * s) * (Math.cos(wd * s) + ((z * w0) / wd) * Math.sin(wd * s))
  } else if (z === 1) {
    x = Math.exp(-w0 * s) * (1 + w0 * s)
  } else {
    const r = Math.sqrt(z * z - 1)
    const r1 = -w0 * (z - r)
    const r2 = -w0 * (z + r)
    // x(0) = 1, x'(0) = 0
    const a = r2 / (r2 - r1)
    const b = -r1 / (r2 - r1)
    x = a * Math.exp(r1 * s) + b * Math.exp(r2 * s)
  }
  return to + d * x
}

/**
 * Anticipation: a little the wrong way first (to -back, eased in and held for an instant), then through to 1 on a
 * strong ease out. The wind-up takes the first 30 % of `dur`. 0 before `start`, 1 after.
 */
export function anticipate(t: number, start: number, dur: number, back = 0.12): number {
  if (dur <= 0) return t >= start ? 1 : 0
  const u = clamp01((t - start) / dur)
  if (u <= 0) return 0
  if (u >= 1) return 1
  const wind = 0.3
  if (u < wind) return -back * EASES.smooth(u / wind)
  return -back + (1 + back) * EASES.out((u - wind) / (1 - wind))
}

/**
 * Settle: on to 1 + `over` by 55 % of `dur` on an ease out, then home to 1, gently. 0 before `start`, 1 after.
 * For things that land (a card, a crew, a lantern); never for text or numbers.
 */
export function settle(t: number, start: number, dur: number, over = 0.08): number {
  if (dur <= 0) return t >= start ? 1 : 0
  const u = clamp01((t - start) / dur)
  if (u <= 0) return 0
  if (u >= 1) return 1
  const peak = 0.55
  if (u < peak) return (1 + over) * EASES.out(u / peak)
  return 1 + over - over * EASES.smooth((u - peak) / (1 - peak))
}

/**
 * Squash and stretch that keep the area: k = 1 is the full squash of a landing (wider, shorter), k = -1 the full
 * stretch of a fall (narrower, taller), 0 is rest. Scale about the thing's feet. Returns [sx, sy].
 */
export function squash(k: number, amount = 0.22): [sx: number, sy: number] {
  const sy = Math.max(0.25, 1 - amount * k)
  return [1 / sy, sy]
}

/**
 * The squash of a landing at `at` ms, as k for squash(): it hits at once, holds a beat and springs back to rest over
 * `dur` ms, passing a little into stretch. 0 before the landing.
 */
export function impact(t: number, at: number, dur = 360): number {
  if (t < at) return 0
  const s = (t - at) / dur
  if (s >= 1) return 0
  return Math.exp(-4 * s) * Math.cos(s * Math.PI * 1.6) * (1 - s)
}

/**
 * A lamp warming up from `start`: it catches, stutters a few times (its own pattern, from `seed`) and comes up to 1 over
 * `dur` ms on an ease in, as a sodium lamp does. 0 before `start`. Multiply by a little `sway(seed, life, 3)` for life.
 */
export function warmUp(t: number, start: number, dur: number, seed = 1): number {
  if (t <= start) return 0
  const u = (t - start) / Math.max(1, dur)
  if (u >= 1) return 1
  const level = eased('in', u) * 0.85 + 0.15 * u
  // The stutter: the first 55 % is cut into 9 slots, and some of them drop out.
  if (u < 0.55) {
    const slot = Math.floor((u / 0.55) * 9)
    if (hash(seed, slot) < 0.42) return level * 0.12
  }
  return level
}

// ---------------------------------------------------------------- the rig

/** Joint angles (degrees) and offsets (units), by name. */
export type Pose = Record<string, number>
export type PoseKey = [at: number, p: Pose, ease?: EaseName]

/**
 * A pose at time t, eased from key to key (each key's ease is how it is arrived at; default inOut). A joint a key
 * leaves out keeps its last value. A joint in `late` runs that many ms behind the rest and arrives on a soft ease that
 * passes its mark a little (follow-through: hair, a dupatta, a bag, a hand after the arm).
 */
export function pose(t: number, keys: PoseKey[], late?: Record<string, number>): Pose {
  const out: Pose = {}
  if (!keys.length) return out
  const names = new Set<string>()
  for (const k of keys) for (const n in k[1]) names.add(n)
  for (const n of names) {
    const lag = late?.[n] ?? 0
    out[n] = jointAt(t - lag, keys, n, lag > 0)
  }
  return out
}

function jointAt(t: number, keys: PoseKey[], n: string, soft: boolean): number {
  // The keys that name this joint, in order of time.
  let prev: PoseKey | undefined
  for (const k of keys) {
    if (!(n in k[1])) continue
    if (k[0] <= t) { prev = k; continue }
    if (!prev) return k[1][n]
    const u = (t - prev[0]) / Math.max(1, k[0] - prev[0])
    const name = soft && (k[2] === undefined || k[2] === 'inOut' || k[2] === 'out') ? 'soft' : k[2]
    return lerp(prev[1][n], k[1][n], eased(name, u))
  }
  return prev ? prev[1][n] : 0
}

/** Keys for one number: [ms, value, ease?], eased between neighbours (the kit's version of engine/kit.ts `keys`). */
export function track(t: number, k: [at: number, v: number, ease?: EaseName][]): number {
  if (!k.length) return 0
  if (t <= k[0][0]) return k[0][1]
  for (let i = 1; i < k.length; i++) {
    if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], eased(k[i][2], (t - k[i - 1][0]) / Math.max(1, k[i][0] - k[i - 1][0])))
  }
  return k[k.length - 1][1]
}

/**
 * A group that arrives as a group: the start of item i of n over `spread` ms. The first goes quickly, the rest in a
 * rush, the last one a little late (never evenly spaced). Same seed, same spacing.
 */
export function rush(i: number, n: number, spread: number, seed = 1): number {
  if (n <= 1 || i <= 0) return 0
  if (i >= n - 1) return spread
  // The middle ones bunch between 18 % and 58 % of the spread, closer together as they go, each nudged by its seed.
  const u = (i - 1) / Math.max(1, n - 3)
  const j = (hash(seed, i) - 0.5) * (0.3 / n)
  return Math.max(0.05, Math.min(0.7, 0.18 + 0.4 * EASES.out(u) + j)) * spread
}

// ---------------------------------------------------------------- paths

interface Lut { xs: Float64Array; ys: Float64Array; n: number }
const LUTS = new Map<string, Lut>()
let host: SVGSVGElement | null = null

function lutOf(d: string): Lut | null {
  const hit = LUTS.get(d)
  if (hit) return hit
  if (typeof document === 'undefined') return null
  if (!host) {
    host = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    host.setAttribute('aria-hidden', 'true')
    host.setAttribute('width', '0')
    host.setAttribute('height', '0')
    host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none'
    document.body.appendChild(host)
  }
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  el.setAttribute('d', d)
  host.appendChild(el)
  const len = el.getTotalLength()
  const n = 256
  const xs = new Float64Array(n + 1)
  const ys = new Float64Array(n + 1)
  for (let i = 0; i <= n; i++) {
    const pt = el.getPointAtLength((len * i) / n)
    xs[i] = pt.x
    ys[i] = pt.y
  }
  host.removeChild(el)
  if (LUTS.size > 400) LUTS.clear()
  const lut = { xs, ys, n }
  LUTS.set(d, lut)
  return lut
}

/**
 * A point at fraction p (0 to 1, by length) along an SVG path's `d`, and the path's direction there in degrees. Each
 * path is measured once (256 samples) and kept; after that it is pure arithmetic.
 */
export function along(d: string, p: number): { x: number; y: number; angle: number } {
  const lut = lutOf(d)
  if (!lut) return { x: 0, y: 0, angle: 0 }
  const f = clamp01(p) * lut.n
  const i = Math.min(lut.n - 1, Math.floor(f))
  const r = f - i
  const x = lut.xs[i] + (lut.xs[i + 1] - lut.xs[i]) * r
  const y = lut.ys[i] + (lut.ys[i + 1] - lut.ys[i]) * r
  const angle = (Math.atan2(lut.ys[i + 1] - lut.ys[i], lut.xs[i + 1] - lut.xs[i]) * 180) / Math.PI
  return { x, y, angle }
}

// ---------------------------------------------------------------- noise: sway

/** A hash of two integers to [0, 1): the kit's one source of "random". */
export function hash(a: number, b: number): number {
  let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b | 0, 0xc2b2ae35)
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d)
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

function noise1(seed: number, x: number): number {
  const i = Math.floor(x)
  const f = x - i
  const u = f * f * f * (f * (f * 6 - 15) + 10)
  const a = hash(seed, i) * 2 - 1
  const b = hash(seed, i + 1) * 2 - 1
  return a + (b - a) * u
}

/**
 * Smooth noise in -1 to 1 for idle life (breath, weight, a leaf, a lamp's flicker): the same seed and t give the same
 * value. `speed` is roughly the swings per second (default 0.5).
 */
export function sway(seed: number, t: number, speed = 0.5): number {
  const x = (t / 1000) * speed
  const v = noise1(seed, x) * 0.7 + noise1(seed + 7919, x * 2.13 + 0.37) * 0.3
  return Math.max(-1, Math.min(1, v * 1.15))
}

// ---------------------------------------------------------------- particles: burst

export interface BurstOptions {
  /** Where the motes start (scene units). */
  x: number
  y: number
  /** When the first is born (ms). */
  at: number
  /** How many (for a one-off burst). With `every`, how many are alive at most is life / every. */
  n?: number
  /** A stream: one born every `every` ms from `at` on, for ever (or until `until`). */
  every?: number
  until?: number
  /** How long each lives (ms). */
  life?: number
  /** Direction (degrees, 0 is right, -90 up) and the fan round it (degrees). */
  angle?: number
  spread?: number
  /** Start speed in units per second, and how much it varies (0 to 1). */
  speed?: number
  vary?: number
  /** Units per second squared (positive falls). */
  gravity?: number
  /** Air: how fast speed dies (per second). */
  drag?: number
  /** Radius (units) at birth, and how much it varies. */
  size?: number
  /** A start area: motes are born anywhere in a circle this wide. */
  area?: number
  /** For a one-off burst: the births are spread over this many ms. */
  stagger?: number
}

export interface Mote {
  i: number
  x: number
  y: number
  r: number
  /** Alpha: in fast, out slowly. */
  a: number
  /** Age, 0 to 1. */
  k: number
  /** Its own 0 to 1, for colour or shape. */
  v: number
}

/**
 * Particles with no state: each mote's place is a function of t and its index, so any frame can be drawn alone. A
 * one-off burst (`n`) or a stream (`every`). Only the motes alive at t come back.
 */
export function burst(seed: number, t: number, o: BurstOptions): Mote[] {
  if (OFF.has('motes')) return []
  const life = o.life ?? 1200
  const out: Mote[] = []
  let first = 0
  let last: number
  if (o.every && o.every > 0) {
    const end = o.until ?? Infinity
    last = Math.floor((Math.min(t, end) - o.at) / o.every)
    first = Math.max(0, Math.ceil((t - life - o.at) / o.every))
  } else {
    last = (o.n ?? 12) - 1
  }
  if (last < 0) return out
  const ang0 = ((o.angle ?? -90) * Math.PI) / 180
  const spread = ((o.spread ?? 60) * Math.PI) / 180
  const sp0 = o.speed ?? 160
  const vary = o.vary ?? 0.4
  const g = o.gravity ?? 0
  const drag = o.drag ?? 0
  const size = o.size ?? 3
  for (let i = first; i <= last; i++) {
    const h1 = hash(seed, i * 5 + 1)
    const h2 = hash(seed, i * 5 + 2)
    const h3 = hash(seed, i * 5 + 3)
    const h4 = hash(seed, i * 5 + 4)
    const h5 = hash(seed, i * 5 + 5)
    const born = o.every ? o.at + i * o.every : o.at + (o.stagger ?? 0) * h5
    const age = t - born
    if (age < 0 || age > life) continue
    const s = age / 1000
    const a = ang0 + (h1 - 0.5) * spread
    const v = sp0 * (1 - vary / 2 + vary * h2)
    const travel = drag > 0 ? (v * (1 - Math.exp(-drag * s))) / drag : v * s
    const r0 = (o.area ?? 0) * Math.sqrt(h3)
    const a0 = h4 * Math.PI * 2
    const k = age / life
    out.push({
      i,
      x: o.x + Math.cos(a0) * r0 + Math.cos(a) * travel,
      y: o.y + Math.sin(a0) * r0 + Math.sin(a) * travel + 0.5 * g * s * s,
      r: size * (0.6 + 0.8 * h3) * (1 - 0.4 * k),
      a: Math.min(1, k / 0.12) * (1 - k) ** 1.4,
      k,
      v: h5,
    })
  }
  return out
}
