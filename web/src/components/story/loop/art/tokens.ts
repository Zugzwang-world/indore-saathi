// B14 ART: the look's tokens for chapter 6 (docs/loop2/ART.md is the page that explains them, with pictures).
// The pick (docs/loop2/LOG.md, 23:38): direction 1, lamp-light (its rendering, light, colour, depth and camera), joined
// with direction 3's faces and acting and its five everyday vessels. Every lane draws from here and from nowhere else.
//
// The site's own tokens (design/look.json, "Dusk over Indore") stay as they are: the page round the scene is dusk violet,
// cream, amber and Nunito, and the chapter's first and last frames meet that ground with no flash. The scenes get their
// own palette, built from those tokens. Amber is still the citizen's light and what a report changed; violet is still
// the models. Colours are blended in OKLab (a Lab space), never in RGB, so a sky's middle never goes grey or muddy.
// Pure data and pure functions: no clock, no randomness. Components (Label, Grain, Sky, Rim...) are in ./parts.tsx.
import { C } from '../engine/kit'

export { C }

// ---- colour maths: OKLab (Björn Ottosson's published matrices, public domain) -------------------------------------

type Rgb = [number, number, number]
type Lab = [number, number, number]

const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
const toSrgb = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)

function hexRgb(h: string): Rgb {
  const s = h.replace('#', '')
  const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s.slice(0, 6)
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255) as Rgb
}
function rgbHex(c: Rgb): string {
  return '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase()
}
/** A hex colour in OKLab: [L 0..1, a, b]. */
export function lab(hex: string): Lab {
  const [r, g, b] = hexRgb(hex).map(toLin)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}
/** OKLab back to a hex colour (clipped into sRGB). */
export function unlab([L, A, B]: Lab): string {
  const l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3)
  const m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3)
  const s = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3)
  return rgbHex([
    toSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ])
}
const k01 = (k: number) => (k < 0 ? 0 : k > 1 ? 1 : k)
/** a to b by k, blended in OKLab. The one way to mix two colours in chapter 6. */
export function mixLab(a: string, b: string, k: number): string {
  const x = lab(a)
  const y = lab(b)
  const t = k01(k)
  return unlab([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t])
}
/** Lighter or darker by d in OKLab lightness (d -1..1), hue kept. */
export function shade(hex: string, d: number): string {
  const [L, A, B] = lab(hex)
  return unlab([Math.min(1, Math.max(0, L + d)), A, B])
}
/** A colour with an alpha, as rgba(), for strokes and fills that need one. */
export function alpha(hex: string, a: number): string {
  const [r, g, b] = hexRgb(hex).map((v) => Math.round(v * 255))
  return `rgba(${r}, ${g}, ${b}, ${k01(a)})`
}

// ---- the ground the chapter stands on ----------------------------------------------------------------------------

/** The site's ground (look.json bg). The first frame opens from it and the last frame closes into it. */
export const GROUND_SITE = C.bg
/** The deepest dark in any scene: contact shadows, the machine's corners, a label's halo. */
export const NIGHT = '#0B0818'
export const SHADOW = '#07040D'

// ---- the times of day: the colour script's skies -------------------------------------------------------------------

export type TimeOfDay = 'arrival' | 'dusk' | 'night' | 'machine' | 'late' | 'firstLight' | 'gold' | 'sunrise'

/** A sky's stops from the zenith (0) to the horizon (1). */
export type Stops = [offset: number, color: string][]

export interface Time {
  /** The sky, zenith to horizon. In the machine: the room's dark, ceiling to counter. */
  sky: Stops
  /** The haze between layers (a band laid over the far layers, fading up and down). */
  haze: string
  hazeO: number
  /** The far layer (the city's skyline, the room's far wall), drawn flat in this one colour. */
  far: string
  /** The ground at the action's feet (asphalt, the counter's wood, the map's land). */
  ground: string
  /** The rim of light on the lit side of every figure and thing. */
  rim: string
  /** What a thing in full shadow is pulled towards, and how far (see `inLight`). */
  shadowTint: string
  shadowK: number
  /** The key light: where it is (0..1 of the frame) and its colour. Always a thing in the picture. */
  key: { x: number; y: number; color: string; what: string }
  /** Stars, 0 none to 1 a clear night. */
  stars: number
}

