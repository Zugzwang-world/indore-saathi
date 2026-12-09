// How the cast is painted (B13 CAST). Every piece is geometry with roles (cloth, skin, stone, ...); a Paint turns a role
// into fills and strokes. One drawing, so the style trial can show the same frame three ways and the chosen style is
// one object. Only the look's colours (engine/kit.ts C). Glows are gradients, never filters.
import type { ReactElement, SVGProps } from 'react'
import { C } from '../engine/kit'

export type Role =
  | 'cloth' | 'drape' | 'legs' | 'skin' | 'hair' | 'eye' | 'dark' | 'screen'
  | 'stone' | 'wood' | 'win' | 'trim' | 'gate'
  | 'metal' | 'glass'
  | 'awn1' | 'awn2' | 'counter'
  | 'chip' | 'chipPlain' | 'ink'
  | 'far' | 'farWin' | 'ground'
  | 'litHand' | 'stick' | 'bristle' | 'cart' | 'wheel'

type PathProps = SVGProps<SVGPathElement>

export interface Paint {
  /** A filled part. null: this paint leaves the part out. */
  f: (r: Role) => PathProps | null
  /** A limb: stroke layers drawn along its centre line, widest first. */
  limb: (r: Role, w: number) => PathProps[]
  /** Gradients and patterns this paint needs (ids carry the paint's prefix). */
  defs?: ReactElement
  /** Draw glows (lamps, phones) under this paint. */
  glows: boolean
}

/** Lamp-lit cut paper (picked 18:35): flat shapes, no outlines; people in a light mid violet, always lighter than the city
 * behind them; faces plain cream; the phone and the hand that holds it one amber spot; the city in three map tones. */
export function cutPaper(id: string): Paint {
  const fill: Record<Role, string> = {
    cloth: C.map.labelDim, drape: C.map.label, legs: C.map.major, skin: C.accent2, litHand: C.accent, hair: C.bezel, eye: C.bezel, dark: C.bezel,
    screen: C.accent, stone: C.map.minor, wood: C.map.building, win: C.map.lit, trim: C.map.rail, gate: C.bezel,
    metal: C.map.rail, glass: C.accent, awn1: C.map.major, awn2: C.map.rail, counter: C.map.minor,
    chip: C.accent, chipPlain: C.haze, ink: C.accentInk, far: C.map.land2, farWin: C.map.minor, ground: C.map.land,
    stick: C.map.lit, bristle: C.accent2, cart: C.map.lit, wheel: C.bezel,
  }
  void id
  return {
    f: (r) => ({ fill: fill[r] }),
    limb: (r, w) => [{ stroke: fill[r], strokeWidth: w }],
    glows: true,
  }
}

/** The cast's one paint, and the warm rim it wears on the side of the light. */
export const CUT = cutPaper('cast')
export const RIM = flat(C.accent, ['screen', 'eye', 'glass', 'litHand'])
/** The default rim: warm cream, drawn at RIM_SOFT_O. Amber (RIM) only where a lit thing lights a person: his phone, a lamp. */
export const RIM_SOFT = flat(C.accent2, ['screen', 'eye', 'glass', 'litHand'])
export const RIM_SOFT_O = 0.7

/** One colour for every part: the rim on the side of the light, or the block print's offset second layer. */
export function flat(color: string, skip: Role[] = []): Paint {
  return {
    f: (r) => (skip.includes(r) ? null : { fill: color }),
    limb: (r, w) => (skip.includes(r) ? [] : [{ stroke: color, strokeWidth: w }]),
    glows: false,
  }
}

/** Cream line on dusk: cream outlines, few fills; amber only for the live thing. `far` dims the line for what waits. */
export function creamLine(id: string, far = false): Paint {
  const line = far ? C.haze : C.fg
  const sw = far ? 2.5 : 3.5
  const live: Partial<Record<Role, string>> = { screen: C.accent, glass: C.accent, chip: C.accent, eye: C.fg, ink: C.accentInk, hair: C.fg, dark: C.fg, gate: C.haze }
  void id
  return {
    f: (r) => {
      if (r === 'ground') return { fill: C.bg }
      if (r === 'far') return { fill: C.bg, stroke: C.haze, strokeWidth: 2, strokeOpacity: 0.6 }
      if (r === 'farWin') return null
      if (r === 'win') return { fill: 'none', stroke: line, strokeWidth: 2 }
      if (r === 'eye' || r === 'hair' || r === 'dark' || r === 'ink') return { fill: live[r] }
      if (live[r]) return { fill: live[r], stroke: r === 'chip' ? 'none' : line, strokeWidth: sw, strokeLinejoin: 'round' }
      if (r === 'chipPlain') return { fill: C.bg, stroke: C.fg, strokeWidth: sw }
      return { fill: C.bg, stroke: line, strokeWidth: sw, strokeLinejoin: 'round' }
    },
    limb: (r, w) => (r === 'hair' ? [{ stroke: line, strokeWidth: w }] : [{ stroke: line, strokeWidth: w + sw * 2 }, { stroke: C.bg, strokeWidth: w }]),
    glows: true,
  }
}

