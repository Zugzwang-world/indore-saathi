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
import { GroundPool, LAMP, Label, MODEL, MOON, NightWindow, STAGE, mixLab, nightStage } from '../../art'
import { Chief, chiefHandAt } from '../../cast'
import { Camera, Glow, lensAt, phase, pose, sway, type Lens, type Shot } from '../../kit'
import { CITY_ANCHORS, cityPoint } from '../../sets'
import { onFrame } from '../b1/staging'

export const LEN = 7300
export const FIGURE_AT = 6000
/** Keys on frames where something happens: BCC's lantern landed, "Summit tonight" at BCC, BCC's evenings lighting. */
export const KEYS = [1500, 3100, 5600]

/** The forecast is the models' light (violet-white). */
export const MODEL_LIGHT = MODEL.core

/** From the lanterns down to the city, in on the pools with BCC up and right of centre. */
export const MAP = { x: 845, y: 395, zoom: 1.55 }
const BCC_AT = CITY_ANCHORS.bcc
/** List 5: start on BCC (the gate the viewer knows), pull up into the map as the forecast falls, then push in on BCC so
 * its ten evenings are big. */
export const SHOTS: Shot[] = [
  { at: 0, ...MAP },
  { at: 3600, ...MAP },
  { at: 4600, x: MAP.x + 20, y: MAP.y - 34, zoom: 1.8, ease: 'inOut' },
]
/** The step's end lens is the push on BCC; step 2 opens on it (list 7), then pulls back to the map (MAP). */
export const END_SHOT = { x: MAP.x + 20, y: MAP.y - 34, zoom: 1.8 }

export const place = (id: string) => CITY_ANCHORS[id] ?? CITY_ANCHORS.bcc
const fr = (lens: Lens, x: number, y: number) => onFrame(lens, 0.5, x, y)

/** Which agent's lantern carries each kind of forecast. */
const AGENT_OF = { crowd: 'event_ops', garbage: 'sanitation', road: 'traffic', safety: 'women_safety' } as const
/** When each lantern lands (BCC first, then the rest a beat apart), and how long its dive takes. */
const LAND = (i: number) => (i === 0 ? 2700 : 480 + (i - 1) * 280)
const DIVE = 600
/** BCC's evenings: the row in, then one evening lit at a time through the hold (the tenth stays dark). */
const ROW_IN = 3700
const TICK_AT = 4300
const FILL = 2100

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

/** ART round 4 (02:03): 5.1 is a cool dark night city (STAGE.city), its light the forecast's warm pools, a faint MOON rim. */
const NIGHT_CITY = { ...STAGE.city, ...nightStage('city', LAMP.pool, LAMP.core) }

/** The city's ground: drawn blocks on the city's own tilted grid (cityPoint), one path per tone, a faint MOON edge on each
 * block's far side. Fixed geometry, built once; no speckle, no violet (it replaces the violet city set on this screen). */
function buildBlocks() {
  const tones = ['', '', '']
  const DU = 0.042, DV = 0.05
  for (let u = -1.1; u < 2.1; u += DU) {
    for (let v = -0.9; v < 2.0; v += DV) {
      const h = Math.abs(Math.sin(u * 127.1 + v * 311.7) * 43758.5453) % 1
      if (h < 0.16) continue
      const g = 0.006 + 0.004 * h
      const a = cityPoint(u + g, v + g), b = cityPoint(u + DU - g, v + g)
      const c = cityPoint(u + DU - g, v + DV - g), d = cityPoint(u + g, v + DV - g)
      const q = (P: { x: number; y: number }) => `${P.x.toFixed(1)} ${P.y.toFixed(1)}`
      tones[h < 0.55 ? 0 : 1] += `M${q(a)}L${q(b)}L${q(c)}L${q(d)}Z`
      tones[2] += `M${q(a)}L${q(b)}`
    }
  }
  return tones
}
const BLOCKS = buildBlocks()

