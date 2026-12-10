// Beat 4, step 1, "One tree" (8 s): the step's action as times (beat ms) and what each thing does between them.
// The timeline in words is docs/loop2/lanes/S3.md. A picture of t only.
import type { Shot } from '../../kit'
import { phase, track } from '../../kit'
import { SHEET_BOX } from '../../sets'
import { B3_LAST_SHOT } from '../b3/geom'
import { LEDGER, rowY } from '../b3/ledger'
import { INFLOW, LEAVES, NODES, ROOT, SHEET_EDGE, TRUNK, at } from './tree'

export const S1 = {
  start: 0,
  end: 8000,
  /** The storyboard's moments: one row shown as a row; the root asks its question; the crown filling; the hold. */
  keys: [700, 3200, 5100, 8000],
  figureAt: 6400,
}

/** The history bay sits one bay to the left of the grove's: beat 3's world, moved. */
export const HX = -1600

/**
 * One row, shown as a row once (the stranger read the sheet as a grid of dots): the history row just above tonight's
 * three is lifted out of the sheet and drawn large (0 to 420), held, its eighteen signals gather into one bead (720 to
 * 1,000), and that bead is the stream's front from the sheet to the tree. The other rows follow it.
 */
// List 8: the ledger's columns (b3/ledger): its eighteen beads span 450 to 1,130, so a RowStrip of scale LS centred at LX
// lies on them; the lifted row is the history row just above tonight's three (the ledger's sixth, j 5).
// (Lead, 03:40: 3.2's ledger moved its columns; these follow LEDGER, so they track it. A RowStrip's 18 beads span 558
// at scale 1, centred 39 left of its x: CAST's cell layout, the same as CELLS in index.tsx.)
export const LS = (17 * LEDGER.dx + 4 * LEDGER.gap) / 558
export const LX = LEDGER.x0 + (17 * LEDGER.dx + 4 * LEDGER.gap) / 2 + 39 * LS
export const ROW = { j: 5, x: HX + LX, y: rowY(5), s: LS, big: 1.45 }
export const row1 = (t: number) => ({
  lift: phase(t, 0, 420, 'inOut'),
  gather: phase(t, 720, 280, 'inOut'),
  /** The rest of the sheet steps back while the row is shown. */
  focus: phase(t, 0, 420, 'inOut') * (1 - phase(t, 950, 450, 'inOut')),
})

/** The bead's way: from the row to the sheet's edge, then the inflow along the floor to the trunk's foot, in one move. */
const L0 = Math.hypot(SHEET_EDGE.x - ROW.x, SHEET_EDGE.y - ROW.y)
const TRAVEL: [number, number] = [1000, 1350]
const front1 = (t: number) => phase(t, TRAVEL[0], TRAVEL[1], 'inOut') * (L0 + INFLOW.length)

/** Everything in the tree runs 500 ms later than the first cut, to make room for the row. */
const D = 500

/** Each level's limbs grow over [start, dur] (level of the node they lead to; 1 is the trunk up to the root's fork). */
const LEVEL: [number, number][] = [
  [0, 0],
  [TRAVEL[0] + TRAVEL[1], 450], // the trunk, as the front arrives (2,350)
  [2950 + D, 520], // the root's split: the stream parts, most of it to "No"
  [3620 + D, 420], // a 150 ms pause at each asked fork while the row "chooses" (list 4)
  [4200 + D, 330],
  [4560 + D, 270],
  [4880 + D, 230],
]

const levelOf = (id: number) => (id === -2 ? 0 : NODES.get(id)?.level ?? 6)

/** The way most rows go: from the root, the larger share at every fork, to a leaf (0, 1, 2, 3, 4, 5 in this tree). */
export const MAIN: number[] = (() => {
  const out: number[] = []
  let n = ROOT
  while (n) {
    out.push(n.id)
    if (n.no === undefined || n.yes === undefined) break
    const a = NODES.get(n.no), b = NODES.get(n.yes)
    n = (a?.share ?? 0) >= (b?.share ?? 0) ? a : b
  }
  return out
})()
/** Round 6: the leaf the row lands on (the main path's end), and the light's move along the path towards it. */
export const LAND = (() => { const n = NODES.get(MAIN[MAIN.length - 1]); return { x: n?.x ?? 800, y: n?.y ?? 300 } })()
export const seek1 = (t: number) => phase(t, 3000 + D, 3200, 'inOut')
const ON_MAIN = new Set(MAIN)
export const onMain = (id: number) => id < 0 || ON_MAIN.has(id)

/** The questions on that way (levels 1 to 3), each asked when its fork has formed: large while asked, then small. */
export const ASKED: { id: number; at: number; until: number }[] = (() => {
  const times = [2350 + D, 3550 + D, 4300 + D]
  const qs = MAIN.filter((id) => (NODES.get(id)?.level ?? 9) <= 3)
  return qs.map((id, i) => ({ id, at: times[i] ?? 5000 + D, until: times[i + 1] ?? 5300 + D }))
})()
/** "No" and "Yes" land with the root's split. */
export const YES_NO_AT = 3150 + D
/** When the row chooses at each asked fork (in the pause before it goes on): its Yes or No lands then (list 4). */
// Round 6: each fork's Yes and No land once its two branches are drawn (never before them).
export const CHOSEN = [LEVEL[2], LEVEL[3], LEVEL[4]].map(([s, d]) => s + d - 40)

/** How far the limb leading to `id` has grown (the inflow along the floor is -2: it runs behind the bead's front). */
export function grow1(t: number, id: number): number {
  if (id === -2) return Math.min(1, Math.max(0, (front1(t) - L0) / INFLOW.length))
  const [s, d] = LEVEL[levelOf(id)] ?? [5000 + D, 200]
  return phase(t, s, d, 'out')
}

