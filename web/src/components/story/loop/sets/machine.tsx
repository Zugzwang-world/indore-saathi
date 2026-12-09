// SETS (B14): the machine, where the city learns, in the look: one long arcade at deep night (under 15% brightness, STUDY
// move 14), lit only by what is in it. Three bays: on the left five niches, each lit low by the vessel in it (CAST-T draws
// the vessels), and the scalloped window high on the right through which what comes from the city enters; in the middle
// the great arch where the nights are kept (the sheet hangs in it); on the right the arcade ends and opens on a night
// garden whose floor recedes to a horizon (grovePoint), where the trees grow. One focal point per bay, its glow set by
// `focus`: the report's light over the table, the sheet's arch, the garden's middle. A faint channel of light runs along
// the floor from bay to bay. The near arcade (its piers and scalloped arches) is a near layer, so a pan between bays has
// depth; a scene's `children` are drawn under it. Colours from ART's tokens (TIME.machine, LAMP, MODEL, BRASS, WOOD, ARCH).
// MachineSet's `part` puts its bay in the safe area; `at` (0 buckets, 1 history, 2 grove, and between) is for a pan.
import type { ReactNode } from 'react'

import { ARCH, BRASS, Haze, LAMP, MODEL, STONE, TIME, WOOD, inLight, mixLab } from '../art'
import type { View } from '../engine/kit'
import { Depth, PAINT, SET_GROUND, SET_W, Still, f1, rng, type SetAnchor, type SetShot } from './common'

export type MachinePart = 'buckets' | 'history' | 'grove'
const PART_AT: Record<MachinePart, number> = { buckets: 0, history: 1, grove: 2 }
/** The three bays' left edges in the arcade's own units: one safe area each. */
const BAY = SET_W
const FLOOR = SET_GROUND
/** The near arcade's depth and how much faster than the arcade it moves in a pan. */
const NEAR_D = 0.3
const NEAR_K = 1.7 - 1.4 * NEAR_D

/** Deep night, lit from inside (ART's TIME.machine): warm is the report's light (LAMP), violet the models' (MODEL). */
const M = TIME.machine
const PAL = {
  void: M.sky[0][1],
  wall: mixLab(M.sky[0][1], M.sky[1][1], 0.4),
  wallLit: mixLab(M.sky[3][1], MODEL.dim, 0.35),
  near: '#050309',
  nearRim: mixLab(MODEL.dim, M.sky[3][1], 0.5),
  stone: inLight(STONE.shade, 'machine', 0.15),
  stoneHi: inLight(STONE.shade, 'machine', 0.4),
  brass: BRASS.base,
  brassRim: ARCH.rim,
  niche: M.sky[0][1],
  floor: mixLab(M.sky[1][1], M.ground, 0.9),
  floor2: mixLab(M.sky[1][1], M.ground, 0.55),
  counter: inLight(WOOD.shade, 'machine', 0.5),
  counterTop: inLight(WOOD.base, 'machine', 0.55),
  warm: LAMP.amber,
  warm2: LAMP.core,
  violet: MODEL.glow,
  sky: TIME.late.sky,
  far: TIME.late.far,
  farLit: LAMP.warm,
  leaf: mixLab(TIME.late.far, '#0E1420', 0.6),
  leafRim: MODEL.dim,
  star: '#FFF3E6',
  haze: M.haze,
  grass: [mixLab(TIME.late.ground, M.sky[0][1], 0.3), mixLab(TIME.late.ground, MODEL.dim, 0.25)] as const,
}

