// Beat 6's motion helpers (B14 S4), all pure functions of t. The five eases with jobs from the motion study
// (out/loop-2/study/motion.md, move 1), arcs with tilt (move 3), squash with volume kept (move 5), a group that arrives
// as a group (move 8). Kept here until KIT's loop/kit lands in loop2; then the same names map onto KIT's helpers.

function bezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u
  const sy = (u: number) => ((ay * u + by) * u + cy) * u
  const dx = (u: number) => (3 * ax * u + 2 * bx) * u + cx
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let u = x
    for (let i = 0; i < 8; i++) {
      const e = sx(u) - x
      const d = dx(u)
      if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break
      u -= e / d
    }
    return sy(Math.max(0, Math.min(1, u)))
  }
}

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const mix = (a: number, b: number, p: number) => a + (b - a) * p

/** Cards, people and things coming to rest (emphasized decelerate). */
export const ARRIVE = bezier(0.05, 0.7, 0.1, 1)
/** Things leaving (emphasized accelerate). */
export const LEAVE = bezier(0.3, 0, 0.8, 0.15)
/** Small things (standard). */
export const SMALL = bezier(0.2, 0, 0, 1)
/** In and out, for the camera and big moves. */
export const CAM = bezier(0.65, 0, 0.2, 1)

/** Progress 0..1 of a phase from `start` lasting `dur`, through `e` (linear when omitted: machines only). */
export function ph(t: number, start: number, dur: number, e?: (x: number) => number): number {
  const u = dur <= 0 ? (t >= start ? 1 : 0) : clamp01((t - start) / dur)
  return e ? e(u) : u
}

/** Visible from `start` over `inMs`, gone again from `end` over `outMs`. */
export function shown(t: number, start: number, inMs = 300, end = Infinity, outMs = 300): number {
  return Math.min(ph(t, start, inMs, SMALL), 1 - ph(t, end, outMs, LEAVE))
}

/** A point on a quadratic arc from a to b, its top lifted by `lift` of the distance; and its angle in degrees. */
export function arcAt(a: [number, number], b: [number, number], p: number, lift = 0.25): { x: number; y: number; angle: number } {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  const cx = (a[0] + b[0]) / 2
  const cy = Math.min(a[1], b[1]) - d * lift
  const u = 1 - p
  const x = u * u * a[0] + 2 * u * p * cx + p * p * b[0]
  const y = u * u * a[1] + 2 * u * p * cy + p * p * b[1]
  const tx = 2 * u * (cx - a[0]) + 2 * p * (b[0] - cx)
  const ty = 2 * u * (cy - a[1]) + 2 * p * (b[1] - cy)
  return { x, y, angle: (Math.atan2(ty, tx) * 180) / Math.PI }
}

/** A hard landing at `at`: squash to 0.84 x 1.19 (volume kept), rebound, rest by 220 ms. Returns [sx, sy]. */
export function landing(t: number, at: number): [number, number] {
  const u = t - at
  if (u <= 0 || u >= 220) return [1, 1]
  const k = u < 60 ? u / 60 : u < 140 ? 1 - ((u - 60) / 80) * 1.3 : -0.3 * (1 - (u - 140) / 80)
  const sy = 1 - 0.16 * k
  return [1 / sy, sy]
}

/** A settle: from 0 to 1 over `dur`, `over` past the end at about two thirds, then home. Never for text or digits. */
export function settle(t: number, start: number, dur: number, over = 0.08): number {
  const u = clamp01((t - start) / dur)
  if (u <= 0) return 0
  if (u >= 1) return 1
  if (u < 0.65) return ARRIVE(u / 0.65) * (1 + over)
  return 1 + over * (1 - SMALL((u - 0.65) / 0.35))
}

/** Deterministic noise in -1..1 for idle life (breath, twinkle): smooth, from a seed. */
export function sway(seed: number, life: number, speed = 0.5): number {
  const a = Math.sin(life * 0.001 * speed * 2.1 + seed * 12.9898)
  const b = Math.sin(life * 0.001 * speed * 3.7 + seed * 78.233)
  return (a * 0.6 + b * 0.4)
}

/** Seeded 0..1 (mulberry32). */
export function rand(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let x = a
    x = Math.imul(x ^ (x >>> 15), x | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

/** When member i of n starts inside a group's `amount` ms: the first quickly, the rest in a rush, the last late (move 8). */
export function rush(i: number, n: number, amount: number, seed = 6): number {
  if (n <= 1) return 0
  const r = rand(seed * 977 + i * 31)
  const u = i / (n - 1)
  const shape = i === n - 1 ? 1 : 0.28 + 0.36 * Math.pow(u, 0.7) // a gap after the first, a rush, the last late
  const k = i === 0 ? 0 : shape + (r() - 0.5) * 0.06
  return Math.max(0, Math.min(1, k)) * amount
}
