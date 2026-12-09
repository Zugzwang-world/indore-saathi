// SETS (B14): BCC on summit night, in the look (lamp-light). The hall, its trees, its city and OSM's roads are BCC's own
// ground plan in true perspective (bcc-geo.ts): a long glass hall glowing in the distance. In front, the near ground holds
// the three places in the order they stand seen from the south-east: the parking road with its dead lamp on the left (the
// one dark source on the road), Gate 2 in the middle, the food court by the north-east corner on the right. Old-city
// lanterns on iron arms, each with a warm pool; haze between the layers; rim light on whatever faces a lamp.
// Layers, far to near: sky (1), far city (0.9), the hall (0.68), the forecourt (0.54), the near ground (0.5), the dead lamp
// and the calm (0.5); no foreground (ART: the bollard read as a hole). Everything static is drawn once per time of day (KIT's Layer still).
import type { ReactNode } from 'react'

import type { View } from '../engine/kit'
import { APRON, BLOCKS, CANOPY, HALL_TOP, LENS, ROADS, ROOF, TREES, WALLS } from './bcc-geo'
import { Haze } from '../art'
import { Depth, PAINT, SET_GROUND as GROUND, Still, blendPalette, f1, hourOf, palette, pts, rng, sunK, zoomFor, type Palette, type SetAnchor, type SetShot, type Time } from './common'

const HZ = LENS.hz
/** Where the sun comes up at gold and sunrise: ART's key, low behind the city on the left (TIME.gold.key.x of the frame). */
const SUN_X = 1600 * 0.25
/** Where the sky's gradient starts (its zenith): the wide shot's top edge, so the bright band sits low as in ART's panels 01, 11, 14. */
const SKY_TOP = 0
/** The near ground's lines (safe-area units): the footpath's back, the kerb, the road's far kerb. */
const PATH_Y = 742
const KERB_Y = 780
const ROAD_Y1 = 900
/** How big a thing standing at y is, on the near ground: 1 on the ground line. */
const sAt = (y: number) => Math.round((1 + (y - GROUND) * 0.0024) * 100) / 100
const A = (x: number, y: number, s = sAt(y)): SetAnchor => ({ x, y, s })

const LAMP_X = 330
const GATE_X = 1000
const GATE_HALF = 150
const FOOD_X0 = 1250
/** The old-city lantern on the near ground: post height, and its head relative to the post's foot. */
const POST_H = 330
const head = (x: number, side = 1) => ({ x: x + side * 96, y: PATH_Y - POST_H + 34 })

/** Where things stand at BCC, in safe-area units. `s` 1 on the ground line: a person 90 tall in the wide shot (castS(a) for CAST). */
export const BCC_ANCHORS = {
  /** The hall's lit east face, centre (backdrop). */
  hall: { x: (WALLS[WALLS.length - 1].glass[0][0] + WALLS[WALLS.length - 1].glass[1][0]) / 2, y: HALL_TOP + 70, s: 0.2 },
  /** The hall's Gate 2 door under its canopy (backdrop). */
  hallDoor: { x: CANOPY.door[0], y: CANOPY.door[1], s: 0.2 },
  foodCourt: A(1480, GROUND),
  /** The food court's bins: two, side by side, left of the first stall. */
  bins: A(1205, GROUND - 6),
  /** The man at the bins steps back to here. */
  binsMan: A(1110, GROUND + 4),
  /** The four stalls' fronts' centres on the footpath. */
  stall0: A(FOOD_X0 + 80, PATH_Y), stall1: A(FOOD_X0 + 240, PATH_Y), stall2: A(FOOD_X0 + 400, PATH_Y), stall3: A(FOOD_X0 + 560, PATH_Y),
  /** Gate 2 on the near ground: the middle of its mouth, on the kerb. */
  gate2: A(GATE_X, KERB_Y),
  /** Cars and the auto, nose to tail on the road into Gate 2 (each a vehicle's centre on the road). */
  queue0: A(GATE_X + 40, 838), queue1: A(GATE_X - 200, 846), queue2: A(GATE_X - 430, 850), queue3: A(GATE_X + 260, 842),
  /** The auto's place in the queue, with its passenger leaning out on the kerb side. */
  auto: A(GATE_X - 200, 846),
  /** A traffic policeman's spot, by the gate's left pillar. */
  police: A(GATE_X - GATE_HALF - 40, KERB_Y - 6),
  parkingRoad: A(LAMP_X, GROUND),
  /** The dead lamp's foot, and its lantern (where the light comes from when it is relit). */
  deadLamp: A(LAMP_X, PATH_Y + 2),
  deadLampHead: { x: head(LAMP_X).x, y: head(LAMP_X).y, s: 1 },
  /** The woman walks from womanFrom to stand under the dead lamp (woman), then on to womanTo. */
  womanFrom: A(-40, GROUND + 4),
  woman: A(LAMP_X + 40, GROUND + 4),
  womanTo: A(LAMP_X + 420, GROUND + 4),
  /** The electrician's ladder against the dead lamp. */
  ladder: A(LAMP_X - 30, PATH_Y + 4),
  /** The report cards hover here, above their three places (beat 1's hold). */
  cardFood: { x: 1210, y: 470, s: 1 },
  cardGate: { x: GATE_X - 200, y: 470, s: 1 },
  cardRoad: { x: LAMP_X + 40, y: 470, s: 1 },
  /** Where the three report lights rise to, high above the hall: the chief (beat 1, step 2). */
  chief: { x: 800, y: -380, s: 1 },
  /** The crowd's middle, on the forecourt inside the gate. */
  crowd: { x: 1040, y: 704, s: 0.52 },
} satisfies Record<string, SetAnchor>

