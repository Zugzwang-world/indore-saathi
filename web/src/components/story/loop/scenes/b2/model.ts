// Beat 2's machine and its passes (B14 S2): where the jars, the card, the city's side and the rows stand, and when each
// report comes apart. Shared by both steps, and by beat 3 (which opens on beat 2's last frame). Units: the safe area,
// 1600 x 900, ground 760. Every value a bead shows comes from loop.figs.json (summit.row, summit.reports[].moved).
import type { BucketId, Summit, SummitReportId } from '../../data'
import { figs } from '../../figs'
import { phase, rush } from '../../kit'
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
/** 2.2 (list 9): the vessels rise off the counter to head their own columns, so each column of beads hangs from its
 *  vessel; nothing is left below. `jarAt(b, t)` is a vessel's feet and scale at t (on the counter until 2.2). */
export const HEADS = { at: 8000, dur: 700, y: 396, s: 0.42 }
export const upAt = (t: number) => phase(t, HEADS.at, HEADS.dur, 'inOut')
export function headX(b: BucketId): number {
  const i = JARS.findIndex((j) => j.id === b)
  const [a, z] = colSpan(i)
  return ROW.x + (a + z) / 2
}
export function jarAt(b: BucketId, t = 0): { x: number; y: number; s: number } {
  const u = upAt(t)
  if (u <= 0) return { x: jarX(b), y: GROUND_Y, s: 1 }
  return { x: jarX(b) + (headX(b) - jarX(b)) * u, y: GROUND_Y + (HEADS.y - GROUND_Y) * u, s: 1 + (HEADS.s - 1) * u }
}
export const mouth = (b: BucketId, t = 0) => { const j = jarAt(b, t); return { x: j.x + j.s * VESSEL_GEOM[b].mouth.x, y: j.y + j.s * VESSEL_GEOM[b].mouth.y } }
/** Slot k of a jar (rows of three from the bottom; CAST-T's bucketSlot, in scene units), at t. */
export function slotAt(b: BucketId, k: number, t = 0) {
  const p = bucketSlot(k, b)
  const j = jarAt(b, t)
  return { x: j.x + j.s * p.x, y: j.y + j.s * p.y }
}
/** The time a pass's vessels stand at: the dark road's on the counter (2.1), the others' at the heads (2.2). */
export const passT = (id: SummitReportId) => (id === 'dark' ? 0 : 1e9)

/** The card's place (the dark road's, large) and the smaller place the bins and the jam open at. */
export const CARD = { x: 560, y: 262, s: 1.1 }
export const CARD2 = { x: 540, y: 104, s: 1.0 }
/** Where the bins and the jam come in from: down out of the lantern's light, as the first did (SETS's lantern, 800 by 94). */
export const PERCH: Record<'garbage' | 'traffic', { x: number; y: number }> = { garbage: { x: 800, y: 60 }, traffic: { x: 800, y: 60 } }
/** The city's side: the calendar page, the window of sky, the city's board. */
export const WINDOW = { x: MACHINE_BAYS.buckets.cityArch.x, y: MACHINE_BAYS.buckets.cityArch.y }
export const CITY = { calendar: { x: WINDOW.x - 30, y: WINDOW.y + 4 }, sky: { x: WINDOW.x + 34, y: WINDOW.y - 74 }, board: { x: WINDOW.x + 34, y: WINDOW.y + 48 } }

/** The three rows (step 2): RowStrip-like, centre x, each report's y, cells at scale ROW_S. */
export const ROW = { x: 800, s: 1.0, bead: 0.72, y: { garbage: 440, traffic: 516, dark: 592 } as Record<SummitReportId, number> }
/** Beat 2's rows (list 8): beads large enough to count (COL_BEAD 1.6), PITCH apart inside a vessel's group, the five
 *  groups GAP further apart so the grouping reads, in the vessels' order left to right from ROW_L. Beat 3's rows keep
 *  cellDx's compact strip. */
export const PITCH = 45
export const COL_BEAD = 1.27
const GAP = 20
const ROW_L = 560
const GROUPS = [6, 3, 3, 3, 3]
export function colDx(i: number): number {
  let n = 0
  for (let b = 0; b < GROUPS.length; b++) {
    if (i < n + GROUPS[b]) return ROW_L - ROW.x + i * PITCH + b * GAP
    n += GROUPS[b]
  }
  return 0
}
/** A column group's span (its first and last bead's dx), for the rail. */
export const colSpan = (b: number) => { const a = GROUPS.slice(0, b).reduce((p, q) => p + q, 0); return [colDx(a), colDx(a + GROUPS[b] - 1)] as const }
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
export const rowCell = (id: SummitReportId, i: number) => ({ x: ROW.x + colDx(i), y: ROW.y[id] })
/** The report's brass plate at the row's head, left of the first column. */
export const rowHead = (id: SummitReportId) => ({ x: SLIP.x, y: ROW.y[id] })
/** Each row's report as a slip of paper at its start (M7 #6: input, reader and output in one picture). */
export const SLIP = { x: 295, w: 410, h: 72 }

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
/** The dark road's three moved signals the brief names: the only amber tokens in step 1, each held up above its vessel
 *  carrying its before and after (a number never sits beside a pile it does not count). */
