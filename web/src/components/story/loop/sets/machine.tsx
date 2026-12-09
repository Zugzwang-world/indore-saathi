// SETS (B14): the machine, where the city learns. One long arcade at deep night, three bays wide, lit by what is in it:
// on the left the five niches where a report comes apart into its buckets; in the middle the great arch where the nights
// are kept (the sheet hangs in it); on the right the arcade opens on a night garden where the trees grow. A channel of light
// runs along the floor from the niches to the arch to the garden, so from any one bay the other two are where the channel goes.
// MachineSet's `part` puts its bay in the safe area; `at` (0 buckets, 1 history, 2 grove, and between) is for a pan.
import type { View } from '../engine/kit'
import { C } from '../engine/kit'
import { Depth, PAINT, SET_GROUND, SET_W, Still, f1, rng, type SetAnchor, type SetShot } from './common'

export type MachinePart = 'buckets' | 'history' | 'grove'
const PART_AT: Record<MachinePart, number> = { buckets: 0, history: 1, grove: 2 }
/** The three bays' left edges in the arcade's own units: one safe area each. */
const BAY = SET_W
const FLOOR = SET_GROUND
const VAULT = 96

const PAL = {
  void: '#07051a',
  wall: '#120d26',
  wall2: '#17112e',
  stone: '#221a3e',
  stoneHi: '#2e2450',
  niche: '#0c0820',
  floor: '#0d0a1f',
  floor2: '#151030',
  channel: C.accent,
  model: C.model,
  sky: ['#06040f', '#0e0a24', '#1c1538'],
  leaf: '#1a2430',
  star: C.fg,
}

/** A scalloped (cusped) arch: jambs from the floor to `spring`, then a pointed head of `lobes` small arcs. As a closed path. */
function arch(cx: number, w: number, spring: number, rise: number, lobes = 7, foot = FLOOR) {
  const l = cx - w / 2, r = cx + w / 2
  const head: [number, number][] = []
  for (let i = 0; i <= lobes; i++) {
    const t = i / lobes
    // A pointed arch: two arcs meeting at the apex, sampled evenly.
    const a = t <= 0.5 ? t * 2 : (1 - t) * 2
    const x = l + (r - l) * t
    const y = spring - rise * Math.sin((a * Math.PI) / 2) ** 0.8
    head.push([x, y])
  }
  let d = `M${f1(l)} ${f1(foot)}L${f1(l)} ${f1(spring)}`
  for (let i = 1; i < head.length; i++) {
    const [x0, y0] = head[i - 1], [x1, y1] = head[i]
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2
    const k = (w / lobes) * 0.32
    // Each lobe bulges inward, towards the arch's centre line below the apex.
    const vx = cx - mx, vy = spring - rise * 0.35 - my, vl = Math.hypot(vx, vy) || 1
    d += `Q${f1(mx + (vx / vl) * k)} ${f1(my + (vy / vl) * k)} ${f1(x1)} ${f1(y1)}`
  }
  return `${d}L${f1(r)} ${f1(foot)}Z`
}

