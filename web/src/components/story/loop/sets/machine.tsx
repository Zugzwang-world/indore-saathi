// SETS (B14): the machine, where the city learns, in the look: one long arcade at deep night (under 15% brightness, STUDY
// move 14), lit only by what is in it. Three bays: on the left five niches, each lit low by the vessel in it (CAST-T draws
// the vessels), and the scalloped window high on the right through which what comes from the city enters; in the middle
// the great arch where the nights are kept (the sheet hangs in it); on the right the arcade opens on a night garden where
// the trees grow. One focal point per bay, its glow set by `focus`: the report's light over the table, the sheet's arch,
// the garden's middle opening. A faint channel of light runs along the floor from bay to bay. The near arcade (its piers
// and scalloped arches) is a near layer, so a pan between bays has depth.
// MachineSet's `part` puts its bay in the safe area; `at` (0 buckets, 1 history, 2 grove, and between) is for a pan.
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

/** Deep night, lit from inside: d1's room, darker. Warm is the report's light; violet is the model's. */
const PAL = {
  void: '#05040C',
  wall: '#0D0A1A',
  wallLit: '#241A40',
  near: '#050309',
  nearRim: '#3A2A50',
  stone: '#17112A',
  stoneHi: '#2A1F44',
  brass: '#C98A4A',
  niche: '#08060F',
  floor: '#110D20',
  warm: '#FFB547',
  warm2: '#FFE2A8',
  violet: '#B89CFF',
  sky: ['#0A0D2C', '#1E1640', '#3A1E40'],
  far: '#0B0818',
  farLit: '#FFC27A',
  leaf: '#0E1420',
  leafRim: '#3E3060',
  star: '#FFF3E6',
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
const NICHE_W = 200
const NICHE_SPRING = FLOOR - 300
const NICHE_RISE = 120
/** One niche's inside, for CAST-T's vessels: 200 wide, from the sill (y 750) up to the arch's top (y 340); vessels stand on the sill. */
export const NICHE_BOX = { w: NICHE_W, sill: FLOOR - 10, top: NICHE_SPRING - NICHE_RISE, spring: NICHE_SPRING }
/** The scalloped window for what comes from the city (buckets bay): centre, width, top, sill. */
const WIN = { x: 1470, w: 170, spring: 260, rise: 92, sill: 400 }
/** The great arch where the sheet hangs (history bay). */
const GREAT = { x: 800, w: 1100, spring: 340, rise: 220, foot: FLOOR - 40 }
/** The garden's three openings (grove bay). */
const GARDEN_X = [330, 800, 1270]
const GARDEN = { w: 400, spring: FLOOR - 330, rise: 150 }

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
    city: { x: 1500, y: 360, s: 1 },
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
    let d = `M${x0} ${FLOOR}V${base}`
    for (let x = x0; x < x1; x += 30 + r() * 40) d += `Q${f1(x + 22)} ${f1(base - h - r() * h * 0.8)} ${f1(x + 48)} ${f1(base - r() * 30)}`
    return `${d}L${x1} ${FLOOR}Z`
  }
  const back = tree(BAY - 1600, 3 * BAY + 2400, FLOOR - 120, 90)
  const front = tree(BAY - 1600, 3 * BAY + 2400, FLOOR - 40, 130)
  const mx = 2 * BAY + 320
  return (
    <>
      <defs>
        <linearGradient id="mach-sky" x1="0" y1="-300" x2="0" y2={FLOOR} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={PAL.sky[0]} /><stop offset="0.65" stopColor={PAL.sky[1]} /><stop offset="1" stopColor={PAL.sky[2]} />
        </linearGradient>
        <radialGradient id="mach-moon">
          <stop offset="0" stopColor={PAL.violet} stopOpacity="0.32" /><stop offset="0.4" stopColor={PAL.violet} stopOpacity="0.1" /><stop offset="1" stopColor={PAL.violet} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={PAINT.x0} y={PAINT.y0} width={3 * BAY + PAINT.x1 - PAINT.x0} height={PAINT.y1 - PAINT.y0} fill={PAL.void} />
      <rect x={BAY} y={PAINT.y0} width={2 * BAY + PAINT.x1} height={FLOOR - PAINT.y0} fill="url(#mach-sky)" />
      <path d={stars} fill={PAL.star} opacity={0.55} />
      <ellipse cx={mx} cy={FLOOR - 220} rx={520} ry={420} fill="url(#mach-moon)" />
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
        <stop offset="0" stopColor="#0E1236" /><stop offset="0.7" stopColor="#2A1A44" /><stop offset="1" stopColor="#4A2442" />
      </linearGradient>
      <linearGradient id="mach-floor" x1="0" y1={FLOOR} x2="0" y2={PAINT.y1} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={PAL.floor} /><stop offset="0.35" stopColor={PAL.void} /><stop offset="1" stopColor={PAL.void} />
      </linearGradient>
      <linearGradient id="mach-chan" x1="0" y1="0" x2={3 * BAY} y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={PAL.warm} stopOpacity="0.1" /><stop offset="0.5" stopColor={PAL.warm} stopOpacity="0.16" /><stop offset="1" stopColor={PAL.violet} stopOpacity="0.16" />
      </linearGradient>
    </defs>
  )
}

