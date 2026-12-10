// Beat 6's motion (B14 S4), on KIT's vocabulary (loop/kit/move.ts): the chapter has one set of eases, one rush, one
// settle, one squash. The names below are the motion study's jobs (out/loop-2/study/motion.md, move 1) mapped onto
// KIT's named eases; only what KIT lacks is kept here: a phase that takes an ease function, a fade in and out, a
// two-point arc with its tilt, a seeded generator. All pure functions of t.
import { eased, impact, rush as kitRush, settle as kitSettle, squash, sway as kitSway } from '../../kit'
import { clamp01, lerp } from '../../engine/motion'

export { clamp01 }
export const mix = lerp

/** Cards, people and things coming to rest. */
export const ARRIVE = (u: number) => eased('out', u)
/** Things leaving. */
export const LEAVE = (u: number) => eased('in', u)
/** Small things (the site's own ease). */
export const SMALL = (u: number) => eased('site', u)
/** In and out, for the camera and big moves. */
export const CAM = (u: number) => eased('inOut', u)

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

/** A landing at `at`: KIT's impact through KIT's squash (volume kept). Returns [sx, sy]; scale about the feet. */
export const landing = (t: number, at: number): [number, number] => squash(impact(t, at, 300), 0.16)
/** KIT's settle (never for text or digits). */
export const settle = kitSettle
/** KIT's smooth noise for idle life. */
export const sway = kitSway
/** KIT's group arrival: the first quickly, the rest in a rush, the last late. */
export const rush = kitRush

/** Seeded 0..1 (mulberry32): KIT has a hash, not a stream. */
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
