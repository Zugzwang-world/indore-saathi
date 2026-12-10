// SETS (B14): what the three sets share: the anchor and shot types, the shot sizes, depth layers, a seeded random, the
// times of day and the palette from ART's tokens (loop/art/). Units are the safe area's (1600 x 900, ground at 760).
import { memo, type ReactNode } from 'react'
import { CLOTH, FOLIAGE, HALL, IRON, LAMP, ROAD, SET_TIME, SHADOW, STONE, TIME, WOOD, inLight, mixLab, shade, skyBetween, type TimeOfDay } from '../art'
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
export const SET_PERSON_H = { wide: 90, middle: 220, close: 420 } as const
/** The scale to give CAST's people (220 tall at s 1) standing at a set's anchor, so they are 90 tall in the wide shot there. */
export const castS = (a: SetAnchor) => Math.round(((a.s * SET_PERSON_H.wide) / 220) * 10000) / 10000
/** The zoom that shows a person at `s` at a shot size: a scene passes it to the Camera. */
export const zoomFor = (size: keyof typeof SET_PERSON_H, s = 1) => SET_PERSON_H[size] / (SET_PERSON_H.wide * s)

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

/** A set's time of day: one of ART's (TIME's keys) or SETS' three names for BCC (dawn is ART's `gold`). */
export type Time = 'dusk' | 'night' | 'dawn' | TimeOfDay
/** TIME's order (ART's colour script): arrival, dusk, night, machine, late, firstLight, gold, sunrise. */
export const TIME_ORDER = Object.keys(TIME) as TimeOfDay[]
/** Each time's place on one number in TIME's order (dusk 1, night 2, ... gold 6), for a set's `hour`: dusk into night is 1 to 2. */
export const SET_HOURS = Object.fromEntries(TIME_ORDER.map((t, i) => [t, i])) as Record<TimeOfDay, number>
export const todOf = (t: Time): TimeOfDay => (t === 'dawn' ? SET_TIME.dawn : t)
/** An hour (a number in TIME's order) as the two key times either side and how far between them. */
export function hourOf(time: Time | undefined, hour: number | undefined) {
  const n = TIME_ORDER.length - 1
  const h = Math.max(0, Math.min(n, hour ?? SET_HOURS[todOf(time ?? 'dusk')]))
  const i = Math.min(n - 1, Math.floor(h))
  return { a: TIME_ORDER[i], b: TIME_ORDER[i + 1], f: Math.round((h - i) * 64) / 64 }
}

/** How lit the lamps are at each time (the sun takes over at gold and sunrise). */
const LAMP_K: Record<TimeOfDay, number> = { arrival: 1, dusk: 1, night: 1, machine: 1, late: 1, firstLight: 0.75, gold: 0.4, sunrise: 0.25 }

/**
 * The sets' palette at a time of day, from ART's tokens (loop/art/, docs/loop2/ART.md): the sky from TIME, materials
 * (stone, iron, wood, foliage, the hall, the road) in that time's light (inLight), lamps from LAMP. Blends in OKLab.
 */