/** The crowd on the forecourt: 28 spots inside the gate and before the hall, far ones smaller, in a seeded scatter. */
export const BCC_CROWD: SetAnchor[] = (() => {
  const r = rng(1414)
  const out: SetAnchor[] = []
  for (let i = 0; i < 28; i++) {
    const y = 664 + r() * 62
    const s = Math.round((0.32 + ((y - 664) / 62) * 0.3) * 100) / 100
    out.push({ x: Math.round(540 + r() * 660), y: Math.round(y), s })
  }
  return out.sort((a, b) => a.y - b.y)
})()

/** Suggested shots: the wide view of the whole evening, a middle shot of each place, a close one on the woman, the rise. */
export const BCC_SHOTS = {
  wide: { x: 800, y: 450, zoom: 1 },
  parkingRoad: { x: LAMP_X + 60, y: 606, zoom: zoomFor('middle') },
  gate2: { x: GATE_X - 80, y: 640, zoom: zoomFor('middle') },
  foodCourt: { x: 1300, y: 640, zoom: zoomFor('middle') },
  woman: { x: LAMP_X + 40, y: 690, zoom: zoomFor('close') },
  rise: { x: 800, y: 60, zoom: 0.62 },
} satisfies Record<string, SetShot>

// ------------------------------------------------------------------------------------------------------------------ helpers
const poly = (q: [number, number][]) => `M${pts(q).replace(/ /g, 'L')}Z`
const line = (a: [number, number], b: [number, number]) => `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`
const ell = (x: number, y: number, rx: number, ry: number) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0`
const dot = (x: number, y: number, r: number) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`

/** An old-city lantern (roof, glass, base), its glass's middle at (x, y), `s` its height. As three path strings. */
function lantern(x: number, y: number, s: number) {
  const w = s * 0.62
  return {
    iron: `M${f1(x - w * 0.65)} ${f1(y - s * 0.5)}L${f1(x)} ${f1(y - s * 0.82)}L${f1(x + w * 0.65)} ${f1(y - s * 0.5)}Z` + dot(x, y - s * 0.88, s * 0.07)
      + `M${f1(x - w * 0.45)} ${f1(y + s * 0.3)}L${f1(x + w * 0.45)} ${f1(y + s * 0.3)}L${f1(x + w * 0.2)} ${f1(y + s * 0.45)}L${f1(x - w * 0.2)} ${f1(y + s * 0.45)}Z`,
    glass: `M${f1(x - w / 2)} ${f1(y - s * 0.5)}L${f1(x + w / 2)} ${f1(y - s * 0.5)}L${f1(x + w * 0.38)} ${f1(y + s * 0.3)}L${f1(x - w * 0.38)} ${f1(y + s * 0.3)}Z`,
    bar: `M${f1(x)} ${f1(y - s * 0.5)}V${f1(y + s * 0.3)}`,
  }
}
/** The near ground's lamp post: a cast-iron post with a curled arm to its lantern. */
function postPath(x: number, side = 1) {
  const top = PATH_Y - POST_H
  const h = head(x, side)
  return `M${x} ${PATH_Y - 20}V${top + 40}Q${x} ${top} ${x + side * 40} ${top}H${f1(h.x)}V${f1(h.y - 46)}`
    + `M${x} ${top + 120}q${side * 34} -6 ${side * 30} -40q-4 -30 -30 -24`
}

function Defs({ p, id }: { p: Palette; id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1={SKY_TOP} x2="0" y2={HZ + 30} gradientUnits="userSpaceOnUse">
        {p.sky.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}
      </linearGradient>
      <linearGradient id={`${id}-haze`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={p.haze} stopOpacity="0" />
        <stop offset="0.6" stopColor={p.haze} stopOpacity={p.hazeK} />
        <stop offset="1" stopColor={p.haze} stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${id}-glow`}>
        <stop offset="0" stopColor={p.glow[0]} stopOpacity={0.9 * p.lampK} />
        <stop offset="0.25" stopColor={p.glow[1]} stopOpacity={0.45 * p.lampK} />
        <stop offset="1" stopColor={p.glow[2]} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-pool`}>
        <stop offset="0" stopColor={p.glow[0]} stopOpacity={0.55 * p.lampK} />
        <stop offset="0.35" stopColor={p.glow[1]} stopOpacity={0.24 * p.lampK} />
        <stop offset="1" stopColor={p.glow[2]} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-shadow`}>
        <stop offset="0" stopColor={p.shadow} stopOpacity="0.7" />
        <stop offset="1" stopColor={p.shadow} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-glass`} x1="0" y1={HALL_TOP + 110} x2="0" y2={HALL_TOP + 230} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={p.glass[0]} />
        <stop offset="0.55" stopColor={p.glass[1]} />
        <stop offset="1" stopColor={p.glass[2]} />
      </linearGradient>
      <linearGradient id={`${id}-road`} x1="0" y1={KERB_Y} x2="0" y2={ROAD_Y1} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={p.road[0]} />
        <stop offset="0.2" stopColor={p.road[1]} />
        <stop offset="1" stopColor={p.road[2]} />
      </linearGradient>
      <linearGradient id={`${id}-ground`} x1="0" y1={HZ} x2="0" y2={PATH_Y} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={p.ground[0]} />
        <stop offset="1" stopColor={p.ground2} />
      </linearGradient>
      {/* The far city's own ground: it stays dark between the blocks (ART: not a pale slab), the forecourt's lightens to the footpath. */}
      <linearGradient id={`${id}-cityground`} x1="0" y1={HZ} x2="0" y2={PATH_Y} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={p.ground[0]} />
        <stop offset="1" stopColor={p.ground[1]} />
      </linearGradient>
      <linearGradient id={`${id}-verge`} x1="0" y1={ROAD_Y1} x2="0" y2={ROAD_Y1 + 300} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={p.ground[0]} />
        <stop offset="1" stopColor={p.ground[1]} />
      </linearGradient>
    </defs>
  )
}