/** Block print: flat shapes, dotted cloth, a second layer in ochre set slightly off (drawn by the caller with `ochre`). */
export function blockPrint(id: string): Paint {
  const fill: Partial<Record<Role, string>> = {
    cloth: `url(#${id}-dots)`, drape: `url(#${id}-dots2)`, legs: C.map.major, skin: C.accent2, hair: C.bezel, eye: C.bezel, dark: C.bezel,
    screen: C.accent, stone: C.map.major, wood: C.map.minor, win: C.accent2, trim: C.haze, gate: C.bezel,
    metal: C.bezel, glass: C.accent, awn1: C.haze, awn2: C.map.major, counter: C.map.minor,
    chip: C.accent, chipPlain: C.surface, ink: C.accentInk, far: C.map.building, farWin: C.map.lit, ground: C.surface,
  }
  const defs = (
    <>
      <pattern id={`${id}-dots`} patternUnits="userSpaceOnUse" width={12} height={12}>
        <rect width={12} height={12} fill={C.bubbleCitizen} />
        <circle cx={3} cy={3} r={1.8} fill={C.accent2} opacity={0.55} />
        <circle cx={9} cy={9} r={1.8} fill={C.accent2} opacity={0.55} />
      </pattern>
      <pattern id={`${id}-dots2`} patternUnits="userSpaceOnUse" width={10} height={10}>
        <rect width={10} height={10} fill={C.haze} />
        <circle cx={5} cy={5} r={1.6} fill={C.bg} opacity={0.5} />
      </pattern>
    </>
  )
  return {
    f: (r) => ({ fill: fill[r] ?? C.map.lit }),
    limb: (r, w) => [{ stroke: r === 'cloth' ? C.bubbleCitizen : r === 'drape' ? C.haze : fill[r] ?? C.map.lit, strokeWidth: w }],
    defs,
    glows: true,
  }
}

/** The ochre of the block print's second layer: amber, half through, over the dusk ground. */
export const OCHRE = { color: C.accent, opacity: 0.42 }

/** A filled part. */
export function Part({ p, r, d }: { p: Paint; r: Role; d: string }) {
  const a = p.f(r)
  return a ? <path d={d} {...a} /> : null
}

/** A limb: a centre line stroked by the paint. */
export function Limb({ p, r, d, w }: { p: Paint; r: Role; d: string; w: number }) {
  return (
    <>
      {p.limb(r, w).map((a, i) => (
        <path key={i} d={d} fill="none" strokeLinecap="round" strokeLinejoin="round" {...a} />
      ))}
    </>
  )
}

/** A circle as path data (so every part is one path). */
export const circ = (cx: number, cy: number, r: number, ry = r) =>
  `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r} ${ry} 0 1 0 ${(2 * r).toFixed(1)} 0a${r} ${ry} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`

/** A rectangle as path data, with round corners. */
export function box(x: number, y: number, w: number, h: number, rx = 0) {
  if (!rx) return `M${x} ${y}h${w}v${h}h${-w}Z`
  const r = Math.min(rx, w / 2, h / 2)
  return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`
}

/** A soft round light: a radial gradient, never a filter. Gradients are shared by colour (bounding-box units, so one
 * definition fits every size); a piece may draw many of these. */
export function Glow({ id, x, y, r, color = C.accent, o = 1, ry, k = 1 }: { id?: string; x: number; y: number; r: number; color?: string; o?: number; ry?: number; k?: number }) {
  if (o <= 0) return null
  const gid = id ?? `cast-glow-${color.replace('#', '')}${k === 1 ? '' : `-${Math.round(k * 100)}`}`
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={gid}>
          <stop offset={0} stopColor={color} stopOpacity={Math.min(1, 0.55 * k)} />
          <stop offset={0.45} stopColor={color} stopOpacity={Math.min(1, 0.18 * k)} />
          <stop offset={1} stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${gid})`} />
    </g>
  )
}
