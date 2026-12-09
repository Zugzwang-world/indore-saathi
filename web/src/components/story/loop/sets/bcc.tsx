// SETS (B14): BCC on summit night. The hall, its city and OSM's roads are BCC's own ground plan in true perspective
// (bcc-geo.ts); in front, the near ground holds the three places in the order they stand seen from the south-east: the
// parking road with its dead lamp on the left, Gate 2 in the middle, the food court by the north-east corner on the right.
// Layers, far to near: sky, far city, the hall, the forecourt, the near ground; then the few things that change (the dead
// lamp, the evening's calm). Everything static is memoised by its time of day.
import type { View } from '../engine/kit'

import { APRON, BLOCKS, CANOPY, HALL_TOP, LENS, ROADS, ROOF, WALLS } from './bcc-geo'
import { Depth, PAINT, SET_GROUND as GROUND, Still, f1, palette, pts, rng, zoomFor, type Palette, type SetAnchor, type SetShot, type Time } from './common'

const HZ = LENS.hz
/** The near ground's lines (safe-area units): the footpath's back, the kerb, the road's far kerb. */
const PATH_Y = 742
const KERB_Y = 780
const ROAD_Y1 = 900
/** How big a thing standing at y is, on the near ground: 1 on the ground line. */
const sAt = (y: number) => Math.round((1 + (y - GROUND) * 0.0024) * 100) / 100
const A = (x: number, y: number, s = sAt(y)): SetAnchor => ({ x, y, s })

/** The dead lamp, Gate 2 and the food court on the near ground. */
const LAMP_X = 330
const GATE_X = 1000
const GATE_HALF = 150
const FOOD_X0 = 1250

/** Where things stand at BCC, in safe-area units. People's feet on the ground line have s = 1 (90 units tall in the wide shot). */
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
  /** The four stalls' bays, left to right (their fronts' centres on the footpath). */
  stall0: A(FOOD_X0 + 80, PATH_Y), stall1: A(FOOD_X0 + 240, PATH_Y), stall2: A(FOOD_X0 + 400, PATH_Y), stall3: A(FOOD_X0 + 560, PATH_Y),
  /** Gate 2 on the near ground: the middle of its mouth, on the kerb. */
  gate2: A(GATE_X, KERB_Y),
  /** Cars and the auto, nose to tail on the road into Gate 2 (each is a vehicle's centre on the road). */
  queue0: A(GATE_X + 40, 838), queue1: A(GATE_X - 200, 846), queue2: A(GATE_X - 430, 850), queue3: A(GATE_X + 260, 842),
  /** The auto's place in the queue, with its passenger leaning out to the kerb side. */
  auto: A(GATE_X - 200, 846),
  /** A traffic policeman's spot, at the gate's left pillar. */
  police: A(GATE_X - GATE_HALF - 40, KERB_Y - 6),
  parkingRoad: A(LAMP_X, GROUND),
  /** The dead lamp's foot, and its head (where the light comes from when it is relit). */
  deadLamp: A(LAMP_X, PATH_Y + 2),
  deadLampHead: { x: LAMP_X + 92, y: PATH_Y - 322, s: 1 },
  /** The woman: she walks from womanFrom to stand under the dead lamp (woman), then on to womanTo. */
  womanFrom: A(-40, GROUND + 4),
  woman: A(LAMP_X + 40, GROUND + 4),
  womanTo: A(LAMP_X + 420, GROUND + 4),
  /** The electrician's ladder against the dead lamp. */
  ladder: A(LAMP_X - 30, PATH_Y + 4),
  /** The report cards hover here, above their three places (beat 1's hold). */
  cardFood: { x: 1210, y: 470, s: 1 },
  cardGate: { x: GATE_X - 200, y: 470, s: 1 },
  cardRoad: { x: LAMP_X + 40, y: 470, s: 1 },
  /** Where the three report lights rise to, high above the hall: the chief stands here (beat 1, step 2). */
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
    const x = 540 + r() * 660
    out.push({ x: Math.round(x), y: Math.round(y), s })
  }
  return out.sort((a, b) => a.y - b.y)
})()