/** The anchors of every bay, in each bay's own frame (the frame MachineSet draws in when `part` is that bay). */
const BUCKET_IDS = ['recent', 'time', 'calendar', 'weather', 'now'] as const
const NICHE_X = [300, 550, 800, 1050, 1300]
export const MACHINE_BAYS = {
  buckets: {
    /** The middle of the five buckets' row. */
    buckets: { x: 800, y: FLOOR - 10, s: 1 },
    /** Where each bucket stands, in its niche, left to right as the brief lists them. */
    ...Object.fromEntries(BUCKET_IDS.map((id, i) => [`bucket_${id}`, { x: NICHE_X[i], y: FLOOR - 10, s: 1 }])) as Record<`bucket_${(typeof BUCKET_IDS)[number]}`, SetAnchor>,
    /** Where a report comes in: the intake high in the middle, and the table under it where it is taken apart. */
    intake: { x: 800, y: 150, s: 1 },
    table: { x: 800, y: 430, s: 1 },
    /** The city's side (calendar, weather, the city now) comes in from the right. */
    city: { x: 1500, y: 360, s: 1 },
    chief: { x: 800, y: 170, s: 1 },
  },
  history: {
    /** The great arch's frame, where the sheet hangs: its centre; `sheetBox` gives its inside. */
    sheet: { x: 800, y: 470, s: 1 },
    /** The six ingredients' row, above the sheet. */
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
  // Through the garden's openings: the night sky and the far trees. Behind everything, so the arches frame it.
  const r = rng(31)
  let stars = ''
  for (let i = 0; i < 90; i++) { const x = 2 * BAY + r() * BAY * 1.6, y = -300 + r() * 700, s = 0.8 + r() * 1.6; stars += `M${f1(x)} ${f1(y)}h${f1(s)}v${f1(s)}h${f1(-s)}z` }
  let trees = `M${2 * BAY - 200} ${FLOOR - 120}`
  for (let x = 2 * BAY - 200; x < 3 * BAY + 400; x += 40 + r() * 50) trees += `Q${f1(x + 30)} ${f1(FLOOR - 220 - r() * 120)} ${f1(x + 60)} ${f1(FLOOR - 140 - r() * 40)}`
  trees += `L${3 * BAY + 400} ${FLOOR}L${2 * BAY - 200} ${FLOOR}Z`
  return (
    <>
      <defs>
        <linearGradient id="mach-sky" x1="0" y1="-300" x2="0" y2={FLOOR} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={PAL.sky[0]} /><stop offset="0.6" stopColor={PAL.sky[1]} /><stop offset="1" stopColor={PAL.sky[2]} />
        </linearGradient>
      </defs>
      <rect x={PAINT.x0} y={PAINT.y0} width={3 * BAY + PAINT.x1 - PAINT.x0} height={PAINT.y1 - PAINT.y0} fill={PAL.void} />
      <rect x={2 * BAY - 300} y={PAINT.y0} width={BAY + PAINT.x1} height={FLOOR - PAINT.y0} fill="url(#mach-sky)" />
      <path d={stars} fill={PAL.star} opacity={0.6} />
      <path d={trees} fill={PAL.leaf} />
    </>
  )
}

function Walls() {
  // The back wall, with its openings cut: the five niches (bay 0), the great arch (bay 1), the garden's three arches (bay 2).
  const nicheW = 200, nicheSpring = FLOOR - 300, nicheRise = 120
  const greatW = 960, greatSpring = 300, greatRise = 190
  const gardenX = [2 * BAY + 330, 2 * BAY + 800, 2 * BAY + 1270], gardenW = 400
  const wall = `M${PAINT.x0} ${PAINT.y0}H${3 * BAY + PAINT.x1}V${FLOOR}H${PAINT.x0}Z`
  const holes = [
    ...NICHE_X.map((x) => arch(x, nicheW, nicheSpring, nicheRise)),
    arch(BAY + 800, greatW, greatSpring + 380, greatRise + 60, 11, FLOOR - 40),
    ...gardenX.map((x) => arch(x, gardenW, FLOOR - 330, 150, 9)),
  ]
  // The arcade's front: a row of piers and arches nearest the lens, one every 800, that the camera passes as it pans.
  let piers = ''
  for (let x = -BAY; x <= 4 * BAY; x += BAY) piers += `M${x - 34} ${PAINT.y0}H${x + 34}V${PAINT.y1}H${x - 34}Z`
  let vaults = ''
  for (let x = -BAY; x < 4 * BAY; x += BAY) vaults += `M${x} ${VAULT}Q${x + BAY / 2} ${VAULT - 150} ${x + BAY} ${VAULT}V${PAINT.y0}H${x}Z`
  return (
    <>
      <defs>
        <radialGradient id="mach-niche" cx="0.5" cy="0.85" r="0.75">
          <stop offset="0" stopColor={PAL.model} stopOpacity="0.32" /><stop offset="1" stopColor={PAL.model} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mach-great" cx="0.5" cy="0.6" r="0.6">
          <stop offset="0" stopColor={C.accent} stopOpacity="0.12" /><stop offset="1" stopColor={C.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mach-floor" x1="0" y1={FLOOR} x2="0" y2={PAINT.y1} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={PAL.floor2} /><stop offset="0.3" stopColor={PAL.floor} /><stop offset="1" stopColor={PAL.void} />
        </linearGradient>
      </defs>
      <path d={[wall, ...holes].join('')} fill={PAL.wall} fillRule="evenodd" />
      {NICHE_X.map((x) => <path key={x} d={arch(x, nicheW, nicheSpring, nicheRise)} fill={PAL.niche} />)}
      {NICHE_X.map((x) => <path key={`g${x}`} d={arch(x, nicheW, nicheSpring, nicheRise)} fill="url(#mach-niche)" />)}
      {NICHE_X.map((x) => <path key={`o${x}`} d={arch(x, nicheW + 28, nicheSpring - 6, nicheRise + 14)} fill="none" stroke={PAL.stone} strokeWidth={10} />)}
      <path d={arch(BAY + 800, greatW, greatSpring + 380, greatRise + 60, 11, FLOOR - 40)} fill={PAL.niche} />
      <path d={arch(BAY + 800, greatW, greatSpring + 380, greatRise + 60, 11, FLOOR - 40)} fill="url(#mach-great)" />
      <path d={arch(BAY + 800, greatW + 50, greatSpring + 372, greatRise + 82, 11, FLOOR - 40)} fill="none" stroke={PAL.stoneHi} strokeWidth={16} />
      {gardenX.map((x) => <path key={x} d={arch(x, gardenW + 30, FLOOR - 336, 166, 9)} fill="none" stroke={PAL.stone} strokeWidth={12} />)}
      {/* The plinth the sheet's arch stands on, and the ledge under the niches. */}
      <rect x={BAY + 280} y={FLOOR - 40} width={1040} height={40} fill={PAL.stone} />
      <rect x={140} y={FLOOR - 14} width={1320} height={14} fill={PAL.stone} />
      {/* The floor, and a line where it meets the wall. */}
      <rect x={PAINT.x0} y={FLOOR} width={3 * BAY + PAINT.x1 - PAINT.x0} height={PAINT.y1 - FLOOR} fill="url(#mach-floor)" />
      <path d={`M${PAINT.x0} ${FLOOR}H${3 * BAY + PAINT.x1}`} stroke={PAL.stoneHi} strokeWidth={3} />
      <path d={vaults} fill={PAL.wall2} />
      <path d={piers} fill={PAL.wall2} />
    </>
  )
}

/** The channel of light along the floor, from the niches through the great arch into the garden. */
function Channel() {
  const y = FLOOR + 60
  return (
    <>
      <defs>
        <linearGradient id="mach-chan" x1="0" y1="0" x2={3 * BAY} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={PAL.channel} stopOpacity="0.15" />
          <stop offset="0.5" stopColor={PAL.channel} stopOpacity="0.4" />
          <stop offset="1" stopColor={PAL.model} stopOpacity="0.4" />
        </linearGradient>
      </defs>
      <path d={`M${120} ${y}H${3 * BAY - 200}`} stroke="url(#mach-chan)" strokeWidth={10} strokeLinecap="round" />
      <path d={`M${120} ${y}H${3 * BAY - 200}`} stroke="url(#mach-chan)" strokeWidth={40} strokeLinecap="round" opacity={0.25} />
    </>
  )
}

export function MachineSet(p: { part: MachinePart; view: View; at?: number; uid?: string }) {
  const at = p.at ?? PART_AT[p.part]
  const ox = -at * BAY
  return (
    <g className="set-machine">
      <Depth depth={1} still name="The machine: through the garden"><g transform={`translate(${f1(ox * 0.85)} 0)`}><Still k="far" draw={() => <Far />} /></g></Depth>
      <Depth depth={0.5} still name="The machine: the arcade"><g transform={`translate(${f1(ox)} 0)`}><Still k="walls" draw={() => <Walls />} /><Still k="chan" draw={() => <Channel />} /></g></Depth>
    </g>
  )
}