export function CityNight() {
  return (
    <g>
      <rect x={-4000} y={-4000} width={10000} height={10000} fill={NIGHT_CITY.bg} />
      <path d={BLOCKS[0]} fill={NIGHT_CITY.block} />
      <path d={BLOCKS[1]} fill={mixLab(NIGHT_CITY.block, NIGHT_CITY.road, 0.45)} />
      <path d={BLOCKS[2]} fill="none" stroke={NIGHT_CITY.rim} strokeWidth={0.6} opacity={0.2} />
    </g>
  )
}

/** The roads as plain lines in the city's road colour with a faint MOON centre, the river a deep blue band with a sheen. */
function Lines({ z, o }: { z: number; o: number }) {
  if (o <= 0) return null
  const w = 1 / z
  return (
    <g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={D.river} stroke={STAGE.city.river} strokeWidth={16 * w} />
      <path d={D.river} stroke={MOON} strokeWidth={2 * w} opacity={0.2} />
      {[D.ab, D.ring, D.mg, D.link].map((d, i) => (
        <g key={i}>
          <path d={d} stroke={STAGE.city.road} strokeWidth={(i < 2 ? 9 : 6) * w} />
          <path d={d} stroke={MOON} strokeWidth={(i < 2 ? 1.6 : 1.2) * w} opacity={0.15} />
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
      <rect x={x0 - 14} y={-h / 2 - 16} width={10 * W + 16} height={h + 40} rx={4} fill={STAGE.city.far} />
      <rect x={x0 - 14} y={-h / 2 - 16} width={10 * W + 16} height={5} fill={mixLab(STAGE.city.road, MOON, 0.2)} />
      {/* S1 list 6: ten small evenings (a night sky, the moon, the city's line), a report pin dropping into each that had one */}
      {Array.from({ length: 10 }, (_, i) => {
        const k = Math.max(0, Math.min(1, lit - i))
        const cx = x0 + i * W + w / 2
        const drop = k > 0 ? Math.min(1, k * 1.25) : 0
        const py = -h / 2 - 30 + (h / 2 + 30 + 6) * drop * drop
        return (
          <g key={i}>
            {/* the evening that has just had its pin swells once */}
            {i === flash && <Glow x={cx} y={0} r={56} color={LAMP.warm} k={0.8 * (1 - k * 0.6)} />}
            <rect x={cx - w / 2} y={-h / 2} width={w} height={h} rx={5} fill="#1C2645" />
            <circle cx={cx + w * 0.22} cy={-h * 0.24} r={7} fill={MOON} opacity={0.85} />
            <path d={`M${cx - w / 2} ${h * 0.2} L${cx - w * 0.3} ${h * 0.2} L${cx - w * 0.3} ${h * 0.06} L${cx - w * 0.08} ${h * 0.06} L${cx - w * 0.08} ${h * 0.14} L${cx + w * 0.16} ${h * 0.14} L${cx + w * 0.16} ${h * 0.02} L${cx + w * 0.34} ${h * 0.02} L${cx + w * 0.34} ${h * 0.2} L${cx + w / 2} ${h * 0.2} L${cx + w / 2} ${h / 2} L${cx - w / 2} ${h / 2} Z`} fill={STAGE.city.block} />
            {k > 0 && (
              <g transform={`translate(${cx} ${py.toFixed(1)})`} opacity={Math.min(1, k * 3)}>
                <Glow x={0} y={-8} r={22} color={LAMP.amber} k={0.6 * drop} />
                <path d="M0 6 C-3 0 -9 -6 -9 -12 A9 9 0 0 1 9 -12 C9 -6 3 0 0 6 Z" fill={LAMP.amber} stroke="#2A1A10" strokeWidth={1.2} />
                <circle cx={0} cy={-12} r={3.4} fill={LAMP.core} />
              </g>
            )}
            <NightWindow x={-9999} y={0} w={0} h={0} k={0 * sway(80 + i, life, 0.4)} warm={LAMP.core} />
          </g>
        )
      })}
    </g>
  )
}

/** A forecast pool as light on the ground: the blocks round the place lit by how near they are (ART's GroundPool). */
function Lit({ x, y, s, chance, k }: { x: number; y: number; s: number; chance: number; k: number }) {
  if (k <= 0) return null
  return <GroundPool x={x} y={y} r={150 * ((chance * chance) / 0.81) * s} cell={18} k={k} ground={STAGE.city.block} />
}

/** BCC on the map: its long hall with lit glass and a roof that catches the light, large enough to be the landmark. */
export function BccOnMap({ x, y, z, lit = 1 }: { x: number; y: number; z: number; lit?: number }) {
  const k = 2.6 / z
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-62 8 L-40 -6 L46 -6 L64 8 Z" fill={STAGE.city.road} />
      <path d="M-40 -6 L-40 -22 Q3 -36 46 -22 L46 -6 Z" fill={mixLab(STAGE.city.road, MOON, 0.12)} />
      <path d="M-40 -22 Q3 -36 46 -22" stroke={LAMP.warm} strokeWidth={1.4} fill="none" opacity={0.4 + 0.5 * lit} />
      <path d="M-36 -9 L-36 -18 Q3 -29 42 -18 L42 -9 Z" fill="#FFE2B0" opacity={0.35 + 0.55 * lit} />
      {/* list 7: Gate 2's arch from beat 1 in front of the hall, so the map is the same place */}
      <path d="M-22 10 V-14 M28 10 V-14" stroke={mixLab(STAGE.city.road, LAMP.warm, 0.35)} strokeWidth={6} strokeLinecap="round" />
      <path d="M-22 -14 Q-12 -30 -6 -24 Q3 -36 12 -24 Q18 -30 28 -14" stroke={LAMP.warm} strokeWidth={2.4} fill="none" opacity={0.5 + 0.5 * lit} />
    </g>
  )
}

/** The city's picture at t: the lines, the pools, the evenings and BCC (world units, inside the camera). `fade` takes
 * the evenings and the calendar away (step 2 keeps the pools and BCC). */
export function Forecast({ a, t, fade = 0, zoom }: { a: SceneArgs; t: number; fade?: number; zoom?: number }) {
  const tn = a.summit.tonight
  const z = zoom ?? lensAt(t, SHOTS, a.view).zoom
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
        return <Lit key={w.place_id} x={p.x} y={p.y} s={1 + (lead ? 0.12 * swell : 0)} chance={w.chance} k={k * Math.min(1, 0.3 + 0.7 * (w.chance - 0.6) / 0.3)} />
      })}
      {bcc && <Glow x={B.x} y={B.y} r={(70 + 30 * swell) / z * 1.55} color={LAMP.warm} k={0.7 * phase(t, LAND(0), 600, 'out')} />}
      <g><BccOnMap x={B.x} y={B.y} z={z} lit={phase(t, LAND(0), 500, "out")} /></g>
      {/* The other four pools' evenings: smaller and dimmer, under (or over, where two places crowd) each pool. */}
      {tn.with.map((w, i) => {
        if (w.place_id === 'bcc') return null
        const p = place(w.place_id)
        const crowded = tn.with.slice(0, i).some((v) => { const q = place(v.place_id); return v.place_id !== 'bcc' && Math.abs(q.x - p.x) < 90 && Math.abs(q.y - p.y) < 70 })
        const ty = crowded ? p.y - 34 / z : p.y + 30 / z
        const on = phase(t, LAND(i) + 400, 400, 'out')
        void ty; void on; void keep
        return null
      })}
    </g>
  )
}

