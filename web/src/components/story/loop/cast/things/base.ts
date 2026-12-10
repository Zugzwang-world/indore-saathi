// The cast's shared measure and helpers (B14 CAST-T). One world scale for every piece that stands in the world:
// at s = 1 an adult is PERSON_H (220) units tall, the middle shot; SHOT gives the three shot sizes' s. A bin, a lamp,
// an auto drawn at the same s stand in true proportion to the person beside them. The system's pieces (chief, agents,
// tokens, lanterns...) have their own sizes, given on each. Pure: no clock, no randomness.
import { C, tf } from '../../engine/kit'
import { AGENT, BEAD, BRASS, CANE, CLAY, CLOTH, GLASS, IRON, LAMP, LIGHT, MODEL, NIGHT, PHONE, PRINT, RED, SHADOW, STEEL, TIME, WOOD, WORKWEAR, mixLab } from '../../art'

export { C, tf }

/** Joint angles and offsets by name (KIT's Pose: Record<string, number>). A missing joint is 0. */
export type Pose = Record<string, number>

/** Where a piece stands: its origin (feet or centre) and its scale. */
export interface At { x: number; y: number; s?: number; o?: number }

/** An adult's height at s = 1, in safe-area units. */
export const PERSON_H = 220
/** Units per metre at s = 1 (a 1.65 m adult is 220 units). */
export const M = PERSON_H / 1.65
/** The three shot sizes (ART.md): a person about 90, 220 and 420 units tall. */
export const SHOT = { wide: 90 / PERSON_H, middle: 1, close: 420 / PERSON_H } as const

export const rad = (d: number) => (d * Math.PI) / 180
export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
/** A rim's width in a piece's own units at scale s: ART's middle width at s 1, and never under ART's wide width on
 * the stage, so a silhouette keeps its rim at the wide shot and at 48 px (it would shrink with the piece otherwise). */
export const rimW = (s = 1, at = LIGHT.rim.middle) => Math.max(at, LIGHT.rim.wide / Math.max(0.05, s))
export const mix = (a: number, b: number, p: number) => a + (b - a) * p
/** A pose's joint, 0 when missing. */
export const j = (p: Pose | undefined, k: string, d = 0) => (p && p[k] !== undefined ? p[k] : d)

/** A circle as path data. */
export const circ = (cx: number, cy: number, r: number, ry = r) =>
  `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r} ${ry} 0 1 0 ${(2 * r).toFixed(1)} 0a${r} ${ry} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`