/** A scalloped (cusped) arch: jambs from `foot` to `spring`, then a pointed head of `lobes` round scallops. A closed path. */
function arch(cx: number, w: number, spring: number, rise: number, lobes = 7, foot = FLOOR, cusp = 0.42) {
  const l = cx - w / 2, r = cx + w / 2
  const head: [number, number][] = []
  for (let i = 0; i <= lobes; i++) {
    const t = i / lobes
    const a = t <= 0.5 ? t * 2 : (1 - t) * 2
    head.push([l + (r - l) * t, spring - rise * Math.sin((a * Math.PI) / 2) ** 0.8])
  }
  let d = `M${f1(l)} ${f1(foot)}L${f1(l)} ${f1(spring)}`
  for (let i = 1; i < head.length; i++) {
    const [x0, y0] = head[i - 1], [x1, y1] = head[i]
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2
    const k = (w / lobes) * cusp
    // Each scallop bulges inward, towards the arch's middle.
    const vx = cx - mx, vy = spring - rise * 0.35 - my, vl = Math.hypot(vx, vy) || 1
    d += `Q${f1(mx + (vx / vl) * k)} ${f1(my + (vy / vl) * k)} ${f1(x1)} ${f1(y1)}`
  }
  return `${d}L${f1(r)} ${f1(foot)}Z`
}

/** The anchors of every bay, in each bay's own frame (the frame MachineSet draws in when `part` is that bay). */
const BUCKET_IDS = ['recent', 'time', 'calendar', 'weather', 'now'] as const
const NICHE_X = [300, 550, 800, 1050, 1300]
const NICHE_W = 236
const NICHE_SPRING = FLOOR - 300
const NICHE_RISE = 120
/**
 * One niche's inside, for CAST-T's vessels at s 1 (the widest, the basket, is 224): 236 wide, from the sill (y 750) up to
 * the arch's top (y 340), the head springing at y 460; `xs` the five niches' middles, left to right. Vessels stand on the sill.
 */
export const NICHE_BOX = { w: NICHE_W, sill: FLOOR - 10, top: NICHE_SPRING - NICHE_RISE, spring: NICHE_SPRING, xs: NICHE_X }
/** The scalloped window for what comes from the city (buckets bay): centre, width, top, sill. */
const WIN = { x: 1504, w: 164, spring: 280, rise: 90, sill: 384 }
/** The great arch where the sheet hangs (history bay). */
const GREAT = { x: 800, w: 1100, spring: 340, rise: 220, foot: FLOOR - 40 }
/**
 * The garden's floor (grove bay): a flat ground that recedes from the arcade's floor line (y 760, d 0, s 1) to a horizon
 * (y 520, d 1, s 0.1). Below d 0 it comes nearer, to the frame's bottom at about d -0.6.
 */
export const GROVE = { horizon: 520, near: FLOOR, far: 0.1 }
/**
 * A spot on the garden's floor, in the grove bay's frame: u across (0 the middle; -1 and 1 the bay's edges at the front
 * line, narrower as it recedes), d into the distance (0 the front line, where the grove's anchors stand; 1 the horizon).
 * `s` is how big a thing standing there is drawn (1 on the front line), so a tree at d stands at y with scale s.
 */
export function grovePoint(u: number, d: number): SetAnchor {
  const s = 1 - (1 - GROVE.far) * d
  return { x: 800 + u * 800 * s, y: GROVE.horizon + (GROVE.near - GROVE.horizon) * s, s: Math.round(s * 1000) / 1000 }
}
/** The depth at which a spot at y on the garden's floor lies (the inverse of grovePoint's y). */
export const groveDepth = (y: number) => (1 - (y - GROVE.horizon) / (GROVE.near - GROVE.horizon)) / (1 - GROVE.far)