/** BCC's own ten evenings, on the frame under BCC: each window 30 units wide or more; one lit at a time in the hold. */
export function BccNights({ a, t, lens }: { a: SceneArgs; t: number; lens: Lens }) {
  const bcc = a.summit.tonight.with.find((w) => w.place_id === 'bcc')
  if (!bcc) return null
  const B = fr(lens, place('bcc').x, place('bcc').y)
  const g = lens.zoom / MAP.zoom
  const n = bcc.in10 * phase(t, TICK_AT, FILL, 'inOut')
  const lit = Math.floor(n) + Math.min(1, (n % 1) * 2.5)
  const pop = phase(t, TICK_AT + FILL - 250, 450, 'out')
  const flash = t < TICK_AT ? -1 : n >= bcc.in10 - 0.02 ? (pop < 1 ? bcc.in10 - 1 : -1) : Math.floor(n)
  const sNine = 1 + 0.08 * Math.sin(Math.PI * pop)
  return <Nights x={B.x} y={B.y + 112 * g} s={1.2 * g * (flash === bcc.in10 - 1 ? sNine : 1)} lit={t < TICK_AT ? 0 : lit} flash={flash} o={phase(t, ROW_IN, 350, 'out')} life={a.life} />
}

/** The chief on the map (frame units): he raises his lantern hand and the forecast's light goes out from it to the places. */
// list 7: further into the corner, clear of Bengali Square (step 2 finds him here)
const CHIEF_ON = { x: 1515, y: 860, s: 0.98 }
const chiefPose = (t: number, life: number) => pose(t, [
  [0, { armF: 14, look: -0.3, glow: 0.65 }],
  [550, { armF: 165, look: -0.6, glow: 0.95 }, 'out'],
  [2700, { armF: 165, look: -0.5, glow: 0.9 }],
  [3300, { armF: 30, look: -0.4, glow: 0.7 + 0.1 * sway(5, life, 0.25) }, 'inOut'],
  [5600, { armF: 30, look: -0.4, glow: 0.75 }],
  [6300, { armF: 30, armB: 120, look: -0.8, glow: 0.95 }, 'inOut'],
])
const CHIEF_SEND = chiefHandAt(CHIEF_ON, { armF: 30, armB: 120, look: -0.8 }, -1)
const CHIEF_HAND = chiefHandAt(CHIEF_ON, { armF: 165, look: -0.6 })

