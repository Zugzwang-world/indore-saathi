// The loop's small kit (B13, docs/briefs/B13-the-loop.md), copied from Fanproof's scenes (Zugzwang-world/make-it-count,
// web/src/site/scenes/kit.ts and common.tsx at 011b2de): the look's colours (design/look.json, "Dusk over Indore"), the
// stage's safe area, and motion as a pure function of t. These eases never pass 1; the overshooting ones (spring, settle,
// back) are B14's, in loop/kit/ (C38 withdrew "no bounce"). The same every time it plays.
import { clamp01, ease, lerp, seeded } from './motion'

export { clamp01, ease, lerp, seeded }

/** design/look.json colours, by token name. No new colours: the cast draws with these. */
export const C = {
  bg: '#17112A',
  surface: '#241B3B',
  glass: 'rgba(28, 20, 48, 0.76)',
  fg: '#FFF3E6',
  muted: '#CDBFD3',
  line: 'rgba(255, 236, 220, 0.14)',
  haze: '#8E7394',
  ring: '#C9AEDC',
  /** Amber: the citizen's light (a phone's screen, the live report, what his report changed, a lit lamp). */
  accent: '#FFB547',
  accentInk: '#2A1704',
  accent2: '#E8C7A0',
  chatBg: '#1B1430',
  bubbleCitizen: '#4A3968',
  bubbleSaathi: '#2A2142',
  bezel: '#0D0919',
  /** Violet, story.css's --s-model (= kind.crowd): the models (trees, seals, halos, the meter). */
  model: '#B89CFF',
  /** Grey: the simple rule. */
  rule: '#A9B6CC',
  kind: {
    garbage: '#FFB547',
    safety: '#FF7B8C',
    water: '#5EC4F2',
    road: '#A9B6CC',
    crowd: '#B89CFF',
    event: '#F58BD0',
    place: '#7ED8B2',
    emergency: '#FF5A47',
  },
  /** The map's tones: everything that waits. */
  map: {
    land: '#1D1633',
    land2: '#211938',
    water: '#110C21',
    park: '#1F1B37',
    building: '#2A2142',
    minor: '#35294E',
    major: '#5E4870',
    lit: '#7E5F78',
    rail: '#3B3054',
    label: '#B4A3C4',
    labelDim: '#7A6A92',
  },
  /** Each agent's own colour (web/content/agents.json): it stays on its icon. */
  agent: {
    sanitation: '#FFB547',
    women_safety: '#FF7B8C',
    traffic: '#B89CFF',
    emergency: '#FF5A47',
    roads: '#A9B6CC',
    water: '#5EC4F2',
    streetlights: '#F2E27A',
    event_ops: '#F58BD0',
  },
} as const

export const FONT_DISPLAY = "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"
export const FONT_TEXT = "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"

/**
 * The stage: every step keeps its action inside this 1600 x 900 safe area, with the ground line at 760; the view extends
 * it to fill the box (B14: the stage is the whole width now, so it was 1200 x 900 with the ground at 720).
 */
export const SAFE_W = 1600
export const SAFE_H = 900
export const GROUND = 760

export interface View {
  x: number
  y: number
  w: number
  h: number
  /** Phone width (under 700 px): the chapter shows the posters' list instead of the stage. */
  narrow: boolean
}

/** The viewBox that covers a w x h px box and always shows the whole safe area. */
export function viewFor(w: number, h: number): View {
  const narrow = w < 700
  if (w <= 0 || h <= 0) return { x: 0, y: 0, w: SAFE_W, h: SAFE_H, narrow }
  const a = w / h
  const sa = SAFE_W / SAFE_H
  if (a >= sa) {
    const vw = SAFE_H * a
    return { x: -(vw - SAFE_W) / 2, y: 0, w: vw, h: SAFE_H, narrow }
  }
  const vh = SAFE_W / a
  return { x: 0, y: -(vh - SAFE_H) / 2, w: SAFE_W, h: vh, narrow }
}