// ---------------------------------------------------------------------------------------------------------------- the layers

function Sky({ p, id }: { p: Palette; id: string }) {
  const r = rng(77)
  let stars = '', bright = ''
  for (let i = 0; i < 170; i++) {
    const x = PAINT.x0 + r() * (PAINT.x1 - PAINT.x0), y = -1700 + r() * 2000, s = 0.7 + r() * 1.6
    if (r() < 0.12) bright += dot(x, y, s * 0.9)
    else stars += dot(x, y, s * 0.55)
  }
  return (
    <>
      <rect x={PAINT.x0} y={PAINT.y0} width={PAINT.x1 - PAINT.x0} height={HZ + 120 - PAINT.y0} fill={`url(#${id}-sky)`} />
      <path d={stars} fill={p.star} opacity={p.stars * 0.55} />
      <path d={bright} fill={p.star} opacity={p.stars * 0.9} />
      {p.sun > 0 && (
        <>
          <defs>
            <radialGradient id={`${id}-sun`}>
              <stop offset="0" stopColor={p.glow[0]} stopOpacity={0.95 * p.sun} />
              <stop offset="0.06" stopColor={p.glow[0]} stopOpacity={0.8 * p.sun} />
              <stop offset="0.2" stopColor={p.glow[1]} stopOpacity={0.32 * p.sun} />
              <stop offset="0.5" stopColor={p.glow[2]} stopOpacity={0.1 * p.sun} />
              <stop offset="1" stopColor={p.glow[2]} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx={SUN_X} cy={HZ - 20} rx={900} ry={400} fill={`url(#${id}-sun)`} />
          <circle cx={SUN_X} cy={HZ - 28} r={34} fill={p.glow[0]} opacity={p.sun} />
        </>
      )}
    </>
  )
}

/** The city past BCC: a far band of blocks to the horizon (no street drawn), then OSM's own roads and buildings round the hall. */
function FarCity({ p, id }: { p: Palette; id: string }) {
  const r = rng(9)
  let skyline = `M${PAINT.x0} ${HZ + 30}`
  let x = PAINT.x0
  let win = ''
  while (x < PAINT.x1) {
    const w = 14 + r() * 42, h = 6 + r() * r() * 50
    skyline += `L${f1(x)} ${f1(HZ - h)}L${f1(x + w)} ${f1(HZ - h)}`
    if (h > 16 && r() < 0.6) win += `M${f1(x + 3 + r() * (w - 8))} ${f1(HZ - h + 4 + r() * (h - 8))}h2.4v3h-2.4z`
    x += w + r() * 4
  }
  skyline += `L${PAINT.x1} ${HZ + 30}Z`
  const bands = 6
  const body = Array(bands).fill(''), wall = Array(bands).fill(''), roof = Array(bands).fill(''), lit = Array(bands).fill('')
  for (const b of BLOCKS) {
    const i = Math.min(bands - 1, Math.floor((1 - b.k) * bands))
    body[i] += poly(b.body)
    for (const w of b.walls) wall[i] += poly(w)
    roof[i] += poly(b.roof)
    for (const q of b.lit) lit[i] += `M${f1(q[0] - 1.3)} ${f1(q[1] - 1.6)}h2.6v3.2h-2.6z`
  }
  const roads: Record<string, string> = {}
  let lamps = '', pools = ''
  for (const rd of ROADS) {
    roads[rd.k] = (roads[rd.k] ?? '') + `M${pts(rd.p).replace(/ /g, 'L')}`
    for (const q of rd.lamps) { lamps += dot(q[0], q[1], 1.7); pools += dot(q[0], q[1] + 9, 7) }
  }
  const widths: Record<string, number> = { secondary: 5, tertiary: 4, residential: 2.6, service: 2 }
  const tone = (i: number) => (i < 2 ? p.far : i < 4 ? p.far2 : p.farTop)
  return (
    <>
      <path d={skyline} fill={p.far} />
      <path d={win} fill={p.window} opacity={p.windows * 0.55} />
      {/* The city's ground, down only as far as the forecourt can ever uncover it (the layers nearer cover the rest). */}
      <rect x={PAINT.x0} y={HZ + 20} width={PAINT.x1 - PAINT.x0} height={420} fill={`url(#${id}-cityground)`} />
      {Object.entries(roads).map(([k, d]) => <path key={k} d={d} fill="none" stroke={p.road[1]} strokeWidth={widths[k] ?? 2} strokeLinecap="round" strokeLinejoin="round" />)}
      <path d={pools} fill={p.glow[1]} opacity={0.18 * p.lampK} />
      {body.map((d, i) => (
        <g key={i}>
          <path d={d} fill={tone(i)} />
          <path d={wall[i]} fill={tone(Math.min(5, i + 1))} opacity={0.55} />
          <path d={roof[i]} fill={tone(Math.min(5, i + 2))} opacity={0.45} />
          <path d={lit[i]} fill={p.window} opacity={p.windows * (0.45 + i * 0.09)} />
        </g>
      ))}
      {/* At gold the far city keeps three values: its walls in shade, its bodies, its roofs catching the low sun. */}
      {sunK(p) > 0 && <path d={wall.join('')} fill={p.ground[0]} opacity={0.3 * sunK(p)} />}
      {sunK(p) > 0 && <path d={roof.join('')} fill={p.rim} opacity={0.2 * sunK(p)} />}
      <path d={lamps} fill={p.lamp} opacity={p.lampK} />
    </>
  )
}

