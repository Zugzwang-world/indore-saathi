// Beat 5, step 1: "Tonight's forecast" (8 s). Where a report is likely tonight, and how likely.
// S1 list 4 (01:57): the models turn to face Indore. Each of the five lanterns that has a forecast for tonight dives on an
// arc into the map and lands where it predicts; its pool blooms out of it, BCC's first and brightest. A few unnamed streets
// and an unnamed river are drawn so the ground reads as a city; BCC is drawn as the hall it is. The calendar's
// "Summit tonight" travels to BCC, BCC swells, and the calendar steps down. Each pool has its ten evenings (ART's
// NightWindows): BCC's large enough to read, the other four smaller and dimmer. In the hold BCC's nine light one at a time.
// Every number is summit's own or fig(). The places stand at their true relative positions (figs.places' u and v, from
// places.json's lat and lon); only BCC and the five pools are named, by the loop's own place names. The streets and the
// river are schematic and unnamed (the lead's truth call, 01:52): no file the loop reads holds Indore's streets.
import type { SceneArgs } from '../../engine/types'
import { GroundPool, LIGHT, Label, MODEL, NightWindow } from '../../art'
import { CalendarPage, Lantern } from '../../cast'
import { Camera, Glow, lensAt, phase, sway, type Lens, type Shot } from '../../kit'
import { CITY_ANCHORS, CitySet, cityPoint } from '../../sets'
import { onFrame } from '../b1/staging'

export const LEN = 8000
export const FIGURE_AT = 6000
/** Keys on frames where something happens: BCC's lantern landed, "Summit tonight" at BCC, BCC's evenings lighting. */
export const KEYS = [1500, 3100, 5600]

/** The forecast is the models' light (violet-white). */
export const MODEL_LIGHT = MODEL.core

/** From the lanterns down to the city, in on the pools with BCC up and right of centre. */
export const MAP = { x: 845, y: 395, zoom: 1.55 }
export const SHOTS: Shot[] = [
  { at: 0, x: 800, y: 300, zoom: 1 },
  { at: 250, x: 800, y: 300, zoom: 1 },
  { at: 1600, ...MAP, ease: 'inOut' },
]

export const place = (id: string) => CITY_ANCHORS[id] ?? CITY_ANCHORS.bcc
const fr = (lens: Lens, x: number, y: number) => onFrame(lens, 0.5, x, y)

/** Which agent's lantern carries each kind of forecast. */
const AGENT_OF = { crowd: 'event_ops', garbage: 'sanitation', road: 'traffic', safety: 'women_safety' } as const
/** When each lantern lands (BCC first, then the rest a beat apart), and how long its dive takes. */
const LAND = (i: number) => (i === 0 ? 1350 : 1600 + (i - 1) * 170)
const DIVE = 820
/** BCC's evenings: the row in, then one evening lit at a time through the hold (the tenth stays dark). */
const ROW_IN = 3300
const TICK_AT = 4000
const TICK_GAP = 390

// ---- a few schematic lines: unnamed streets and an unnamed river (no street data in the loop's files) -----------------------
type UV = [number, number]
const AB_ROAD: UV[] = [[0.8, -0.02], [0.722, 0.237], [0.684, 0.345], [0.661, 0.406], [0.644, 0.439], [0.6, 0.56], [0.53, 0.597], [0.42, 0.679], [0.25, 0.83]]
const MG_ROAD: UV[] = [[0.441, 0.441], [0.556, 0.44], [0.605, 0.419], [0.661, 0.406]]
const RING_ROAD: UV[] = [[0.722, 0.237], [0.776, 0.248], [0.768, 0.357], [0.794, 0.43], [0.784, 0.517], [0.7, 0.65], [0.503, 0.703], [0.287, 0.736]]
const BCC_LINK: UV[] = [[0.63, 0.166], [0.66, 0.2], [0.722, 0.237]]
const RIVER: UV[] = [[0.3, 0.84], [0.35, 0.64], [0.385, 0.49], [0.425, 0.455], [0.432, 0.42], [0.47, 0.35], [0.5, 0.25], [0.53, 0.12], [0.55, -0.05]]