export const MACHINE_BAYS = {
  buckets: {
    /** The middle of the five buckets' row. */
    buckets: { x: 800, y: FLOOR - 10, s: 1 },
    /** Where each vessel stands, on its niche's sill, left to right as the brief lists them. */
    ...Object.fromEntries(BUCKET_IDS.map((id, i) => [`bucket_${id}`, { x: NICHE_X[i], y: FLOOR - 10, s: 1 }])) as Record<`bucket_${(typeof BUCKET_IDS)[number]}`, SetAnchor>,
    /** Where a report comes in: the intake high in the middle, and the table under it where it is taken apart. */
    intake: { x: 800, y: 150, s: 1 },
    table: { x: 800, y: 430, s: 1 },
    /** The city's side (calendar, weather, the city now) comes in from the right, through the window above. */
    city: { x: WIN.x, y: WIN.sill - 30, s: 1 },
    /** The scalloped window it comes through: its middle. */
    cityArch: { x: WIN.x, y: WIN.spring + 30, s: 1 },
    chief: { x: 800, y: 170, s: 1 },
  },
  history: {
    /** The great arch's frame, where the sheet hangs: its centre; SHEET_BOX gives its inside. */
    sheet: { x: 800, y: 470, s: 1 },
    /** The six ingredients' row, above the sheet, inside the arch's head. */
    ingredients: { x: 800, y: 200, s: 1 },
    /** The ribbon of nights runs along the floor under the arch, from x 200 to 1400. */
    ribbon: { x: 800, y: FLOOR - 24, s: 1 },
    chief: { x: 800, y: 170, s: 1 },
  },
  grove: {
    /** The grove's ground, its middle; the one tree's root. */
    grove: { x: 800, y: FLOOR, s: 1 },
    treeRoot: { x: 800, y: FLOOR - 4, s: 1 },
    /** Where the seventeen stand: the two groups of eight and the one set apart (their middles). */
    demand: { x: 470, y: FLOOR - 4, s: 1 },
    ttf: { x: 1010, y: FLOOR - 4, s: 1 },
    doubt: { x: 1380, y: FLOOR - 4, s: 1 },
    chief: { x: 800, y: 170, s: 1 },
  },
} satisfies Record<MachinePart, Record<string, SetAnchor>>
/** The sheet's inside, in the history bay's frame: S2 draws its rows inside this box. */
export const SHEET_BOX = { x: 410, y: 300, w: 780, h: 380 }

/** The four the contract names, each in its own bay's frame. */
export const MACHINE_ANCHORS: Record<'buckets' | 'sheet' | 'grove' | 'chief', SetAnchor> = {
  buckets: MACHINE_BAYS.buckets.buckets,
  sheet: MACHINE_BAYS.history.sheet,
  grove: MACHINE_BAYS.grove.grove,
  chief: MACHINE_BAYS.buckets.chief,
}

/** A bay's anchor carried into another bay's frame (for a pan from one to the next). */
export function machineAnchor(from: MachinePart, name: string, inFrame: MachinePart = from): SetAnchor {
  const a = (MACHINE_BAYS[from] as Record<string, SetAnchor>)[name]
  if (!a) throw new Error(`MachineSet: no anchor ${from}.${name}`)
  return { ...a, x: a.x + (PART_AT[from] - PART_AT[inFrame]) * BAY }
}

export const MACHINE_SHOTS = {
  wide: { x: 800, y: 450, zoom: 1 },
  /** Pulled back over two bays, to show they are one place. */
  arcade: { x: 1600, y: 420, zoom: 0.5 },
} satisfies Record<string, SetShot>

// ------------------------------------------------------------------------------------------------------- the arcade, drawn once
// In the arcade's own units: bay 0 from 0 to 1600, bay 1 from 1600 to 3200, bay 2 from 3200 to 4800.