/** Suggested shots: the wide view of the whole evening, a middle shot of each place, a close one on the woman, the rise. */
export const BCC_SHOTS = {
  wide: { x: 800, y: 450, zoom: 1 },
  parkingRoad: { x: LAMP_X + 60, y: 640, zoom: zoomFor('middle') },
  gate2: { x: GATE_X - 80, y: 640, zoom: zoomFor('middle') },
  foodCourt: { x: 1300, y: 640, zoom: zoomFor('middle') },
  woman: { x: LAMP_X + 40, y: 690, zoom: zoomFor('close') },
  rise: { x: 800, y: 60, zoom: 0.62 },
} satisfies Record<string, SetShot>

// ---------------------------------------------------------------------------------------------------------------- the layers

function Sky({ p, id }: { p: Palette; id: string }) {
  const r = rng(77)
  let stars = ''
  for (let i = 0; i < 140; i++) {
    const x = PAINT.x0 + r() * (PAINT.x1 - PAINT.x0), y = -1600 + r() * 2000, s = 0.8 + r() * 1.8
    stars += `M${f1(x)} ${f1(y)}h${f1(s)}v${f1(s)}h${f1(-s)}z`
  }
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1={-1400} x2="0" y2={HZ + 40} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={p.sky[0]} />
          <stop offset="0.45" stopColor={p.sky[1]} />
          <stop offset="0.8" stopColor={p.sky[2]} />
          <stop offset="1" stopColor={p.sky[3]} />
        </linearGradient>
        <linearGradient id={`${id}-haze`} x1="0" y1={HZ - 160} x2="0" y2={HZ + 90} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={p.haze} stopOpacity="0" />
          <stop offset="0.7" stopColor={p.haze} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.haze} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={PAINT.x0} y={PAINT.y0} width={PAINT.x1 - PAINT.x0} height={HZ + 200 - PAINT.y0} fill={`url(#${id}-sky)`} />
      <path d={stars} fill={p.star} opacity={p.stars * 0.7} />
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
    const w = 14 + r() * 40, h = 6 + r() * r() * 46
    skyline += `L${f1(x)} ${f1(HZ - h)}L${f1(x + w)} ${f1(HZ - h)}`
    if (r() < 0.55) win += `M${f1(x + 3 + r() * (w - 6))} ${f1(HZ - h + 3 + r() * (h - 4))}h1.6v1.6h-1.6z`
    x += w
  }
  skyline += `L${PAINT.x1} ${HZ + 30}Z`
  // Bands of depth, far first: one path each for bodies, lit walls, roofs and windows, so the city is a few nodes.
  const bands = 6
  const body = Array(bands).fill(''), wall = Array(bands).fill(''), roof = Array(bands).fill(''), lit = Array(bands).fill('')
  for (const b of BLOCKS) {
    const i = Math.min(bands - 1, Math.floor((1 - b.k) * bands))
    body[i] += `M${pts(b.body).replace(/ /g, 'L')}Z`
    for (const w of b.walls) wall[i] += `M${pts(w).replace(/ /g, 'L')}Z`
    roof[i] += `M${pts(b.roof).replace(/ /g, 'L')}Z`
    for (const q of b.lit) lit[i] += `M${f1(q[0] - 1.2)} ${f1(q[1] - 1.4)}h2.4v2.8h-2.4z`
  }
  const roads = { secondary: '', tertiary: '', residential: '', service: '' } as Record<string, string>
  let lamps = ''
  let widths: Record<string, number> = {}
  for (const rd of ROADS) {
    roads[rd.k] = (roads[rd.k] ?? '') + `M${pts(rd.p).replace(/ /g, 'L')}`
    widths[rd.k] = Math.max(widths[rd.k] ?? 0, Math.min(9, rd.w))
    for (const q of rd.lamps) lamps += `M${f1(q[0])} ${f1(q[1])}m-1.6 0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0`
  }
  widths = { secondary: 5, tertiary: 4, residential: 2.6, service: 2 }
  const mix = (i: number) => (i < 2 ? p.far : i < 4 ? p.far2 : p.farTop)
  return (
    <>
      <path d={skyline} fill={p.far} />
      <path d={win} fill={p.window} opacity={p.windows * 0.6} />
      <rect x={PAINT.x0} y={HZ + 20} width={PAINT.x1 - PAINT.x0} height={PAINT.y1 - HZ} fill={p.ground} />
      <rect x={PAINT.x0} y={HZ - 160} width={PAINT.x1 - PAINT.x0} height={260} fill={`url(#${id}-haze)`} />
      {Object.entries(roads).map(([k, d]) => d && <path key={k} d={d} fill="none" stroke={p.road} strokeWidth={widths[k]} strokeLinecap="round" strokeLinejoin="round" />)}
      <path d={lamps} fill={p.lamp} opacity={p.lampK * 0.8} />
      {body.map((d, i) => (
        <g key={i}>
          <path d={d} fill={mix(i)} />
          <path d={wall[i]} fill={mix(Math.min(5, i + 1))} opacity={0.6} />
          <path d={roof[i]} fill={mix(Math.min(5, i + 2))} opacity={0.5} />
          <path d={lit[i]} fill={p.window} opacity={p.windows * (0.45 + i * 0.08)} />
        </g>
      ))}
    </>
  )
}