/** A smooth line through points on the ground (quadratic through the midpoints). */
function line(pts: UV[]) {
  const p = pts.map(([u, v]) => cityPoint(u, v))
  let d = `M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i].x + p[i + 1].x) / 2, my = (p[i].y + p[i + 1].y) / 2
    d += ` Q${p[i].x.toFixed(1)} ${p[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`
  }
  const l = p[p.length - 1]
  return d + ` L${l.x.toFixed(1)} ${l.y.toFixed(1)}`
}
const D = { ab: line(AB_ROAD), mg: line(MG_ROAD), ring: line(RING_ROAD), link: line(BCC_LINK), river: line(RIVER) }

/** The roads as pale lines with a lit centre, the river a deep blue band with a sheen. */
function Lines({ z, o }: { z: number; o: number }) {
  if (o <= 0) return null
  const w = 1 / z
  return (
    <g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={D.river} stroke="#14283F" strokeWidth={16 * w} />
      <path d={D.river} stroke="#2F5A7E" strokeWidth={6 * w} opacity={0.8} />
      {[D.ab, D.ring, D.mg, D.link].map((d, i) => (
        <g key={i}>
          <path d={d} stroke="#3B3156" strokeWidth={(i < 2 ? 9 : 6) * w} />
          <path d={d} stroke="#9C8FC4" strokeWidth={(i < 2 ? 2.2 : 1.6) * w} opacity={0.55} />
        </g>
      ))}
    </g>
  )
}

/**
 * Ten evenings as ten nights in a wall (ART's things: never a grid of squares): a strip of wall with ten windows in a row,
 * `lit` of them lit (fractional: the next one warming), in the models' violet-white. x, y: the row's centre.
 */
function Nights({ x, y, s, lit, o = 1, flash = -1, life = 0 }: { x: number; y: number; s: number; lit: number; o?: number; flash?: number; life?: number }) {
  if (o <= 0) return null
  const W = 52, w = 40, h = 54
  const x0 = -(10 * W) / 2 + (W - w) / 2
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <rect x={x0 - 14} y={-h / 2 - 16} width={10 * W + 16} height={h + 40} rx={4} fill="#231A36" />
      <rect x={x0 - 14} y={-h / 2 - 16} width={10 * W + 16} height={5} fill="#3A2D52" />
      {Array.from({ length: 10 }, (_, i) => {
        const k = Math.max(0, Math.min(1, lit - i))
        return (
          <g key={i}>
            {/* the evening that has just lit swells once */}
            {i === flash && <Glow x={x0 + i * W + w / 2} y={0} r={70} color={MODEL.glow} k={0.9 * (1 - k * 0.6)} />}
            <NightWindow x={x0 + i * W} y={-h / 2} w={w} h={h} k={k * (0.92 + 0.08 * sway(80 + i, life, 0.4))} warm={MODEL.core} />
          </g>
        )
      })}
    </g>
  )
}

/** A forecast pool as light on the ground: the blocks round the place lit by how near they are (ART's GroundPool). */
function Lit({ x, y, s, chance, k }: { x: number; y: number; s: number; chance: number; k: number }) {
  if (k <= 0) return null
  return <GroundPool x={x} y={y} r={130 * Math.sqrt(chance) * s} cell={20 * s} k={k} />
}

/** BCC on the map: its long hall with lit glass and a roof that catches the light, large enough to be the landmark. */
export function BccOnMap({ x, y, z, lit = 1 }: { x: number; y: number; z: number; lit?: number }) {
  const k = 2.6 / z
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-62 8 L-40 -6 L46 -6 L64 8 Z" fill="#2A2142" />
      <path d="M-40 -6 L-40 -22 Q3 -36 46 -22 L46 -6 Z" fill="#3A2E5A" />
      <path d="M-40 -22 Q3 -36 46 -22" stroke="#B9AEE0" strokeWidth={1.4} fill="none" opacity={0.4 + 0.5 * lit} />
      <path d="M-36 -9 L-36 -18 Q3 -29 42 -18 L42 -9 Z" fill="#FFE2B0" opacity={0.35 + 0.55 * lit} />
    </g>
  )
}

/** The city's picture at t: the lines, the pools, the evenings and BCC (world units, inside the camera). `fade` takes
 * the evenings and the calendar away (step 2 keeps the pools and BCC). */
export function Forecast({ a, t, fade = 0 }: { a: SceneArgs; t: number; fade?: number }) {
  const tn = a.summit.tonight
  const lens = lensAt(t, SHOTS, a.view)
  const z = lens.zoom
  const keep = 1 - fade
  const B = place('bcc')
  const bcc = tn.with.find((w) => w.place_id === 'bcc')
  // "Summit tonight" reaches BCC at 2,950: BCC swells.
  const swell = phase(t, 2950, 500, 'out')
  const lines = phase(t, 900, 900, 'inOut')
  return (
    <g>
      <Lines z={z} o={lines} />
      {tn.with.map((w, i) => {
        const p = place(w.place_id)
        const k = phase(t, LAND(i), 700, 'out')
        const lead = w.place_id === 'bcc'
        return <Lit key={w.place_id} x={p.x} y={p.y} s={p.s * (lead ? 1.15 + 0.2 * swell : 1)} chance={w.in10 / 10} k={k * (lead ? 1 : 0.62)} />
      })}
      {bcc && <Glow x={B.x} y={B.y} r={LIGHT.glow.forecast.r * (1.6 + 0.5 * swell)} color={LIGHT.glow.forecast.color} k={LIGHT.glow.forecast.k * phase(t, LAND(0), 600, 'out')} />}
      <g opacity={phase(t, LAND(0) - 200, 350, "out")}><BccOnMap x={B.x} y={B.y} z={z} lit={phase(t, LAND(0), 500, "out")} /></g>
      {/* The other four pools' evenings: smaller and dimmer, under (or over, where two places crowd) each pool. */}
      {tn.with.map((w, i) => {
        if (w.place_id === 'bcc') return null
        const p = place(w.place_id)
        const crowded = tn.with.slice(0, i).some((v) => { const q = place(v.place_id); return v.place_id !== 'bcc' && Math.abs(q.x - p.x) < 90 && Math.abs(q.y - p.y) < 70 })
        const ty = crowded ? p.y - 34 / z : p.y + 30 / z
        const on = phase(t, LAND(i) + 400, 400, 'out')
        return <Nights key={w.place_id} x={p.x} y={ty} s={0.3 / z} lit={w.in10 * on} o={0.62 * on * keep} life={a.life} />
      })}
    </g>
  )
}

/** BCC's own ten evenings, on the frame under BCC: each window 30 units wide or more; one lit at a time in the hold. */
function BccNights({ a, t, lens }: { a: SceneArgs; t: number; lens: Lens }) {
  const bcc = a.summit.tonight.with.find((w) => w.place_id === 'bcc')
  if (!bcc) return null
  const B = fr(lens, place('bcc').x, place('bcc').y)
  const n = Math.max(0, Math.min(bcc.in10, (t - TICK_AT) / TICK_GAP + 1))
  const lit = Math.floor(n) + Math.min(1, (n % 1) * 2.5)
  const flash = t >= TICK_AT && n < bcc.in10 + 0.5 ? Math.floor(n) : -1
  return <Nights x={B.x} y={B.y + 92} s={0.78} lit={t < TICK_AT ? 0 : lit} flash={flash} o={phase(t, ROW_IN, 350, 'out')} life={a.life} />
}

/** The lanterns turn to face Indore: each lifts (a breath), then dives on an arc to the place it predicts and goes into
 * its pool with a ring of light (frame units, outside the camera). */
function Dive({ a, t, lens }: { a: SceneArgs; t: number; lens: Lens }) {
  const tn = a.summit.tonight
  const n = tn.with.length
  return (
    <g>
      {tn.with.map((w, i) => {
        const land = LAND(i), start = land - DIVE
        const done = phase(t, land, 260, 'out')
        if (done >= 1 && t > land + 700) return null
        const P0 = { x: 800 + (i - (n - 1) / 2) * 190, y: 205 + 22 * Math.abs(i - (n - 1) / 2) }
        const p = place(w.place_id)
        const P1 = fr(lens, p.x, p.y - 10)
        const lift = phase(t, start - 260, 260, 'inOut') * (1 - phase(t, start, 200, 'in'))
        const q = phase(t, start, DIVE, 'in')
        // the arc: out to the side it is going, then down into its place
        const cx = P0.x + (P1.x - P0.x) * 0.15 + (P1.x >= P0.x ? 1 : -1) * 120, cy = P0.y - 70
        const m = 1 - q
        const x = m * m * P0.x + 2 * m * q * cx + q * q * P1.x
        const y = m * m * P0.y + 2 * m * q * cy + q * q * P1.y - 18 * lift
        const lead = w.place_id === 'bcc'
        const s = (lead ? 1.25 : 1.0) * (1 - 0.6 * q) * (1 - 0.6 * done)
        const tilt = (P1.x - P0.x > 0 ? 1 : -1) * 18 * Math.sin(Math.PI * q) + 3 * sway(40 + i, a.life, 0.3) * (1 - q)
        const ring = phase(t, land, 650, 'out')
        return (
          <g key={w.place_id}>
            <Lantern x={x} y={y} s={s} kind="demand" agent={AGENT_OF[w.kind as keyof typeof AGENT_OF] ?? 'event_ops'}
              lit={0.55 + 0.45 * phase(t, start - 260, 500, 'out')} swing={tilt} o={1 - done} />
            {t >= land && (
              <circle cx={P1.x} cy={P1.y + 10} r={(lead ? 120 : 80) * ring} fill="none" stroke={MODEL.core}
                strokeWidth={4 * (1 - ring) + 0.5} opacity={0.9 * (1 - ring)} transform={`translate(${P1.x} ${P1.y + 10}) scale(1 0.45) translate(${-P1.x} ${-P1.y - 10})`} />
            )}
          </g>
        )
      })}
    </g>
  )
}

/** The calendar: it drops in to the right of BCC; its "Summit tonight" travels on an arc to BCC; then it steps down. */
function Calendar({ a, t, lens }: { a: SceneArgs; t: number; lens: Lens }) {
  const cal = phase(t, 2000, 320, 'out')
  if (cal <= 0) return null
  const day = a.fig('SUMMIT_DAY').split(' ')
  const B = fr(lens, place('bcc').x, place('bcc').y)
  const C = { x: 1450, y: 215 }
  const ribbon = phase(t, 2250, 300, 'out')
  const go = phase(t, 2450, 650, 'inOut')
  const down = phase(t, 3100, 600, 'inOut')
  const m = 1 - go
  const T0 = { x: C.x, y: C.y + 136 }, T1 = { x: B.x, y: B.y - 64 }, cx = (T0.x + T1.x) / 2, cy = Math.min(T0.y, T1.y) - 110
  const wx = m * m * T0.x + 2 * m * go * cx + go * go * T1.x, wy = m * m * T0.y + 2 * m * go * cy + go * go * T1.y
  return (
    <g>
      <g opacity={cal * (1 - 0.65 * down)} transform={`translate(${C.x} ${C.y - 40 * (1 - cal)})`}>
        <Glow x={0} y={-10} r={160} color={MODEL.glow} k={0.25 * (1 - down)} />
        <CalendarPage x={0} y={0} s={0.95} r={-4 * (1 - cal)} day={day[0]} month={day[1]} mark={ribbon} />
      </g>
      {/* "Summit tonight" goes to BCC and stays over it */}
      <Label x={wx} y={wy} text={a.say('summit_tonight')} size={36 - 4 * go} anchor="middle" o={ribbon} />
    </g>
  )
}

export function TonightsForecast(a: SceneArgs) {
  const t = a.t
  const lens = lensAt(t, SHOTS, a.view)
  const B = fr(lens, place('bcc').x, place('bcc').y)
  return (
    <g>
      <Camera t={t} view={a.view} shots={SHOTS} life={a.life} drift={t >= FIGURE_AT ? 2 : 0}>
        <CitySet time="night" view={a.view} uid="s1-b5" />
        <Forecast a={a} t={t} />
      </Camera>
      {/* Only BCC and the five pools are named, by the loop's own place names (west of a close neighbour: to the left). */}
      <Label x={B.x - 74} y={B.y + 12} text="BCC" size={34} anchor="end" o={phase(t, LAND(0), 400, 'out')} />
      {a.summit.tonight.with.map((w, i) => {
        if (w.place_id === 'bcc') return null
        const p = place(w.place_id), f = fr(lens, p.x, p.y)
        const west = a.summit.tonight.with.some((v) => v.place_id !== w.place_id && v.place_id !== 'bcc' && Math.abs(place(v.place_id).y - p.y) < 40 && place(v.place_id).x > p.x && place(v.place_id).x - p.x < 90)
        return <Label key={w.place_id} x={f.x + (west ? -46 : 46)} y={f.y + 10} text={w.place} size={30} anchor={west ? 'end' : 'start'} o={0.85 * phase(t, LAND(i) + 300, 400, 'out')} />
      })}
      <Calendar a={a} t={t} lens={lens} />
      <BccNights a={a} t={t} lens={lens} />
      <Dive a={a} t={t} lens={lens} />
      <Label x={720} y={78} text={a.say('legend')} size={40} anchor="middle" long o={phase(t, 3500, 450, 'out')}
        to={[B.x - 120, B.y + 60]} />
      <Label x={1560} y={874} text={a.say('label')} size={30} anchor="end" long o={0.85} />
    </g>
  )
}