export const TIME: Record<TimeOfDay, Time> = {
  /** The arrival: the site's own ground at the top, a dusk glow low behind the loop. */
  arrival: {
    sky: [[0, '#17112A'], [0.45, '#22193F'], [0.72, '#3E2452'], [0.9, '#7A3A5E'], [1, '#B8584E']],
    haze: '#8E7394', hazeO: 0.18, far: '#2A1D44', ground: '#17112A', rim: '#FFC27A',
    shadowTint: '#120C24', shadowK: 0.6, key: { x: 0.7, y: 0.5, color: '#FFB547', what: "the loop's travelling light" }, stars: 0.4,
  },
  /** Beat 1 opens here: 19:10 at BCC, the sun just down, an ember band behind the hall. */
  dusk: {
    sky: [[0, '#1E1640'], [0.35, '#3A2457'], [0.62, '#7A3762'], [0.82, '#C9574E'], [0.94, '#F08A4B'], [1, '#F7B26A']],
    haze: '#E07A5A', hazeO: 0.3, far: '#4A2858', ground: '#2A1C30', rim: '#FFB27A',
    shadowTint: '#2A1840', shadowK: 0.55, key: { x: 0.72, y: 0.55, color: '#FFB45E', what: "the hall's lit glass and the low sky" }, stars: 0.15,
  },
  /** Beat 1's end, 22:05: night, the horizon only the city's ember glow, every lamp a warm pool. */
  night: {
    sky: [[0, '#120C2E'], [0.4, '#24184A'], [0.7, '#4A2458'], [0.88, '#8C3D5C'], [1, '#B85A48']],
    haze: '#8C3D5C', hazeO: 0.22, far: '#3A2048', ground: '#1A1226', rim: '#FFC27A',
    shadowTint: '#140C26', shadowK: 0.68, key: { x: 0.7, y: 0.52, color: '#FFD98A', what: 'the lamps and the hall' }, stars: 0.8,
  },
  /** Beats 2 to 4: inside the machine, under 15% brightness, lit only by what is in it (beads, glass, trees, lanterns). */
  machine: {
    // 03:50, the chapter pass: warm neutral blacks (STAGE.machine), not indigo, so the room's walls stop reading
    // grey-purple where SETS mixes them with the wooden floor (2.1 to 4.3). Was #0B0818, #120D24, #1A1230, #22183A.
    sky: [[0, '#0C0A10'], [0.5, '#141017'], [0.85, '#1C151A'], [1, '#241A1E']],
    haze: '#3A2E34', hazeO: 0.18, far: '#15101A', ground: '#2E1C14', rim: '#D9CCFF',
    shadowTint: '#0C0A10', shadowK: 0.8, key: { x: 0.5, y: 0.2, color: '#FFD27A', what: 'one hanging lantern; then what is lit in the room' }, stars: 0,
  },
  /**
   * Beat 5: late night over the city, cold and deep, so the forecast (the models' violet-white light) falls on it
   * clearly, and the amber of what a report changed stands out on it.
   */
  late: {
    sky: [[0, '#0A0820'], [0.45, '#151036'], [0.8, '#22184A'], [1, '#3A2A5E']],
    haze: '#3A2A5E', hazeO: 0.2, far: '#1E1638', ground: '#1D1633', rim: '#B8C4FF',
    shadowTint: '#0C0A22', shadowK: 0.72, key: { x: 0.5, y: 0.6, color: '#FFB45E', what: 'the forecast falling as warm pools on the night city' }, stars: 0.9,
  },
  /** Beat 6, steps 1 and 2: the blue hour before dawn. No gold yet. */
  firstLight: {
    // Round 4 (02:03): blue, not violet, so beat 6 opens cool and warms to gold (no violet haze in the middle).
    sky: [[0, '#0C1430'], [0.45, '#1C2C58'], [0.75, '#3E4A78'], [0.92, '#8A7088'], [1, '#C98C86']],
    haze: '#8A96B8', hazeO: 0.22, far: '#283256', ground: '#20253A', rim: '#F2C9B0',
    shadowTint: '#22204A', shadowK: 0.5, key: { x: 0.5, y: 0.85, color: '#F2C9B0', what: 'the sky low in the east' }, stars: 0.3,
  },
  /** Beat 6, step 3 only: first light at BCC for the next summit. The gold the chapter held back. */
  gold: {
    // 00:40: darker and the bright band narrower, so BCC at gold sits near panel 14 (about 0.30 mean, was 0.37).
    sky: [[0, '#1C1A46'], [0.45, '#463C6C'], [0.72, '#8A5E7E'], [0.88, '#D68C6E'], [1, '#F4BE82']],
    haze: '#E6AC8E', hazeO: 0.22, far: '#46395E', ground: '#2A2236', rim: '#FFD99A',
    shadowTint: '#3A2A50', shadowK: 0.4, key: { x: 0.25, y: 0.82, color: '#FFD99A', what: 'the sun about to rise behind the city' }, stars: 0,
  },
  /** The closing page: sunrise low on the page; its top is the site's ground, so it closes with no flash. */
  sunrise: {
    sky: [[0, '#17112A'], [0.4, '#2A1E4A'], [0.68, '#6A3E6A'], [0.86, '#D9785A'], [0.95, '#FFC27A'], [1, '#FFE2A8']],
    haze: '#FFC9A0', hazeO: 0.3, far: '#3E2A50', ground: '#17112A', rim: '#FFD99A',
    shadowTint: '#3A2A50', shadowK: 0.35, key: { x: 0.5, y: 0.92, color: '#FFE2A8', what: 'the sun on the horizon' }, stars: 0,
  },
}

