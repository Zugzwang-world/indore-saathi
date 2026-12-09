// Beat 2's own props (B14 S2), in the cast's look: a bead in its three states, the callout with its before and after, a
// label, and the city's window (a scalloped arch through which the city's calendar, its sky and its board come in, never
// off the card). Pure: no clock; a scene gives each its progress.
import type { BucketId } from '../../data'
import { CalendarPage } from '../../cast'
import { BEAD, Label as ArtLabel } from '../../art'
import { PAL } from '../../cast/things/base'
import { FONT_DISPLAY, tf } from '../../engine/kit'

export const INK = '#FFF3E6'
export const MUTED = '#CDBFD3'
export const AMBER = PAL.amber
export const RED = PAL.red
export const VIOLET = PAL.violet

/** A signal as a bead of light (ART's Bead): pale as it is, amber where this report moved it, an empty slot for 0 or "no".
 *  Squashes about its foot on landing; text never squashes. */
export function Bead({ x, y, s = 1, o = 1, sx = 1, sy = 1, state, glow = 1 }: {
  x: number; y: number; s?: number; o?: number; sx?: number; sy?: number; bucket?: BucketId; state: 'dark' | 'lit' | 'amber'; glow?: number
}) {
  if (o <= 0) return null
  const r = 15
  const t = `translate(${x.toFixed(1)} ${(y + r * s).toFixed(1)}) scale(${(s * sx).toFixed(3)} ${(s * sy).toFixed(3)}) translate(0 ${-r})`
  if (state === 'dark') {
    return <g transform={t} opacity={o}><circle r={r * 0.8} fill={BEAD.slot} /></g>
  }
  return (
    <g transform={t} opacity={o}>
      <circle r={r * 2} fill={state === 'amber' ? AMBER : '#E6DCFF'} opacity={0.12 * glow} />
      <circle r={r} fill={`url(#${state === 'amber' ? BEAD_AMBER : BEAD_PALE})`} />
    </g>
  )
}

/** ART's Bead, drawn from two gradients shared by every bead (BeadDefs, once a scene) instead of one a bead: the same
 *  stops as ART's BEAD tokens, a fraction of the work per frame. */
const BEAD_PALE = 's2-bead-pale', BEAD_AMBER = 's2-bead-amber'
export function BeadDefs() {
  return (
    <defs>
      {([[BEAD_PALE, BEAD.pale], [BEAD_AMBER, BEAD.amber]] as const).map(([id, g]) => (
        <radialGradient key={id} id={id} cx="0.4" cy="0.38" r="0.62">
          <stop offset="0" stopColor={g[0]} /><stop offset="0.38" stopColor={g[1]} /><stop offset="1" stopColor={g[2]} />
        </radialGradient>
      ))}
    </defs>
  )
}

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
export function Callout({ x, y, name, before, after, k, o = 1, to }: {
  x: number; y: number; name: string; before: string; after: string; k: number; o?: number; to?: { x: number; y: number }
}) {
  if (o <= 0 || !name) return null
  const show = Math.min(1, k * 3)
  const a = Math.max(0, Math.min(1, (k - 0.35) / 0.5))
  return (
    <g opacity={o * show}>
      {to && <path d={`M${x} ${y + 52}L${to.x} ${to.y - 30}`} stroke={AMBER} strokeWidth={2.5} strokeDasharray="2 6" strokeLinecap="round" opacity={0.7} />}
      <Label x={x} y={y} text={name} size={30} fill={INK} weight={800} />
      <g transform={tf(x, y + 42)}>
        <text x={-34} y={0} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={34} fill={MUTED} opacity={0.75}
          style={{ fontVariantNumeric: 'tabular-nums' }}>{before}</text>
        <path d="M-22 -11 H12 M4 -19 L13 -11 L4 -3" fill="none" stroke={MUTED} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.75 * a} />
        <text x={26} y={0} textAnchor="start" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={38} fill={AMBER} opacity={a}
          style={{ fontVariantNumeric: 'tabular-nums' }}>{after}</text>
      </g>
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
