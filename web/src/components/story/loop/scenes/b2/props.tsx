// Beat 2's own props (B14 S2), in the cast's look: a bead in its three states, the callout with its before and after, a
// label, and the city's window (a scalloped arch through which the city's calendar, its sky and its board come in, never
// off the card). Pure: no clock; a scene gives each its progress.
import type { BucketId } from '../../data'
import { CalendarPage } from '../../cast'
import { BEAD, BRASS, IRON, Bead as ArtBead, Label as ArtLabel } from '../../art'
import { PAL } from '../../cast/things/base'
import { FONT_DISPLAY, tf } from '../../engine/kit'

export const INK = '#FFF3E6'
export const MUTED = '#CDBFD3'
export const AMBER = PAL.amber
export const RED = PAL.red
export const VIOLET = PAL.violet
const LAMP_WARM = '#FFD9A0'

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
      <ArtBead x={0} y={0} r={r} amber={state === 'amber'} />
    </g>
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
 * The machine's key light: one lantern hanging on its chain, brass cap and a warm glass body, throwing a soft cone down.
 * `k` its warmth (0..1; it warms to 110 % and settles). Its glass goes in the Lights layer too (LanternLight).
 */
export function Lantern({ x, y, k = 1, cone = 1, coneH = 520, uid }: { x: number; y: number; k?: number; cone?: number; coneH?: number; uid: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-cone`} x1="0" y1={y} x2="0" y2={y + coneH} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={LAMP_WARM} stopOpacity={0.26 * k * cone} />
          <stop offset="1" stopColor={LAMP_WARM} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`M${x - 26} ${y + 20}L${x - 300} ${y + coneH}L${x + 300} ${y + coneH}L${x + 26} ${y + 20}Z`} fill={`url(#${uid}-cone)`} />
      <path d={`M${x} ${y - 400}V${y - 34}`} stroke={IRON.base} strokeWidth={4} />
      <path d={`M${x - 20} ${y - 22}Q${x} ${y - 46} ${x + 20} ${y - 22}Z`} fill={BRASS.base} />
      <rect x={x - 18} y={y - 22} width={36} height={44} rx={10} fill={LAMP_WARM} opacity={0.55 + 0.45 * k} />
      <rect x={x - 22} y={y + 20} width={44} height={8} rx={4} fill={BRASS.shade} />
    </g>
  )
}
export function LanternLight({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return <ellipse cx={x} cy={y} rx={26} ry={30} fill={LAMP_WARM} opacity={k} />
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

/** A scalloped arch as a closed path (Indore's frame where a frame is needed), centre x, width w, from y0 (top) to y1. */
export function archPath(cx: number, w: number, y0: number, y1: number, lobes = 7): string {
  const l = cx - w / 2, r = cx + w / 2
  const spring = y0 + w * 0.32
  let d = `M${l} ${y1}L${l} ${spring}`
  for (let i = 0; i < lobes; i++) {
    const a0 = (i / lobes), a1 = ((i + 1) / lobes)
    const p = (u: number) => {
      const x = l + (r - l) * u
      const m = u <= 0.5 ? u * 2 : (1 - u) * 2
      return [x, spring - (spring - y0) * Math.sin((m * Math.PI) / 2) ** 0.85] as const
    }
    const [x0, yy0] = p(a0), [x1, yy1] = p(a1)
    const mx = (x0 + x1) / 2, my = (yy0 + yy1) / 2
    d += `Q${mx.toFixed(1)} ${(my + w * 0.035).toFixed(1)} ${x1.toFixed(1)} ${yy1.toFixed(1)}`
  }
  return `${d}L${r} ${y1}Z`
}

/**
 * The city's window: a scalloped arch onto Indore at night. Inside it, the calendar page for the evening (it tips
 * forward as it gives its beads), a dry sky with a moon (no cloud), and the city's board of open issues here (a tally
 * that gains a stroke). `tip` 0..1 tips the page; `ticks` the board's strokes (fractional for the one drawing on).
 */
export function CityWindow({ x, y, o = 1, tip = 0, ticks = 0, uid, life = 0 }: {
  x: number; y: number; o?: number; tip?: number; ticks?: number; uid: string; life?: number
}) {
  const w = 380, top = y - 170, bot = y + 150
  const d = archPath(x, w, top, bot)
  const tw = 0.5 + 0.5 * Math.sin(life / 900)
  return (
    <g opacity={o}>
      <defs>
        <clipPath id={`${uid}-win`}><path d={d} /></clipPath>
        <linearGradient id={`${uid}-wsky`} x1="0" y1={top} x2="0" y2={bot} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0E0A26" /><stop offset="0.7" stopColor="#2A1D4E" /><stop offset="1" stopColor="#5A3A62" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${uid}-win)`}>
        <rect x={x - w / 2} y={top} width={w} height={bot - top} fill={`url(#${uid}-wsky)`} />
        {[[-120, -100], [-60, -130], [30, -90], [110, -120], [140, -40], [-150, -30], [70, -60], [-20, -150]].map(([dx, dy], i) => (
          <circle key={i} cx={x + dx} cy={y + dy} r={i % 3 === 0 ? 2.6 : 1.8} fill={INK} opacity={0.5 + 0.4 * (i % 2 ? tw : 1 - tw)} />
        ))}
        {/* the moon: a dry, clear night */}
        <circle cx={x + 120} cy={y - 78} r={24} fill="#F6E7C8" />
        <circle cx={x + 131} cy={y - 86} r={21} fill="#1A1238" />
        {/* the city's skyline at the sill */}
        <path d={`M${x - w / 2} ${bot}V${y + 96}h30v-24h26v34h22v-48h30v40h24v-22h34v30h28v-58h22v44h30v-30h28v40h26v-26h30v20h50V${bot}Z`} fill="#140E2A" />
        {[[-150, 110], [-92, 98], [-40, 118], [12, 92], [64, 112], [118, 104]].map(([dx, dy], i) => (
          <rect key={i} x={x + dx} y={y + dy} width={6} height={8} fill={AMBER} opacity={0.6} />
        ))}
      </g>
      <path d={d} fill="none" stroke="#C9A25C" strokeWidth={9} />
      <rect x={x - w / 2 - 22} y={bot} width={w + 44} height={16} rx={4} fill="#3A2E58" />
      {/* the calendar page hangs in the window's left, tipping forward to give its beads */}
      <CalendarPage x={x - 92} y={y + 2} s={0.62} r={-8 + 22 * tip} />
      {/* the city's board of open issues here, at the sill on the right */}
      <g transform={tf(x + 104, y + 70)}>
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
