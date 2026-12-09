// B14 trial, direction 2 ("The miniature"): a small pinhole camera over the BCC model, in metres (x east, y north, z up).
// The safe area is 1600x900; f is in those units. Pure: the same camera always gives the same numbers.
export type V3 = [number, number, number]
export type P2 = [number, number]
export type Cam = { eye: V3; at: V3; f: number; cx: number; cy: number }

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

export type Proj = {
  /** camera space: [right, up, depth] */
  view: (p: V3) => V3
  /** screen [x, y] and depth */
  pt: (p: V3) => [number, number, number]
  /** screen units per metre at a depth */
  scale: (depth: number) => number
  /** a world polygon, clipped at the near plane, as an SVG points string ('' when wholly behind) */
  poly: (ps: V3[]) => string
}

export function camera(c: Cam): Proj {
  const fwd = norm(sub(c.at, c.eye))
  const right = norm(cross(fwd, [0, 0, 1]))
  const up = cross(right, fwd)
  const view = (p: V3): V3 => { const d = sub(p, c.eye); return [dot(d, right), dot(d, up), dot(d, fwd)] }
  const toScreen = (v: V3): P2 => [c.cx + (c.f * v[0]) / v[2], c.cy - (c.f * v[1]) / v[2]]
  const NEAR = 0.6
  const poly = (ps: V3[]) => {
    const vs = ps.map(view)
    const out: V3[] = []
    for (let i = 0; i < vs.length; i++) {
      const a = vs[i], b = vs[(i + 1) % vs.length]
      const ain = a[2] > NEAR, bin = b[2] > NEAR
      if (ain) out.push(a)
      if (ain !== bin) { const k = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]) }
    }
    if (out.length < 3) return ''
    return out.map((v) => toScreen(v).map((n) => n.toFixed(1)).join(',')).join(' ')
  }
  return {
    view,
    pt: (p) => { const v = view(p); const s = toScreen(v); return [s[0], s[1], v[2]] },
    scale: (depth) => c.f / depth,
    poly,
  }
}

/** A seeded random (mulberry32): the picture is the same every time. */
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
/** 0..1 over [a, b] */
export const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
/** out, with a small overshoot that settles (soft things only) */
export const easeBack = (x: number) => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2) }
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