/** The hall: BCC's outline in perspective, a glass base lit from inside, clad upper floors with fins, Gate 2's canopy. */
function Hall({ p, id }: { p: Palette; id: string }) {
  const poly = (q: [number, number][]) => `M${pts(q).replace(/ /g, 'L')}Z`
  const lines = (q: [[number, number], [number, number]][]) => q.map(([a, b]) => `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`).join('')
  return (
    <>
      <defs>
        <linearGradient id={`${id}-glass`} x1="0" y1={HALL_TOP + 120} x2="0" y2={HALL_TOP + 230} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={p.glass} stopOpacity={p.glassK} />
          <stop offset="1" stopColor={p.glass} stopOpacity={p.glassK * 0.55} />
        </linearGradient>
        <radialGradient id={`${id}-door`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={p.glass} stopOpacity={0.55 * p.glassK} />
          <stop offset="1" stopColor={p.glass} stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={poly(APRON)} fill={p.ground2} />
      <path d={poly(ROOF)} fill={p.roof} />
      {WALLS.map((w, i) => (
        <g key={i}>
          <path d={poly(w.clad)} fill={w.east ? p.clad : p.clad2} />
          <path d={lines(w.fins)} stroke={p.trim} strokeWidth={1.6} opacity={0.75} />
          <path d={poly(w.trim)} fill={p.trim} />
          <path d={poly(w.glass)} fill={`url(#${id}-glass)`} />
          <path d={lines(w.mullions)} stroke={p.clad2} strokeWidth={1.1} opacity={0.8} />
        </g>
      ))}
      <ellipse cx={CANOPY.light[0]} cy={CANOPY.light[1]} rx={70} ry={16} fill={`url(#${id}-door)`} />
      <path d={poly(CANOPY.slab)} fill={p.trim} />
      <path d={lines(CANOPY.posts)} stroke={p.trim} strokeWidth={2} />
    </>
  )
}

/** The forecourt between the gate and the hall: the drive from Gate 2 to the hall's door, the compound railing, low lamps. */
function Forecourt({ p, id }: { p: Palette; id: string }) {
  const door = CANOPY.door
  const drive = `M${GATE_X - GATE_HALF + 20} ${PATH_Y}L${f1(door[0] - 16)} ${f1(door[1] + 4)}L${f1(door[0] + 16)} ${f1(door[1] + 4)}L${GATE_X + GATE_HALF - 20} ${PATH_Y}Z`
  // The compound railing: a low wall with bars, on both sides of the gate, from the left edge to the food court.
  const RY = 700
  let bars = ''
  for (let x = PAINT.x0; x < FOOD_X0 - 30; x += 14) if (x < GATE_X - GATE_HALF - 30 || x > GATE_X + GATE_HALF + 30) bars += `M${x} ${RY - 34}v34`
  const lamps = [620, 760, 1230, 1380].map((x) => ({ x, y: 690 - (x > GATE_X ? 6 : 0) }))
  return (
    <>
      <defs>
        <radialGradient id={`${id}-pool`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={p.lamp} stopOpacity={0.4 * p.lampK} />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={PAINT.x0} y={HZ + 218} width={PAINT.x1 - PAINT.x0} height={PATH_Y - HZ - 218} fill={p.ground2} />
      <path d={drive} fill={p.road} opacity={0.9} />
      {lamps.map((l, i) => (
        <g key={i}>
          <ellipse cx={l.x} cy={l.y + 2} rx={60} ry={10} fill={`url(#${id}-pool)`} />
          <path d={`M${l.x} ${l.y}v-70`} stroke={p.metal} strokeWidth={3} />
          <circle cx={l.x} cy={l.y - 72} r={4} fill={p.lamp} opacity={p.lampK} />
        </g>
      ))}
      <path d={bars} stroke={p.metalHi} strokeWidth={2.2} opacity={0.7} />
      <rect x={PAINT.x0} y={RY} width={GATE_X - GATE_HALF - 30 - PAINT.x0} height={16} fill={p.kerb} />
      <rect x={GATE_X + GATE_HALF + 30} y={RY} width={FOOD_X0 - 30 - GATE_X - GATE_HALF - 30} height={16} fill={p.kerb} />
      <path d={`M${PAINT.x0} ${RY - 34}H${GATE_X - GATE_HALF - 30}M${GATE_X + GATE_HALF + 30} ${RY - 34}H${FOOD_X0 - 30}`} stroke={p.metalHi} strokeWidth={3} />
    </>
  )
}

/** A street lamp of the old city's kind, on the footpath: a post, a curled arm, a lantern. `on` 0..1. */
function lampPath(x: number) {
  const y = PATH_Y
  return `M${x - 9} ${y}h18l-4 -18h-10zM${x - 4} ${y - 18}v-286q0 -26 26 -30h40q20 0 26 12`
}
function lampHead(x: number) { return { x: x + 92, y: PATH_Y - 322 } }

/** The near ground: the footpath, the kerb and the road across the front; the lamps that work; Gate 2; the food court's bays. */
function Near({ p, id, stalls }: { p: Palette; id: string; stalls: boolean }) {
  const lit = [-560, -100, 690, 1600, 2100]
  const r = rng(5)
  // Gate 2: two pillars, a scalloped arch over the mouth, the sliding gate pushed open behind the left pillar.
  const gl = GATE_X - GATE_HALF, gr = GATE_X + GATE_HALF
  const PW = 46, PH = 228
  // A slender cusped arch of metal between the pillars' caps: seven lobes that bow inward, open to the hall behind.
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
  // The food court: a paved bay, a festoon of bulbs on poles over it, and the stalls' backs (CAST's Stall can stand in their place).
  const fx = FOOD_X0, fw = 700
  const poles = [fx - 10, fx + 330, fx + 690]
  let festoon = ''
  let bulbs = ''
  for (let i = 0; i < poles.length - 1; i++) {
    const a = poles[i], b = poles[i + 1], ya = PATH_Y - 250
    festoon += `M${a} ${ya}Q${(a + b) / 2} ${ya + 60} ${b} ${ya}`
    for (let k = 1; k < 12; k++) {
      const t = k / 12, x = a + (b - a) * t, y = ya + 2 * t * (1 - t) * 60
      bulbs += `M${f1(x)} ${f1(y + 4)}m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0`
    }
  }
  const stallBacks = [0, 1, 2, 3].map((i) => {
    const x = fx + 10 + i * 160
    const c = p.cloth[(i * 2 + 1) % p.cloth.length]
    return { x, c }
  })
  let grass = ''
  for (let i = 0; i < 120; i++) { const x = PAINT.x0 + r() * (PAINT.x1 - PAINT.x0); grass += `M${f1(x)} ${ROAD_Y1 + 6}l${f1(-3 + r() * 6)} ${f1(-8 - r() * 10)}` }
  return (
    <>
      <defs>
        <radialGradient id={`${id}-lamppool`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={p.lamp} stopOpacity={0.5 * p.lampK} />
          <stop offset="0.6" stopColor={p.lamp} stopOpacity={0.14 * p.lampK} />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-bulb`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={p.lamp} stopOpacity={0.9 * p.lampK} />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* The footpath, the kerb, the road, the far kerb and the verge. */}
      <rect x={PAINT.x0} y={PATH_Y} width={PAINT.x1 - PAINT.x0} height={KERB_Y - PATH_Y} fill={p.ground2} />
      <rect x={PAINT.x0} y={KERB_Y} width={PAINT.x1 - PAINT.x0} height={8} fill={p.kerb} />
      <rect x={PAINT.x0} y={KERB_Y + 8} width={PAINT.x1 - PAINT.x0} height={ROAD_Y1 - KERB_Y - 8} fill={p.road} />
      <path d={`M${PAINT.x0} 846H${PAINT.x1}`} stroke={p.paint} strokeWidth={3} strokeDasharray="46 54" opacity={0.6} />
      <rect x={PAINT.x0} y={ROAD_Y1} width={PAINT.x1 - PAINT.x0} height={10} fill={p.kerb} />
      <rect x={PAINT.x0} y={ROAD_Y1 + 10} width={PAINT.x1 - PAINT.x0} height={PAINT.y1 - ROAD_Y1} fill={p.ground} />
      <path d={grass} stroke={p.leaf} strokeWidth={2} />
      {/* Gate 2's mouth: the drive crosses the footpath. */}
      <rect x={gl} y={PATH_Y} width={gr - gl} height={KERB_Y - PATH_Y + 8} fill={p.road} />
      {/* The lamps that work, with their pools on the road. */}
      {lit.map((x) => {
        const h = lampHead(x)
        return (
          <g key={x}>
            <ellipse cx={h.x} cy={836} rx={190} ry={44} fill={`url(#${id}-lamppool)`} />
            <path d={lampPath(x)} fill="none" stroke={p.metal} strokeWidth={7} strokeLinejoin="round" />
            <path d={`M${x - 9} ${PATH_Y}h18l-4 -18h-10z`} fill={p.metal} />
            <ellipse cx={h.x} cy={h.y + 14} rx={30} ry={30} fill={`url(#${id}-bulb)`} />
            <path d={`M${h.x - 12} ${h.y}h24l-5 16h-14z`} fill={p.metalHi} />
            <circle cx={h.x} cy={h.y + 16} r={5} fill={p.lamp} opacity={p.lampK} />
          </g>
        )
      })}
      {/* Gate 2. */}
      <path d={grille} stroke={p.metalHi} strokeWidth={3} opacity={0.8} />
      <path d={`M${gl - 210} ${PATH_Y - 106}H${gl - 30}M${gl - 210} ${PATH_Y - 10}H${gl - 30}`} stroke={p.metalHi} strokeWidth={4} opacity={0.8} />
      <rect x={gl - PW / 2} y={PATH_Y - PH} width={PW} height={PH} fill={p.clad} />
      <rect x={gr - PW / 2} y={PATH_Y - PH} width={PW} height={PH} fill={p.clad} />
      <rect x={gl - PW / 2 - 6} y={PATH_Y - PH} width={PW + 12} height={12} fill={p.trim} />
      <rect x={gr - PW / 2 - 6} y={PATH_Y - PH} width={PW + 12} height={12} fill={p.trim} />
      <path d={arch} fill="none" stroke={p.metalHi} strokeWidth={9} strokeLinejoin="round" />
      <path d={`M${ax0} ${ay}Q${GATE_X} ${ay - rise * 1.5} ${ax1} ${ay}`} fill="none" stroke={p.metal} strokeWidth={5} />
      <circle cx={crown[0]} cy={crown[1] - 10} r={9} fill={p.trim} />
      {[gl, gr].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={PATH_Y - PH - 20} rx={26} ry={26} fill={`url(#${id}-bulb)`} />
          <path d={`M${x - 11} ${PATH_Y - PH - 2}h22l-4 -26h-14z`} fill={p.metalHi} />
          <rect x={x - 6} y={PATH_Y - PH - 24} width={12} height={16} fill={p.lamp} opacity={p.lampK} />
        </g>
      ))}
      {/* The food court's bay. */}
      <rect x={fx - 40} y={PATH_Y - 6} width={fw + 400} height={12} fill={p.kerb} />
      {stalls && stallBacks.map((s, i) => (
        <g key={i}>
          <rect x={s.x} y={PATH_Y - 130} width={140} height={124} fill={p.metal} />
          <rect x={s.x + 8} y={PATH_Y - 118} width={124} height={60} fill={p.glass} opacity={0.35 * p.glassK + 0.1} />
          <path d={`M${s.x - 8} ${PATH_Y - 130}h156l-12 -30h-132z`} fill={s.c} opacity={0.85} />
          <path d={`M${s.x - 8} ${PATH_Y - 130}h156`} stroke={p.metalHi} strokeWidth={3} />
          <rect x={s.x - 4} y={PATH_Y - 48} width={148} height={42} fill={p.clad2} />
        </g>
      ))}
      {poles.map((x) => <path key={x} d={`M${x} ${PATH_Y}V${PATH_Y - 262}`} stroke={p.metal} strokeWidth={5} />)}
      <path d={festoon} fill="none" stroke={p.metalHi} strokeWidth={1.6} />
      <path d={bulbs} fill={p.lamp} opacity={p.lampK} />
    </>
  )
}