/** A round tree of light and leaf: trunk, a rim of warm light on its top and lamp side, then the leaf. As path strings. */
function treePaths(x: number, y: number, top: number, r: number, seed: number, rimDir: number, low = false, flat = 1) {
  const q = rng(seed)
  const blobs: [number, number, number][] = [[0, 0, 1], [-0.55, 0.25, 0.72], [0.55, 0.2, 0.76], [0.1, -0.45, 0.7], [-0.3, -0.3, 0.6]]
  let rim = '', leaf = '', leaf2 = ''
  const ox = rimDir * r * (low ? 0.11 : 0.07), oy = -r * (low ? 0.02 : 0.05)
  blobs.forEach(([dx, dy, k], j) => {
    const cx = x + dx * r * (0.9 + q() * 0.2), cy = top + dy * r * flat, rr = r * k * 0.56
    // The blob and the leaf clumps round its edge, so the crown's outline is ragged, not a circle.
    const parts: [number, number, number][] = [[cx, cy, rr]]
    const n = 6 + Math.round(k * 6)
    for (let i = 0; i < n; i++) {
      const a = ((i + q() * 0.6) / n) * Math.PI * 2, d = rr * (0.78 + q() * 0.16), cr = rr * (0.2 + q() * 0.16)
      parts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * flat, cr])
    }
    for (const [px, py, pr] of parts) {
      rim += ell(px + ox, py + oy, pr, pr * flat)
      if (j % 2) leaf2 += ell(px, py, pr, pr * flat)
      else leaf += ell(px, py, pr, pr * flat)
    }
  })
  const trunk = `M${f1(x - r * 0.07)} ${f1(y)}L${f1(x - r * 0.035)} ${f1(top + r * 0.5)}L${f1(x + r * 0.035)} ${f1(top + r * 0.5)}L${f1(x + r * 0.07)} ${f1(y)}Z`
  return { trunk, rim, leaf, leaf2 }
}

/** The hall: BCC's outline in perspective, a glass base lit from inside, clad floors whose slots glow, the roof, its trees. */
function Hall({ p, id, crowd }: { p: Palette; id: string; crowd: number }) {
  const lines = (q: [[number, number], [number, number]][]) => q.map(([a, b]) => line(a, b)).join('')
  let trunks = '', rims = '', leaf = '', leaf2 = '', sunRims = ''
  const sk = sunK(p)
  for (const t of TREES) {
    const tp = treePaths(t.foot[0], t.foot[1], t.top[1] + t.r * 0.12, t.r * 0.88, t.seed, t.foot[0] < 860 ? 1 : -1, false, 0.74)
    trunks += tp.trunk; rims += tp.rim; leaf += tp.leaf; leaf2 += tp.leaf2
    sunRims += treePaths(t.foot[0], t.foot[1], t.top[1] + t.r * 0.12, t.r * 0.88, t.seed, -1, true, 0.74).rim
  }
  // The crowd at the hall's doors: small figures against the glow (backdrop scale), as many as `crowd` asks.
  const r = rng(3)
  const east = WALLS.find((w) => w.east) ?? WALLS[WALLS.length - 1]
  const south = WALLS.find((w) => !w.east) ?? WALLS[0]
  const N = Math.round(46 * crowd)
  const figs: { x: number; y: number; h: number; c: string }[] = []
  for (let i = 0; i < N; i++) {
    const w = r() < 0.6 ? east : south
    const u = 0.06 + r() * 0.88
    const g0 = w.glass[0], g1 = w.glass[1]
    const x = g0[0] + (g1[0] - g0[0]) * u, y = g0[1] + (g1[1] - g0[1]) * u + 4 + r() * 10
    figs.push({ x, y, h: 13 + r() * 5, c: p.cloth[Math.floor(r() * p.cloth.length)] })
  }
  let bodies = '', heads = ''
  for (const f of figs) {
    bodies += `M${f1(f.x - f.h * 0.13)} ${f1(f.y - f.h * 0.78)}h${f1(f.h * 0.26)}v${f1(f.h * 0.78)}h${f1(-f.h * 0.26)}z`
    heads += dot(f.x, f.y - f.h * 0.88, f.h * 0.11)
  }
  return (
    <>
      {/* ART's haze at the horizon, between the far city and the hall. */}
      <Haze color={p.haze} o={p.hazeK} y={HZ + 10} h={300} x={PAINT.x0} w={PAINT.x1 - PAINT.x0} />
      <path d={poly(APRON)} fill={p.ground2} />
      <path d={poly(ROOF)} fill={p.roof} />
      {WALLS.map((w, i) => (
        <g key={i}>
          <path d={poly(w.clad)} fill={w.east ? p.clad : p.clad2} />
          {sk > 0 && !w.east && <path d={poly(w.clad)} fill={p.rim} opacity={0.18 * sk} />}
          <path d={w.slots.map(poly).join('')} fill={p.finLit} opacity={0.75 * p.glassK} />
          <path d={lines(w.fins)} stroke={p.clad2} strokeWidth={2.2} />
          <path d={poly(w.trim)} fill={p.clad2} />
          <path d={line(w.trim[3], w.trim[2])} stroke={p.rim} strokeWidth={2} opacity={0.7} />
          <path d={poly(w.glass)} fill={`url(#${id}-glass)`} opacity={p.glassK} />
          <path d={lines(w.mullions)} stroke={p.mullion} strokeWidth={1.4} opacity={0.55} />
        </g>
      ))}
      <ellipse cx={CANOPY.light[0]} cy={CANOPY.light[1]} rx={90} ry={22} fill={`url(#${id}-glow)`} />
      <path d={poly(CANOPY.slab)} fill={p.clad2} />
      <path d={line(CANOPY.slab[0], CANOPY.slab[1])} stroke={p.rim} strokeWidth={1.6} opacity={0.6} />
      <path d={lines(CANOPY.posts)} stroke={p.clad2} strokeWidth={2.4} />
      <path d={bodies} fill={p.iron} opacity={0.85} />
      <path d={heads} fill={p.iron} opacity={0.9} />
      <path d={trunks} fill={p.trunk} />
      {sk < 1 && <path d={rims} fill={p.leafRim} opacity={0.55 * (1 - sk)} />}
      {sk > 0 && <path d={sunRims} fill={p.rim} opacity={0.6 * sk} />}
      <path d={leaf} fill={p.leaf[0]} />
      <path d={leaf2} fill={p.leaf[1]} />
    </>
  )
}

