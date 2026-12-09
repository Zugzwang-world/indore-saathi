// B14 ART: the look's drawn helpers. A label, the grain, a sky, haze, the edge that meets the page, a rim, a bead.
// Each is a pure function of its props (no clock, no randomness). Tokens are in ./index.ts; ART.md shows them.
import { useId, type ReactNode } from 'react'
import { BEAD, EDGE, GRAIN, LABEL, LIGHT, TIME, alpha, type Stops, type TimeOfDay } from './tokens'

const useUid = () => useId().replace(/:/g, '')

// ---- labels --------------------------------------------------------------------------------------------------------

const warned = new Set<string>()
function check(text: string, long: boolean) {
  if (!import.meta.env.DEV || warned.has(text)) return
  const words = text.trim().split(/\s+/).length
  const bad: string[] = []
  if (!long && words > LABEL.maxWords) bad.push(`${words} words (at most ${LABEL.maxWords}; pass long for a line appendix A gives)`)
  if (/[→←↑↓·]/.test(text)) bad.push('an arrow or a middle dot in the text')
  if (text.length > 3 && text === text.toUpperCase() && /[A-Z]/.test(text)) bad.push('capitals: use sentence case')
  if (bad.length) {
    warned.add(text)
    console.warn(`[art] label "${text}": ${bad.join('; ')}`)
  }
}

export interface LabelProps {
  x: number
  y: number
  text: string
  /** Units tall (cap height plus a little); never under 30. Default 34 (a name). */
  size?: number
  tone?: 'cream' | 'amber'
  anchor?: 'start' | 'middle' | 'end'
  /** The thing it names, when the label does not touch it: a hairline runs from the label to a small dot there. */
  to?: [number, number]
  /** 0..1, for fading in and out (text never bounces or squashes). */
  o?: number
  weight?: number
  /** A longer line that appendix A gives (more than four words). */
  long?: boolean
}

/** The one label style: Nunito, cream or amber, a soft halo of night behind (two strokes, no filter), never a box. */
export function Label({ x, y, text, size = LABEL.size.name, tone = 'cream', anchor = 'start', to, o = 1, weight = LABEL.weight, long }: LabelProps) {
  check(text, !!long)
  const s = Math.max(LABEL.min, size)
  const fill = tone === 'amber' ? LABEL.amber : LABEL.cream
  const H = LABEL.halo
  const common = {
    x, y, fontFamily: LABEL.font, fontWeight: weight, fontSize: s, textAnchor: anchor,
    style: { fontVariantNumeric: 'tabular-nums' as const },
  }
  if (o <= 0) return null
  let leader: ReactNode = null
  if (to) {
    // The leader leaves the label on the side that faces its thing: under it, or over it.
    const below = to[1] > y
    const sy = below ? y + s * 0.32 + LABEL.leader.gap : y - s * 0.9 - LABEL.leader.gap
    const sx = x
    leader = (
      <g opacity={LABEL.leader.o}>
        <path d={`M${sx} ${sy} L${to[0]} ${to[1]}`} stroke={fill} strokeWidth={LABEL.leader.width} strokeLinecap="round" />
        <circle cx={to[0]} cy={to[1]} r={LABEL.leader.dot} fill={fill} />
      </g>
    )
  }
  return (
    <g opacity={o} pointerEvents="none">
      {leader}
      <text {...common} fill="none" stroke={H.color} strokeOpacity={H.wideO} strokeWidth={s * H.wide} strokeLinejoin="round">{text}</text>
      <text {...common} fill="none" stroke={H.color} strokeOpacity={H.narrowO} strokeWidth={s * H.narrow} strokeLinejoin="round">{text}</text>
      <text {...common} fill={fill}>{text}</text>
    </g>
  )
}

/** Props for an HTML label over the stage (the band, the model's label): the same style in CSS. */
export function labelCss(size = LABEL.size.name, tone: 'cream' | 'amber' = 'cream') {
  return {
    fontFamily: LABEL.font,
    fontWeight: LABEL.weight,
    fontSize: size,
    color: tone === 'amber' ? LABEL.amber : LABEL.cream,
    textShadow: `0 0 ${Math.round(size * 0.35)}px ${alpha(LABEL.halo.color, 0.75)}, 0 0 ${Math.round(size * 0.12)}px ${alpha(LABEL.halo.color, 0.9)}`,
  } as const
}

// ---- texture -------------------------------------------------------------------------------------------------------

/**
 * The grain, over everything, once: a still tile of noise (web/public/loop/grain.png), overlaid at 0.08. Put it last
 * in the scene's SVG, outside the Camera (grain does not move with the world). x, y, w, h: the box it covers.
 */
export function Grain({ x = -400, y = -300, w = 2400, h = 1500, o = GRAIN.o }: { x?: number; y?: number; w?: number; h?: number; o?: number }) {
  const id = useUid()
  return (
    <g pointerEvents="none" aria-hidden="true">
      <defs>
        <pattern id={`gr${id}`} width={GRAIN.tile} height={GRAIN.tile} patternUnits="userSpaceOnUse">
          <image href={GRAIN.url} width={GRAIN.tile} height={GRAIN.tile} preserveAspectRatio="none" />
        </pattern>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#gr${id})`} opacity={o} style={{ mixBlendMode: GRAIN.blend }} />
    </g>
  )
}
/** The same grain for an HTML box (ENGINE's stage could lay it once over the whole scene). */
export const grainCss = {
  backgroundImage: `url(${GRAIN.url})`,
  backgroundSize: `${GRAIN.tile}px ${GRAIN.tile}px`,
  mixBlendMode: GRAIN.blend,
  opacity: GRAIN.o,
  pointerEvents: 'none',
} as const

