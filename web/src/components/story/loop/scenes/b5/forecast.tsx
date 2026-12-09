// Beat 5, step 1: "Tonight's forecast" (8 s). Where a report is likely tonight, and how likely.
// The models (beat 4's lanterns) pour their light on the city at night. One comparison at a time: first an evening like
// this one with no summit (summit.tonight.without: five places, in the models' violet-white, each with its ten evenings);
// then "Summit tonight" lands on the calendar, the one place that drops out goes dark, and BCC's pool grows from nothing,
// in the same violet-white, the largest. BCC is the focal point: its hall and its parking road drawn on the
// map, its ten evenings large beside it, nine lit; then the parking road's own evenings warm from one to three. The legend
// says it once, large. Every number is summit's own or fig(). The rank climb is not drawn (S1's call, 00:00).
import type { SceneArgs } from '../../engine/types'
import { GroundPool, LAMP, LIGHT, Label, MODEL, NightWindow } from '../../art'
import { CalendarPage, Lantern, StreetLamp } from '../../cast'
import { Camera, Glow, lensAt, phase, sway, type Shot } from '../../kit'
import { CITY_ANCHORS, CitySet } from '../../sets'

export const LEN = 8000
export const FIGURE_AT = 6000
// keys on frames where something happens (board critic, 01:09): the evenings lighting, the calendar's drop, BCC's row
export const KEYS = [2100, 3400, 4400]

/** The forecast is the models' light (violet-white); amber only where a report changed it (the parking road). */
export const MODEL_LIGHT = MODEL.core
export const AMBER = LAMP.amber

/** From the lanterns down to the city, in on the pools with BCC up and right of centre. */
export const MAP = { x: 845, y: 385, zoom: 1.55 }
/** Where BCC shows on the frame once the camera is on the map (the legend's leader ends there). */
const MAP_BCC = { x: 800 + (CITY_ANCHORS.bcc.x - MAP.x) * MAP.zoom, y: 450 + (CITY_ANCHORS.bcc.y - MAP.y) * MAP.zoom }
export const SHOTS: Shot[] = [
  { at: 0, x: 800, y: 300, zoom: 1 },
  { at: 200, x: 800, y: 300, zoom: 1 },
  { at: 1500, ...MAP, ease: 'inOut' },
]

export const LANTERNS = [
  { x: 560, y: 60, kind: 'demand' as const, agent: 'event_ops' as const },
  { x: 800, y: 40, kind: 'ttf' as const, agent: 'sanitation' as const },
  { x: 1040, y: 60, kind: 'demand' as const, agent: 'women_safety' as const },
]

export const place = (id: string) => CITY_ANCHORS[id] ?? CITY_ANCHORS.bcc
/** BCC's own ten evenings and the parking road's, beside it on the map (world units; drawn at a size fixed on the frame). */
export const BCC_TALLY = { dx: 112, dy: -4 }

/**
 * Ten evenings as ten nights in a wall (ART's things, 01:11: never a grid of squares): a strip of wall with ten windows in
 * a row, `lit` of them lit (fractional: the next one warming), in the models' violet-white unless `warm(i)` says
 * otherwise (amber where a report changed it). x, y: the row's centre (or its left end, `left`).
 */
function Nights({ x, y, s, lit, o = 1, left = false, warm }: { x: number; y: number; s: number; lit: number; o?: number; left?: boolean; warm?: (i: number) => string | undefined }) {
  if (o <= 0) return null
  const W = 52, w = 40, h = 54
  const x0 = left ? 0 : -(10 * W) / 2
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <rect x={x0 - 14} y={-h / 2 - 16} width={10 * W + 16} height={h + 40} rx={4} fill="#231A36" />
      <rect x={x0 - 14} y={-h / 2 - 16} width={10 * W + 16} height={5} fill="#3A2D52" />
      {Array.from({ length: 10 }, (_, i) => (
        <NightWindow key={i} x={x0 + i * W} y={-h / 2} w={w} h={h} k={Math.max(0, Math.min(1, lit - i))} warm={warm?.(i) ?? MODEL.core} />
      ))}
    </g>
  )
}
/** A forecast pool as light on the ground: the blocks round the place lit by how near they are (ART's GroundPool). */
function Lit({ x, y, s, chance, k }: { x: number; y: number; s: number; chance: number; k: number }) {
  if (k <= 0) return null
  return <GroundPool x={x} y={y} r={130 * Math.sqrt(chance) * s} cell={20 * s} k={k} />
}
export const ROAD_TALLY = { dx: 118, dy: 52 }

