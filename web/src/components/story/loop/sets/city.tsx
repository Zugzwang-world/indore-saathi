// SETS (B14): Indore at night, seen from the south and above, north at the far edge. The 56 places stand at their true
// positions (figs.places' u and v, at the places' true width to height); no street is drawn, because no file the loop
// may read holds the city's streets: the city is its lights, thickest round the places and thinning between them.
import { C } from '../engine/kit'
import type { View } from '../engine/kit'
import { figs } from '../figs'
import { Depth, PAINT, Still, f1, rng, type SetAnchor, type SetShot } from './common'

/** The places' true width over height, from their own x and y (one scale on both axes). */
const ASPECT = (() => {
  const xs = figs.places.map((p) => p.x), ys = figs.places.map((p) => p.y)
  return (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys))
})()
const MW = 1350
/** The near edge (v = 1) is drawn 1.12 times, the far one (v = 0) 0.72 times: the map is a ground seen at a slant. */
const sOf = (v: number) => 0.72 + 0.4 * v
const Y0 = 170, YSPAN = 650
/** The squash of a circle lying on the ground: a pool of light is an ellipse ry = rx * CITY_SQUASH (times its s). */
export const CITY_SQUASH = Math.round(((YSPAN / 0.92) / (MW / ASPECT)) * 1000) / 1000

/** A point on the city's ground, u east and v south (0..1 across the places' box), in safe-area units. */
export function cityPoint(u: number, v: number): SetAnchor {
  const s = sOf(v)
  return { x: 800 + (u - 0.5) * MW * s, y: Y0 + (YSPAN * (0.72 * v + 0.2 * v * v)) / 0.92, s: Math.round(s * 1000) / 1000 }
}

/** Every place by its id (figs.places), plus the map's centre. */
export const CITY_ANCHORS: Record<string, SetAnchor> & Record<'bcc' | 'rajwada' | 'centre', SetAnchor> = (() => {
  const out: Record<string, SetAnchor> = {}
  for (const p of figs.places) { const a = cityPoint(p.u, p.v); out[p.id] = { x: Math.round(a.x * 10) / 10, y: Math.round(a.y * 10) / 10, s: a.s } }
  out.centre = cityPoint(0.5, 0.5)
  return out as Record<string, SetAnchor> & Record<'bcc' | 'rajwada' | 'centre', SetAnchor>
})()

export const CITY_SHOTS = {
  wide: { x: 800, y: 470, zoom: 1 },
  bcc: { x: CITY_ANCHORS.bcc.x, y: CITY_ANCHORS.bcc.y + 10, zoom: 3.2 },
  oldCity: { x: CITY_ANCHORS.rajwada.x, y: CITY_ANCHORS.rajwada.y, zoom: 2.4 },
} satisfies Record<string, SetShot>

const PAL = {
  sky: ['#06040f', '#0c0820', C.bg],
  land: '#120d24',
  land2: '#18122e',
  haze: '#2a2046',
  light: C.accent,
  light2: C.accent2,
  place: C.fg,
}

function Ground() {
  // City light: a seeded scatter round each place (more for squares, markets and areas), then a thin field between them.
  const r = rng(56)
  let dots = '', bright = ''
  const gauss = () => (r() + r() + r() - 1.5) / 1.5
  const spread: Record<string, number> = { area: 0.05, square: 0.035, market: 0.03, heritage: 0.025, road: 0.03, venue: 0.02, landmark: 0.025, transport: 0.03 }
  for (const p of figs.places) {
    const n = p.type === 'area' || p.type === 'square' ? 34 : 22
    const sd = spread[p.type] ?? 0.03
    for (let i = 0; i < n; i++) {
      const u = p.u + gauss() * sd * 1.2, v = p.v + gauss() * sd * ASPECT
      const a = cityPoint(u, v)
      const z = (0.9 + r() * 1.6) * a.s
      if (r() < 0.18) bright += `M${f1(a.x)} ${f1(a.y)}h${f1(z)}v${f1(z * 0.7)}h${f1(-z)}z`
      else dots += `M${f1(a.x)} ${f1(a.y)}h${f1(z)}v${f1(z * 0.7)}h${f1(-z)}z`
    }
  }
  // The field between: denser near any place, none far from all of them.
  for (let i = 0; i < 900; i++) {
    const u = -0.05 + r() * 1.1, v = -0.05 + r() * 1.1
    let dmin = 9
    for (const p of figs.places) { const d = Math.hypot(p.u - u, (p.v - v) / ASPECT); if (d < dmin) dmin = d }
    if (r() > Math.exp(-dmin * 9)) continue
    const a = cityPoint(u, v), z = (0.8 + r()) * a.s
    dots += `M${f1(a.x)} ${f1(a.y)}h${f1(z)}v${f1(z * 0.7)}h${f1(-z)}z`
  }
  const far = cityPoint(0.5, -1.2).y
  return (
    <>
      <defs>
        <linearGradient id="city-sky" x1="0" y1={PAINT.y0} x2="0" y2={far} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={PAL.sky[0]} /><stop offset="0.7" stopColor={PAL.sky[1]} /><stop offset="1" stopColor={PAL.sky[2]} />
        </linearGradient>
        <linearGradient id="city-land" x1="0" y1={far} x2="0" y2={900} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={PAL.haze} /><stop offset="0.25" stopColor={PAL.land} /><stop offset="1" stopColor={PAL.land2} />
        </linearGradient>
        <radialGradient id="city-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={PAL.light} stopOpacity="0.16" /><stop offset="1" stopColor={PAL.light} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={PAINT.x0} y={PAINT.y0} width={PAINT.x1 - PAINT.x0} height={far - PAINT.y0} fill="url(#city-sky)" />
      <rect x={PAINT.x0} y={far} width={PAINT.x1 - PAINT.x0} height={PAINT.y1 - far} fill="url(#city-land)" />
      {figs.places.map((p) => {
        const a = CITY_ANCHORS[p.id]
        const rx = (p.type === 'area' || p.type === 'square' ? 70 : 48) * a.s
        return <ellipse key={p.id} cx={a.x} cy={a.y} rx={rx} ry={rx * CITY_SQUASH * 1.4} fill="url(#city-glow)" />
      })}
      <path d={dots} fill={PAL.light} opacity={0.5} />
      <path d={bright} fill={PAL.light2} opacity={0.85} />
    </>
  )
}

/** The 56 places: a small steady light each (the scenes draw what happens there). */
function Places() {
  let d = ''
  for (const p of figs.places) {
    const a = CITY_ANCHORS[p.id], r = 2.6 * a.s
    d += `M${f1(a.x - r)} ${f1(a.y)}a${f1(r)} ${f1(r * 0.8)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r * 0.8)} 0 1 0 ${f1(-2 * r)} 0`
  }
  return <path d={d} fill={PAL.place} opacity={0.9} />
}

export function CitySet(p: { time: 'night'; view: View; uid?: string }) {
  void p
  return (
    <g className="set-city">
      <Depth depth={0.9} still name="Indore at night: the ground"><Still k="city" draw={() => <Ground />} /></Depth>
      <Depth depth={0.5} still name="Indore at night: the places"><Still k="city" draw={() => <Places />} /></Depth>
    </g>
  )
}
