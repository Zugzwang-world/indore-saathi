// Beat 2's machine and its passes (B14 S2): where the jars, the card, the city's side and the rows stand, and when each
// report comes apart. Shared by both steps, and by beat 3 (which opens on beat 2's last frame). Units: the safe area,
// 1600 x 900, ground 760. Every value a bead shows comes from loop.figs.json (summit.row, summit.reports[].moved).
import type { BucketId, Summit, SummitReportId } from '../../data'
import { figs } from '../../figs'
import { rush } from '../../kit'
import { MACHINE_BAYS } from '../../sets'

/** The jars' feet: SETS's niches (MACHINE_BAYS.buckets.bucket_*: the floor less 10). */
export const GROUND_Y = MACHINE_BAYS.buckets.bucket_recent.y

/** The five jars, in the row's own order, left to right, each in its niche (SETS's anchors). */
export const JARS: { id: BucketId; x: number }[] = (['recent', 'time', 'calendar', 'weather', 'now'] as const).map((id) => ({ id, x: MACHINE_BAYS.buckets[`bucket_${id}`].x }))
export const jarX = (b: BucketId) => JARS.find((j) => j.id === b)?.x ?? 800
/** A jar's mouth (where things drop in). */
export const mouth = (b: BucketId) => ({ x: jarX(b), y: GROUND_Y - 196 })
/** Slot k of a jar (rows of three from the bottom; CAST-T's bucketSlot, in scene units). */
export function slotAt(b: BucketId, k: number) {
  const row = Math.floor(k / 3), col = k % 3
  return { x: jarX(b) + (col - 1) * 46, y: GROUND_Y - 40 - row * 44 }
}

/** The card's place (the dark road's, large) and the smaller place the bins and the jam open at. */
export const CARD = { x: 560, y: 235, s: 1.3 }
export const CARD2 = { x: 560, y: 200, s: 1.0 }
/** The perch at the top left where the bins and the jam wait. */
export const PERCH: Record<'garbage' | 'traffic', { x: number; y: number }> = { garbage: { x: 74, y: 96 }, traffic: { x: 74, y: 178 } }
/** The city's side: the calendar page, the window of sky, the city's board. */
export const WINDOW = { x: 1330, y: 240 }
export const CITY = { calendar: { x: WINDOW.x - 92, y: WINDOW.y + 2 }, sky: { x: WINDOW.x + 30, y: WINDOW.y - 60 }, board: { x: WINDOW.x + 104, y: WINDOW.y + 70 } }

/** The three rows (step 2): RowStrip-like, centre x, each report's y, cells at scale ROW_S. */
export const ROW = { x: 720, s: 1.0, bead: 0.72, y: { garbage: 360, traffic: 405, dark: 450 } as Record<SummitReportId, number> }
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

/** A report's 18 cells, true to the file: the dark road's from summit.row; the bins' and the jam's from what the file
 *  holds for them (their moved signals after the report, their slot, and the same evening's calendar and sky). */
export function cellsOf(sm: Summit, id: SummitReportId): Cell[] {
  const rep = sm.reports.find((r) => r.id === id)
  const moved = new Set((rep?.moved ?? []).map((m) => m.key))
  const after = new Map((rep?.moved ?? []).map((m) => [m.key, m.after]))
  const darkRow = new Map(sm.row.map((c) => [c.key, c]))
  const perBucket: Record<string, number> = {}
  return ORDER.map((o, i) => {
    const k = perBucket[o.bucket] ?? 0
    perBucket[o.bucket] = k + 1
    const own = id === 'dark' ? darkRow.get(o.key) : undefined
    const from = (own?.from ?? darkRow.get(o.key)?.from ?? 'city') as Source
    let x: number
    if (own) x = own.x ?? 0
    else if (after.has(o.key)) x = after.get(o.key) ?? 0
    else if (o.key === 'lights_out') x = 0 // alone in the room, only the dark road's words set it
    else x = darkRow.get(o.key)?.x ?? 0 // the same evening, the same calendar and sky; neighbours as BCC's rows hold
    const lit = CATEGORICAL.has(o.key) || x > 0
    let ride: string | undefined
    if (id === 'dark') {
      if (o.key === 'hour' || o.key === 'dow') ride = own?.value
      if (o.key === 'event' || o.key === 'crowd') ride = own?.name
    }
    return { i, key: o.key, bucket: o.bucket, k, from, lit, moved: moved.has(o.key), ride }
  })
}

// ---------------------------------------------------------------- passes: when each report comes apart

