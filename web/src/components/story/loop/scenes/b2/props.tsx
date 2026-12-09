// Beat 2's own props (B14 S2), in the cast's look: a bead in its three states, the callout with its before and after, a
// label, and the city's window (a scalloped arch through which the city's calendar, its sky and its board come in, never
// off the card). Pure: no clock; a scene gives each its progress.
import type { BucketId } from '../../data'
import { CalendarPage } from '../../cast'
import { BRASS, Label as ArtLabel, SHADOW, WOOD } from '../../art'
import { PAL } from '../../cast/things/base'
import { tf } from '../../engine/kit'

export const INK = '#FFF3E6'
export const MUTED = '#CDBFD3'
export const AMBER = PAL.amber
export const RED = PAL.red
export const VIOLET = PAL.violet

/** A signal as a bead of light (ART's Bead): pale as it is, amber where this report moved it, an empty slot for 0 or "no".
 *  Squashes about its foot on landing; text never squashes. */
export function Bead({ x, y, s = 1, o = 1, sx = 1, sy = 1, state, glow = 1, rest = true }: {
  x: number; y: number; s?: number; o?: number; sx?: number; sy?: number; bucket?: BucketId; state: 'dark' | 'lit' | 'amber'; glow?: number; rest?: boolean
}) {
  if (o <= 0) return null
  const r = 15
  const t = `translate(${x.toFixed(1)} ${(y + r * s).toFixed(1)}) scale(${(s * sx).toFixed(3)} ${(s * sy).toFixed(3)}) translate(0 ${-r})`
  const kind = state === 'amber' ? 'amber' : state === 'lit' ? 'pale' : 'dark'
  // ART's Marble (light from the upper left, 225 degrees): every state the same size; unlit is dark glass
  return (
    <g transform={t} opacity={o}>
      {rest && <ellipse cx={4} cy={r * 0.92} rx={r * 0.95} ry={r * 0.26} fill={SHADOW} opacity={0.55} />}
      {kind !== 'dark' && <circle r={r * 2.6} fill={`url(#s2-mg-${kind})`} opacity={Math.min(1, glow)} />}
      <circle r={r} fill={`url(#s2-mb-${kind})`} />
      <path d={`M${(r * 0.58).toFixed(1)} ${(-r * 0.29).toFixed(1)}A${r * 0.72} ${r * 0.72} 0 0 1 ${(-r * 0.29).toFixed(1)} ${(r * 0.58).toFixed(1)}`} transform={`translate(${r * 0.13} ${r * 0.13})`}
        stroke={MARBLE[kind][0]} strokeWidth={r * 0.12} strokeLinecap="round" fill="none" opacity={kind === 'dark' ? 0.14 : 0.45} />
      <ellipse cx={-r * 0.3} cy={-r * 0.3} rx={r * 0.3} ry={r * 0.18} fill="#FFFFFF" opacity={kind === 'dark' ? 0.5 : 0.85} transform={`rotate(315 ${-r * 0.3} ${-r * 0.3})`} />
      <circle cx={-r * 0.1} cy={-r * 0.44} r={r * 0.07} fill="#FFFFFF" opacity={0.6} />
    </g>
  )
}

/** ART's Marble glass (art/things.tsx), its gradients shared by every bead (BeadDefs, once a scene) for the frame budget. */
const MARBLE = { amber: ['#FFF6DC', '#FFB547', '#8A3E12'], pale: ['#FFFFFF', '#E6DCFF', '#5A4A8A'], dark: ['#5A6A8A', '#2A3550', '#120E22'] } as const
export function BeadDefs() {
  return (
    <defs>
      {(['amber', 'pale', 'dark'] as const).map((k) => (
        <radialGradient key={k} id={`s2-mb-${k}`} cx="0.585" cy="0.599" r="0.62">
          <stop offset="0" stopColor={MARBLE[k][0]} /><stop offset="0.45" stopColor={MARBLE[k][1]} /><stop offset="1" stopColor={MARBLE[k][2]} />
        </radialGradient>
      ))}
      {(['amber', 'pale'] as const).map((k) => (
        <radialGradient key={k} id={`s2-mg-${k}`}><stop offset="0" stopColor={MARBLE[k][1]} stopOpacity={0.55} /><stop offset="1" stopColor={MARBLE[k][1]} stopOpacity={0} /></radialGradient>
      ))}
      <linearGradient id="s2-rail-wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={WOOD.lit} /><stop offset="0.18" stopColor={WOOD.base} /><stop offset="1" stopColor={WOOD.shade} />
      </linearGradient>
    </defs>
  )
}
export { BRASS, SHADOW, WOOD }

/** A light source for the Lights layer, at a bead's place. */
export function BeadLight({ x, y, s = 1, o = 1, state }: { x: number; y: number; s?: number; o?: number; state: 'dark' | 'lit' | 'amber' }) {
  if (state === 'dark' || o <= 0) return null
  return <circle cx={x} cy={y} r={13 * s} fill={state === 'amber' ? AMBER : '#E8DDF6'} opacity={o * (state === 'amber' ? 0.9 : 0.45)} />
}