export const AMBER3 = ['c1', 'lights_out', 'backlog'] as const
export const HOVER: Record<string, { x: number; y: number }> = {
  c1: { x: 370, y: 470 }, lights_out: { x: 1300, y: 428 }, backlog: { x: 1272, y: 352 },
}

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
    const movedAny = movedList.has(o.key) || (own?.before !== undefined && own.x !== undefined && own.before !== own.x && !CATEGORICAL.has(o.key))
    const moved = id === 'dark' ? (AMBER3 as readonly string[]).includes(o.key) : movedAny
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
/** The first report's row (list 9): in full, one bead after another, this far apart. */
export const DARK_STEP = 50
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
      piece('words', 3900, 250, 300, 100, 200, 150, 460, 0.3),
    ],
    city: 5500, rowAt: 8400, rowDur: 700, foldAt: 8000,
  },
  garbage: {
    id: 'garbage', open: 9600,
    pieces: [piece('place', 9600, 220, 200, 80, 140, 100, 320, 0.3), piece('time', 10180, 220, 160, 80, 140, 100, 300, 0.32)],
    city: 10900, rowAt: 11250, rowDur: 520, foldAt: 11500,
  },
  traffic: {
    id: 'traffic', open: 12150,
    pieces: [piece('place', 12150, 120, 40, 40, 60, 30, 180, 0.3), piece('time', 12150, 120, 40, 40, 60, 30, 180, 0.32)],
    city: 12350, rowAt: 12650, rowDur: 300, foldAt: 12800,
  },
}
/** When each report's card arrives from the perch (step 2) and how long it takes to open. */
export const ARRIVE: Record<'garbage' | 'traffic', { at: number; dur: number }> = { garbage: { at: 9200, dur: 400 }, traffic: { at: 11850, dur: 300 } }

/** The bucket each source drops into (a piece from the card, or the city's own things). */
export const TARGET: Record<'place' | 'time' | 'words', BucketId> = { place: 'recent', time: 'time', words: 'now' }

/** The last beat (list 8): the top row's 18 light one after another under a number ticking 1 to 18, then the other two
 *  rows at once (the same), then "18 signals" lands. */
/** When bead i of a pass's row lands in it (beadAt's rise, ended). */
export const landAt = (id: SummitReportId, i: number) => {
  const p = PASSES[id]
  const riseDur = id === 'dark' ? 460 : p.rowDur >= 800 ? 400 : 300
  const riseAt = id === 'dark' ? p.rowAt + i * DARK_STEP : p.rowAt + (i * (p.rowDur - riseDur)) / 17
  return riseAt + riseDur
}
/** The count (list 10): it ticks 1 to 18 as the first row's beads land, so the number is never behind the beads shown;
 *  "signals" writes on as the last lands; the other two rows ring as their own beads land. */
export const COUNT_AT = landAt('dark', 0)
export const COUNT_GAP = DARK_STEP
export const SIGNALS_AT = landAt('dark', 17) + 250
export const STEP1_END = 8000
export const STEP2_END = landAt('traffic', 17) + 700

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
    return { at: land + rush(j, group.length, src === 'place' ? 200 : 120, c.i + 3), from: mouth(c.bucket, passT(pass.id)), dur: 180 }
  }
  const order = CITY_ORDER.indexOf(src)
  const group = cells.filter((q) => q.from === src)
  const j = group.indexOf(c)
  // the dark road's pass is the city's own act: each thing gives its beads in turn, slow enough to follow across
  const dark = pass.id === 'dark'
  const base = pass.city + (dark ? order * 360 : rush(order, 3, 190, 11))
  return { at: base + j * (dark ? 90 : 36), from: CITY_FROM[src as 'calendar' | 'weather' | 'city'], dur: dark ? 600 : 250 }
}

