// Beat 2's machine and its passes (B14 S2): where the jars, the card, the city's side and the rows stand, and when each
// report comes apart. Shared by both steps, and by beat 3 (which opens on beat 2's last frame). Units: the safe area,
// 1600 x 900, ground 760. Every value a bead shows comes from loop.figs.json (summit.row, summit.reports[].moved).
import type { BucketId, Summit, SummitReportId } from '../../data'
import { figs } from '../../figs'
import { rush } from '../../kit'
import { MACHINE_BAYS } from '../../sets'
import { VESSEL_GEOM, bucketSlot } from '../../cast'

/** The jars' feet: SETS's niches (MACHINE_BAYS.buckets.bucket_*: the floor less 10). */
export const GROUND_Y = MACHINE_BAYS.buckets.bucket_recent.y

/** The five jars, in the row's own order, left to right, each in its niche (SETS's anchors). */
export const JARS: { id: BucketId; x: number }[] = (['recent', 'time', 'calendar', 'weather', 'now'] as const).map((id) => ({ id, x: MACHINE_BAYS.buckets[`bucket_${id}`].x }))
export const jarX = (b: BucketId) => JARS.find((j) => j.id === b)?.x ?? 800
/** A vessel's name, once, at its head (the label's baseline). */
export const headY = (_b: BucketId) => 520
/** A jar's mouth (where things drop in). */
/** Where beads drop into a vessel, and where bead k rests in it: CAST-T's VESSEL_GEOM and bucketSlot, from its feet. */
export const mouth = (b: BucketId) => ({ x: jarX(b) + VESSEL_GEOM[b].mouth.x, y: GROUND_Y + VESSEL_GEOM[b].mouth.y })
/** Slot k of a jar (rows of three from the bottom; CAST-T's bucketSlot, in scene units). */
export function slotAt(b: BucketId, k: number) {
  const p = bucketSlot(k, b)
  return { x: jarX(b) + p.x, y: GROUND_Y + p.y }
}

/** The card's place (the dark road's, large) and the smaller place the bins and the jam open at. */
export const CARD = { x: 560, y: 232, s: 1.3 }
export const CARD2 = { x: 560, y: 170, s: 1.1 }
/** Where the bins and the jam come in from: down out of the lantern's light, as the first did (SETS's lantern, 800 by 94). */
export const PERCH: Record<'garbage' | 'traffic', { x: number; y: number }> = { garbage: { x: 800, y: 60 }, traffic: { x: 800, y: 60 } }
/** The city's side: the calendar page, the window of sky, the city's board. */
export const WINDOW = { x: MACHINE_BAYS.buckets.cityArch.x, y: MACHINE_BAYS.buckets.cityArch.y }
export const CITY = { calendar: { x: WINDOW.x - 30, y: WINDOW.y + 4 }, sky: { x: WINDOW.x + 34, y: WINDOW.y - 74 }, board: { x: WINDOW.x + 34, y: WINDOW.y + 48 } }

/** The three rows (step 2): RowStrip-like, centre x, each report's y, cells at scale ROW_S. */
export const ROW = { x: 720, s: 1.0, bead: 0.72, y: { garbage: 296, traffic: 356, dark: 416 } as Record<SummitReportId, number> }
/** Cell i's x offset in a row strip at s 1 (CAST-T's RowStrip geometry: groups of 6, 3, 3, 3, 3; 36 apart, 16 between). */
export function cellDx(i: number): number {
  const groups = [6, 3, 3, 3, 3]
  let cx = -390 + 20, n = 0
  for (let b = 0; b < groups.length; b++) {
    for (let k = 0; k < groups[b]; k++) {
      if (n === i) return cx
      cx += 36
      n++
    }
    cx += 16
  }
  return cx
}
export const rowCell = (id: SummitReportId, i: number) => ({ x: ROW.x + ROW.s * cellDx(i), y: ROW.y[id] })
/** The report's small card at the row's head. */
export const rowHead = (id: SummitReportId) => ({ x: ROW.x - ROW.s * 394 - 72, y: ROW.y[id] })

// ---------------------------------------------------------------- the 18 cells

