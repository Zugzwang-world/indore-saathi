// Copied from Fanproof (Zugzwang-world/make-it-count, web/src/site/pictures/motion.ts at 011b2de) for B13, unchanged.
// Motion helpers: every value is a pure function of t. These eases never pass 1, and an element at rest carries no
// inline transform, so the last frame equals the still. B14 withdrew "no bounce" (C38): the overshooting helpers
// (spring, settle, the soft and back eases) are in loop/kit/, with the rig, the camera and the light (loop/kit/README.md).
import type { CSSProperties } from 'react'

function cubicBezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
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
    u = Math.max(0, Math.min(1, u))
    return Math.min(1, Math.max(0, sy(u)))
  }
}

/** The site's ease: cubic-bezier(.2,.7,.2,1). Monotone, never past 1. */
export const ease = cubicBezier(0.2, 0.7, 0.2, 1)

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p

/** Eased progress of a phase that starts at `start` ms and lasts `dur` ms. */
export function phase(t: number, start: number, dur: number): number {
  if (dur <= 0) return t >= start ? 1 : 0
  return ease(clamp01((t - start) / dur))
}

/** Rise in: from below, fading in. Returns no transform at rest. */
export function rise(p: number, dy = 10): CSSProperties | undefined {
  if (p >= 1) return undefined
  if (p <= 0) return { opacity: 0 }
  return { opacity: p, transform: `translateY(${((1 - p) * dy).toFixed(2)}px)` }
}

/** Fade only. */
export function fade(p: number): CSSProperties | undefined {
  if (p >= 1) return undefined
  return { opacity: Math.max(0, p) }
}

/** Slide from an offset, fading in. */
export function slide(p: number, dx: number, dy = 0): CSSProperties | undefined {
  if (p >= 1) return undefined
  if (p <= 0) return { opacity: 0 }
  return { opacity: p, transform: `translate(${((1 - p) * dx).toFixed(2)}px, ${((1 - p) * dy).toFixed(2)}px)` }
}

/** Move along a straight path from (dx, dy) away to rest; opacity stays 1 once visible. */
export function travel(p: number, dx: number, dy: number, fadeIn = 0.15): CSSProperties | undefined {
  if (p >= 1) return undefined
  if (p <= 0) return { opacity: 0 }
  return { opacity: clamp01(p / fadeIn), transform: `translate(${((1 - p) * dx).toFixed(2)}px, ${((1 - p) * dy).toFixed(2)}px)` }
}

/** A solid stroke drawn from its start: use with pathLength={1}. */
export function draw(p: number): CSSProperties | undefined {
  if (p >= 1) return undefined
  if (p <= 0) return { opacity: 0 }
  return { strokeDasharray: 1, strokeDashoffset: 1 - p }
}

/** A bar growing from its left edge (scaleX from zero: only lines and bars grow from zero). */
export function growX(p: number, originX: number, originY = 0): CSSProperties | undefined {
  if (p >= 1) return undefined
  if (p <= 0) return { opacity: 0 }
  return { transform: `scaleX(${p.toFixed(4)})`, transformOrigin: `${originX}px ${originY}px`, transformBox: 'view-box' }
}

/** Reveal by clip-path from one side (for dashed lines and anything that must not stretch). */
export function wipe(p: number, from: 'left' | 'right' | 'top' | 'bottom' = 'left'): CSSProperties | undefined {
  if (p >= 1) return undefined
  if (p <= 0) return { opacity: 0 }
  const r = ((1 - p) * 100).toFixed(2) + '%'
  const pad = '-12px'
  const inset =
    from === 'left' ? `inset(${pad} ${r} ${pad} ${pad})`
    : from === 'right' ? `inset(${pad} ${pad} ${pad} ${r})`
    : from === 'top' ? `inset(${pad} ${pad} ${r} ${pad})`
    : `inset(${r} ${pad} ${pad} ${pad})`
  return { clipPath: inset }
}

/** Deterministic pseudo-random numbers (mulberry32): the same picture every time. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let x = a
    x = Math.imul(x ^ (x >>> 15), x | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}
