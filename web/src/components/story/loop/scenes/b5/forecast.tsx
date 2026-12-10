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
import { CHIEF, GroundPool, LAMP, Label, MODEL, MOON, PAPER, REPORT_LIGHT, STAGE, alpha, mixLab, nightStage } from '../../art'
import { Chief, chiefHandAt } from '../../cast'
import { Camera, Glow, lensAt, phase, pose, sway, type Lens, type Shot } from '../../kit'
import { CITY_ANCHORS, cityPoint } from '../../sets'
import { onFrame } from '../b1/staging'
import { C } from '../../engine/kit'
import { TenBar, est, write } from '../../kit/plain'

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
/** BCC's evenings: the bar in, then its parts fill in order (B15: plain, no marbles). */
const ROW_IN = 3700
const TICK_AT = 3750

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
      <path d={BLOCKS[0]} fill={mixLab(NIGHT_CITY.block, NIGHT_CITY.bg, 0.55)} />
      <path d={BLOCKS[1]} fill={mixLab(mixLab(NIGHT_CITY.block, NIGHT_CITY.road, 0.12), NIGHT_CITY.bg, 0.5)} />
      <path d={BLOCKS[2]} fill="none" stroke={NIGHT_CITY.rim} strokeWidth={0.6} opacity={0.07} />
    </g>
  )
}

/** The roads as plain lines in the city's road colour with a faint MOON centre, the river a deep blue band with a sheen. */
function Lines({ z, o }: { z: number; o: number }) {
  if (o <= 0) return null
  const w = 1 / z
  return (
    <g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={D.river} stroke={mixLab(STAGE.city.river, NIGHT_CITY.bg, 0.6)} strokeWidth={16 * w} />
      {[D.ab, D.ring, D.mg, D.link].map((d, i) => (
        <path key={i} d={d} stroke={mixLab(STAGE.city.road, NIGHT_CITY.bg, 0.5)} strokeWidth={(i < 2 ? 9 : 6) * w} />
      ))}
    </g>
  )
}

/**
 * B15 (R63, C54): a place's chance as plain words and a flat bar: the kit's TenBar, ten flat parts, `n` filled, filling in
 * order from `at` over `dur`. Rectangles, not spheres. x, y: the bar's centre (frame units); w: its width.
 */
function Ten({ x, y, w, n, t, at, dur = 700, color = C.accent, o = 1 }: { x: number; y: number; w: number; n: number; t: number; at: number; dur?: number; color?: string; o?: number }) {
  if (o <= 0) return null
  return <g opacity={o}><rect x={x - w / 2 - 8} y={y - 19} width={w + 16} height={38} rx={6} fill="#0D111C" opacity={0.78} /><TenBar x={x - w / 2} y={y - 11} w={w} h={22} n={n} k={write(t, at, dur)} color={color} /></g>
}
/** The other places' bars are a step quieter than BCC's, and quieter again once our report's card lands. */
const QUIET = alpha(C.accent, 0.62)

/** Each place's own outline on the map (list 9: the four others looked alike), the way BCC has its hall; frame units. */
function Landmark({ id, x, y, s }: { id: string; x: number; y: number; s: number }) {
  const ink = mixLab(STAGE.city.road, MOON, 0.55)
  const D: Record<string, string> = {
    // Rajwada: the tiered palace gate, its arched door
    'rajwada-stalls': 'M-34 0 V-52 H-25 V-62 H-14 V-72 H14 V-62 H25 V-52 H34 V0 Z M-9 0 V-18 A9 9 0 0 1 9 -18 V0 M-24 -38 H24 M-24 -24 H-14 M14 -24 H24',
    // Rajendra Nagar: two houses with pitched roofs
    'rajendra-nagar': 'M-38 0 V-28 L-22 -44 L-6 -28 V0 Z M2 0 V-34 L19 -52 L36 -34 V0 Z M-26 -18 H-18 V-10 H-26 Z M14 -24 H24 V-14 H14 Z',
    // Sarafa: the night market's stalls under a scalloped awning
    'sarafa': 'M-34 0 V-28 M34 0 V-28 M0 0 V-28 M-40 -28 L-32 -46 H32 L40 -28 Q35 -20 30 -28 Q25 -20 20 -28 Q15 -20 10 -28 Q5 -20 0 -28 Q-5 -20 -10 -28 Q-15 -20 -20 -28 Q-25 -20 -30 -28 Q-35 -20 -40 -28 Z M-28 -10 H28',
    // Bengali Square: the roundabout and its clock tower
    'bengali-square': 'M-38 -2 A38 9 0 1 0 38 -2 A38 9 0 1 0 -38 -2 Z M-7 -6 V-50 H7 V-6 M-11 -50 L0 -63 L11 -50 Z M-4 -38 A4 4 0 1 0 4 -38 A4 4 0 1 0 -4 -38 Z',
  }
  const d = D[id]
  if (!d) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={d} fill={STAGE.city.block} fillOpacity={0.85} stroke={ink} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  )
}