/** SETS' three BCC times, mapped to the colour script's skies. */
export const SET_TIME: Record<'dusk' | 'night' | 'dawn', TimeOfDay> = { dusk: 'dusk', night: 'night', dawn: 'gold' }

/** A sky's colour at offset u (0 zenith, 1 horizon). */
export function stopAt(stops: Stops, u: number): string {
  const x = k01(u)
  for (let i = 1; i < stops.length; i++) {
    if (x <= stops[i][0]) {
      const [o0, c0] = stops[i - 1]
      const [o1, c1] = stops[i]
      return mixLab(c0, c1, o1 === o0 ? 1 : (x - o0) / (o1 - o0))
    }
  }
  return stops[stops.length - 1][1]
}
const OFFS = [0, 0.15, 0.3, 0.45, 0.6, 0.72, 0.82, 0.9, 0.96, 1]
/** The sky between two times, by k (0 = a, 1 = b), blended in OKLab at ten fixed offsets. */
export function skyBetween(a: TimeOfDay, b: TimeOfDay, k: number): Stops {
  return OFFS.map((o) => [o, mixLab(stopAt(TIME[a].sky, o), stopAt(TIME[b].sky, o), k)] as [number, string])
}
/** Any one-colour field of two times (haze, far, ground, rim, shadowTint), blended. */
export function timeBetween(a: TimeOfDay, b: TimeOfDay, k: number, field: 'haze' | 'far' | 'ground' | 'rim' | 'shadowTint'): string {
  return mixLab(TIME[a][field], TIME[b][field], k)
}
/**
 * A base colour as it reads in this time's light: k = 1 fully in the key light (the base itself), k = 0 in full shadow
 * (pulled towards the time's shadow tint). A figure is drawn in `inLight(base, time, 0.35)` and its lit side gets the rim.
 */
