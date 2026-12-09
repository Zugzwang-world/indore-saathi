// Beat 5's last second (B13 ENGINE, round 2, the lead's call): the closed pin's token comes back into the loop. S1's
// token reaches beat 5's handOut at the scene's left edge at 11.0 s and fades there in 150 ms; this amber dot appears at
// that point, flies onto the dial's ring at the Forecast stop, rides the ring's last arc round to Report, and lands by
// the beat's end, where Report flashes amber and stays softly lit (the Dial's `home`). All times are the beat's own ms
// (the clock scales them by the beat's rate). Under reduced motion, and on the poster, there is no ride: Report is lit.
import { C } from './kit'
import { viewFor } from './kit'
import { useReduced } from './clock'
import { beatOf, useLoop } from './store'

export const RIDE_BEAT = 5

/** The ride's moments in beat 5's own ms: appear, reach the Forecast stop, land on Report, end of beat. */
export function rideTimes(): { t0: number; t1: number; t2: number; end: number } | null {
  const b = beatOf(RIDE_BEAT)
  if (!b) return null
  const end = b.duration
  const t0 = end - 1000
  return { t0, t1: t0 + 380, t2: end - 220, end }
}

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)
const rad = (deg: number) => (deg * Math.PI) / 180
/** The dial's stops sit at -90 + i * 72 degrees on a ring of 0.35 of its box (Dial.tsx: R 70 in a 200 viewBox). */
const FORECAST = 198
const REPORT = 270

export interface RideGeometry {
  /** The dial's box in stage px: its centre and side. */
  dial: { x: number; y: number; d: number }
  /** The beat's scene box in stage px. */
  scene: { left: number; top: number; w: number; h: number }
}

export default function Ride({ dial, scene }: RideGeometry) {
  const s = useLoop()
  const reduced = useReduced()
  const T = rideTimes()
  const b = beatOf(RIDE_BEAT)
  if (reduced || !T || !b || s.at !== RIDE_BEAT || s.state !== 'playing' || s.t < T.t0 || scene.w <= 0) return null
  const v = viewFor(scene.w, scene.h)
  const k = scene.w / v.w
  const hand = b.handOut ?? { x: 12, y: 291 }
  const p0: [number, number] = [scene.left + (hand.x - v.x) * k, scene.top + (hand.y - v.y) * k]
  const r = dial.d * 0.35
  const ring = (deg: number): [number, number] => [dial.x + Math.cos(rad(deg)) * r, dial.y + Math.sin(rad(deg)) * r]
  const f = ring(FORECAST)
  const ctl: [number, number] = [(p0[0] + f[0]) / 2, Math.min(p0[1], f[1]) - dial.d * 0.18]
  const pos = (tt: number): [number, number] | null => {
    if (tt < T.t0) return null
    if (tt < T.t1) {
      const e = ease((tt - T.t0) / (T.t1 - T.t0))
      const a = 1 - e
      return [a * a * p0[0] + 2 * a * e * ctl[0] + e * e * f[0], a * a * p0[1] + 2 * a * e * ctl[1] + e * e * f[1]]
    }
    if (tt < T.t2) return ring(FORECAST + (REPORT - FORECAST) * ease((tt - T.t1) / (T.t2 - T.t1)))
    return ring(REPORT)
  }
  const u = Math.max(0.7, dial.d / 240)
  const trail = Array.from({ length: 14 }, (_, j) => pos(s.t - j * 12)).map((p, j) => (p ? { p, j } : null)).filter(Boolean) as { p: [number, number]; j: number }[]
  const head = pos(s.t)
  const flash = s.t >= T.t2 ? (s.t - T.t2) / (T.end - T.t2) : -1
  const rp = ring(REPORT)
  const appear = Math.min(1, (s.t - T.t0) / 120)
  return (
    <svg className="lp-ride" aria-hidden="true">
      <defs>
        <radialGradient id="lp-ride-glow">
          <stop offset="0" stopColor={C.accent} stopOpacity="0.75" />
          <stop offset="1" stopColor={C.accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      {flash >= 0 && <circle cx={rp[0]} cy={rp[1]} r={18 * u * (1.3 + 1.1 * flash)} fill="url(#lp-ride-glow)" opacity={1 - flash} />}
      <g opacity={appear}>
        {trail.slice(1).reverse().map(({ p, j }) => (
          <circle key={j} cx={p[0]} cy={p[1]} r={(5 - j * 0.3) * u} fill={C.accent} opacity={0.5 * (1 - j / 14)} />
        ))}
        {head && flash < 0.6 && (
          <>
            <circle cx={head[0]} cy={head[1]} r={15 * u} fill="url(#lp-ride-glow)" />
            <circle cx={head[0]} cy={head[1]} r={5.5 * u} fill={C.accent} />
          </>
        )}
      </g>
    </svg>
  )
}
