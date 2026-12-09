// The city's map, drawn once for beats 1 and 5 (B13, lane S1): the 56 real places as lamps at their true positions
// (loop.figs.json `places`, from lat and lon by FIGS's script), Rajwada standing as itself at its own point, and the four
// places FIGS names. No street, river or outline is invented: only a soft ground glow under the lamps.
// The city is tilted (y times TILT) so people, crews and Rajwada can stand on true points; an affine squash keeps every
// lamp's true place relative to the others. It never reads the clock: a beat gives it the lamps' light.
import type { ReactElement } from 'react'
import { PlaceLamp, Rajwada } from '../cast'
import { C, FONT_TEXT, lerp } from '../engine/kit'
import { figs } from '../figs'

export interface Place { id: string; name: string; label?: string; x: number; y: number; named?: boolean }
export interface MapBox { x: number; y: number; w: number; h: number }
/** A place on screen: x, y, and its depth (0 at the back of the city, 1 at the front) for sizing what stands there. */
export interface OnMap { id: string; name: string; label: string; x: number; y: number; d: number; named: boolean }

/** How much the ground is squashed: 1 is a flat map seen from overhead, 0.5 a slant. */
export const TILT = 0.42
export const PLACES: Place[] = ((figs as unknown as { places?: Place[] }).places ?? []).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
export const RAJWADA = 'rajwada'

/** Where the city sits in beats 1 and 5: the same box, so it comes back exactly where it was. */
export const CITY_BOX: MapBox = { x: 120, y: 40, w: 960, h: 440 }
/** The chief's place under the city, in both beats. */
export const CHIEF_AT: [number, number] = [600, 612]
/** Where a point drawn under cam(t, v, dur, 600, push) sits on the beat's last frame, for handIn and handOut (the kit's
 *  zoom is 1 at every size, so the anchor does not depend on the view). */
export function camEnd(x: number, y: number, s: number, push: number, at = 1): { x: number; y: number; s: number } {
  const z = 1 + push * at
  const r = (n: number) => Math.round(n * 100) / 100
  return { x: r(600 + (x - 600) * z), y: r(720 + (y - 720) * z), s: Math.round(s * z * 1000) / 1000 }
}
/** The inverse: the point to draw under the camera so that, at fraction `at` of the beat, it shows at (x, y). */
export function camBack(x: number, y: number, push: number, at: number): [number, number] {
  const z = 1 + push * at
  return [600 + (x - 600) / z, 720 + (y - 720) / z]
}

export interface MapFit {
  all: OnMap[]
  at: (id: string) => OnMap | undefined
  /** The ground's centre and radii on screen (for the glow under the lamps). */
  ground: { cx: number; cy: number; rx: number; ry: number }
  /** A figure's scale at depth d: the back of the city is a little smaller than the front. */
  depthS: (d: number) => number
}

/** Fits the city into `box` with one uniform scale, then tilts it, centred. */
export function mapFit(box: MapBox): MapFit {
  if (!PLACES.length) {
    const g = { cx: box.x + box.w / 2, cy: box.y + box.h / 2, rx: box.w / 2, ry: box.h / 2 }
    return { all: [], at: () => undefined, ground: g, depthS: () => 1 }
  }
  const xs = PLACES.map((p) => p.x)
  const ys = PLACES.map((p) => p.y)
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  const k = Math.min(box.w / Math.max(1, x1 - x0), box.h / Math.max(1, (y1 - y0) * TILT))
  const ox = box.x + (box.w - (x1 - x0) * k) / 2
  const oy = box.y + (box.h - (y1 - y0) * k * TILT) / 2
  const all: OnMap[] = PLACES.map((p) => ({
    id: p.id,
    name: p.name,
    label: p.label ?? p.name,
    x: ox + (p.x - x0) * k,
    y: oy + (p.y - y0) * k * TILT,
    d: (p.y - y0) / Math.max(1, y1 - y0),
    named: !!p.named,
  }))
  const byId = new Map(all.map((p) => [p.id, p]))
  // the glow sits on the dense middle of the city, not on the far outliers (IIM, Rau)
  const mx = all.reduce((s, p) => s + p.x, 0) / all.length
  const my = all.reduce((s, p) => s + p.y, 0) / all.length
  const ground = { cx: mx, cy: my, rx: ((x1 - x0) * k) / 2 + 40, ry: ((y1 - y0) * k * TILT) / 2 + 26 }
  return { all, at: (id) => byId.get(id), ground, depthS: (d) => lerp(0.82, 1, d) }
}

export interface CityMapProps {
  fit: MapFit
  uid: string
  /** The lamps' light, each 0..1 (a beat's ripple, or all on). */
  lamp: (p: OnMap, i: number) => number
  /** Rajwada's own light, 0..1. */
  rajwada?: number
  /** Rajwada's scale (the cast piece is 520 x 485 at 1). */
  rajwadaS?: number
  /** The ground glow, 0..1 (dusk to lit). */
  glow?: number
  /** The four names, 0..1. */
  names?: number
  /** Lamps dimmed (beat 5: the night waits; the halos carry the light). */
  dim?: number
}

/** The ground, the lamps, Rajwada and the four names. People, halos and crews are the beat's, drawn on top. */
export function CityMap({ fit, uid, lamp, rajwada = 1, rajwadaS = 0.26, glow = 1, names = 1, dim = 0 }: CityMapProps): ReactElement {
  const raj = fit.at(RAJWADA)
  const behind: ReactElement[] = []
  const front: ReactElement[] = []
  fit.all.forEach((p, i) => {
    if (p.id === RAJWADA) return
    const on = lamp(p, i) * (1 - dim * 0.55)
    const el = <PlaceLamp key={p.id} x={p.x} y={p.y} s={lerp(0.85, 1.1, p.d)} on={on} />
    if (raj && p.y < raj.y) behind.push(el)
    else front.push(el)
  })
  const g = fit.ground
  const nameSize = 30
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-ground`}>
          <stop offset="0" stopColor={C.map.land2} stopOpacity={1} />
          <stop offset="0.7" stopColor={C.map.land} stopOpacity={0.9} />
          <stop offset="1" stopColor={C.map.land} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${uid}-warm`}>
          <stop offset="0" stopColor={C.accent} stopOpacity={0.16} />
          <stop offset="1" stopColor={C.accent} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={g.cx} cy={g.cy} rx={g.rx * 1.25} ry={g.ry * 1.3} fill={`url(#${uid}-ground)`} />
      {glow > 0 && <ellipse cx={g.cx} cy={g.cy} rx={g.rx * 0.9} ry={g.ry * 0.9} fill={`url(#${uid}-warm)`} opacity={glow * (1 - dim * 0.6)} />}
      {behind}
      {raj && <Rajwada x={raj.x} y={raj.y} s={rajwadaS} lit={rajwada} />}
      {front}
      {names > 0 &&
        fit.all
          .filter((p) => p.named)
          .map((p) => {
            // Rajwada's name sits under it; the others beside their lamp, on the side away from Rajwada
            const side = p.id === RAJWADA ? 0 : raj && p.x < raj.x ? -1 : 1
            return (
              <text key={`n-${p.id}`} x={p.x + side * 16} y={side ? p.y + 10 : p.y + 40} textAnchor={side < 0 ? 'end' : side > 0 ? 'start' : 'middle'} fontFamily={FONT_TEXT} fontWeight={700} fontSize={nameSize} fill={C.fg} opacity={names * 0.88} stroke={C.bg} strokeWidth={7} paintOrder="stroke" strokeLinejoin="round">
                {p.label}
              </text>
            )
          })}
    </g>
  )
}