function Far() {
  // Through the garden's openings: the night sky, its stars, a low moonlit haze behind the middle opening, the far trees.
  const r = rng(31)
  let stars = ''
  for (let i = 0; i < 110; i++) { const x = 2 * BAY - 200 + r() * BAY * 1.8, y = -300 + r() * 700, s = 0.5 + r() * 1.3; stars += `M${f1(x)} ${f1(y)}h${f1(s)}v${f1(s)}h${f1(-s)}z` }
  const tree = (x0: number, x1: number, base: number, h: number) => {
    let d = `M${x0} ${GROVE.horizon + 60}V${base}`
    for (let x = x0; x < x1; x += 30 + r() * 40) d += `Q${f1(x + 22)} ${f1(base - h - r() * h * 0.8)} ${f1(x + 48)} ${f1(base - r() * 30)}`
    return `${d}L${x1} ${GROVE.horizon + 60}Z`
  }
  const back = tree(BAY - 1600, 3 * BAY + 2400, GROVE.horizon - 4, 26)
  const front = tree(BAY - 1600, 3 * BAY + 2400, GROVE.horizon + 6, 40)
  const mx = 2 * BAY + 320
  return (
    <>
      <defs>
        <linearGradient id="mach-sky" x1="0" y1="-300" x2="0" y2={GROVE.horizon} gradientUnits="userSpaceOnUse">
          {PAL.sky.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}
        </linearGradient>
        <radialGradient id="mach-moon">
          <stop offset="0" stopColor={PAL.violet} stopOpacity="0.32" /><stop offset="0.4" stopColor={PAL.violet} stopOpacity="0.1" /><stop offset="1" stopColor={PAL.violet} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={PAINT.x0} y={PAINT.y0} width={3 * BAY + PAINT.x1 - PAINT.x0} height={PAINT.y1 - PAINT.y0} fill={PAL.void} />
      <rect x={BAY} y={PAINT.y0} width={2 * BAY + PAINT.x1} height={GROVE.horizon + 60 - PAINT.y0} fill="url(#mach-sky)" />
      <path d={stars} fill={PAL.star} opacity={0.55} />
      <ellipse cx={mx} cy={GROVE.horizon - 80} rx={620} ry={380} fill="url(#mach-moon)" />
      <path d={back} fill={PAL.far} />
      <path d={back} fill="none" stroke={PAL.leafRim} strokeWidth={2} opacity={0.35} />
      <path d={front} fill={PAL.leaf} />
    </>
  )
}

function Defs() {
  return (
    <defs>
      <radialGradient id="mach-room">
        <stop offset="0" stopColor={PAL.wallLit} /><stop offset="1" stopColor={PAL.wall} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="mach-niche" cx="0.5" cy="0.9" r="0.7">
        <stop offset="0" stopColor={PAL.violet} stopOpacity="0.2" /><stop offset="0.5" stopColor={PAL.warm} stopOpacity="0.05" /><stop offset="1" stopColor={PAL.warm} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="mach-warm">
        <stop offset="0" stopColor={PAL.warm2} stopOpacity="0.3" /><stop offset="0.3" stopColor={PAL.warm} stopOpacity="0.12" /><stop offset="1" stopColor={PAL.warm} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="mach-great" cx="0.5" cy="0.55" r="0.6">
        <stop offset="0" stopColor={PAL.violet} stopOpacity="0.2" /><stop offset="0.55" stopColor={PAL.warm} stopOpacity="0.05" /><stop offset="1" stopColor={PAL.warm} stopOpacity="0" />
      </radialGradient>
      <linearGradient id="mach-win" x1="0" y1={WIN.spring - WIN.rise} x2="0" y2={WIN.sill} gradientUnits="userSpaceOnUse">
        {TIME[ARCH.through].sky.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}
      </linearGradient>
      <linearGradient id="mach-grass" x1="0" y1={GROVE.horizon} x2="0" y2={900} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={PAL.haze} stopOpacity="0.9" /><stop offset="0.08" stopColor={PAL.grass[1]} /><stop offset="1" stopColor={PAL.grass[0]} />
      </linearGradient>
      <radialGradient id="mach-lawn">
        <stop offset="0" stopColor={PAL.violet} stopOpacity="0.14" /><stop offset="1" stopColor={PAL.violet} stopOpacity="0" />
      </radialGradient>
      <linearGradient id="mach-floor" x1="0" y1={FLOOR} x2="0" y2={PAINT.y1} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={PAL.floor} /><stop offset="0.12" stopColor={PAL.floor2} /><stop offset="0.4" stopColor={PAL.void} /><stop offset="1" stopColor={PAL.void} />
      </linearGradient>
      <linearGradient id="mach-cone" x1="0" y1={LANTERN_Y} x2="0" y2={FLOOR} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={PAL.warm2} stopOpacity="0.1" /><stop offset="0.6" stopColor={PAL.warm} stopOpacity="0.035" /><stop offset="1" stopColor={PAL.warm} stopOpacity="0.06" />
      </linearGradient>
      <linearGradient id="mach-chan"x1="0" y1="0" x2={3 * BAY} y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={PAL.warm} stopOpacity="0.1" /><stop offset="0.5" stopColor={PAL.warm} stopOpacity="0.16" /><stop offset="1" stopColor={PAL.violet} stopOpacity="0.16" />
      </linearGradient>
    </defs>
  )
}

