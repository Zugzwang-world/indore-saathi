// SETS (B14): Indore late at night, in the look (lamp-light), seen from the south and above, north at the far edge. The 56
// places stand at their true positions (figs.places' u and v, at the places' true width to height); no street is drawn,
// because no file the loop may read holds the city's streets: the ground is soft lit blocks, thickest round the places and
// thinning between them, with the night's sky over the far edge and haze where the two meet.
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

/** Late night (STUDY move 14): the sky darker than BCC's dusk, the city's blocks plum with warm windows. */
const PAL = {
  sky: ['#05041A', '#0E0A2A', '#1E1640', '#3A2250', '#5E3050'],
  star: '#FFF3E6',
  haze: '#4A2C52',
  land: ['#0C0A1E', '#120E26'],
  block: ['#141028', '#1B1430', '#271B3B', '#372440'],
  rim: '#5A3A5A',
  window: '#FFC27A',
  glow: ['#FFE2A8', '#FFB547', '#E9784A'],
  place: '#FFE2A8',
}

/** How near (u, v) is to the nearest place, 0..1: the city is thick round its places. */
function density(u: number, v: number) {
  let d = 9
  for (const p of figs.places) { const e = Math.hypot(p.u - u, (p.v - v) / ASPECT); if (e < d) d = e }
  return Math.exp(-d * 7)
}

function Sky() {
  const r = rng(57)
  let stars = ''
  for (let i = 0; i < 160; i++) { const x = PAINT.x0 + r() * (PAINT.x1 - PAINT.x0), y = PAINT.y0 + r() * (FAR - PAINT.y0 - 40), s = 0.5 + r() * 1.4; stars += `M${f1(x)} ${f1(y)}h${f1(s)}v${f1(s)}h${f1(-s)}z` }
  return (
    <>
      <defs>
        <linearGradient id="city-sky" x1="0" y1={PAINT.y0} x2="0" y2={FAR + 40} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={PAL.sky[0]} /><stop offset="0.5" stopColor={PAL.sky[1]} /><stop offset="0.8" stopColor={PAL.sky[2]} />
          <stop offset="0.94" stopColor={PAL.sky[3]} /><stop offset="1" stopColor={PAL.sky[4]} />
        </linearGradient>
      </defs>
      <rect x={PAINT.x0} y={PAINT.y0} width={PAINT.x1 - PAINT.x0} height={FAR + 200 - PAINT.y0} fill="url(#city-sky)" />
      <path d={stars} fill={PAL.star} opacity={0.5} />
    </>
  )
}
const FAR = cityPoint(0.5, -0.6).y