/** The forecourt: the compound's ground, the drive from Gate 2 to the hall's door lined with lanterns, trees, the railing. */
function Forecourt({ p, id }: { p: Palette; id: string }) {
  const door = CANOPY.door
  const top = HZ + 216
  const drive = `M${GATE_X - GATE_HALF + 24} ${PATH_Y}L${f1(door[0] - 12)} ${f1(door[1] + 6)}L${f1(door[0] + 12)} ${f1(door[1] + 6)}L${GATE_X + GATE_HALF - 24} ${PATH_Y}Z`
  // Lanterns along the drive, both sides, smaller as they near the hall: the receding line of warm pools.
  let posts = '', irons = '', glass = ''
  const pools: { x: number; y: number; r: number }[] = []
  for (const side of [-1, 1]) for (let k = 0; k < 6; k++) {
    const u = Math.pow(k / 6, 0.7)
    const x0 = GATE_X + side * (GATE_HALF + 20), y0 = PATH_Y - 30
    const x1 = door[0] + side * 22, y1 = door[1] + 8
    const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u
    const s = 0.62 * (1 - u) + 0.1 * u
    const h = 150 * s
    posts += `M${f1(x)} ${f1(y)}V${f1(y - h)}`
    const l = lantern(x, y - h - 10 * s, 26 * s)
    irons += l.iron; glass += l.glass
    pools.push({ x, y: y + 2, r: 90 * s })
  }
  // The compound railing: a low wall with bars on both sides of the gate, from the left edge to the food court.
  const RY = 700
  let bars = ''
  for (let x = PAINT.x0; x < FOOD_X0 - 30; x += 14) if (x < GATE_X - GATE_HALF - 30 || x > GATE_X + GATE_HALF + 30) bars += `M${x} ${RY - 34}v34`
  // Trees inside the compound, at the forecourt's scale: two left of the gate, one by the food court.
  let trunks = '', rims = '', leaf = '', leaf2 = '', sunRims = ''
  const sk = sunK(p)
  for (const [x, y, rr, seed] of [[120, 690, 70, 1], [610, 686, 62, 2], [1190, 684, 58, 3], [-260, 692, 74, 4], [1880, 690, 70, 5]] as const) {
    const tp = treePaths(x, y, y - rr * 2.3, rr, seed, x < LAMP_X ? 1 : -1, false, 0.9)
    trunks += tp.trunk; rims += tp.rim; leaf += tp.leaf; leaf2 += tp.leaf2
    sunRims += treePaths(x, y, y - rr * 2.3, rr, seed, -1, true, 0.9).rim
  }
  return (
    <>
      <rect x={PAINT.x0} y={top} width={PAINT.x1 - PAINT.x0} height={PATH_Y - top + 2} fill={`url(#${id}-ground)`} />
      <path d={drive} fill={p.road[1]} />
      {pools.map((q, i) => <ellipse key={i} cx={q.x} cy={q.y} rx={q.r * 1.6} ry={q.r * 0.3} fill={`url(#${id}-pool)`} />)}
      <path d={trunks} fill={p.trunk} />
      {sk < 1 && <path d={rims} fill={p.leafRim} opacity={0.5 * (1 - sk)} />}
      {sk > 0 && <path d={sunRims} fill={p.rim} opacity={0.6 * sk} />}
      <path d={leaf} fill={p.leaf[0]} />
      <path d={leaf2} fill={p.leaf[1]} />
      <path d={posts} stroke={p.iron} strokeWidth={4} />
      <path d={irons} fill={p.iron} />
      <path d={glass} fill={p.lamp} opacity={0.6 + 0.4 * p.lampK} />
      <path d={bars} stroke={p.iron} strokeWidth={3} />
      <rect x={PAINT.x0} y={RY} width={GATE_X - GATE_HALF - 30 - PAINT.x0} height={16} fill={p.stone} />
      <rect x={GATE_X + GATE_HALF + 30} y={RY} width={FOOD_X0 - 30 - GATE_X - GATE_HALF - 30} height={16} fill={p.stone} />
      <path d={`M${PAINT.x0} ${RY - 34}H${GATE_X - GATE_HALF - 30}M${GATE_X + GATE_HALF + 30} ${RY - 34}H${FOOD_X0 - 30}`} stroke={p.iron} strokeWidth={4} />
      <path d={`M${PAINT.x0} ${RY}H${GATE_X - GATE_HALF - 30}M${GATE_X + GATE_HALF + 30} ${RY}H${FOOD_X0 - 30}`} stroke={p.kerbHi} strokeWidth={2} opacity={0.4} />
    </>
  )
}