function Walls() {
  // The back wall with its openings cut: the five niches and the city's window (bay 0), the great arch (bay 1), the garden (bay 2).
  const wall = `M${PAINT.x0} ${PAINT.y0}H${2 * BAY}V${FLOOR}H${PAINT.x0}Z`
  const win = arch(WIN.x, WIN.w, WIN.spring, WIN.rise, 7, WIN.sill)
  const great = arch(BAY + GREAT.x, GREAT.w, GREAT.spring, GREAT.rise, 13, GREAT.foot)
  // The garden's floor: rows that recede (lines of equal depth) and a few that run to the horizon, faint.
  const gx = (u: number, d: number) => { const a = grovePoint(u, d); return `${f1(2 * BAY + a.x)} ${f1(a.y)}` }
  let rows = ''
  for (let k = 1; k <= 18; k++) { const d = 1 - Math.pow(k / 14, 0.55) * 1.0; rows += `M${gx(-4, d)}L${gx(4, d)}` }
  let runs = ''
  for (let u = -3; u <= 3; u += 0.5) runs += `M${gx(u, -0.6)}L${gx(u, 1)}`
  const niches = NICHE_X.map((x) => arch(x, NICHE_W, NICHE_SPRING, NICHE_RISE))
  // The city seen through the window: a strip of roofs with a few lit windows.
  const r = rng(4)
  let roofs = `M${WIN.x - WIN.w / 2} ${WIN.sill}`
  let lit = ''
  for (let x = WIN.x - WIN.w / 2; x < WIN.x + WIN.w / 2; x += 12) {
    const h = 10 + r() * 34
    roofs += `V${f1(WIN.sill - h)}H${x + 12}`
    if (r() < 0.45) lit += `M${f1(x + 4)} ${f1(WIN.sill - h + 6)}h3v4h-3z`
  }
  roofs += `V${WIN.sill}Z`
  let stars = ''
  for (let i = 0; i < 16; i++) stars += `M${f1(WIN.x - 60 + r() * 120)} ${f1(WIN.spring - 60 + r() * 100)}h1.4v1.4h-1.4z`
  return (
    <>
      <Defs />
      {/* The wall, with a dim room-light behind each bay's focal point. */}
      <path d={[wall, ...niches, win, great].join('')} fill={PAL.wall} fillRule="evenodd" />
      <clipPath id="mach-wallclip"><path d={[wall, ...niches, win, great].join('')} clipRule="evenodd" /></clipPath>
      <g clipPath="url(#mach-wallclip)">
        <ellipse cx={800} cy={440} rx={760} ry={520} fill="url(#mach-room)" opacity={0.7} />
        <ellipse cx={BAY + 800} cy={470} rx={900} ry={560} fill="url(#mach-room)" opacity={0.75} />
      </g>
      {/* Bay 0: the niches, dark inside but for what their vessels give off; their scalloped rims. */}
      <path d={niches.join('')} fill={PAL.niche} />
      {niches.map((d, i) => <path key={i} d={d} fill="url(#mach-niche)" />)}
      <path d={NICHE_X.map((x) => arch(x, NICHE_W + 8, NICHE_SPRING - 3, NICHE_RISE + 6, 7, FLOOR - 14)).join('')} fill="none" stroke={PAL.stone} strokeWidth={5} />
      {/* The wooden counter the vessels stand on, along the niches. */}
      <rect x={150} y={FLOOR - 14} width={1300} height={14} fill={PAL.counter} />
      <path d={`M150 ${FLOOR - 13}h1300`} stroke={PAL.counterTop} strokeWidth={2} />
      {/* The city's window: tonight's sky and the lit city, in a brass scalloped frame, with its sill. */}
      <path d={win} fill="url(#mach-win)" />
      <path d={stars} fill={PAL.star} opacity={0.7} />
      <path d={roofs} fill={PAL.far} />
      <path d={lit} fill={PAL.farLit} opacity={0.8} />
      <path d={win} fill="none" stroke={PAL.brass} strokeWidth={7} opacity={0.45} />
      <path d={win} fill="none" stroke={PAL.brassRim} strokeWidth={1.2} opacity={0.3} transform="translate(-1.5 -1.5)" />
      <rect x={WIN.x - WIN.w / 2 - 10} y={WIN.sill} width={WIN.w + 20} height={14} rx={3} fill={PAL.stone} />
      {/* Bay 1: the great arch, its inside lit by the sheet that hangs in it, on its plinth. */}
      <path d={great} fill={PAL.niche} />
      <path d={great} fill="url(#mach-great)" />
      <path d={arch(BAY + GREAT.x, GREAT.w + 44, GREAT.spring - 8, GREAT.rise + 24, 13, GREAT.foot)} fill="none" stroke={PAL.stoneHi} strokeWidth={14} />
      <path d={arch(BAY + GREAT.x, GREAT.w + 44, GREAT.spring - 8, GREAT.rise + 24, 13, GREAT.foot)} fill="none" stroke={PAL.brass} strokeWidth={1.5} opacity={0.3} transform="translate(0 -6)" />
      <rect x={BAY + GREAT.x - GREAT.w / 2 - 40} y={GREAT.foot} width={GREAT.w + 80} height={40} fill={PAL.stone} />
      {/* Bay 2: the arcade ends on a pier; the garden's floor recedes from the arcade's floor line to the horizon. */}
      <rect x={2 * BAY - 60} y={PAINT.y0} width={90} height={FLOOR - PAINT.y0} fill={PAL.stone} />
      <rect x={2 * BAY + 26} y={PAINT.y0} width={4} height={FLOOR - PAINT.y0} fill={PAL.nearRim} opacity={0.5} />
      {/* The floor, its line where it meets the wall, and the faint channel of light from bay to bay. */}
      <rect x={PAINT.x0} y={FLOOR} width={3 * BAY + PAINT.x1 - PAINT.x0} height={PAINT.y1 - FLOOR} fill="url(#mach-floor)" />
      {/* The garden's floor, one plane from the frame's bottom to the horizon, its rows receding. */}
      <path d={`M${2 * BAY} ${GROVE.horizon}H${3 * BAY + PAINT.x1}V${PAINT.y1}H${2 * BAY}Z`} fill="url(#mach-grass)" />
      <clipPath id="mach-garden"><rect x={2 * BAY} y={GROVE.horizon} width={BAY + PAINT.x1} height={PAINT.y1 - GROVE.horizon} /></clipPath>
      <g clipPath="url(#mach-garden)">
        <path d={rows} stroke={PAL.leafRim} strokeWidth={1.4} opacity={0.5} />
        <path d={runs} stroke={PAL.leafRim} strokeWidth={1} opacity={0.22} />
      </g>
      <ellipse cx={2 * BAY + 800} cy={(GROVE.horizon + FLOOR) / 2 + 30} rx={820} ry={170} fill="url(#mach-lawn)" />
      <path d={`M${PAINT.x0} ${FLOOR}H${2 * BAY}`} stroke={PAL.stoneHi} strokeWidth={2} />
      <Haze color={PAL.haze} o={0.35} y={GROVE.horizon} h={120} x={2 * BAY} w={BAY + PAINT.x1} />
      <path d={`M120 ${FLOOR + 60}H${3 * BAY - 200}`} stroke="url(#mach-chan)" strokeWidth={4} strokeLinecap="round" />
      <path d={`M120 ${FLOOR + 60}H${3 * BAY - 200}`} stroke="url(#mach-chan)" strokeWidth={34} strokeLinecap="round" opacity={0.22} />
    </>
  )
}