function Ground() {
  // Soft lit blocks on a grid of ground cells, each kept with a chance that falls off away from every place; windows in the
  // thicker ones. A block is a ground quad (no extrusion), so nothing reads as a street: the gaps are only gaps.
  const r = rng(56)
  const tones = ['', '', '', '']
  let win = '', rims = ''
  const cu = 0.019, cv = cu * ASPECT
  let row = 0
  for (let v = -0.6; v < 1.25; v += cv, row++) for (let u = -0.35 + (row % 3) * cu * 0.33; u < 1.35; u += cu) {
    const k = density(u + cu / 2, v + cv / 2)
    if (r() > 0.06 + k * 1.05) continue
    // An irregular block: its size, place in the cell and turn on the ground all seeded, so the gaps never line up as streets.
    const w = cu * (0.35 + r() * 0.6 + k * 0.2), h = cv * (0.35 + r() * 0.6 + k * 0.2)
    const cu0 = u + cu / 2 + (r() - 0.5) * cu * 0.6, cv0 = v + cv / 2 + (r() - 0.5) * cv * 0.6
    const th = (r() - 0.5) * 0.7, c = Math.cos(th), sn = Math.sin(th)
    const at = (x: number, y: number) => cityPoint(cu0 + x * c - (y / ASPECT) * sn, cv0 + (x * sn + (y / ASPECT) * c) * ASPECT)
    const q = [at(-w / 2, -h / 2), at(w / 2, -h / 2), at(w / 2, h / 2), at(-w / 2, h / 2)]
    const i = k > 0.62 ? 3 : k > 0.4 ? 2 : k > 0.2 ? 1 : 0
    tones[i] += `M${f1(q[0].x)} ${f1(q[0].y)}L${f1(q[1].x)} ${f1(q[1].y)}L${f1(q[2].x)} ${f1(q[2].y)}L${f1(q[3].x)} ${f1(q[3].y)}Z`
    if (i >= 2) rims += `M${f1(q[0].x)} ${f1(q[0].y)}L${f1(q[1].x)} ${f1(q[1].y)}`
    const n = i === 3 ? 3 : i === 2 ? 2 : r() < 0.4 ? 1 : 0
    for (let j = 0; j < n; j++) {
      const a = at((r() - 0.5) * w, (r() - 0.5) * h), z = (0.9 + r() * 1.1) * a.s
      win += `M${f1(a.x)} ${f1(a.y)}h${f1(z)}v${f1(z * 0.75)}h${f1(-z)}z`
    }
  }
  return (
    <>
      <defs>
        <linearGradient id="city-land" x1="0" y1={FAR} x2="0" y2={900} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={PAL.haze} /><stop offset="0.18" stopColor={PAL.land[0]} /><stop offset="1" stopColor={PAL.land[1]} />
        </linearGradient>
        <linearGradient id="city-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={PAL.haze} stopOpacity="0" /><stop offset="0.5" stopColor={PAL.haze} stopOpacity="0.55" /><stop offset="1" stopColor={PAL.haze} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="city-glow">
          <stop offset="0" stopColor={PAL.glow[0]} stopOpacity="0.3" /><stop offset="0.3" stopColor={PAL.glow[1]} stopOpacity="0.12" /><stop offset="1" stopColor={PAL.glow[2]} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={PAINT.x0} y={FAR} width={PAINT.x1 - PAINT.x0} height={PAINT.y1 - FAR} fill="url(#city-land)" />
      {tones.map((d, i) => <path key={i} d={d} fill={PAL.block[i]} />)}
      <path d={rims} stroke={PAL.rim} strokeWidth={0.7} opacity={0.4} />
      {figs.places.map((p) => {
        const a = CITY_ANCHORS[p.id]
        const rx = (p.type === 'area' || p.type === 'square' ? 80 : 56) * a.s
        return <ellipse key={p.id} cx={a.x} cy={a.y} rx={rx} ry={rx * CITY_SQUASH * 1.4} fill="url(#city-glow)" />
      })}
      <path d={win} fill={PAL.window} opacity={0.75} />
      {/* Haze where the far city meets the sky. */}
      <rect x={PAINT.x0} y={FAR - 90} width={PAINT.x1 - PAINT.x0} height={220} fill="url(#city-haze)" />
    </>
  )
}

/** The 56 places: a small steady warm light each (the scenes draw what happens there). */
function Places() {
  let d = ''
  for (const p of figs.places) {
    const a = CITY_ANCHORS[p.id], r = 2.6 * a.s
    d += `M${f1(a.x - r)} ${f1(a.y)}a${f1(r)} ${f1(r * 0.8)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r * 0.8)} 0 1 0 ${f1(-2 * r)} 0`
  }
  return <path d={d} fill={PAL.place} opacity={0.95} />
}

/** The places' lights alone, for the scene's KIT `Lights`. */
export function CityLights() {
  return <Depth depth={0.5}><Places /></Depth>
}

export function CitySet(p: { time: 'night'; view: View; uid?: string }) {
  void p
  return (
    <g className="set-city">
      <Depth depth={1} still name="Indore at night: the sky"><Still k="city-sky" draw={() => <Sky />} /></Depth>
      <Depth depth={0.5} still name="Indore at night: the ground"><Still k="city" draw={() => <Ground />} /></Depth>
      <Depth depth={0.5} still name="Indore at night: the places"><Still k="city-places" draw={() => <Places />} /></Depth>
    </g>
  )
}