/** The near ground: the footpath, the kerb and the road across the front; the lanterns that work; Gate 2; the food court. */
function Near({ p, id, stalls }: { p: Palette; id: string; stalls: boolean }) {
  const sk = sunK(p)
  const lit = [-560, -100, 690, 1600, 2100]
  const r = rng(5)
  const gl = GATE_X - GATE_HALF, gr = GATE_X + GATE_HALF
  const PW = 50, PH = 232
  // A slender cusped arch of iron between the pillars' caps: seven lobes that bow inward, open to the hall behind.
  const ax0 = gl, ax1 = gr, ay = PATH_Y - PH + 6, rise = 74, lobes = 7
  const at = (u: number): [number, number] => [ax0 + (ax1 - ax0) * u, ay - rise * Math.sin(Math.PI * u) ** 0.75]
  let arch = `M${ax0} ${ay}`
  for (let i = 1; i <= lobes; i++) {
    const [x0, y0] = at((i - 1) / lobes), [x1, y1] = at(i / lobes)
    arch += `Q${f1((x0 + x1) / 2)} ${f1((y0 + y1) / 2 + 16)} ${f1(x1)} ${f1(y1)}`
  }
  const crown = at(0.5)
  let grille = ''
  for (let x = gl - 210; x < gl - 30; x += 16) grille += `M${x} ${PATH_Y - 10}v-96`
  // Lanterns that work.
  let posts = '', irons = '', glass = ''
  for (const x of lit) { posts += postPath(x); const h = head(x), l = lantern(h.x, h.y, 64); irons += l.iron + l.bar; glass += l.glass }
  // Pillar lanterns.
  for (const x of [gl, gr]) { const l = lantern(x, PATH_Y - PH - 34, 40); irons += l.iron + l.bar; glass += l.glass }
  // The food court: a festoon of bulbs on poles, and the stalls (scalloped awnings, lit counters).
  const fx = FOOD_X0
  const poles = [fx - 10, fx + 330, fx + 690]
  let festoon = '', bulbs = ''
  for (let i = 0; i < poles.length - 1; i++) {
    const a = poles[i], b = poles[i + 1], ya = PATH_Y - 250
    festoon += `M${a} ${ya}Q${(a + b) / 2} ${ya + 60} ${b} ${ya}`
    for (let k = 1; k < 12; k++) { const t = k / 12; bulbs += dot(a + (b - a) * t, ya + 2 * t * (1 - t) * 60 + 4, 3.2) }
  }
  const stallX = [0, 1, 2, 3].map((i) => fx + 10 + i * 160)
  let awn = '', stripes = '', scallops = ''
  for (const x of stallX) {
    const y = PATH_Y - 132, w = 140
    awn += `M${x - 8} ${y}L${x + 6} ${y - 34}H${x + w - 6}L${x + w + 8} ${y}Z`
    for (const k of [1, 3, 5]) stripes += `M${f1(x - 8 + (k * (w + 16)) / 7)} ${y}L${f1(x + 6 + (k * (w - 12)) / 7)} ${y - 34}L${f1(x + 6 + ((k + 1) * (w - 12)) / 7)} ${y - 34}L${f1(x - 8 + ((k + 1) * (w + 16)) / 7)} ${y}Z`
    for (let k = 0; k < 7; k++) { const x0 = x - 8 + (k * (w + 16)) / 7, x1 = x0 + (w + 16) / 7; scallops += `M${f1(x0)} ${y}Q${f1((x0 + x1) / 2)} ${y + 14} ${f1(x1)} ${y}Z` }
  }
  let grass = ''
  for (let i = 0; i < 160; i++) { const x = PAINT.x0 + r() * (PAINT.x1 - PAINT.x0); grass += `M${f1(x)} ${ROAD_Y1 + 12}l${f1(-3 + r() * 6)} ${f1(-8 - r() * 12)}` }
  let dashes = ''
  for (let x = PAINT.x0; x < PAINT.x1; x += 120) dashes += `M${x} 846h56`
  return (
    <>
      {/* The footpath, the kerb catching the lamps, the road, the far kerb and the verge. */}
      <rect x={PAINT.x0} y={PATH_Y} width={PAINT.x1 - PAINT.x0} height={KERB_Y - PATH_Y} fill={p.ground2} />
      <rect x={PAINT.x0} y={KERB_Y} width={PAINT.x1 - PAINT.x0} height={8} fill={p.kerb} />
      <path d={`M${PAINT.x0} ${KERB_Y}H${PAINT.x1}`} stroke={p.kerbHi} strokeWidth={2} opacity={0.45} />
      <rect x={PAINT.x0} y={KERB_Y + 8} width={PAINT.x1 - PAINT.x0} height={ROAD_Y1 - KERB_Y - 8} fill={`url(#${id}-road)`} />
      <path d={dashes} stroke={p.paint} strokeWidth={3} opacity={0.3} />
      <rect x={PAINT.x0} y={ROAD_Y1} width={PAINT.x1 - PAINT.x0} height={12} fill={p.kerb} />
      <rect x={PAINT.x0} y={ROAD_Y1 + 12} width={PAINT.x1 - PAINT.x0} height={PAINT.y1 - ROAD_Y1} fill={`url(#${id}-verge)`} />
      <path d={grass} stroke={p.leaf[1]} strokeWidth={2} />
      {/* Gate 2's mouth: the drive crosses the footpath. */}
      <rect x={gl} y={PATH_Y} width={gr - gl} height={KERB_Y - PATH_Y + 8} fill={p.road[1]} />
      {/* Warm pools under the lanterns that work, on the footpath and the road. */}
      {lit.map((x) => { const h = head(x); return <ellipse key={x} cx={h.x} cy={812} rx={230} ry={58} fill={`url(#${id}-pool)`} /> })}
      <ellipse cx={GATE_X} cy={PATH_Y + 10} rx={260} ry={36} fill={`url(#${id}-pool)`} opacity={0.8} />
      {/* Contact shadows: posts, pillars, stalls. */}
      {[...lit, gl, gr].map((x) => <ellipse key={`s${x}`} cx={x + 40 * sk} cy={PATH_Y + 2} rx={34 + 36 * sk} ry={7} fill={`url(#${id}-shadow)`} />)}
      {/* Gate 2: the grille pushed open, the pillars with their rim, the iron arch, the pillar lanterns. */}
      <path d={grille} stroke={p.iron} strokeWidth={3.4} />
      <path d={`M${gl - 210} ${PATH_Y - 106}H${gl - 30}M${gl - 210} ${PATH_Y - 10}H${gl - 30}`} stroke={p.iron} strokeWidth={5} />
      {[gl, gr].map((x) => (
        <g key={x}>
          <rect x={x - PW / 2} y={PATH_Y - PH} width={PW} height={PH} fill={p.stone} />
          {sk < 1 && <rect x={x - PW / 2 + (x === gl ? PW - 5 : 0)} y={PATH_Y - PH} width={5} height={PH} fill={p.rim} opacity={0.35 * (1 - sk)} />}
          {sk > 0 && <rect x={x - PW / 2} y={PATH_Y - PH} width={7} height={PH} fill={p.rim} opacity={0.6 * sk} />}
          {sk > 0 && <rect x={x} y={PATH_Y - PH} width={PW / 2} height={PH} fill={p.shadow} opacity={0.2 * sk} />}
          <rect x={x - PW / 2 - 7} y={PATH_Y - PH - 4} width={PW + 14} height={14} fill={p.stoneHi} />
          <rect x={x - PW / 2 - 4} y={PATH_Y - 22} width={PW + 8} height={22} fill={p.stoneHi} />
        </g>
      ))}
      <path d={arch} fill="none" stroke={p.iron} strokeWidth={10} strokeLinejoin="round" />
      <path d={arch} fill="none" stroke={p.ironHi} strokeWidth={2} opacity={0.5} transform="translate(0 -3)" />
      <path d={`M${ax0} ${ay}Q${GATE_X} ${ay - rise * 1.5} ${ax1} ${ay}`} fill="none" stroke={p.iron} strokeWidth={5} />
      <path d={dot(crown[0], crown[1] - 10, 9)} fill={p.iron} />
      {/* The lantern posts. */}
      <path d={posts} fill="none" stroke={p.iron} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={posts} fill="none" stroke={p.ironHi} strokeWidth={2} opacity={0.3 + 0.2 * sk} transform={`translate(${f1(3 - 6 * sk)} 0)`} />
      {lit.map((x) => <rect key={`b${x}`} x={x - 12} y={PATH_Y - 26} width={24} height={26} rx={4} fill={p.iron} />)}
      {lit.map((x) => { const h = head(x); return <ellipse key={`h${x}`} cx={h.x} cy={h.y} rx={120} ry={120} fill={`url(#${id}-glow)`} /> })}
      {[gl, gr].map((x) => <ellipse key={`g${x}`} cx={x} cy={PATH_Y - PH - 34} rx={70} ry={70} fill={`url(#${id}-glow)`} />)}
      <path d={irons} fill={p.iron} />
      <path d={glass} fill={p.lamp} opacity={0.55 + 0.45 * p.lampK} />
      {/* The food court. */}
      <rect x={fx - 40} y={PATH_Y - 6} width={1100} height={12} fill={p.kerb} />
      {stalls && (
        <>
          {stallX.map((x) => <ellipse key={`sh${x}`} cx={x + 70} cy={PATH_Y} rx={90} ry={8} fill={`url(#${id}-shadow)`} />)}
          {stallX.map((x) => <rect key={`b${x}`} x={x} y={PATH_Y - 132} width={140} height={126} fill={p.clad2} />)}
          {stallX.map((x) => <rect key={`i${x}`} x={x + 6} y={PATH_Y - 120} width={128} height={64} fill={p.stallIn} />)}
          {stallX.map((x) => <rect key={`l${x}`} x={x + 6} y={PATH_Y - 120} width={128} height={5} fill={p.lamp} />)}
          {stallX.map((x) => <ellipse key={`g${x}`} cx={x + 70} cy={PATH_Y - 110} rx={120} ry={60} fill={`url(#${id}-glow)`} opacity={0.6} />)}
          {stallX.map((x) => <rect key={`c${x}`} x={x - 4} y={PATH_Y - 56} width={148} height={50} fill={p.clad} />)}
          {stallX.map((x) => <path key={`r${x}`} d={`M${x - 4} ${PATH_Y - 56}h148`} stroke={p.rim} strokeWidth={2} opacity={0.5} />)}
          <path d={awn} fill={p.awning[0]} />
          <path d={stripes} fill={p.awning[1]} />
          <path d={scallops} fill={p.awning[0]} />
        </>
      )}
      {poles.map((x) => <path key={x} d={`M${x} ${PATH_Y}V${PATH_Y - 262}`} stroke={p.iron} strokeWidth={6} />)}
      <path d={festoon} fill="none" stroke={p.iron} strokeWidth={1.8} />
      <path d={bulbs} fill={p.lamp} opacity={0.5 + 0.5 * p.lampK} />
    </>
  )
}