export type Source = 'place' | 'time' | 'words' | 'calendar' | 'weather' | 'city'
export interface Cell {
  /** 0..17, bucket order. */
  i: number
  key: string
  bucket: BucketId
  /** Its slot inside its jar. */
  k: number
  from: Source
  /** Lit (holds something) or dark (0, "no"). */
  lit: boolean
  /** This report moved it (amber). */
  moved: boolean
  /** The value as words, for the few that ride their bead ("21:00 to 24:00", "Monday", "events", "crowd size"). */
  ride?: string
}

const ORDER: { key: string; bucket: BucketId }[] = figs.signals.buckets.flatMap((b) => b.keys.map((key) => ({ key, bucket: b.id })))
const CATEGORICAL = new Set(['hour', 'dow'])

/** A report's 18 cells, true to the file: each report's own row (`summit.reports[].row`, FIGS list 2: after is the report
 *  alone in the room with the summit on the calendar, before the same room with no report); the dark road's `summit.row`
 *  if a report has none. Moved: its after differs from its before, or the report's `moved` names it. */
export function cellsOf(sm: Summit, id: SummitReportId): Cell[] {
  const rep = sm.reports.find((r) => r.id === id)
  const movedList = new Set((rep?.moved ?? []).map((m) => m.key))
  const ownRow = new Map((rep?.row ?? []).map((c) => [c.key, c]))
  const darkRow = new Map(sm.row.map((c) => [c.key, c]))
  const perBucket: Record<string, number> = {}
  return ORDER.map((o, i) => {
    const k = perBucket[o.bucket] ?? 0
    perBucket[o.bucket] = k + 1
    const own = ownRow.get(o.key) ?? (id === 'dark' ? darkRow.get(o.key) : undefined)
    const from = (own?.from ?? darkRow.get(o.key)?.from ?? 'city') as Source
    const x = own?.x ?? 0
    const lit = CATEGORICAL.has(o.key) || x > 0
    const moved = movedList.has(o.key) || (own?.before !== undefined && own.x !== undefined && own.before !== own.x && !CATEGORICAL.has(o.key))
    let ride: string | undefined
    if (id === 'dark') {
      if (o.key === 'hour' || o.key === 'dow') ride = own?.value
      if (o.key === 'event' || o.key === 'crowd') ride = own?.name
    }
    return { i, key: o.key, bucket: o.bucket, k, from, lit, moved, ride }
  })
}

// ---------------------------------------------------------------- passes: when each report comes apart

export interface Piece {
  from: 'place' | 'time' | 'words'
  /** The red mark draws on from here (250 ms, or `redDur`). */
  red: number
  redDur: number
  /** It lifts (the dip starts) here: a dip (anticipation), a rise off the card, a hang, then the flight. */
  lift: number
  dip: number
  rise: number
  hang: number
  fly: number
  /** The arc's height as a share of the distance. */
  arc: number
}
export interface Pass {
  id: SummitReportId
  /** The card is in its place, open. */
  open: number
  pieces: Piece[]
  /** The city's side starts dropping. */
  city: number
  /** The beads rise out of the jars into the row. */
  rowAt: number
  rowDur: number
  /** The card folds into the row's head. */
  foldAt: number
}
export const flyStart = (p: Piece) => p.lift + p.dip + p.rise + p.hang
export const flyEnd = (p: Piece) => flyStart(p) + p.fly

const piece = (from: Piece['from'], red: number, redDur: number, hold: number, dip: number, rise: number, hang: number, fly: number, arc: number): Piece =>
  ({ from, red, redDur, lift: red + redDur + hold, dip, rise, hang, fly, arc })