/** A forecast pool as light on the ground: the blocks round the place lit by how near they are (ART's GroundPool). Its area
 * follows the chance (radius by the square root), every pool equally bright (gate M5, the reviewer's read at the freeze). */
function Lit({ x, y, s, chance, k }: { x: number; y: number; s: number; chance: number; k: number }) {
  if (k <= 0) return null
  return <GroundPool x={x} y={y} r={150 * Math.sqrt(chance / 0.9) * s} cell={18} k={k} ground={STAGE.city.block} />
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
      {/* list 10: Gate 2 itself, as in beats 1 and 2: two stone pillars with a lantern each, the iron arch between */}
      <path d="M-30 -30 Q-18 -44 -9 -38 Q3 -52 15 -38 Q24 -44 36 -30" stroke="#2A1E18" strokeWidth={3.2} fill="none" />
      <path d="M-30 -30 Q-18 -44 -9 -38 Q3 -52 15 -38 Q24 -44 36 -30" stroke={LAMP.warm} strokeWidth={1.1} fill="none" opacity={0.35 + 0.4 * lit} />
      {[-30, 36].map((px) => (
        <g key={px}>
          <rect x={px - 6} y={-30} width={12} height={42} fill={mixLab('#B9A588', STAGE.city.road, 0.35)} />
          <rect x={px - 7.5} y={-31} width={15} height={4} fill={mixLab('#D8C6A6', STAGE.city.road, 0.3)} />
          <Glow x={px} y={-37} r={16} color={LAMP.warm} k={0.4 + 0.5 * lit} />
          <path d={`M${px - 3.5} -40 H${px + 3.5} L${px + 2.5} -33 H${px - 2.5} Z`} fill={LAMP.core} opacity={0.5 + 0.5 * lit} />
        </g>
      ))}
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
        return <Lit key={w.place_id} x={p.x} y={p.y} s={1} chance={w.chance} k={k} />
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

/** BCC's own ten evenings, on the frame under BCC: the kit's TenBar at the others' width on 5.1's end frame. */
const ROW_W = 344
/** When our report's card lands (5.1's ms): the brightest thing on the step; the rest steps back as it comes. */
export const OURS_AT = 4500
export function BccNights({ a, t, lens }: { a: SceneArgs; t: number; lens: Lens }) {
  const bcc = a.summit.tonight.with.find((w) => w.place_id === 'bcc')
  if (!bcc) return null
  const B = fr(lens, place('bcc').x, place('bcc').y)
  const sc = lens.zoom / END_SHOT.zoom
  const o = phase(t, ROW_IN, 350, 'out')
  const back = 1 - 0.25 * phase(t, OURS_AT, 500, 'inOut')
  return <g>
    <Glow x={B.x} y={B.y + 70 * sc} r={300 * sc} color={LAMP.warm} k={0.45 * o * back} />
    <Ten x={B.x} y={B.y + 70 * sc} w={ROW_W * sc} n={bcc.in10} t={t} at={TICK_AT} dur={600} o={o * back} />
  </g>
}

/**
 * B15 (C46, appendix A): our report's own row, the one card added to 5.1 and its brightest thing: "BCC Food Court,
 * garbage, 18:00 to 21:00: 45th of 2,352 on the chief's list, up from 69th." Paper with the bins report's colour at its
 * edge, as its slip in beat 1. It stands left of BCC, its leader on the hall. The words are loop.json's (say 'ours'), cut
 * at ": " and " on " into three lines, the rank on its own line large; every number in them is fig()'s.
 */
export function Ours({ a, t, lens, o = 1 }: { a: SceneArgs; t: number; lens: Lens; o?: number }) {
  const k = phase(t, OURS_AT, 450, 'out') * o
  if (k <= 0) return null
  const text = a.say('ours')
  if (!text) return null
  const c = text.indexOf(': ')
  const head = c > 0 ? text.slice(0, c) : ''
  const tail = c > 0 ? text.slice(c + 2) : text
  const i = tail.indexOf(' on ')
  const big = i > 0 ? tail.slice(0, i) : tail
  const rest = i > 0 ? tail.slice(i + 1) : ''
  const B = fr(lens, place('bcc').x, place('bcc').y)
  const S = { head: 30, big: 50, rest: 32 }
  const pad = 26
  // Nunito runs nearer 0.5 em a character than the kit's estimate (0.56 to 0.6): measured on the 17:50 frame
  const wd = (s: string, size: number) => s.length * size * 0.5
  const w = Math.max(wd(head, S.head), wd(big, S.big) * 1.08, wd(rest, S.rest)) + pad * 2 + 6
  const h = pad * 2 + 40 + 58 + 40
  const right = B.x - 96 - est('BCC', 40, 800) - 28
  // under the legend line (y 78), left of the BCC label, its middle level with the hall
  const x = Math.max(24, right - w), y = Math.max(112, B.y - h / 2 - 20) + 14 * (1 - k)
  const ink = '#2A1A10'
  const F = 'Nunito, sans-serif'
  return (
    <g opacity={k}>
      <Glow x={x + w / 2} y={y + h / 2} r={w * 0.62} color={LAMP.amber} k={0.42} />
      <rect x={x} y={y} width={w} height={h} rx={4} fill={PAPER.lit} />
      <rect x={x} y={y} width={10} height={h} fill={REPORT_LIGHT.garbage} />
      <text x={x + pad + 6} y={y + pad + 30} fontFamily={F} fontWeight={700} fontSize={S.head} fill={ink} opacity={0.82}>{head}</text>
      <text x={x + pad + 6} y={y + pad + 30 + 60} fontFamily={F} fontWeight={800} fontSize={S.big} fill={ink} style={{ fontVariantNumeric: 'tabular-nums' }}>{big}</text>
      {rest && <text x={x + pad + 6} y={y + pad + 30 + 60 + 46} fontFamily={F} fontWeight={700} fontSize={S.rest} fill={ink}>{rest}</text>}
      {/* a short leader from the card's edge to the hall */}
      <path d={`M${x + w} ${y + h * 0.62} L${B.x - 40} ${B.y + 4}`} stroke={LAMP.amber} strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      <circle cx={B.x - 40} cy={B.y + 4} r={6} fill={LAMP.amber} />
    </g>
  )
}

/** The chief on the map (frame units): he raises his lantern hand and the forecast's light goes out from it to the places. */
// list 7: further into the corner, clear of Bengali Square (step 2 finds him here)
const CHIEF_ON = { x: 1515, y: 860, s: 0.6 }
const chiefPose = (t: number, life: number) => pose(t, [
  [0, { armF: 14, look: -0.3, glow: 0.65 }],
  [550, { armF: 165, look: -0.6, glow: 0.95 }, 'out'],
  [2700, { armF: 165, look: -0.5, glow: 0.9 }],
  [3300, { armF: 30, look: -0.4, glow: 0.7 + 0.1 * sway(5, life, 0.25) }, 'inOut'],
  [5600, { armF: 30, look: -0.4, glow: 0.75 }],
  [6300, { armF: 30, armB: 120, look: -0.8, glow: 0.95 }, 'inOut'],
])
const STAFF_AT = 5600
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
  // B15: the other places step back as our report's card lands
  const quiet = 1 - 0.38 * phase(t, OURS_AT, 500, 'inOut')
  return (
    <g>
      <Camera t={t} view={a.view} shots={SHOTS} life={a.life} drift={t >= FIGURE_AT ? 2 : 0}>
        <CityNight />
        <Forecast a={a} t={t} />
      </Camera>
      {/* list 10: the open: his lantern's light spills onto the map before the pools go out from it */}
      <Glow x={CHIEF_ON.x - 52 * CHIEF_ON.s} y={CHIEF_ON.y - 200 * CHIEF_ON.s} r={560} color={CHIEF} k={0.32 * (1 - 0.5 * phase(t, 2400, 900, 'inOut'))} />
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
        const dy = low ? -112 : -36
        const lx = f.x + (west ? -105 : east ? 105 : 70), an = west ? 'end' : 'start'
        const o = phase(t, LAND(i) + 300, 400, 'out')
        const SW = 344, sx = west ? lx - SW / 2 : lx + SW / 2
        return (
          <g key={w.place_id}>
            <Ten x={sx} y={f.y + dy + 100} w={SW} n={w.in10} t={t} at={LAND(i) + 500} color={QUIET} o={o * quiet} />
            <Landmark id={w.place_id} x={f.x} y={f.y - 8} s={1.25 * lens.zoom / MAP.zoom} />
            <Label x={lx} y={f.y + dy} text={a.say(`next${i}_place`)} size={36} anchor={an} o={o * quiet} />
            <Label x={lx} y={f.y + dy + 54} text={a.say(`next${i}_in10`)} size={44} anchor={an} o={o * quiet} />
          </g>
        )
      })}
      <Calendar a={a} t={t} lens={lens} />
      {/* the chief at the near right, looking over the forecast (step 2 starts with him there) */}
      {/* S1 list 6: in frame from the start; he raises his lantern and the pools go out from it, then lowers it */}
      <g opacity={phase(t, 150, 300, 'out')}>
        <Chief x={CHIEF_ON.x} y={CHIEF_ON.y} s={CHIEF_ON.s} pose={chiefPose(t, a.life)} staff={t < STAFF_AT} />
        {t >= STAFF_AT && (() => {
          // his staff taken up from its place at his back and held out at BCC, its lantern at the tip
          const k = phase(t, STAFF_AT, 500, 'inOut')
          const dx = B.x - CHIEF_SEND.x, dy = B.y - CHIEF_SEND.y, L = Math.hypot(dx, dy) || 1
          const ang = Math.atan2(dy, dx) * k + -Math.PI / 2 * (1 - k)
          const ux = Math.cos(ang), uy = Math.sin(ang), S = CHIEF_ON.s
          const P0 = { x: CHIEF_SEND.x - ux * 90 * S, y: CHIEF_SEND.y - uy * 90 * S }, P1 = { x: CHIEF_SEND.x + ux * 200 * S, y: CHIEF_SEND.y + uy * 200 * S }
          void L
          return (
            <g>
              <path d={`M${P0.x} ${P0.y} L${P1.x} ${P1.y}`} stroke="#6E4A2E" strokeWidth={7 * S} strokeLinecap="round" />
              <Glow x={P1.x} y={P1.y} r={60 * S} color={CHIEF} k={0.7} />
              <rect x={P1.x - 11 * S} y={P1.y - 4 * S} width={22 * S} height={28 * S} rx={3 * S} fill={mixLab(CHIEF, '#FFFFFF', 0.4)} stroke="#20202A" strokeWidth={2.5 * S} />
            </g>
          )
        })()}
        <Glow x={CHIEF_HAND.x} y={CHIEF_HAND.y} r={90} color={LAMP.warm} k={0.7 * phase(t, 550, 300, 'out') * (1 - phase(t, 2700, 500, 'inOut'))} />

      </g>
      <BccNights a={a} t={t} lens={lens} />
      <Dive a={a} t={t} lens={lens} />
      <Label x={720} y={78} text={a.say('legend')} size={40} anchor="middle" long o={phase(t, 3500, 450, 'out') * (1 - 0.25 * phase(t, OURS_AT, 500, 'inOut'))} />
      <Ours a={a} t={t} lens={lens} />
      <Label x={1320} y={830} text={a.say('label')} size={30} anchor="end" long o={0.85} />
    </g>
  )
}