/** The dead lamp on the parking road: the old city's lantern on its curled arm, dark. `on` 0..1 relights it. */
function DeadLamp({ p, id, on }: { p: Palette; id: string; on: number }) {
  const h = head(LAMP_X)
  const k = Math.max(0, Math.min(1, on))
  const l = lantern(h.x, h.y, 64)
  return (
    <>
      {k > 0.01 && <ellipse cx={h.x} cy={812} rx={230 * (0.55 + 0.45 * k)} ry={58 * (0.55 + 0.45 * k)} fill={`url(#${id}-pool)`} opacity={k} />}
      <ellipse cx={LAMP_X} cy={PATH_Y + 2} rx={34} ry={7} fill={`url(#${id}-shadow)`} />
      <path d={postPath(LAMP_X)} fill="none" stroke={p.iron} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={LAMP_X - 12} y={PATH_Y - 26} width={24} height={26} rx={4} fill={p.iron} />
      {k > 0.01 && <ellipse cx={h.x} cy={h.y} rx={120} ry={120} fill={`url(#${id}-glow)`} opacity={k} />}
      <path d={l.iron + l.bar} fill={p.iron} stroke={p.iron} strokeWidth={0.5} />
      <path d={l.glass} fill={p.deadGlass} />
      {k > 0.01 && <path d={l.glass} fill={p.lamp} opacity={k} />}
    </>
  )
}