/** The one hanging lantern over the table (ART: the machine's key light), its glass's middle at (800, LANTERN_Y). */
const LANTERN_Y = 94
const LANTERN_S = 54
function lanternPaths(x: number, y: number, s: number) {
  const w = s * 0.62
  return {
    iron: `M${f1(x - w * 0.65)} ${f1(y - s * 0.5)}L${f1(x)} ${f1(y - s * 0.82)}L${f1(x + w * 0.65)} ${f1(y - s * 0.5)}Z`
      + `M${f1(x - w * 0.45)} ${f1(y + s * 0.3)}L${f1(x + w * 0.45)} ${f1(y + s * 0.3)}L${f1(x + w * 0.2)} ${f1(y + s * 0.45)}L${f1(x - w * 0.2)} ${f1(y + s * 0.45)}Z`,
    glass: `M${f1(x - w / 2)} ${f1(y - s * 0.5)}L${f1(x + w / 2)} ${f1(y - s * 0.5)}L${f1(x + w * 0.38)} ${f1(y + s * 0.3)}L${f1(x - w * 0.38)} ${f1(y + s * 0.3)}Z`,
    chain: `M${x} ${PAINT.y0}V${f1(y - s * 0.82)}`,
  }
}
function Lantern() {
  const l = lanternPaths(800, LANTERN_Y, LANTERN_S)
  return (
    <>
      <path d={l.chain} stroke={PAL.counter} strokeWidth={2.5} />
      <ellipse cx={800} cy={LANTERN_Y} rx={130} ry={130} fill="url(#mach-warm)" />
      <path d={l.iron} fill={PAL.counter} />
      <path d={l.glass} fill={LAMP.glass} />
      <path d={`M800 ${LANTERN_Y - LANTERN_S * 0.5}V${LANTERN_Y + LANTERN_S * 0.3}`} stroke={PAL.counter} strokeWidth={1.5} />
    </>
  )
}