/** Eased progress of a phase that starts at `start` ms and lasts `dur` ms. */
export function ph(t: number, start: number, dur: number): number {
  if (dur <= 0) return t >= start ? 1 : 0
  return ease(clamp01((t - start) / dur))
}

/** Linear progress (for walking and counting at an even pace). */
export function lin(t: number, start: number, dur: number): number {
  if (dur <= 0) return t >= start ? 1 : 0
  return clamp01((t - start) / dur)
}

/** Smooth in-and-out (for travel that starts and stops gently). */
export function smooth(t: number, start: number, dur: number): number {
  const x = lin(t, start, dur)
  return x * x * (3 - 2 * x)
}

/** Visible from `start`, fading in over `inMs`, and out again at `end` over `outMs` (end = Infinity: stays). */
export function shown(t: number, start: number, inMs = 400, end = Infinity, outMs = 400): number {
  return Math.min(ph(t, start, inMs), 1 - ph(t, end, outMs))
}

/** A walking phase in radians: steps per second while moving, still otherwise. */
export function stride(t: number, start: number, dur: number, stepsPerSec = 2.2): number | undefined {
  if (t < start || t > start + dur) return undefined
  return ((t - start) / 1000) * stepsPerSec * Math.PI
}

export const tf = (x: number, y: number, s = 1, r = 0, flip = false) =>
  `translate(${x.toFixed(1)} ${y.toFixed(1)})${r ? ` rotate(${r.toFixed(2)})` : ''}${s !== 1 || flip ? ` scale(${(flip ? -s : s).toFixed(4)} ${s.toFixed(4)})` : ''}`

/** Calm moves between held positions: [ms, value] keys, eased between neighbours. */
export function keys(t: number, k: [number, number][]): number {
  if (t <= k[0][0]) return k[0][1]
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], smooth(t, k[i - 1][0], k[i][0] - k[i - 1][0]))
  return k[k.length - 1][1]
}

/** How close the camera stands. The safe area is already sized to the stage, so 1 (the phone gets the posters' list). */
export const zoom = (v: View) => (v.narrow ? 1 : 1)

/**
 * The camera: the ground line stays still; it looks at `x` and pushes in a few percent over the beat, calmly
 * (rule 6: one slow push, or one pan; no cut inside a beat).
 */
export function cam(t: number, v: View, dur: number, x = SAFE_W / 2, push = 0.03): string {
  const z = zoom(v) * (1 + push * lin(t, 0, dur))
  return `translate(${SAFE_W / 2} ${GROUND}) scale(${z.toFixed(4)}) translate(${(-x).toFixed(1)} ${-GROUND})`
}

/**
 * New for B13: a point on an arc, for things that fly (rule 5). From `from` to `to` over `dur` ms from `start`, eased,
 * along a curve lifted `lift` units above the higher end (default: a third of the distance). Before: `from`; after: `to`.
 */
export function arc(t: number, start: number, dur: number, from: [number, number], to: [number, number], lift?: number): [number, number] {
  const p = ph(t, start, dur)
  const [x0, y0] = from
  const [x1, y1] = to
  const l = lift ?? Math.hypot(x1 - x0, y1 - y0) / 3
  const cx = (x0 + x1) / 2
  const cy = Math.min(y0, y1) - l
  const u = 1 - p
  return [u * u * x0 + 2 * u * p * cx + p * p * x1, u * u * y0 + 2 * u * p * cy + p * p * y1]
}

/**
 * Beat 6 (B13 ENGINE, the lead's call at 18:47): beat 6 draws its own loop, with its ring's centre at (x, y) and radius
 * `ring` (safe-area units; scenes/b6-ninety.tsx reads it from here, so this is the one place it is set). The stage hides its dial in beat 6: on the move from beat 5
 * the docked dial glides to this place during the cross-fade (its box d units across, so its ring lands on the beat's),
 * then hands over. Keep the two in step.
 */
export const DIAL6 = { x: 600, y: 420, ring: 105, d: (105 / 0.7) * 2 }