/** The forecast falls as light onto the places (list 5: no row of coins first): each a warm light dropping from the top of
 * the frame onto the place it predicts, where its pool blooms with a ring (frame units, outside the camera). */
function Dive({ a, t, lens }: { a: SceneArgs; t: number; lens: Lens }) {
  const tn = a.summit.tonight
  return (
    <g>
      {tn.with.map((w, i) => {
        const land = LAND(i), start = land - DIVE
        if (t < start || t > land + 700) return null
        const p = place(w.place_id)
        const P1 = fr(lens, p.x, p.y - 6)
        const P0 = CHIEF_HAND
        const q = phase(t, start, DIVE, 'in')
        const qa = 1 - q, ax = (P0.x + P1.x) / 2, ay = Math.min(P0.y, P1.y) - 160
        const x = qa * qa * P0.x + 2 * qa * q * ax + q * q * P1.x, y = qa * qa * P0.y + 2 * qa * q * ay + q * q * P1.y
        const lead = w.place_id === 'bcc'
        const done = phase(t, land, 220, 'out')
        const ring = phase(t, land, 650, 'out')
        const o = phase(t, start, 120, 'out') * (1 - done)
        return (
          <g key={w.place_id}>
            {o > 0 && (
              <g opacity={o}>
                <path d={`M${x} ${Math.max(P0.y, y - 90)} L${x} ${y}`} stroke={LAMP.warm} strokeWidth={lead ? 7 : 5} strokeLinecap="round" opacity={0.35} />
                <Glow x={x} y={y} r={lead ? 60 : 42} color={LAMP.warm} k={0.9} />
                <circle cx={x} cy={y} r={lead ? 8 : 6} fill={LAMP.core} />
              </g>
            )}
            {t >= land && (
              <ellipse cx={P1.x} cy={P1.y + 6} rx={(lead ? 130 : 80) * ring} ry={(lead ? 58 : 36) * ring} fill="none" stroke={LAMP.core}
                strokeWidth={4 * (1 - ring) + 0.5} opacity={0.9 * (1 - ring)} />
            )}
          </g>
        )
      })}
    </g>
  )
}