/** Each bay's focal glow, 0..1: the hanging lantern's light on the table, the sheet's arch, the garden's middle. */
function Focus({ k }: { k: number }) {
  if (k < 0.01) return null
  return (
    <g opacity={k}>
      {/* ART's panel 03: the lantern's light falls as a soft cone onto the counter. */}
      <path d={`M${800 - 22} ${LANTERN_Y + 20}L${800 + 22} ${LANTERN_Y + 20}L${800 + 300} ${FLOOR}L${800 - 300} ${FLOOR}Z`} fill="url(#mach-cone)" />
      <path d={`M${800 - 14} ${LANTERN_Y + 20}L${800 + 14} ${LANTERN_Y + 20}L${800 + 180} ${FLOOR}L${800 - 180} ${FLOOR}Z`} fill="url(#mach-cone)" />
      <ellipse cx={800} cy={360} rx={560} ry={420} fill="url(#mach-warm)" />
      <ellipse cx={800} cy={FLOOR + 30} rx={420} ry={60} fill="url(#mach-warm)" />
      <ellipse cx={BAY + 800} cy={480} rx={620} ry={440} fill="url(#mach-great)" />
      <ellipse cx={BAY + 800} cy={FLOOR + 30} rx={520} ry={60} fill="url(#mach-warm)" opacity={0.6} />
      <ellipse cx={2 * BAY + 800} cy={(GROVE.horizon + FLOOR) / 2 + 30} rx={700} ry={150} fill="url(#mach-lawn)" />
    </g>
  )
}