/** A rectangle as path data, with round corners. */
export function box(x: number, y: number, w: number, h: number, rx = 0) {
  if (!rx) return `M${x} ${y}h${w}v${h}h${-w}Z`
  const r = Math.min(rx, w / 2, h / 2)
  return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`
}

/** The end of a bone from (x, y), at angle a (degrees, 0 straight down, positive towards the facing side), length l. */
export function bone(x: number, y: number, a: number, l: number): [number, number] {
  return [x + Math.sin(rad(a)) * l, y + Math.cos(rad(a)) * l]
}

/**
 * Two-bone reach: the angles (bone's convention) that put the end of an arm or leg from (sx, sy) at (tx, ty), with the
 * middle joint on the lower side (an elbow that drops, a knee that bends forward with bend -1). Returns [a1, rel].
 */
export function reach(sx: number, sy: number, tx: number, ty: number, l1: number, l2: number, bend: 1 | -1 = 1): [number, number] {
  const dx = tx - sx, dy = ty - sy
  const D = Math.max(0.5, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.25))
  const ad = (Math.atan2(dx, dy) * 180) / Math.PI
  const c1 = Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D)))
  const c2 = Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - D * D) / (2 * l1 * l2)))
  const alpha = (Math.acos(c1) * 180) / Math.PI
  const beta = (Math.acos(c2) * 180) / Math.PI
  return [ad - bend * alpha, bend * (180 - beta)]
}

/** Ease in and out, for blends between two held states. */
export const smooth01 = (p: number) => {
  const x = clamp01(p)
  return x * x * (3 - 2 * x)
}

/** The stub palette, until ART's tokens land (loop/art/). Every colour a piece uses comes from here, by role. */
export const PAL = {
  ink: C.bezel,
  skin: ['#C98B5E', '#A86E45', '#8A5636', '#D9A177'],
  hair: '#1E1424',
  cloth: ['#E07A5F', '#3D8C95', '#F2CC8F', '#8E5BA8', '#5C7A3A', '#D35F8D'],
  metal: '#6E6480',
  metalDark: '#3E3550',
  stone: '#8A7A86',
  wood: '#7A5236',
  glass: '#FFD98A',
  dead: '#2E2640',
  ground: C.map.land,
  paper: '#FFF3E6',
  paperInk: '#2A1704',
  amber: C.accent,
  violet: C.model,
  red: '#FF4D4D',
  shadow: 'rgba(8, 4, 18, 0.45)',
  agent: C.agent,
} as const

/** Mix two colours (k 0 is a, 1 is b), in OKLab as ART asks (art/tokens.ts mixLab), never in RGB. */
export const tint = (a: string, b: string, k: number) => mixLab(a, b, clamp01(k))

/** A gradient id that is unique per drawn piece (React's useId without its colons). */
export const uid = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '')

/**
 * The look (B14 pick, 23:38: direction 1's lamp-light with direction 3's acting and vessels), by role, read from ART's
 * tokens (loop/art/tokens.ts, docs/loop2/ART.md): no colour here is not a token or a token mixed in OKLab. No ink
 * outlines: shapes are fills, lit by what is in the picture, a rim on the side that faces the key light (`rim` in the
 * world at night, `rimMachine` in the machine; a scene at another time passes TIME[t].rim) and a soft contact shadow.
 */
export const LOOK = {
  night: NIGHT,
  white: BEAD.pale[0],
  dark: IRON.shade, // a silhouette against the sky: iron, a post, a wheel
  darkLit: IRON.base,
  ironLit: IRON.lit,
  cream: C.fg,
  muted: C.muted,
  amber: LAMP.amber,
  ember: LAMP.ember,
  rose: AGENT.women_safety,
  red: RED.mark,
  violet: MODEL.glow,
  rim: TIME.night.rim,
  rimMachine: TIME.machine.rim,
  lampOn: LAMP.glass,
  lampHot: LAMP.core,
  lampOff: LAMP.dead,
  lampOffRim: LAMP.deadRim,
  /** A phone's screen: warm white, so its light on a face is the citizen's amber (ART). */
  cool: PHONE.screen,
  /** Beads: [core, body, edge], lit amber (this report moved it), lit pale violet, and a dark slot. */
  beadAmber: BEAD.amber,
  beadPale: BEAD.pale,
  beadOff: [MODEL.dim, BEAD.slot, TIME.machine.far] as const,
  brass: [BRASS.shade, BRASS.lit, BRASS.base, mixLab(BRASS.shade, NIGHT, 0.4)] as const,
  wood: [WOOD.base, mixLab(WOOD.base, WOOD.shade, 0.5), WOOD.shade] as const,
  woodLit: WOOD.lit,
  cane: [CANE.lit, CANE.base, CANE.shade] as const,
  clay: [CLAY.shade, CLAY.lit, CLAY.base, mixLab(CLAY.shade, NIGHT, 0.3)] as const,
  glass: GLASS,
  paper: C.fg,
  paperShade: CLOTH.cotton.lit,
  paperInk: C.accentInk,
  rani: CLOTH.rani.base,
  leaf: CLOTH.leaf.base,
  leafDk: CLOTH.leaf.shade,
  autoYellow: CLOTH.marigold.lit,
  autoYellowLit: BRASS.lit,
  autoYellowDk: BRASS.shade,
  steel: STEEL,
  wood3: WOOD,
  cloth: CLOTH,
  skinHand: C.accent2,
  workwear: WORKWEAR,
  print: PRINT,
  shadow: SHADOW,
  inside: TIME.machine.far, // the dark inside a vessel, a cab, a doorway
} as const