// ---- sky, haze, edge -----------------------------------------------------------------------------------------------

/** A sky: a vertical gradient from the zenith (y) to the horizon (y + h), and on below it if the rect is taller. */
export function Sky({ time, stops, x = -400, y = -300, w = 2400, h = 900 }: { time?: TimeOfDay; stops?: Stops; x?: number; y?: number; w?: number; h?: number }) {
  const id = useUid()
  const s = stops ?? TIME[time ?? 'night'].sky
  return (
    <g>
      <defs>
        <linearGradient id={`sk${id}`} x1="0" y1={y} x2="0" y2={y + h} gradientUnits="userSpaceOnUse">
          {s.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#sk${id})`} />
    </g>
  )
}

/** Haze between two layers: a soft band of the time's haze colour centred at y, `h` tall, fading up and down. */
export function Haze({ time, color, y, h = 220, o, x = -400, w = 2400 }: { time?: TimeOfDay; color?: string; y: number; h?: number; o?: number; x?: number; w?: number }) {
  const id = useUid()
  const T = TIME[time ?? 'night']
  const c = color ?? T.haze
  return (
    <g pointerEvents="none">
      <defs>
        <linearGradient id={`hz${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c} stopOpacity="0" />
          <stop offset="0.55" stopColor={c} stopOpacity={o ?? T.hazeO} />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={x} y={y - h / 2} width={w} height={h} fill={`url(#hz${id})`} />
    </g>
  )
}

/**
 * The edge where the scene meets the page: an oval vignette to the site's ground. k 0..1: EDGE.o on a normal frame;
 * 1 on the chapter's first and last frames, so the box's border is exactly the page's colour and nothing flashes.
 * Draw it last, outside the Camera, over the box (vx, vy, vw, vh: the view's rectangle in units).
 */
export function Edge({ vx = 0, vy = 0, vw = 1600, vh = 900, k = EDGE.o }: { vx?: number; vy?: number; vw?: number; vh?: number; k?: number }) {
  const id = useUid()
  if (k <= 0) return null
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`ed${id}`} cx="0.5" cy="0.5" r="0.71">
          <stop offset={EDGE.from} stopColor={EDGE.color} stopOpacity="0" />
          <stop offset="0.9" stopColor={EDGE.color} stopOpacity={0.55 * k} />
          <stop offset="1" stopColor={EDGE.color} stopOpacity={k} />
        </radialGradient>
      </defs>
      <rect x={vx} y={vy} width={vw} height={vh} fill={`url(#ed${id})`} />
    </g>
  )
}

// ---- the rim ---------------------------------------------------------------------------------------------------------

/**
 * A cut shape with a rim of light on the side that faces the key light. No outline: the shape is its fill, and the
 * rim is a crescent of the rim colour where the shape, moved `w` units away from the light, no longer covers itself.
 * `light`: the direction the light comes from, in degrees (0 from the right, 90 from below, 180 from the left, 270 from above).
 */
export function RimShape({ d, fill, rim, w = LIGHT.rim.middle, light = 200, o = LIGHT.rim.o, transform }: { d: string; fill: string; rim: string; w?: number; light?: number; o?: number; transform?: string }) {
  const id = useUid()
  const a = (light * Math.PI) / 180
  const dx = -Math.cos(a) * w
  const dy = -Math.sin(a) * w
  return (
    <g transform={transform}>
      <defs>
        <clipPath id={`rm${id}`}>
          <path d={d} />
        </clipPath>
      </defs>
      <g clipPath={`url(#rm${id})`}>
        <path d={d} fill={rim} opacity={o} />
        <path d={d} fill={fill} transform={`translate(${dx.toFixed(2)} ${dy.toFixed(2)})`} />
      </g>
    </g>
  )
}

/**
 * The same rim for a whole figure of many parts, as one filter (for a person: one filter on the group, not one per
 * part). Declare it once in the scene's defs, then `filter="url(#id)"` on the figure's group.
 */
export function RimFilter({ id, rim, w = LIGHT.rim.middle, light = 200, o = LIGHT.rim.o }: { id: string; rim: string; w?: number; light?: number; o?: number }) {
  const a = (light * Math.PI) / 180
  const dx = -Math.cos(a) * w
  const dy = -Math.sin(a) * w
  return (
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feOffset in="SourceAlpha" dx={dx.toFixed(2)} dy={dy.toFixed(2)} result="moved" />
      <feComposite in="SourceAlpha" in2="moved" operator="out" result="edge" />
      <feFlood floodColor={rim} floodOpacity={o} />
      <feComposite in2="edge" operator="in" result="rim" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="rim" />
      </feMerge>
    </filter>
  )
}

// ---- a bead of light -------------------------------------------------------------------------------------------------

/** A signal as a bead of light: pale (as it is) or amber (this report moved it). r in units; k its brightness 0..1. */
export function Bead({ x, y, r = 10, amber = false, k = 1 }: { x: number; y: number; r?: number; amber?: boolean; k?: number }) {
  const id = useUid()
  const g = amber ? BEAD.amber : BEAD.pale
  return (
    <g opacity={0.35 + 0.65 * Math.max(0, Math.min(1, k))}>
      <defs>
        <radialGradient id={`bd${id}`} cx="0.4" cy="0.38" r="0.62">
          <stop offset="0" stopColor={g[0]} />
          <stop offset="0.38" stopColor={g[1]} />
          <stop offset="1" stopColor={g[2]} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#bd${id})`} />
    </g>
  )
}