function Walls() {
  // The back wall with its openings cut: the five niches and the city's window (bay 0), the great arch (bay 1), the garden (bay 2).
  const wall = `M${PAINT.x0} ${PAINT.y0}H${3 * BAY + PAINT.x1}V${FLOOR}H${PAINT.x0}Z`
  const win = arch(WIN.x, WIN.w, WIN.spring, WIN.rise, 7, WIN.sill)
  const great = arch(BAY + GREAT.x, GREAT.w, GREAT.spring, GREAT.rise, 13, GREAT.foot)
  const garden = GARDEN_X.map((x) => arch(2 * BAY + x, GARDEN.w, GARDEN.spring, GARDEN.rise, 9))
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
      <path d={[wall, ...niches, win, great, ...garden].join('')} fill={PAL.wall} fillRule="evenodd" />
      <clipPath id="mach-wallclip"><path d={[wall, ...niches, win, great, ...garden].join('')} clipRule="evenodd" /></clipPath>
      <g clipPath="url(#mach-wallclip)">
        <ellipse cx={800} cy={440} rx={760} ry={520} fill="url(#mach-room)" opacity={0.7} />
        <ellipse cx={BAY + 800} cy={470} rx={900} ry={560} fill="url(#mach-room)" opacity={0.75} />
        <ellipse cx={2 * BAY + 800} cy={520} rx={760} ry={480} fill="url(#mach-room)" opacity={0.5} />
      </g>
      {/* Bay 0: the niches, dark inside but for what their vessels give off; their scalloped rims. */}
      <path d={niches.join('')} fill={PAL.niche} />
      {niches.map((d, i) => <path key={i} d={d} fill="url(#mach-niche)" />)}
      <path d={NICHE_X.map((x) => arch(x, NICHE_W + 26, NICHE_SPRING - 6, NICHE_RISE + 14, 7, FLOOR - 14)).join('')} fill="none" stroke={PAL.stone} strokeWidth={9} />
      <rect x={140} y={FLOOR - 14} width={1320} height={14} fill={PAL.stone} />
      <path d={`M140 ${FLOOR - 14}h1320`} stroke={PAL.brass} strokeWidth={1.5} opacity={0.22} />
      {/* The city's window: tonight's sky and the lit city, in a brass scalloped frame, with its sill. */}
      <path d={win} fill="url(#mach-win)" />
      <path d={stars} fill={PAL.star} opacity={0.7} />
      <path d={roofs} fill={PAL.far} />
      <path d={lit} fill={PAL.farLit} opacity={0.8} />
      <path d={win} fill="none" stroke={PAL.brass} strokeWidth={7} opacity={0.4} />
      <rect x={WIN.x - WIN.w / 2 - 16} y={WIN.sill} width={WIN.w + 32} height={14} rx={3} fill={PAL.stone} />
      {/* Bay 1: the great arch, its inside lit by the sheet that hangs in it, on its plinth. */}
      <path d={great} fill={PAL.niche} />
      <path d={great} fill="url(#mach-great)" />
      <path d={arch(BAY + GREAT.x, GREAT.w + 44, GREAT.spring - 8, GREAT.rise + 24, 13, GREAT.foot)} fill="none" stroke={PAL.stoneHi} strokeWidth={14} />
      <path d={arch(BAY + GREAT.x, GREAT.w + 44, GREAT.spring - 8, GREAT.rise + 24, 13, GREAT.foot)} fill="none" stroke={PAL.brass} strokeWidth={1.5} opacity={0.3} transform="translate(0 -6)" />
      <rect x={BAY + GREAT.x - GREAT.w / 2 - 40} y={GREAT.foot} width={GREAT.w + 80} height={40} fill={PAL.stone} />
      {/* Bay 2: the garden's openings; the two side ones dimmer, so the middle one leads. */}
      {GARDEN_X.map((x) => <path key={x} d={arch(2 * BAY + x, GARDEN.w + 30, GARDEN.spring - 6, GARDEN.rise + 16, 9)} fill="none" stroke={PAL.stone} strokeWidth={12} />)}
      <path d={[garden[0], garden[2]].join('')} fill={PAL.void} opacity={0.45} />
      {/* The floor, its line where it meets the wall, and the faint channel of light from bay to bay. */}
      <rect x={PAINT.x0} y={FLOOR} width={3 * BAY + PAINT.x1 - PAINT.x0} height={PAINT.y1 - FLOOR} fill="url(#mach-floor)" />
      <path d={`M${PAINT.x0} ${FLOOR}H${3 * BAY + PAINT.x1}`} stroke={PAL.stoneHi} strokeWidth={2} />
      <path d={`M120 ${FLOOR + 60}H${3 * BAY - 200}`} stroke="url(#mach-chan)" strokeWidth={4} strokeLinecap="round" />
      <path d={`M120 ${FLOOR + 60}H${3 * BAY - 200}`} stroke="url(#mach-chan)" strokeWidth={34} strokeLinecap="round" opacity={0.22} />
    </>
  )
}