/** The row's bead: where it is, and how present (it rides the front, then the trunk's tip, and joins the root's line). */
export function bead1(t: number): { x: number; y: number; k: number } {
  const d = front1(t)
  let p: [number, number]
  if (d < L0) p = [ROW.x + ((SHEET_EDGE.x - ROW.x) * d) / L0, ROW.y + ((SHEET_EDGE.y - ROW.y) * d) / L0]
  else if (t < TRAVEL[0] + TRAVEL[1]) p = at(INFLOW, d - L0)
  else p = at(TRUNK, TRUNK.length * grow1(t, 0))
  return { x: p[0], y: p[1], k: 1 - phase(t, LEVEL[1][0] + LEVEL[1][1] - 40, 260, 'in') }
}

/** A question's presence (0..1) and its size (1 large while asked, 0 small after). */
export function question1(t: number, id: number): { k: number; big: number } {
  const a = ASKED.find((q) => q.id === id)
  if (!a) return { k: 0, big: 0 }
  // List 7: one question at a time; an earlier one goes as the next is asked, and the last stays for the hold.
  if (a === ASKED[ASKED.length - 1]) return { k: phase(t, a.at + (a === ASKED[0] ? 0 : 320), 360, 'out'), big: 1 }
  // List 9: an asked question stays pinned to its fork, shrinking to a small tag as the next is asked.
  return { k: phase(t, a.at + (a === ASKED[0] ? 0 : 320), 360, 'out'), big: 1 - phase(t, a.until, 300, 'inOut') }
}

/** The gate's flash as its question is asked (the main way's forks only): up fast, held, down slow. */
export function ask1(t: number, id: number): number {
  const a = ASKED.find((q) => q.id === id)
  if (!a) return 0
  return track(t, [[a.at - 100, 0], [a.at + 120, 1, 'out'], [a.until - 200, 1], [a.until + 400, 0.2, 'inOut']])
}

/** A blossom's light: on when its limb arrives; the brightest one (the busiest rows, on a festival day) last, and late. */
const HOT = LEAVES.reduce((a, b) => ((b.leaf ?? 0) > (a.leaf ?? 0) ? b : a), LEAVES[0])
export function light1(t: number, id: number): number {
  if (id === HOT?.id) return phase(t, 5800, 600, 'out')
  const [s, d] = LEVEL[levelOf(id)] ?? [5000 + D, 200]
  return phase(t, s + d, 420, 'out')
}

/** The stream's light, and the beads in it, from the moment the row's bead sets off. */
export const stream1 = (t: number) => phase(t, TRAVEL[0], 500, 'out')
/** List 4: after the first row has walked its way, every row pours in behind it (the pour's front, from 5,000), and by
 *  the hold they rest in piles at the leaves they reached. */
export const beads1 = (t: number) => phase(t, 5000, 300, 'out')
export const pour1 = (t: number) => Math.max(0, (t - 5000) / 1000) * 520
export const piles1 = (t: number) => phase(t, 5900, 1100, 'out')

/** The root's queue: the rows line up under the fork while the question is asked (2,750 to 3,400), the gate opens with
 *  the split (3,450), and the stream's own beads stay on the floor until the line has gone up (3,950). */
export const queue1 = (t: number) => ({ fill: phase(t, 2250 + D, 650, 'out'), release: t - (2950 + D), k: 1, holding: t > 1900 + D && t < 3450 + D })

/** The other history rows leave after the row, one by one from the bottom (rows 0 to 5 of the sheet; row 6 is the row). */
export const LEAVING = [1460, 1420, 1370, 1310, 1240, 1150]

/**
 * The camera's one idea: it starts where beat 3 left it (on the sheet), leans in on the row, travels with its bead along
 * the floor to the trunk, rises with the trunk to the root's question, and lands on the whole crown (an ease out: it
 * arrives, it does not stop dead).
 */
const R = ROOT ?? { x: 800, y: 640 }
export const SHOTS1: Shot[] = (() => {
  const out: Shot[] = [
    { at: 0, x: HX + B3_LAST_SHOT.x, y: B3_LAST_SHOT.y, zoom: B3_LAST_SHOT.zoom },
    { at: 700, x: -800, y: 560, zoom: 1, ease: 'inOut' },
    { at: TRAVEL[0], x: -790, y: 562, zoom: 1, ease: 'inOut' },
  ]
  // Ride the front: one move on the bead's own clock, through its middle with the lens opened a little, so the bead
  // stays in the frame's middle from the sheet to the trunk's foot.
  const mid = TRAVEL[0] + TRAVEL[1] / 2
  const m = bead1(mid)
  out.push({ at: Math.round(mid), x: m.x + 80, y: 560, zoom: 0.9, ease: 'in' })
  out.push({ at: TRAVEL[0] + TRAVEL[1], x: R.x + 40, y: 600, zoom: 1.04, ease: 'out' })
  // Up with the trunk to the whole tree, then still while the questions are asked (list 3: lock the camera).
  out.push({ at: LEVEL[1][0] + LEVEL[1][1], x: 790, y: 404, zoom: 0.97, ease: 'inOut' })
  // Round 6: the frame drifts with the path towards the leaf it lands on, so that leaf ends nearer the middle, in the light.
  const LANDED = { x: 790 + (LAND.x - 790) * 0.4, y: 402 + (LAND.y - 402) * 0.12, zoom: 1 }
  out.push({ at: S1.figureAt, ...LANDED, ease: 'inOut' })
  out.push({ at: S1.end - 10, ...LANDED, ease: 'inOut' })
  return out
})()