/** BCC on the map: its long hall with lit glass, the parking road beside it with its one dead lamp. */
export function BccOnMap({ x, y, z, lit = 1 }: { x: number; y: number; z: number; lit?: number }) {
  const k = 1.6 / z
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-62 8 L-40 -6 L46 -6 L64 8 Z" fill="#2A2142" />
      <path d="M-40 -6 L-40 -22 Q3 -34 46 -22 L46 -6 Z" fill="#3A2E5A" />
      <path d="M-36 -9 L-36 -18 Q3 -28 42 -18 L42 -9 Z" fill="#FFE2B0" opacity={0.35 + 0.5 * lit} />
      <path d="M-70 22 L-10 30" stroke="#4A3E68" strokeWidth={5} strokeLinecap="round" />
      <circle cx={-46} cy={20} r={2.6} fill="#5A4E78" />
    </g>
  )
}

/** The forecast's picture at t (step 1's ms); `fade` takes its extras (lanterns, calendar, the road's tally) away. */
export function Forecast({ a, t, fade = 0 }: { a: SceneArgs; t: number; fade?: number }) {
  const tn = a.summit.tonight
  const z = lensAt(t, SHOTS, a.view).zoom
  const keep = 1 - fade
  const B = place('bcc')
  const bcc = tn.with.find((w) => w.place_id === 'bcc')
  const day = a.fig('SUMMIT_DAY').split(' ')
  const cal = phase(t, 3300, 300, 'snap')
  const ribbon = phase(t, 3600, 400, 'out')
  const landed = phase(t, 3900, 400, 'inOut')
  const swap = phase(t, 4100, 500, 'inOut')
  // the calendar at 1.35 (its weekday, CAST's smallest word, at 18 px or more at 1280x720: M3), a little further right
  const CAL = { x: B.x + 318, y: B.y + 16 }
  const road = tn.road
  return (
    <g>
      {LANTERNS.map((l, i) => (
        <Lantern key={i} x={l.x} y={l.y + 4 * sway(30 + i, a.life, 0.3)} s={0.9} kind={l.kind} agent={l.agent}
          lit={0.4 + 0.6 * phase(t, 200 + i * 120, 1200, 'inOut')} k={keep} o={1 - phase(t, 1100, 500, 'in')} />
      ))}
      {/* Without the summit: five pools in the models' light, each with its ten evenings. */}
      {tn.without.map((w, i) => {
        const p = place(w.place_id)
        // Two places close together (Rajwada's stalls and Sarafa) would lay their evenings over each other: the later one's
        // go above its pool.
        const crowded = tn.without.slice(0, i).some((v) => { const q = place(v.place_id); return Math.abs(q.x - p.x) < 90 && Math.abs(q.y - p.y) < 70 })
        const ty = crowded ? p.y - 40 / z * 1.6 - 34 / z : p.y + 40 / z * 1.6
        const still = tn.with.find((v) => v.place_id === w.place_id)
        const gone = still ? 0 : swap
        const start = 1500 + i * 140
        return (
          <g key={w.place_id} opacity={1 - gone}>
            {/* Colour script panel 10: one lead light, BCC's; once it lands the others dim. */}
            <Lit x={p.x} y={p.y} s={p.s} chance={w.in10 / 10} k={phase(t, start, 700, 'out') * (1 - 0.45 * swap)} />
          </g>
        )
      })}
      {/* the rows of nights over all the lit ground (a second pass) */}
      {tn.without.map((w, i) => {
        const p = place(w.place_id)
        // Two places close together (Rajwada's stalls and Sarafa) would lay their evenings over each other: the later one's
        // go above its pool.
        const crowded = tn.without.slice(0, i).some((v) => { const q = place(v.place_id); return Math.abs(q.x - p.x) < 90 && Math.abs(q.y - p.y) < 70 })
        const ty = crowded ? p.y - 40 / z * 1.6 - 34 / z : p.y + 40 / z * 1.6
        const still = tn.with.find((v) => v.place_id === w.place_id)
        const gone = still ? 0 : swap
        const start = 1500 + i * 140
        return (
          <g key={w.place_id} opacity={1 - gone}>
            <Nights x={p.x} y={ty} s={0.34 / z} lit={w.in10 * phase(t, 2100 + i * 120, 500, 'inOut')} o={phase(t, 2100 + i * 120, 200)} />
          </g>
        )
      })}
      {/* BCC: the focal point. Dim until the summit lands; then its pool grows from nothing, the largest. */}
      <Glow x={B.x} y={B.y} r={LIGHT.glow.forecast.r * 1.8 * (bcc ? Math.sqrt(bcc.in10 / 10) : 0) * swap} color={LIGHT.glow.forecast.color} k={LIGHT.glow.forecast.k} />
      {bcc && <Lit x={B.x} y={B.y} s={B.s * 1.15} chance={bcc.in10 / 10} k={swap} />}
      <BccOnMap x={B.x} y={B.y} z={z} lit={0.4 + 0.6 * swap} />
      {/* BCC named as the landmark it is (list 3, item 5) */}
      <Label x={B.x - 70 / z} y={B.y + 14 / z} text="BCC" size={30} anchor="end" o={phase(t, 1800, 400, 'out') * keep} />
      {bcc && (
        <Nights x={B.x + 62 / z} y={B.y + BCC_TALLY.dy} s={0.5 / z} left
          lit={Math.min(1, phase(t, 3600, 250)) + (bcc.in10 - 1) * phase(t, 3850, 550, 'linear')} o={phase(t, 3500, 200)} />
      )}
      {/* The parking road's own chance of another dark-road report: from about one evening in ten to about three. */}
      <g opacity={phase(t, 5200, 250) * keep}>
        <StreetLamp x={B.x + 30 / z} y={B.y + ROAD_TALLY.dy + 22 / z} s={0.14 / z} on={0} pool={false} />
        {/* The models' violet-white, with amber only on the evenings the dark-road report added. */}
        <Nights x={B.x + 74 / z} y={B.y + ROAD_TALLY.dy + 4 / z} s={0.34 / z} left
          warm={(i) => (i >= (road.in10_before ?? 0) && i < (road.in10_after ?? 0) ? LAMP.warm : undefined)}
          lit={(road.in10_before ?? 0) + ((road.in10_after ?? 0) - (road.in10_before ?? 0)) * phase(t, 5400, 400, 'snap')} />
      </g>
      {cal > 0 && (
        <g opacity={cal * keep} transform={`translate(${CAL.x} ${CAL.y + 30 * (1 - cal)}) scale(${1 / z})`}>
          {/* The paper calendar standing in the forecast's light (ART, 01:11): lit from behind, a pool at its foot. */}
          <Glow x={0} y={-10} r={230} color={MODEL.glow} k={0.35 * landed} />
          <g transform="translate(0 136) scale(1 0.28)"><Glow x={0} y={0} r={210} color={MODEL.glow} k={0.7 * landed} /></g>
          <CalendarPage x={0} y={0} s={1.35} r={-4 * (1 - landed)} day={day[0]} month={day[1]} weekday={a.fig('SUMMIT_WEEKDAY')} mark={ribbon} />
          <Label x={0} y={172} text={a.say('summit_tonight')} size={40} anchor="middle" o={ribbon} />
          <path d={`M-40 190 Q-120 ${150 + 40 * landed} ${(B.x - CAL.x) * z + 20} ${(B.y - CAL.y) * z - 30}`} fill="none" stroke={MODEL.glow} strokeWidth={3} strokeDasharray="2 9" strokeLinecap="round" opacity={landed} />
        </g>
      )}
    </g>
  )
}

export function TonightsForecast(a: SceneArgs) {
  const t = a.t
  return (
    <g>
      <Camera t={t} view={a.view} shots={SHOTS} life={a.life} drift={t >= FIGURE_AT ? 2 : 0}>
        <CitySet time="night" view={a.view} uid="s1-b5" />
        <Forecast a={a} t={t} />
      </Camera>
      <Label x={720} y={78} text={a.say('legend')} size={40} anchor="middle" long o={phase(t, 3900, 450, 'out')}
        to={[MAP_BCC.x, MAP_BCC.y - 75]} />
      <Label x={1560} y={874} text={a.say('label')} size={30} anchor="end" long o={0.85} />
    </g>
  )
}