export interface Piece {
  from: 'place' | 'time' | 'words'
  /** The red mark draws on from here (250 ms, or `redDur`). */
  red: number
  redDur: number
  /** It lifts (the dip starts) here. */
  lift: number
  dip: number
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
export const flyEnd = (p: Piece) => p.lift + p.dip + p.fly

const piece = (from: Piece['from'], red: number, redDur: number, hold: number, dip: number, fly: number, arc: number): Piece =>
  ({ from, red, redDur, lift: red + redDur + hold, dip, fly, arc })

/** Step 1 (0 to 8,000): the dark road, slowly; step 2 (8,000 to 14,000): the bins, then the jam, faster. */
export const PASSES: Record<SummitReportId, Pass> = {
  dark: {
    id: 'dark', open: 0,
    pieces: [piece('place', 700, 250, 600, 120, 500, 0.25), piece('time', 2170, 250, 600, 120, 400, 0.2), piece('words', 3540, 250, 600, 120, 800, 0.3)],
    city: 5310, rowAt: 8120, rowDur: 800, foldAt: 8120,
  },
  garbage: {
    id: 'garbage', open: 9120,
    pieces: [piece('place', 9120, 200, 200, 80, 320, 0.2), piece('time', 9120, 200, 200, 80, 320, 0.18)],
    city: 9600, rowAt: 9960, rowDur: 500, foldAt: 9960,
  },
  traffic: {
    id: 'traffic', open: 10520,
    pieces: [piece('place', 10520, 200, 120, 60, 200, 0.18), piece('time', 10520, 200, 120, 60, 200, 0.16)],
    city: 10900, rowAt: 11220, rowDur: 500, foldAt: 11220,
  },
}
/** When each report's card arrives from the perch (step 2) and how long it takes to open. */
export const ARRIVE: Record<'garbage' | 'traffic', { at: number; dur: number }> = { garbage: { at: 8800, dur: 320 }, traffic: { at: 10200, dur: 320 } }

/** The bucket each source drops into (a piece from the card, or the city's own things). */
export const TARGET: Record<'place' | 'time' | 'words', BucketId> = { place: 'recent', time: 'time', words: 'now' }

/** The figure ("18 signals") lands. */
export const SIGNALS_AT = 11720
export const STEP1_END = 8000
export const STEP2_END = 14000

// ---------------------------------------------------------------- a bead's path through both steps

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
  const fast = pass.id === 'dark' ? 1 : 0.6
  const base = pass.city + rush(order, 3, 440 * fast, 11)
  return { at: base + j * 60 * fast, from: CITY_FROM[src as 'calendar' | 'weather' | 'city'], dur: 420 * fast }
}

/** Where a pass's bead is at t: dropping into its jar, resting, rising into its row cell. */
export function beadAt(t: number, pass: Pass, c: Cell, cells: Cell[]): BeadAt {
  const sp = spawnOf(pass, c, cells)
  const slot = slotAt(c.bucket, c.k)
  const cell = rowCell(pass.id, c.i)
  const hidden: BeadAt = { x: slot.x, y: slot.y, s: 1, o: 0, sx: 1, sy: 1, shown: false, inRow: 0 }
  if (t < sp.at) return hidden
  // rising into the row: by bucket, as a group (Recent first), each bead 400 ms (or 300 for the faster passes)
  const b = JARS.findIndex((q) => q.id === c.bucket)
  const riseDur = pass.rowDur >= 800 ? 400 : 300
  const riseAt = pass.rowAt + rush(b, 5, pass.rowDur - riseDur, 5) + c.k * 24
  if (t >= riseAt) {
    const p = c01((t - riseAt) / riseDur)
    const u = 1 - (1 - p) ** 3
    const pt = arcPt(slot, cell, u, 0.12)
    const s = lerp(1, ROW.bead * ROW.s, u)
    return { x: pt.x, y: pt.y, s, o: 1, sx: 1, sy: 1, shown: true, inRow: u }
  }
  const p = c01((t - sp.at) / sp.dur)
  if (p < 1) {
    const local = sp.from === mouth(c.bucket) || (sp.from.x === mouth(c.bucket).x && sp.from.y === mouth(c.bucket).y)
    const pt = local ? { x: lerp(sp.from.x, slot.x, p), y: lerp(sp.from.y, slot.y, fall(p)) } : arcPt(sp.from, slot, fall(p), 0.22)
    const st = 1 + 0.12 * Math.sin(Math.PI * p) // stretched at top speed
    return { x: pt.x, y: pt.y, s: 1, o: c01(p * 4), sx: 1 / Math.sqrt(st), sy: st, shown: true, inRow: 0 }
  }
  // landed: squash 60, rebound 80, rest by 220
  const dt = t - (sp.at + sp.dur)
  let sy = 1
  if (dt < 60) sy = lerp(1, 0.84, dt / 60)
  else if (dt < 140) sy = lerp(0.84, 1.05, (dt - 60) / 80)
  else if (dt < 220) sy = lerp(1.05, 1, (dt - 140) / 80)
  return { x: slot.x, y: slot.y, s: 1, o: 1, sx: 1 / sy, sy, shown: true, inRow: 0 }
}