/** Each bay's focal glow, 0..1: the report's light over the table, the sheet's arch, the garden's middle opening. */
function Focus({ k }: { k: number }) {
  if (k < 0.01) return null
  return (
    <g opacity={k}>
      <ellipse cx={800} cy={420} rx={520} ry={380} fill="url(#mach-warm)" />
      <ellipse cx={800} cy={FLOOR + 30} rx={420} ry={60} fill="url(#mach-warm)" />
      <ellipse cx={BAY + 800} cy={480} rx={620} ry={440} fill="url(#mach-great)" />
      <ellipse cx={BAY + 800} cy={FLOOR + 30} rx={520} ry={60} fill="url(#mach-warm)" opacity={0.6} />
      <ellipse cx={2 * BAY + 800} cy={FLOOR + 30} rx={460} ry={60} fill="url(#mach-great)" />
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

/** The small light sources alone, for the scene's KIT `Lights`: the city's lit windows in the frame, and the floor channel. */
export function MachineLights(p: { part: MachinePart; at?: number }) {
  const ox = -(p.at ?? PART_AT[p.part]) * BAY
  return (
    <Depth depth={0.5}>
      <path d={`M120 ${FLOOR + 60}H${3 * BAY - 200}`} transform={`translate(${f1(ox)} 0)`} stroke={PAL.warm} strokeWidth={2} opacity={0.3} />
    </Depth>
  )
}

export function MachineSet(p: { part: MachinePart; view: View; at?: number; focus?: number; uid?: string }) {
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
        </g>
      </Depth>
      <Depth depth={NEAR_D} still name="The machine: the near arcade"><g transform={`translate(${f1(ox * NEAR_K)} 0)`}><Still k="near" draw={() => <Near />} /></g></Depth>
    </g>
  )
}