/** Where a pass's bead is at t: dropping into its jar, resting, rising into its row cell. */
export function beadAt(t: number, pass: Pass, c: Cell, cells: Cell[]): BeadAt {
  const sp = spawnOf(pass, c, cells)
  const slot = slotAt(c.bucket, c.k, t)
  const js = jarAt(c.bucket, t).s
  const cell = rowCell(pass.id, c.i)
  const hidden: BeadAt = { x: slot.x, y: slot.y, s: IN_VESSEL * js, o: 0, sx: 1, sy: 1, shown: false, inRow: 0 }
  if (t < sp.at) return hidden
  // rising into the row: by bucket, as a group (Recent first), each bead 400 ms (or 300 for the faster passes)
  // the dark road's row fills one vessel at a time, left to right, each bead on an arc with a small overshoot (list 7)
  const riseDur = pass.id === 'dark' ? 460 : pass.rowDur >= 800 ? 400 : 300
  // a left-to-right wave, column by column, each bead on a short arc out of its vessel (list 8)
  const riseAt = pass.id === 'dark' ? pass.rowAt + c.i * DARK_STEP : pass.rowAt + (c.i * (pass.rowDur - riseDur)) / 17
  const hov = pass.id === 'dark' && c.moved ? HOVER[c.key] : undefined
  const held = hov ? phase(t, sp.at + sp.dur + 120, 420, 'inOut') : 0
  const restAt = hov ? { x: lerp(slot.x, hov.x, held), y: lerp(slot.y, hov.y, held) - 30 * Math.sin(Math.PI * held) } : slot
  const restS = hov ? lerp(IN_VESSEL, 1.35, held) : IN_VESSEL * js
  if (t >= riseAt) {
    const p = c01((t - riseAt) / riseDur)
    const u = pass.id === 'dark' ? 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2 : 1 - (1 - p) ** 3
    const pt = arcPt(restAt, cell, u, pass.id === 'dark' ? 0.22 : 0.12)
    const s = lerp(restS, COL_BEAD * ROW.s, u)
    return { x: pt.x, y: pt.y, s, o: 1, sx: 1, sy: 1, shown: true, inRow: u }
  }
  if (held > 0) return { x: restAt.x, y: restAt.y, s: restS, o: 1, sx: 1, sy: 1, shown: true, inRow: 0 }
  const p = c01((t - sp.at) / sp.dur)
  if (p < 1) {
    const mo = mouth(c.bucket, passT(pass.id))
    const local = sp.from.x === mo.x && sp.from.y === mo.y
    const pt = local ? { x: lerp(sp.from.x, slot.x, p), y: lerp(sp.from.y, slot.y, fall(p)) } : arcPt(sp.from, slot, fall(p), 0.22)
    const st = 1 + 0.12 * Math.sin(Math.PI * p) // stretched at top speed
    return { x: pt.x, y: pt.y, s: IN_VESSEL * js, o: c01(p * 4), sx: 1 / Math.sqrt(st), sy: st, shown: true, inRow: 0 }
  }
  // landed: squash 60, rebound 80, rest by 220
  const dt = t - (sp.at + sp.dur)
  let sy = 1
  if (dt < 60) sy = lerp(1, 0.84, dt / 60)
  else if (dt < 140) sy = lerp(0.84, 1.05, (dt - 60) / 80)
  else if (dt < 220) sy = lerp(1.05, 1, (dt - 140) / 80)
  return { x: slot.x, y: slot.y, s: IN_VESSEL * js, o: 1, sx: 1 / sy, sy, shown: true, inRow: 0 }
}


// ---------------------------------------------------------------- the camera: one subject at a time, about half the frame

type Ease = 'inOut' | 'out' | 'in' | 'smooth' | 'soft' | 'linear'
export interface Shot { at: number; x: number; y: number; zoom: number; ease?: Ease }
/** Step 1: close on the card; down with the place to the first vessels; across with the words to the city's window;
 *  back to all five for the hold. Step 2: in on the rows as they form, a slow push for the hold. */
export const SHOTS: Shot[] = [
  { at: 0, x: 600, y: 262, zoom: 1.9 },
  { at: 600, x: 600, y: 262, zoom: 1.9 },
  { at: 2600, x: 820, y: 450, zoom: 1.06, ease: 'inOut' },
  { at: 8300, x: 820, y: 450, zoom: 1.06 },
  // step 2: one eased move out to the whole room, the right arch inside the frame; no sideways slide after it
  { at: 9500, x: 800, y: 450, zoom: 1, ease: 'inOut' },
]
/** A scene point as the stage sees it through a shot (the stage's centre is the safe area's, 800 by 450). */
export const onStage = (p: { x: number; y: number; s: number }, sh: Shot) =>
  ({ x: 800 + (p.x - sh.x) * sh.zoom, y: 450 + (p.y - sh.y) * sh.zoom, s: p.s * sh.zoom })