/** Step 1 (0 to 8,000): the dark road, slowly; step 2 (8,000 to 14,000): the bins, then the jam, faster. */
export const PASSES: Record<SummitReportId, Pass> = {
  dark: {
    id: 'dark', open: 0,
    pieces: [
      piece('place', 500, 250, 400, 100, 200, 150, 420, 0.32),
      piece('time', 2200, 250, 300, 100, 180, 120, 380, 0.36),
      piece('words', 3650, 250, 300, 100, 200, 150, 460, 0.3),
    ],
    city: 5700, rowAt: 8300, rowDur: 700, foldAt: 8820,
  },
  garbage: {
    id: 'garbage', open: 9420,
    pieces: [piece('place', 9420, 200, 100, 60, 100, 60, 240, 0.3), piece('time', 9600, 200, 100, 60, 100, 60, 240, 0.32)],
    city: 10150, rowAt: 10700, rowDur: 450, foldAt: 11000,
  },
  traffic: {
    id: 'traffic', open: 11300,
    pieces: [piece('place', 11300, 180, 80, 60, 100, 60, 220, 0.3), piece('time', 11450, 180, 80, 60, 100, 60, 220, 0.32)],
    city: 11950, rowAt: 12450, rowDur: 450, foldAt: 12750,
  },
}
/** When each report's card arrives from the perch (step 2) and how long it takes to open. */
export const ARRIVE: Record<'garbage' | 'traffic', { at: number; dur: number }> = { garbage: { at: 9000, dur: 420 }, traffic: { at: 10900, dur: 400 } }

/** The bucket each source drops into (a piece from the card, or the city's own things). */
export const TARGET: Record<'place' | 'time' | 'words', BucketId> = { place: 'recent', time: 'time', words: 'now' }

/** The figure ("18 signals") lands. */
export const SIGNALS_AT = 13100
export const STEP1_END = 8000
export const STEP2_END = 14000

// ---------------------------------------------------------------- a bead's path through both steps

/** A bead's size resting in a vessel (CAST-T's bucketSlot spaces them for 0.8 of its pitch). */
export const IN_VESSEL = 0.76
export interface BeadAt { x: number; y: number; s: number; o: number; sx: number; sy: number; shown: boolean; inRow: number }

const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
/** A point on a quadratic arc from a to b, lifted `lift` of the distance above the higher end. */
export function arcPt(a: { x: number; y: number }, b: { x: number; y: number }, u: number, lift: number) {
  const d = Math.hypot(b.x - a.x, b.y - a.y)
  const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - lift * d
  const v = 1 - u
  return { x: v * v * a.x + 2 * v * u * cx + u * u * b.x, y: v * v * a.y + 2 * v * u * cy + u * u * b.y }
}
/** Up slowly, down fast: a fall's timing along an arc. */
export const fall = (p: number) => { const x = c01(p); return 0.4 * x + 0.6 * x * x * x }

/** Where the city's things drop from. */
const CITY_FROM: Record<'calendar' | 'weather' | 'city', { x: number; y: number }> = {
  calendar: { x: CITY.calendar.x, y: CITY.calendar.y + 50 },
  weather: { x: CITY.sky.x, y: CITY.sky.y + 40 },
  city: { x: CITY.board.x, y: CITY.board.y + 30 },
}
const CITY_ORDER: Source[] = ['calendar', 'weather', 'city']

/** When a cell's bead appears at the jar's mouth (or leaves the city's thing), for a pass. */
export function spawnOf(pass: Pass, c: Cell, cells: Cell[]): { at: number; from: { x: number; y: number }; dur: number } {
  const src = c.from
  if (src === 'place' || src === 'time' || src === 'words') {
    const p = pass.pieces.find((q) => q.from === src)
    const land = p ? flyEnd(p) : pass.city
    const group = cells.filter((q) => q.from === src)
    const j = group.indexOf(c)
    return { at: land + rush(j, group.length, src === 'place' ? 200 : 120, c.i + 3), from: mouth(c.bucket), dur: 180 }
  }
  const order = CITY_ORDER.indexOf(src)
  const group = cells.filter((q) => q.from === src)
  const j = group.indexOf(c)
  // the dark road's pass is the city's own act: each thing gives its beads in turn, slow enough to follow across
  const dark = pass.id === 'dark'
  const base = pass.city + (dark ? order * 450 : rush(order, 3, 190, 11))
  return { at: base + j * (dark ? 90 : 36), from: CITY_FROM[src as 'calendar' | 'weather' | 'city'], dur: dark ? 650 : 250 }
}

