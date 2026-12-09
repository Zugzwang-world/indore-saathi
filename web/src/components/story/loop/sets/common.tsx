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

export type Time = 'dusk' | 'night' | 'dawn'

/**
 * The look's palette for the sets (B14 pick, 23:38: direction 1, lamp-light; colours from loop/trial/d1/). One per time of
 * day. ART's tokens (loop/art/) replace these values when they land: every colour a set draws comes from here.
 */
export function palette(time: Time) {
  const night = time === 'night', dawn = time === 'dawn'
  return {
    /** The sky's ramp, top to horizon: indigo, plum, ember (dusk); deeper at night; plum to pale gold at dawn. */
    sky: night ? ['#07051A', '#120C2E', '#24184A', '#3E2352', '#6A3456'] : dawn ? ['#1C1840', '#3A2E62', '#7A4E78', '#D88A7A', '#FFD3A0'] : ['#120C2E', '#24184A', '#4A2458', '#8C3D5C', '#D2694A'],
    star: C.fg,
    stars: night ? 0.9 : dawn ? 0.12 : 0.45,
    /** Haze between layers: the horizon's own colour, thinned. */
    haze: night ? '#4A2A5A' : dawn ? '#F0A88A' : '#E07A5A',
    hazeK: night ? 0.35 : dawn ? 0.5 : 0.42,
    far: night ? '#1E1430' : dawn ? '#5A3E6A' : '#3A2048',
    far2: night ? '#251838' : dawn ? '#6A4A74' : '#43264E',
    farTop: night ? '#2E1E42' : dawn ? '#7E5A82' : '#4E2E58',
    window: '#FFC27A',
    windows: night ? 1 : dawn ? 0.25 : 0.75,
    /** The hall: glass lit from inside (its gradient top to bottom), the clad floors, the fins, the roof. */
    glass: dawn ? ['#C98A70', '#E8B08A', '#F6D2AE'] : ['#FFB45E', '#FFD69A', '#FFF0CF'],
    glassK: night ? 1 : dawn ? 0.55 : 0.92,
    clad: night ? '#2A1834' : dawn ? '#6A4A6C' : '#3A2240',
    clad2: night ? '#22142C' : dawn ? '#5A3E60' : '#2E1A36',
    finLit: night ? '#FFB45E' : dawn ? '#E8A882' : '#FFA552',
    roof: night ? '#1A1024' : dawn ? '#4A3252' : '#22142C',
    mullion: '#5A2E2A',
    rim: '#FFC27A',
    ground: night ? ['#1E1426', '#08060E'] : dawn ? ['#4A3450', '#1E1628'] : ['#2A1A30', '#0B0812'],
    ground2: night ? '#1A1222' : dawn ? '#4A3654' : '#221828',
    road: night ? ['#2A1C34', '#1A1222', '#0A0712'] : dawn ? ['#5A4262', '#3A2A46', '#1E1628'] : ['#3A2440', '#24182E', '#0E0A16'],
    kerb: night ? '#2A2032' : dawn ? '#6A5470' : '#20172A',
    kerbHi: night ? '#8A5E4A' : dawn ? '#C89A80' : '#B07A58',
    paint: '#8E7A86',
    iron: night ? '#0E0A14' : dawn ? '#2A1E30' : '#120C18',
    ironHi: '#C98A4A',
    stone: night ? '#2A1C30' : dawn ? '#6A5068' : '#3A2638',
    stoneHi: night ? '#4A3040' : dawn ? '#9A7480' : '#5E3E48',
    /** Lamps: the lantern's lit glass, its halo's three stops, and how strong lamps are at this hour. */
    lamp: '#FFD98C',
    glow: ['#FFE2A8', '#FFB547', '#E9784A'],
    lampK: dawn ? 0.35 : 1,
    deadGlass: '#2A2434',
    leaf: night ? ['#0E1E20', '#122624'] : dawn ? ['#2A3A3A', '#344644'] : ['#142A2A', '#18302E'],
    leafRim: '#8A5A3A',
    trunk: '#1A1018',
    awning: ['#E8A548', '#C8436A'],
    stallIn: '#C9763C',
    cloth: [C.kind.safety, C.accent, C.kind.water, C.kind.place, C.kind.event, C.accent2],
    brake: '#FF3B4E',
    shadow: '#05030A',
  }
}
export type Palette = ReturnType<typeof palette>