/** The evening's calm, 0..1: at 0 the jam's brake lights redden the road by Gate 2; at 1 that is gone. */
function Calm({ p, calm, id }: { p: Palette; calm: number; id: string }) {
  const red = (1 - calm) * 0.55
  if (red < 0.01) return null
  return (
    <>
      <defs>
        <radialGradient id={`${id}-brake`}>
          <stop offset="0" stopColor={p.brake} stopOpacity="0.5" />
          <stop offset="1" stopColor={p.brake} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={GATE_X - 200} cy={852} rx={440} ry={52} fill={`url(#${id}-brake)`} opacity={red} />
    </>
  )
}

/** The light sources alone, at their places and depths: put inside the scene's KIT `Lights` for bloom. */
export function BccLights(p: { time?: Time; hour?: number; lamp?: number }) {
  const { a, b, f } = hourOf(p.time, p.hour)
  const pal = palette(a)
  const lampK = pal.lampK + (palette(b).lampK - pal.lampK) * f
  const gl = GATE_X - GATE_HALF, gr = GATE_X + GATE_HALF
  let glass = ''
  for (const x of [-560, -100, 690, 1600, 2100]) glass += lantern(head(x).x, head(x).y, 64).glass
  for (const x of [gl, gr]) glass += lantern(x, PATH_Y - 232 - 34, 40).glass
  const k = Math.max(0, Math.min(1, p.lamp ?? 0))
  const dead = lantern(head(LAMP_X).x, head(LAMP_X).y, 64).glass
  return (
    <Depth depth={0.5}>
      <path d={glass} fill={pal.lamp} opacity={lampK} />
      {k > 0.01 && <path d={dead} fill={pal.lamp} opacity={k * lampK} />}
    </Depth>
  )
}

/**
 * BCC. `time` picks one of ART's times (dusk, night, gold...; SETS' `dawn` is `gold`); `hour`, a number in TIME's order
 * (SET_HOURS: dusk 1, night 2, late 4, firstLight 5, gold 6), runs one into the next inside the set: the two key times'
 * palettes blend in OKLab (ART's rule) and the set is drawn once, each layer redrawn only as the blend steps (64 a key). `children` are drawn last, over the near ground (the cast stands there). `lamp` 0..1 relights the dead lamp; `calm` 0..1 clears the jam's brake glow;
 * `crowd` 0..1 fills the hall's doors; `stalls` false leaves the food court's stalls to the scene.
 */
export function BccSet(p: { time?: Time; hour?: number; calm?: number; lamp?: number; crowd?: number; view: View; uid?: string; stalls?: boolean; children?: ReactNode }) {
  const { a, b, f } = hourOf(p.time, p.hour)
  const base = p.uid ?? 'bcc'
  const A = { p: palette(a), id: `${base}-${a}` }, B = { p: palette(b), id: `${base}-${b}` }
  const M = blendPalette(A.p, B.p, f)
  const mix = `${base}-${a}-${b}-${f}`
  const near = { p: M, id: A.id }
  const stalls = p.stalls ?? true
  const crowd = Math.round(Math.max(0, Math.min(1, p.crowd ?? 1)) * 20) / 20
  const two = (k: string, draw: (q: { p: Palette; id: string }) => ReactNode) => <Still k={`${mix}-${k}`} draw={() => draw(near)} />
  return (
    <g className="set-bcc">
      <Depth depth={1} still name="BCC: the sky">
        <Still k={`${mix}-sky`} draw={() => <><Defs p={M} id={A.id} /><Sky p={M} id={A.id} /></>} />
      </Depth>
      <Depth depth={0.9} still name="BCC: the city">{two('city', (q) => <FarCity {...q} />)}</Depth>
      <Depth depth={0.68} still name="BCC: the hall">{two(`hall-${crowd}`, (q) => <Hall {...q} crowd={crowd} />)}</Depth>
      <Depth depth={0.54} still name="BCC: the forecourt">{two('fore', (q) => <Forecourt {...q} />)}</Depth>
      <Depth depth={0.5} still name="BCC: the near ground">{two(`near-${stalls}`, (q) => <Near {...q} stalls={stalls} />)}</Depth>
      <Depth depth={0.5} name="BCC: the dead lamp and the calm">
        <DeadLamp p={near.p} id={near.id} on={p.lamp ?? 0} />
        <Calm p={near.p} id={near.id} calm={p.calm ?? 0} />
      </Depth>
      {p.children}
    </g>
  )
}