/** The dead lamp on the parking road. `on` 0: dead (a cold glass, no pool); 1: relit. */
function DeadLamp({ p, id, on }: { p: Palette; id: string; on: number }) {
  const h = lampHead(LAMP_X)
  const k = Math.max(0, Math.min(1, on)) * p.lampK
  return (
    <>
      {k > 0.01 && <ellipse cx={h.x} cy={836} rx={190 * (0.6 + 0.4 * k)} ry={44 * (0.6 + 0.4 * k)} fill={`url(#${id}-lamppool)`} opacity={k} />}
      <path d={lampPath(LAMP_X)} fill="none" stroke={p.metal} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M${LAMP_X - 9} ${PATH_Y}h18l-4 -18h-10z`} fill={p.metal} />
      {k > 0.01 && <ellipse cx={h.x} cy={h.y + 14} rx={30} ry={30} fill={`url(#${id}-bulb)`} opacity={k} />}
      <path d={`M${h.x - 12} ${h.y}h24l-5 16h-14z`} fill={p.metalHi} />
      <circle cx={h.x} cy={h.y + 16} r={5} fill={k > 0.01 ? p.lamp : p.metal} opacity={k > 0.01 ? k : 1} />
    </>
  )
}

/** The evening's calm, 0..1: at 0 the jam's brake lights redden the road by Gate 2; at 1 that is gone. */
function Calm({ p, id, calm }: { p: Palette; id: string; calm: number }) {
  const red = (1 - calm) * 0.5
  if (red < 0.01) return null
  return (
    <>
      <defs>
        <radialGradient id={`${id}-brake`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={p.brake} stopOpacity="0.5" />
          <stop offset="1" stopColor={p.brake} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={GATE_X - 200} cy={852} rx={420} ry={50} fill={`url(#${id}-brake)`} opacity={red} />
    </>
  )
}

export function BccSet(p: { time: Time; calm?: number; lamp?: number; view: View; uid?: string; stalls?: boolean }) {
  const pal = palette(p.time)
  const id = `${p.uid ?? 'bcc'}-${p.time}`
  const stalls = p.stalls ?? true
  return (
    <g className="set-bcc">
      <Depth depth={1} still name="BCC: the sky"><Still k={id} draw={() => <Sky p={pal} id={id} />} /></Depth>
      <Depth depth={0.9} still name="BCC: the city"><Still k={id} draw={() => <FarCity p={pal} id={id} />} /></Depth>
      <Depth depth={0.68} still name="BCC: the hall"><Still k={id} draw={() => <Hall p={pal} id={id} />} /></Depth>
      <Depth depth={0.54} still name="BCC: the forecourt"><Still k={id} draw={() => <Forecourt p={pal} id={id} />} /></Depth>
      <Depth depth={0.5} still name="BCC: the near ground"><Still k={`${id}-${stalls}`} draw={() => <Near p={pal} id={id} stalls={stalls} />} /></Depth>
      <Depth depth={0.5} name="BCC: the dead lamp and the calm">
        <DeadLamp p={pal} id={id} on={p.lamp ?? 0} />
        <Calm p={pal} id={id} calm={p.calm ?? 0} />
      </Depth>
    </g>
  )
}