export function palette(time: Time) {
  const tod = todOf(time)
  const T = TIME[tod]
  const lampK = LAMP_K[tod]
  // The sun's times (gold, sunrise): the haze thins and the far city keeps three values (shade, body, roofs lit by the sun).
  const day = tod === 'gold' || tod === 'sunrise'
  const L = (c: string, k: number) => inLight(c, tod, k)
  return {
    tod,
    /** The sky, zenith to horizon (ART's stops). */
    sky: T.sky,
    star: '#FFF3E6',
    stars: T.stars,
    /** The key light (a thing in the picture) and how much of the sun is up: 1 at gold and sunrise. */
    key: T.key,
    sun: tod === 'gold' || tod === 'sunrise' ? 1 : tod === 'firstLight' ? 0.35 : 0,
    haze: T.haze,
    hazeK: T.hazeO * (day ? 0.4 : 1),
    far: day ? shade(T.far, -0.03) : T.far,
    far2: day ? mixLab(T.far, T.ground, 0.25) : mixLab(T.far, T.haze, 0.18),
    farTop: day ? mixLab(T.far, T.haze, 0.06) : mixLab(T.far, T.haze, 0.32),
    window: LAMP.warm,
    windows: tod === 'gold' ? 0.12 : tod === 'sunrise' ? 0 : lampK,
    /** The hall: glass lit from inside (top to bottom), clad floors, roof, mullions. */
    glass: LAMP.hall,
    glassK: tod === 'gold' || tod === 'sunrise' ? 0.55 : 0.5 + 0.5 * lampK,
    clad: L(HALL.wall, 0.5),
    clad2: L(HALL.roofEdge, 0.45),
    finLit: LAMP.pool,
    roof: L(HALL.roof, 0.4),
    mullion: HALL.mullion,
    rim: T.rim,
    ground: [T.ground, shade(T.ground, -0.06)],
    ground2: L(ROAD.pavement, 0.4),
    road: [L(ROAD.pool, 0.55), L(ROAD.asphalt, 0.6), shade(L(ROAD.asphalt, 0.4), -0.04)],
    kerb: L(ROAD.kerb, 0.5),
    kerbHi: mixLab(STONE.lit, T.rim, 0.4),
    paint: ROAD.marking,
    iron: L(IRON.base, 0.3),
    ironHi: T.rim,
    stone: L(STONE.base, 0.22),
    stoneHi: L(STONE.lit, 0.4),
    /** Lamps: the lantern's lit glass, its halo's three stops, how strong lamps are at this hour; a dead lamp's glass. */
    lamp: LAMP.glass,
    glow: [LAMP.core, LAMP.amber, LAMP.ember],
    lampK,
    deadGlass: LAMP.dead,
    leaf: [L(FOLIAGE.base, 0.45), L(FOLIAGE.shade, 0.45)],
    leafRim: FOLIAGE.lampRim,
    trunk: L(WOOD.shade, 0.3),
    awning: [CLOTH.marigold.base, CLOTH.rose.base],
    stallIn: mixLab(LAMP.pool, WOOD.base, 0.5),
    cloth: [CLOTH.rose, CLOTH.marigold, CLOTH.sky, CLOTH.leaf, CLOTH.rani, CLOTH.cotton, CLOTH.indigo, CLOTH.maroon].map((c) => L(c.base, 0.35)),
    /** The jam's tail lights: ember, not the red pen (ART: red marks a report and nothing else). */
    brake: mixLab(LAMP.ember, CLOTH.maroon.lit, 0.35),
    shadow: SHADOW,
  }
}
export type Palette = ReturnType<typeof palette>

/** How far the sun leads, 0..1 (0 up to first light, 1 at gold and sunrise): rims turn to its side, low in the east, on the left of the picture. */
export const sunK = (p: Palette) => Math.max(0, Math.min(1, (p.sun - 0.35) / 0.65))

/** Two key times' palettes blended in OKLab (ART's rule): colours with mixLab, numbers linearly, the sky with skyBetween. */
export function blendPalette(a: Palette, b: Palette, f: number): Palette {
  if (f <= 0 || a.tod === b.tod) return a
  if (f >= 1) return b
  const mix = (x: unknown, y: unknown): unknown => {
    if (typeof x === 'string' && typeof y === 'string') return x[0] === '#' && y[0] === '#' && x.length === 7 && y.length === 7 ? mixLab(x, y, f) : f < 0.5 ? x : y
    if (typeof x === 'number' && typeof y === 'number') return x + (y - x) * f
    if (Array.isArray(x) && Array.isArray(y)) return x.map((v, i) => mix(v, y[i]))
    if (x && y && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, mix(v, (y as Record<string, unknown>)[k])]))
    return x
  }
  return { ...(mix(a, b) as Palette), tod: a.tod, sky: skyBetween(a.tod, b.tod, f) }
}