export function inLight(base: string, time: TimeOfDay, k: number): string {
  const T = TIME[time]
  return mixLab(base, T.shadowTint, T.shadowK * (1 - k01(k)))
}

// ---- light ---------------------------------------------------------------------------------------------------------

/** The lamps' ambers: an old-city lantern from its hot heart to its ember edge. A dead lamp is cold glass. */
export const LAMP = {
  core: '#FFF6DC',
  glass: '#FFD98A',
  amber: '#FFB547',
  warm: '#FFC27A',
  ember: '#E9784A',
  /** The pool on the ground under a lamp. */
  pool: '#FFB45E',
  /** A lamp that is off: dark glass that still catches a little rim. */
  dead: '#262A44',
  deadRim: '#5A5878',
  /** The hall's lit glass, top to bottom. */
  hall: ['#FFB45E', '#FFD69A', '#FFF0CF'] as const,
}
/** A phone: warm white, so its light on a face is the citizen's amber, not blue. */
export const PHONE = { screen: '#FFE7B8', onFace: '#FFD9A8', body: '#120E18', edge: '#3A3444' }

/** The red that marks a piece of a report before it lifts (the founder said red). Never used for anything else. */
export const RED = { mark: '#FF3B4E', glow: '#FF5A6A', soft: '#FFD0D4' }

/** Violet is the models: trees of light, lanterns, their glow. */
export const MODEL = { core: '#F0E8FF', glow: '#B89CFF', deep: '#6A4FC8', glass: '#8E78D8', dim: '#3A2E66' }

/** Information is light: beads. `pale` a signal as it is; `amber` one this report moved. Gradients: inner, middle, edge. */
export const BEAD = {
  pale: ['#FFFFFF', '#E6DCFF', '#8E78D8'] as const,
  amber: ['#FFFBEF', '#FFD27A', '#E07A2A'] as const,
  /** An empty place for a bead (a vessel's floor, a row's slot). */
  slot: '#2A2148',
}

/**
 * The recipe for light (ART.md, "Light"). Sizes are units of the safe area (1600 x 900; 1 unit is about 0.64 px at
 * 1280x720 and 1.2 px at 1920x1080).
 */
export const LIGHT = {
  /** The rim: on the side of a figure that faces the key light. Width by shot size; opacity; its colour is TIME[t].rim. */
  rim: { wide: 1.5, middle: 2.5, close: 4, o: 0.85 },
  /** KIT's Lights (bloom): one a scene, last in the Camera. 'add' for scenes with lamps and sparks, 'screen' for the machine. */
  bloom: { blur: 12, strength: 0.9, world: 'add' as const, machine: 'screen' as const },
  /** KIT's Glow: r is in units, k how lit (0..1). How much each kind of source glows. */
  glow: {
    lampPool: { r: (lampH: number) => lampH * 1.6, k: 0.55, squash: 0.28 },
    lampHead: { r: (lampH: number) => lampH * 0.35, k: 0.7 },
    hallWindow: { r: 140, k: 0.35 },
    phone: { r: 60, k: 0.6 },
    spark: { r: 18, k: 0.9 },
    bead: { r: 14, k: 0.5 },
    lantern: { r: 70, k: 0.6 },
    /** The forecast: warm pools on the night city (LAMP.core at the heart, LAMP.pool round it), the lead's call at 02:03. */
    forecast: { r: 120, k: 0.7, core: '#FFF6DC', color: '#FFB45E' },
  },
  /** KIT's Shadow under every foot and every thing that stands: w = 0.4 x the figure's height; colour SHADOW. */
  contact: { w: 0.4, color: SHADOW, o: 0.42 },
  /** Staging by light (STUDY.md move 5): before the lead moves, the rest dims to this and comes back after it settles. */
  stage: { dim: 0.6, desat: 0.7, inMs: 300, backMs: 400 },
  /** A lamp warms up to 110% and settles at 100% over 600 ms (KIT's warmUp). */
  warm: { over: 1.1, ms: 600 },
}