/** The calendar: it drops in to the right of BCC; its "Summit tonight" travels on an arc to BCC; then it steps down. */
function Calendar({ a, t, lens }: { a: SceneArgs; t: number; lens: Lens }) {
  const cal = phase(t, 2000, 380, 'out')
  const gone = phase(t, 3300, 450, 'inOut')
  if (cal <= 0 && t < 3300) return null
  const day = a.fig('SUMMIT_DAY').split(' ')
  const B = fr(lens, place('bcc').x, place('bcc').y)
  const C = { x: B.x + 250, y: B.y - 40 }
  const ribbon = phase(t, 2750, 300, 'out')
  const go = phase(t, 2450, 650, 'inOut')
  const down = gone
  const m = 1 - go
  const T1 = { x: B.x, y: B.y - 64 }
  void m; void down; void C; void day; void cal
  return (
    <g>
      {/* S1 list 6: no calendar page (it sat on these words); "Summit tonight" rises over BCC and stays */}
      <Label x={T1.x} y={T1.y + 30 * (1 - go)} text={a.say('summit_tonight')} size={34} anchor="middle" o={ribbon * (1 - phase(t, 3150, 300, 'inOut'))} />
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
        <CityNight />
        <Forecast a={a} t={t} />
      </Camera>
      {/* Only BCC and the five pools are named, by the loop's own place names (west of a close neighbour: to the left). */}
      <Label x={B.x - 96} y={B.y - 8} text="BCC" size={40} anchor="end" o={phase(t, LAND(0), 400, 'out')} />
      {a.summit.tonight.with.map((w, i) => {
        if (w.place_id === 'bcc') return null
        const p = place(w.place_id), f = fr(lens, p.x, p.y)
        const close = (v: { place_id: string }, east: boolean) => v.place_id !== w.place_id && v.place_id !== 'bcc' && Math.abs(place(v.place_id).y - p.y) < 40 && (east ? place(v.place_id).x > p.x : place(v.place_id).x < p.x) && Math.abs(place(v.place_id).x - p.x) < 90
        const west = a.summit.tonight.with.some((v) => close(v, true))
        const east = a.summit.tonight.with.some((v) => close(v, false))
        // list 6: a close pair is split, one name above-left and one below-right, each with a leader to its pool
        const low = f.y > 640
        const dy = west ? -96 : east ? 70 : low ? -150 : -70
        const lx = f.x + (west ? -64 : 70), an = west ? 'end' : 'start'
        const o = phase(t, LAND(i) + 300, 400, 'out')
        const SW = 250, sx = west ? lx - SW / 2 : lx + SW / 2
        return (
          <g key={w.place_id}>
            <Nights x={sx} y={f.y + dy + 96} s={SW / 536} lit={w.in10 * phase(t, LAND(i) + 500, 900, 'inOut')} o={o} life={a.life} />
            <Label x={lx} y={f.y + dy} text={a.say(`next${i}_place`)} size={36} anchor={an} to={[f.x, f.y]} o={o} />
            <Label x={lx} y={f.y + dy + 48} text={a.say(`next${i}_in10`)} size={34} anchor={an} o={o} />
          </g>
        )
      })}
      <Calendar a={a} t={t} lens={lens} />
      {/* the chief at the near right, looking over the forecast (step 2 starts with him there) */}
      {/* S1 list 6: in frame from the start; he raises his lantern and the pools go out from it, then lowers it */}
      <g opacity={phase(t, 150, 300, 'out')}>
        <Chief x={CHIEF_ON.x} y={CHIEF_ON.y} s={CHIEF_ON.s} pose={chiefPose(t, a.life)} />
        <Glow x={CHIEF_HAND.x} y={CHIEF_HAND.y} r={90} color={LAMP.warm} k={0.7 * phase(t, 550, 300, 'out') * (1 - phase(t, 2700, 500, 'inOut'))} />
        <Glow x={CHIEF_SEND.x} y={CHIEF_SEND.y} r={80} color={LAMP.warm} k={0.6 * phase(t, 5900, 500, 'inOut')} />
      </g>
      <BccNights a={a} t={t} lens={lens} />
      <Dive a={a} t={t} lens={lens} />
      <Label x={720} y={78} text={a.say('legend')} size={40} anchor="middle" long o={phase(t, 3500, 450, 'out')}
        to={[B.x - 120, B.y + 60]} />
      <Label x={1320} y={830} text={a.say('label')} size={30} anchor="end" long o={0.85} />
    </g>
  )
}