/** ART's one label style (a soft halo, never a box, at least 30 units), with this lane's defaults: centred; muted is cream
 *  at a lower light. */
export function Label({ x, y, text, size = 34, anchor = 'middle', o = 1, fill = INK, weight, long, to }: {
  x: number; y: number; text: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; fill?: string; weight?: number
  long?: boolean; to?: [number, number]
}) {
  if (!text || o <= 0) return null
  const tone = fill === AMBER ? 'amber' : 'cream'
  const k = fill === MUTED ? 0.78 : 1
  return <ArtLabel x={x} y={y} text={text} size={Math.max(30, size)} anchor={anchor} o={o * k} tone={tone} weight={weight} long={long} to={to} />
}

/**
 * A moved signal's name with its before and after: "lights out nearby" over a dim "0", a small drawn arrow, and the
 * after in amber, counting in at k (0..1). A leader drops to the bead. Digits never bounce.
 */
export function Callout({ x, y, name, before, after, k, o = 1, anchor = 'middle', pair = false }: {
  x: number; y: number; name: string; before: string; after: string; k: number; o?: number; anchor?: 'start' | 'middle' | 'end'
  /** Keep the before beside the after, struck through (the one comparison at the hold). */
  pair?: boolean
}) {
  if (o <= 0) return null
  const show = Math.min(1, k * 3)
  const a = Math.max(0, Math.min(1, (k - 0.35) / 0.5))
  // ART's labels only: the name with its leader to the bead, and the value ticking in place (no arrow): the old number
  // rises and fades as the new one comes up, amber.
  return (
    <g opacity={o * show}>
      {name && <Label x={x} y={y} text={name} size={36} fill={INK} weight={800} anchor={anchor} />}
      {pair ? (
        <g>
          <Label x={x} y={y + 54} text={before} size={44} fill={MUTED} weight={800} o={1 - 0.35 * a} anchor={anchor} />
          <path d={`M${x - 4} ${y + 40} L${x + 30} ${y + 40}`} stroke={MUTED} strokeWidth={4} strokeLinecap="round" opacity={a} />
          <Label x={x + 46} y={y + 54 + 16 * (1 - a)} text={after} size={50} fill={AMBER} weight={900} o={a} anchor={anchor} />
        </g>
      ) : (
        <g>
          <Label x={x} y={y + 54 - 16 * a} text={before} size={44} fill={MUTED} weight={800} o={1 - a} anchor={anchor} />
          <Label x={x} y={y + 54 + 16 * (1 - a)} text={after} size={50} fill={AMBER} weight={900} o={a} anchor={anchor} />
        </g>
      )}
    </g>
  )
}

/**
 * The city's window: a scalloped arch onto Indore at night. Inside it, the calendar page for the evening (it tips
 * forward as it gives its beads), a dry sky with a moon (no cloud), and the city's board of open issues here (a tally
 * that gains a stroke). `tip` 0..1 tips the page; `ticks` the board's strokes (fractional for the one drawing on).
 */
/** The city window's own light (the Lights layer): its glass, and its spill on the counter below. */
export function WindowLight({ x, y, k }: { x: number; y: number; k: number }) {
  if (k <= 0) return null
  return (
    <g opacity={k}>
      <ellipse cx={x} cy={y - 10} rx={84} ry={112} fill="#B9C8F2" opacity={0.42} />
      <ellipse cx={x - 140} cy={738} rx={300} ry={34} fill="#B9C8F2" opacity={0.12} />
    </g>
  )
}

export function CityWindow({ x, y, o = 1, tip = 0, ticks = 0, moon = 0 }: { x: number; y: number; o?: number; tip?: number; ticks?: number; moon?: number }) {
  // What the city knows, in SETS's scalloped window (its frame, sky, stars and roofs are the set's; x, y its cityArch):
  // the moon of a dry, clear night, the calendar page that tips forward to give its beads, the board of open issues.
  const m = { x: x + 34, y: y - 74, r: 13 * (1 + 0.3 * moon) }
  return (
    <g opacity={o}>
      <path d={`M${m.x} ${m.y - m.r}A${m.r} ${m.r} 0 1 0 ${m.x} ${m.y + m.r}A${m.r * 0.72} ${m.r} 0 1 1 ${m.x} ${m.y - m.r}Z`} fill="#F6E7C8" />
      <CalendarPage x={x - 30} y={y + 4} s={0.42} r={-8 + 22 * tip} />
      {moon > 0 && <circle cx={m.x} cy={m.y} r={m.r * 2.2} fill="#F6E7C8" opacity={0.22 * moon} />}
      <g transform={`${tf(x + 34, y + 48)} scale(0.72)`}>
        <rect x={-46} y={-34} width={92} height={62} rx={8} fill="#2A2146" stroke="#C9A25C" strokeWidth={3} />
        {Array.from({ length: 4 }, (_, i) => {
          const k = Math.max(0, Math.min(1, ticks - i))
          if (k <= 0) return null
          return <path key={i} d={`M${-26 + i * 14} -18 V${-18 + 30 * k}`} stroke={i === 3 ? AMBER : MUTED} strokeWidth={5} strokeLinecap="round" />
        })}
      </g>
    </g>
  )
}