// ---- the world's materials -----------------------------------------------------------------------------------------

/** Three tones a material: lit (in the key light), base, shade (away from it). Draw the base; add the lit side and rim. */
export interface Tone { lit: string; base: string; shade: string }

export const FOLIAGE: Tone & { deep: string; lampRim: string } = {
  lit: '#2F5A46', base: '#1F3B30', shade: '#14261F', deep: '#0E1A16', lampRim: '#C9A35A',
}

/** Five skin tones, light to deep. Every crowd mixes them; a named person keeps hers. */
export const SKIN: Tone[] = [
  { lit: '#F4C9A0', base: '#D9A27A', shade: '#8A5A4A' },
  { lit: '#E8B488', base: '#C28660', shade: '#74483E' },
  { lit: '#D9A070', base: '#A86E48', shade: '#5E3A34' },
  { lit: '#C08458', base: '#8A5636', shade: '#4A2C2A' },
  { lit: '#A06A44', base: '#6E4128', shade: '#3A2220' },
]

/** The face's parts (ART.md, "Faces"). */
export const FACE = {
  hair: '#140D19', hairSheen: '#3B2C48', brow: '#140D19',
  white: '#FFF8EC', iris: '#3A1E12', pupil: '#1A0F12', catch: '#FFFFFF',
  lid: '#140D19', mouth: '#5A1A24', lips: '#9A3E4A', cheek: '#E36F7E',
  gold: '#E0B060', goldLit: '#FFF1C8',
}

/** Cloth in the look's kind colours (look.json kind), dyed deep for the night, with a lit tone for the side in the light. */
function cloth(kind: string): Tone {
  return { lit: kind, base: mixLab(kind, C.bg, 0.38), shade: mixLab(kind, NIGHT, 0.66) }
}
export const CLOTH = {
  marigold: cloth(C.kind.garbage),
  rose: cloth(C.kind.safety),
  sky: cloth(C.kind.water),
  slate: cloth(C.kind.road),
  violet: cloth(C.kind.crowd),
  rani: cloth(C.kind.event),
  leaf: cloth(C.kind.place),
  red: cloth(C.kind.emergency),
  /** Everyday neutrals: white cotton, indigo, khaki, maroon. */
  cotton: { lit: '#F4ECDD', base: '#C9BFAE', shade: '#5E5666' } as Tone,
  indigo: { lit: '#5A6AC0', base: '#2E3A7A', shade: '#161A3A' } as Tone,
  khaki: { lit: '#C9B07A', base: '#9A8458', shade: '#4A3E2E' } as Tone,
  maroon: { lit: '#B04A5A', base: '#7A2E3A', shade: '#3A1620' } as Tone,
} satisfies Record<string, Tone>

/** Block print for borders and dupattas (amber diamonds on rose). */
export const PRINT = { ground: '#9C3E5C', motif: '#E8A548', dot: '#5A1E36' }

export const STONE: Tone = { lit: '#D9B48A', base: '#A8825E', shade: '#4E3A3A' }
export const IRON: Tone = { lit: '#5A5068', base: '#2B2438', shade: '#140F1C' }
export const BRASS: Tone = { lit: '#F2C877', base: '#C8943E', shade: '#5E431E' }
export const STEEL: Tone = { lit: '#B8C0D0', base: '#6A7088', shade: '#2A2A3A' }
export const WOOD: Tone = { lit: '#B07A48', base: '#7A4826', shade: '#3A1F10' }
export const CLAY: Tone = { lit: '#E07A4A', base: '#C4542C', shade: '#6E2A16' }
export const CANE: Tone = { lit: '#E9B868', base: '#C48A3E', shade: '#6A4420' }
/** Glass: lit from inside (a window, a lantern) or dark (a pane at night), and a clear vessel's fill and highlight. */
export const GLASS = {
  litIn: '#FFE0A8', litBase: '#FFB45E',
  dark: '#2A3550', reflect: '#8FA8C9',
  clear: '#C9D8F0', clearO: 0.16, edge: '#E6EEFF',
}
/** The road and the hall. */
export const ROAD = { asphalt: '#1E1628', pool: '#4A3A4A', marking: '#C9B8A8', kerb: '#3A2E40', pavement: '#2A2030' }
export const HALL = { wall: '#3A2A40', roof: '#22142C', roofEdge: '#2E1A36', mullion: '#5A2E2A' }

