// SETS (B14): Indore late at night, on ART's STAGE.city (round 4), seen from the south and above, north at the far edge. The 56
// places stand at their true positions (figs.places' u and v, at the places' true width to height); no street is drawn,
// because no file the loop may read holds the city's streets: the ground is soft lit blocks, thickest round the places and
// thinning between them, with the stage's far dark over the far edge.
import type { ReactNode } from 'react'

import { LAMP, STAGE, mixLab, nightStage } from '../art'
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

/**
 * ART's round 4 (ART.md, "Chapter colour, round 4"): the night city is STAGE.city, cool and dark, no speckle, no violet,
 * no glow masses; its light is the forecast's warm pools (the scene's GroundPool), its rim a faint MOON on each block's
 * far side. The blocks thicken round the places in the road's value, not in light.
 */
const NIGHT = nightStage('city', LAMP.pool, LAMP.core)
const PAL = {
  far: STAGE.city.far,
  bg: STAGE.city.bg,
  block: [mixLab(STAGE.city.bg, STAGE.city.block, 0.55), STAGE.city.block, mixLab(STAGE.city.block, STAGE.city.road, 0.45), mixLab(STAGE.city.block, STAGE.city.road, 0.8)],
  rim: NIGHT.rim,
  place: LAMP.core,
}

/** How near (u, v) is to the nearest place, 0..1: the city is thick round its places. */
function density(u: number, v: number) {
  let d = 9
  for (const p of figs.places) { const e = Math.hypot(p.u - u, (p.v - v) / ASPECT); if (e < d) d = e }
  return Math.exp(-d * 7)
}

function Sky() {
  return (
    <>
      <defs>
        <linearGradient id="city-sky" x1="0" y1={FAR - 600} x2="0" y2={FAR + 40} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={PAL.far} /><stop offset="1" stopColor={PAL.bg} />
        </linearGradient>
      </defs>
      <rect x={PAINT.x0} y={PAINT.y0} width={PAINT.x1 - PAINT.x0} height={FAR + 200 - PAINT.y0} fill="url(#city-sky)" />
    </>
  )
}
const FAR = cityPoint(0.5, -0.6).y

function Ground() {
  // Soft lit blocks on a grid of ground cells, each kept with a chance that falls off away from every place; windows in the
  // thicker ones. A block is a ground quad (no extrusion), so nothing reads as a street: the gaps are only gaps.
  const r = rng(56)
  const tones = ['', '', '', '']
  let rims = ''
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
    rims += `M${f1(q[0].x)} ${f1(q[0].y)}L${f1(q[1].x)} ${f1(q[1].y)}`
    // The same draws as before (so every block keeps its place and shape), now unused: the windows are gone (no speckle).
    const n = i === 3 ? 3 : i === 2 ? 2 : r() < 0.4 ? 1 : 0
    for (let j = 0; j < n; j++) { r(); r(); r() }
  }
  return (
    <>
      <rect x={PAINT.x0} y={FAR} width={PAINT.x1 - PAINT.x0} height={PAINT.y1 - FAR} fill={PAL.bg} />
      {tones.map((d, i) => <path key={i} d={d} fill={PAL.block[i]} />)}
      <path d={rims} stroke={PAL.rim} strokeWidth={0.6} opacity={0.2} />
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

/** Indore at night on ART's STAGE.city (`time` is kept for the contract; the city has one night now). */
export function CitySet(p: { time?: 'night' | 'late'; view: View; uid?: string; children?: ReactNode }) {
  void p
  return (
    <g className="set-city">
      <Depth depth={1} still name="Indore at night: the sky"><Still k="city-sky" draw={() => <Sky />} /></Depth>
      <Depth depth={0.5} still name="Indore at night: the ground"><Still k="city" draw={() => <Ground />} /></Depth>
      <Depth depth={0.5} still name="Indore at night: the places"><Still k="city-places" draw={() => <Places />} /></Depth>
      {p.children}
    </g>
  )
}