/** Where a pass's bead is at t: dropping into its jar, resting, rising into its row cell. */
export function beadAt(t: number, pass: Pass, c: Cell, cells: Cell[]): BeadAt {
  const sp = spawnOf(pass, c, cells)
  const slot = slotAt(c.bucket, c.k)
  const cell = rowCell(pass.id, c.i)
  const hidden: BeadAt = { x: slot.x, y: slot.y, s: IN_VESSEL, o: 0, sx: 1, sy: 1, shown: false, inRow: 0 }
  if (t < sp.at) return hidden
  // rising into the row: by bucket, as a group (Recent first), each bead 400 ms (or 300 for the faster passes)
  const b = JARS.findIndex((q) => q.id === c.bucket)
  const riseDur = pass.rowDur >= 800 ? 400 : 300
  const riseAt = pass.rowAt + rush(b, 5, pass.rowDur - riseDur, 5) + c.k * 24
  if (t >= riseAt) {
    const p = c01((t - riseAt) / riseDur)
    const u = 1 - (1 - p) ** 3
    const pt = arcPt(slot, cell, u, 0.12)
    const s = lerp(IN_VESSEL, ROW.bead * ROW.s, u)
    return { x: pt.x, y: pt.y, s, o: 1, sx: 1, sy: 1, shown: true, inRow: u }
  }
  const p = c01((t - sp.at) / sp.dur)
  if (p < 1) {
    const local = sp.from === mouth(c.bucket) || (sp.from.x === mouth(c.bucket).x && sp.from.y === mouth(c.bucket).y)
    const pt = local ? { x: lerp(sp.from.x, slot.x, p), y: lerp(sp.from.y, slot.y, fall(p)) } : arcPt(sp.from, slot, fall(p), 0.22)
    const st = 1 + 0.12 * Math.sin(Math.PI * p) // stretched at top speed
    return { x: pt.x, y: pt.y, s: IN_VESSEL, o: c01(p * 4), sx: 1 / Math.sqrt(st), sy: st, shown: true, inRow: 0 }
  }
  // landed: squash 60, rebound 80, rest by 220
  const dt = t - (sp.at + sp.dur)
  let sy = 1
  if (dt < 60) sy = lerp(1, 0.84, dt / 60)
  else if (dt < 140) sy = lerp(0.84, 1.05, (dt - 60) / 80)
  else if (dt < 220) sy = lerp(1.05, 1, (dt - 140) / 80)
  return { x: slot.x, y: slot.y, s: IN_VESSEL, o: 1, sx: 1 / sy, sy, shown: true, inRow: 0 }
}


// ---------------------------------------------------------------- the camera: one subject at a time, about half the frame

type Ease = 'inOut' | 'out' | 'in' | 'smooth' | 'soft' | 'linear'
export interface Shot { at: number; x: number; y: number; zoom: number; ease?: Ease }
/** Step 1: close on the card; down with the place to the first vessels; across with the words to the city's window;
 *  back to all five for the hold. Step 2: in on the rows as they form, a slow push for the hold. */
export const SHOTS: Shot[] = [
  { at: 0, x: 640, y: 236, zoom: 1.72 },
  { at: 600, x: 640, y: 236, zoom: 1.72 },
  { at: 1250, x: 790, y: 470, zoom: 1.15, ease: 'inOut' },
  { at: 4900, x: 790, y: 470, zoom: 1.15 },
  { at: 5700, x: 900, y: 465, zoom: 1.03, ease: 'inOut' },
  { at: 8300, x: 900, y: 465, zoom: 1.03 },
  { at: 9300, x: 664, y: 330, zoom: 1.45, ease: 'inOut' },
  { at: 12800, x: 664, y: 330, zoom: 1.45 },
  { at: 14000, x: 664, y: 335, zoom: 1.5, ease: 'inOut' },
]
/** A scene point as the stage sees it through a shot (the stage's centre is the safe area's, 800 by 450). */
export const onStage = (p: { x: number; y: number; s: number }, sh: Shot) =>
  ({ x: 800 + (p.x - sh.x) * sh.zoom, y: 450 + (p.y - sh.y) * sh.zoom, s: p.s * sh.zoom })