// ---- the machine's five vessels (direction 3's, drawn in direction 1's light) -------------------------------------

export type BucketId = 'recent' | 'time' | 'calendar' | 'weather' | 'now'
/** Each bucket is a different everyday vessel. Tokens in it are beads of light. */
export const VESSEL: Record<BucketId, { vessel: string; tone: Tone }> = {
  recent: { vessel: 'a woven basket', tone: CANE },
  time: { vessel: 'a brass lota with a clock', tone: BRASS },
  calendar: { vessel: 'a wooden box with a tear-off calendar', tone: WOOD },
  weather: { vessel: 'a clay pot with a painted sun', tone: CLAY },
  now: { vessel: 'a glass jar with a small skyline', tone: { lit: GLASS.edge, base: GLASS.clear, shade: GLASS.dark } },
}
/** The door for what comes from the city: direction 1's scalloped arch, in brass, the night city seen through it. */
export const ARCH = { frame: BRASS, rim: '#FFD27A', through: 'late' as TimeOfDay }

// ---- the agents: their colours, their reports' sparks, their crews' uniforms ---------------------------------------

export type AgentId = keyof typeof C.agent
/** Each agent's own colour (web/content/agents.json, read only, as engine/kit.ts copies it). */
export const AGENT: Record<AgentId, string> = { ...C.agent }
/** The chief's own colour (agents.json chief.color). */
export const CHIEF = '#7ED8B2'

/** A report is a spark in its agent's colour, with a white-hot core. It keeps that colour for the whole chapter. */
export function spark(agent: AgentId): { core: string; color: string; halo: string } {
  return { core: '#FFFFFF', color: AGENT[agent], halo: mixLab(AGENT[agent], NIGHT, 0.4) }
}
/** The three sample reports' lights, in the story's order. */
export const REPORT_LIGHT = { garbage: AGENT.sanitation, traffic: AGENT.traffic, dark: AGENT.women_safety } as const

/** Workwear under every crew's vest: one deep indigo for all crews, so the vest is what tells them apart. */
export const WORKWEAR: Tone = { lit: '#4A4A7A', base: '#2A2A4E', shade: '#14142A' }

/**
 * A crew's uniform (as CAST-T drew it, kept): workwear in one deep indigo, a hi-vis vest in the agent's own colour with
 * two cream reflective bands, a cap or helmet in the agent's colour a little deeper. Light it like everything else
 * (`inLight(vest.base, time, k)`), so at night a vest reads as its agent and never outshines a lamp.
 */
export function uniform(agent: AgentId): { vest: Tone; reflect: string; cloth: Tone; cap: string; band: string } {
  const a = AGENT[agent]
  return {
    vest: { lit: mixLab(a, '#FFFFFF', 0.18), base: a, shade: mixLab(a, NIGHT, 0.55) },
    reflect: '#FFF3E6',
    cloth: WORKWEAR,
    cap: mixLab(a, C.bg, 0.22),
    band: a,
  }
}

// ---- people: the shot sizes and the proportions ---------------------------------------------------------------------

/** A person's height in units, by shot size. A person is the same height in every shot of one size. */
export const SHOT_H = { wide: 90, middle: 220, close: 420 } as const
export type ShotSize = keyof typeof SHOT_H
/**
 * The head (chin to crown, hair included) as a share of the whole height: about 1 to 3.2, larger than life, so a face
 * acts at every size (CAST-P's and CAST-T's people as drawn, kept; 23:53).
 */
