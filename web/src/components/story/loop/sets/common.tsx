// SETS (B14): what the three sets share: the anchor and shot types, the shot sizes, depth layers, a seeded random and
// the neutral palette (engine/kit.ts's C) until ART's tokens land. Units are the safe area's (SAFE_W x SAFE_H, ground at GROUND).
import { memo, type ReactNode } from 'react'
import { C } from '../engine/kit'
import { Layer } from '../kit'

/** B14's safe area (the brief's contract for engine/kit.ts: SAFE_W 1600, SAFE_H 900, GROUND 760). The sets draw in these
 *  units whatever kit.ts says while KIT's change is in flight; once it lands the two agree. */
export const SET_W = 1600
export const SET_H = 900
export const SET_GROUND = 760

/** A spot in a set, in safe-area units. `s`: how big a person (or a thing) standing there is drawn, 1 on the set's front line. */
export interface SetAnchor { x: number; y: number; s: number }

/** A suggested camera shot (KIT's Camera `Shot` without its time): the point the view centres on and the zoom (1 = the safe area). */
export interface SetShot { x: number; y: number; zoom: number }

/** The art bible's three shot sizes: how tall a person standing at s = 1 is on screen, in safe-area units. */
export const PERSON_H = { wide: 90, middle: 220, close: 420 } as const
/** The zoom that shows a person at `s` at a shot size: a scene passes it to the Camera. */
export const zoomFor = (size: keyof typeof PERSON_H, s = 1) => PERSON_H[size] / (PERSON_H.wide * s)

/** The painted extent of every set: far past a fifth wider and taller than the safe area, so a camera may pull back to 0.5. */
export const PAINT = { x0: -1700, x1: 3300, y0: -2200, y1: 2000 } as const

/**
 * A depth layer, KIT's Layer: depth 0 at the lens (moves 1.7 times the camera), 0.5 where the action stands (1 time),
 * 1 at the horizon (0.08 times). `still`: drawn once, then only moved. `name` is for the reader of the code only.
 */
export function Depth({ depth, still, children }: { depth: number; still?: boolean; name?: string; children: ReactNode }) {
  return <Layer depth={depth} still={still}>{children}</Layer>
}

/** Memoises a static drawing by its string key: scenery that does not move is built once per key, not each frame. */
export const Still = memo(function Still({ draw }: { k: string; draw: () => ReactNode }) {
  return <>{draw()}</>
}, (a, b) => a.k === b.k)

/** A seeded random in [0, 1): the same every time (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const f1 = (v: number) => (Math.round(v * 10) / 10).toString()
export const pts = (p: [number, number][]) => p.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' ')

export type Time = 'dusk' | 'night' | 'dawn'

/**
 * The neutral palette, from engine/kit.ts's C (design/look.json), one per time of day. ART's tokens replace it after the pick;
 * every colour a set draws comes from here, so that is one edit.
 */
export function palette(time: Time) {
  const night = time === 'night', dawn = time === 'dawn'
  return {
    sky: night ? ['#08061a', '#110c24', C.bg, '#2a2046'] : dawn ? ['#1f1a3c', '#4a3d6e', '#a2809e', '#f2c79a'] : ['#120d27', '#2b1f4a', '#5c3d68', '#c47a6a'],
    star: C.fg,
    stars: night ? 1 : dawn ? 0.15 : 0.35,
    haze: night ? '#2a2046' : dawn ? '#c9a3a8' : '#7a4d6a',
    far: night ? '#1a1430' : dawn ? '#5d4d78' : '#2c2147',
    far2: night ? '#221a3c' : dawn ? '#6e5c88' : '#362a55',
    farTop: night ? '#2a2148' : dawn ? '#8a76a0' : '#453665',
    window: C.accent,
    windows: night ? 0.95 : dawn ? 0.2 : 0.7,
    clad: night ? '#3d3260' : dawn ? '#8f7fa8' : '#55457a',
    clad2: night ? '#332a52' : dawn ? '#7a6b96' : '#4a3c6c',
    roof: night ? '#4a3e6e' : dawn ? '#a493b8' : '#66568a',
    trim: night ? '#5a4c80' : dawn ? '#b9a8c9' : '#76649a',
    glass: night ? '#ffe0a8' : dawn ? '#c9b4d0' : '#f3c98f',
    glassK: night ? 1 : dawn ? 0.35 : 0.75,
    ground: night ? '#151026' : dawn ? '#4a3e60' : '#221a38',
    ground2: night ? '#1b1530' : dawn ? '#57496e' : '#2a2142',
    road: night ? '#120d22' : dawn ? '#3c3252' : '#1a1430',
    kerb: night ? '#3a3056' : dawn ? '#8a7aa0' : '#4a3d68',
    paint: night ? '#4e4470' : dawn ? '#a898bc' : '#5e5080',
    metal: night ? '#2e2648' : dawn ? '#6a5a84' : '#3a3058',
    metalHi: night ? '#5a4d7e' : dawn ? '#a493b8' : '#6e5e92',
    lamp: C.accent,
    lampK: dawn ? 0.25 : 1,
    leaf: night ? '#1d2a2a' : dawn ? '#4f6a5c' : '#263634',
    cloth: [C.kind.safety, C.accent, C.kind.water, C.kind.place, C.kind.event, C.accent2],
    brake: C.kind.emergency,
  }
}
export type Palette = ReturnType<typeof palette>