/** The near arcade: one pier at every bay's edge and a scalloped arch between them, nearest the lens, framing each bay. */
function Near() {
  // In the near layer's own units, which pan NEAR_K times as fast: bay k spans k * NEAR_K * BAY to that plus NEAR_K * BAY.
  const span = NEAR_K * BAY
  const off = (span - BAY) / 2
  const PW = 150
  let piers = '', spandrels = '', rims = '', edge = ''
  for (let k = -1; k <= 3; k++) {
    const l = k * span - off, r = l + span
    piers += `M${f1(l - PW / 2)} ${PAINT.y0}H${f1(l + PW / 2)}V${PAINT.y1}H${f1(l - PW / 2)}Z`
    const a = arch((l + r) / 2, span - PW, 300, 310, 9, 300, 0.34)
    spandrels += `M${f1(l)} ${PAINT.y0}H${f1(r)}V300H${f1(l)}Z` + a
    edge += a.slice(0, a.lastIndexOf('L'))
    rims += `M${f1(l + PW / 2)} 300V${PAINT.y1}`
  }
  return (
    <>
      <path d={spandrels} fill={PAL.near} fillRule="evenodd" />
      <path d={piers} fill={PAL.near} />
      <path d={rims} stroke={PAL.nearRim} strokeWidth={3} opacity={0.6} />
      <path d={edge} fill="none" stroke={PAL.nearRim} strokeWidth={4} opacity={0.7} />
      <path d={edge} fill="none" stroke={PAL.brass} strokeWidth={1.2} opacity={0.25} transform="translate(0 3)" />
    </>
  )
}

/** The small light sources alone, for the scene's KIT `Lights`: the hanging lantern's glass and the floor channel. */
export function MachineLights(p: { part: MachinePart; at?: number }) {
  const ox = -(p.at ?? PART_AT[p.part]) * BAY
  return (
    <Depth depth={0.5}>
      <g transform={`translate(${f1(ox)} 0)`}>
        <path d={`M120 ${FLOOR + 60}H${3 * BAY - 200}`} stroke={PAL.warm} strokeWidth={2} opacity={0.3} />
        <path d={lanternPaths(800, LANTERN_Y, LANTERN_S).glass} fill={LAMP.glass} />
      </g>
    </Depth>
  )
}

export function MachineSet(p: { part: MachinePart; view: View; at?: number; focus?: number; uid?: string; children?: ReactNode }) {
  const at = p.at ?? PART_AT[p.part]
  const ox = -at * BAY
  const focus = Math.round(Math.max(0, Math.min(1, p.focus ?? 1)) * 50) / 50
  return (
    <g className="set-machine">
      <Depth depth={1} still name="The machine: through the garden"><g transform={`translate(${f1(ox * 0.85)} 0)`}><Still k="far" draw={() => <Far />} /></g></Depth>
      <Depth depth={0.5} still name="The machine: the arcade">
        <g transform={`translate(${f1(ox)} 0)`}>
          <Still k="walls" draw={() => <Walls />} />
          <Still k={`focus-${focus}`} draw={() => <Focus k={focus} />} />
          <Still k="lantern" draw={() => <Lantern />} />
        </g>
      </Depth>
      {p.children}
      <Depth depth={NEAR_D} still name="The machine: the near arcade"><g transform={`translate(${f1(ox * NEAR_K)} 0)`}><Still k="near" draw={() => <Near />} /></g></Depth>
    </g>
  )
}