export const HEAD = 0.31
/** What a face carries at each shot size (ART.md, "Faces"). */
export const FACE_LOD: Record<ShotSize, string> = {
  wide: 'eyes as dark ovals with a catchlight, brows, a mouth line; no nose',
  middle: 'eyes with whites and pupils, lids, brows, a nose line, a mouth that opens',
  close: 'all of middle, plus irises, catchlights, cheeks, ears and earrings, lips',
}

// ---- labels ---------------------------------------------------------------------------------------------------------

/**
 * The one label style. Nunito, cream or amber on a dark ground, sentence case, at most four words for a name (a line
 * appendix A gives may be longer), at least 30 units tall, a leader line when it does not touch its thing, a soft halo
 * behind, never a box, no arrows or "A · B" strings in the text. `Label` in ./parts.tsx draws it.
 */
export const LABEL = {
  font: "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif",
  weight: 800,
  min: 30,
  size: { name: 34, line: 30, big: 44, title: 56 },
  cream: '#FFF3E6',
  amber: '#FFB547',
  /** The halo: two strokes of the night colour behind the text, no filter. */
  halo: { color: NIGHT, wide: 0.55, wideO: 0.28, narrow: 0.22, narrowO: 0.6 },
  /** The leader: a hairline from the label to its thing, ending in a small dot on the thing. */
  leader: { width: 2, o: 0.6, dot: 3.5, gap: 10 },
  maxWords: 4,
}

// ---- texture -------------------------------------------------------------------------------------------------------

/**
 * The grain: one recipe. A 256 px tile of fine monochrome noise (web/public/loop/grain.png, rendered once from an SVG
 * fractal noise with stitched tiles), laid over the whole stage once as a still layer with `overlay` at 0.08.
 */
export const GRAIN = { url: '/loop/grain.png', tile: 200, blend: 'overlay' as const, o: 0.08 }

/** The edge where the scene meets the page: the frame's last 8% falls to the site's ground (full on the first and last frames). */
export const EDGE = { color: GROUND_SITE, from: 0.72, o: 0.35, full: 1 }

// ---- chapter colour, round 4 (02:03): night stages, lit edges --------------------------------------------------------

/**
 * The dark a screen sits on, chosen for its moment: neutral or cool, never a violet wash. `machine` is the room's warm
 * neutral black over the counter's wood (beats 2 to 4, step 1); `grove` a cooler black with the window's moonlight
 * behind (beat 4, steps 2 and 3); `city` the night city seen from above (beat 5, step 1).
 */
export const STAGE = {
  machine: { bg: '#110D12', wall: '#1A1418', floor: '#2A1A14', far: '#0C0A10' },
  grove: { bg: '#0E0F16', wall: '#151722', floor: '#221A16', far: '#0A0B12' },
  city: { bg: '#0D111C', block: '#1A2030', road: '#242A3A', river: '#16304A', far: '#0A0D16' },
} as const
export type StageId = keyof typeof STAGE
/** The moon through the far window: the cool rim on the side away from the key (beat 4, beat 5 step 1). */
export const MOON = '#B8C4FF'
/** The edge a form catches from a light: its base pushed towards the light's colour (k 0..1). */
export function litEdge(light: string, base: string, k = 0.7): string {
  return mixLab(base, light, k)
}
/**
 * A screen's colour in one call: its stage (background values), its key light, its one warm accent and its rim. The
 * key's pool on the floor is `pool`; `edge(base)` gives a form's lit edge in the key's light.
 */
export function nightStage(stage: StageId, key: string, accent: string, rim: string = MOON) {
  const S = STAGE[stage]
  return { ...S, key, accent, rim, pool: alpha(key, 0.22), edge: (b: string, k = 0.7) => litEdge(key, b, k) }
}
