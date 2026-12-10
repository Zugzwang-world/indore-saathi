// Beat 4, step 2, "Each new tree corrects the last" (7 s): the one tree steps back; what it still gets wrong gathers as
// a dark pool at its foot; each new tree grows beside it and drinks from the pool its true share of what is left
// (figs.tree.still_wrong), big sips first, tiny ones later; the pool settles at the file's last value and never runs dry.
import type { Shot } from '../../kit'
import { anticipate, phase } from '../../kit'
import { figs } from '../../figs'
import { FIELD } from './grove'

export const S2 = {
  start: 8000,
  end: 15000,
  keys: [9600, 11000, 13200, 15000],
  figureAt: 14300,
}

/** The true series: what is still wrong after each tree, against the first tree's. */
export const STILL = figs.tree?.still_wrong ?? []
export const N_TREES = Math.max(1, STILL.length || FIELD.length)

/** The one tree stepping back: 0 where it grew, 1 at its place in the grove (a small lean forward first). */
export const back2 = (t: number) => anticipate(t, 8250, 1500, 0.05)

/** The pool: it gathers from the tree's foot, then holds its size (the first tree's error, 1 by the file's scale). */
export const pool2 = (t: number) => phase(t, 9500, 900, 'out')

/**
 * When tree i (0 the one tree) appears. The first four one at a time, each gap shorter than the last (each is its own
 * moment: its sip is large enough to see), then the rest faster and faster, the last of them at G1.
 */
const FIRST = [11000, 11800, 12400, 12900]
// Round 6: after the fifth, the count doubles every D2 ms (5, 10, 20, 40, 80, 160, 199): a ramp, the newest smallest.
const D2 = 260
const T: number[] = (() => {
  const out = [0]
  for (let i = 1; i < N_TREES; i++) {
    if (i <= FIRST.length) { out.push(FIRST[i - 1]); continue }
    out.push(FIRST[FIRST.length - 1] + D2 * Math.log2((i + 1) / (FIRST.length + 1)))
  }
  return out
})()
export const treeAt = (i: number): number => (i <= 0 ? 0 : T[Math.min(i, T.length - 1)])
/** The sip's length: a new tree's drink takes this long, and the pool follows it. */
const SIP = 320
/** How many trees stand at t (1 to N_TREES), fractional while one drinks. */
export function count2(t: number): number {
  if (t < FIRST[0] - SIP) return 1
  let n = 1
  for (let i = 1; i < T.length; i++) {
    if (t < T[i] - SIP) break
    n += phase(t, T[i] - SIP, SIP, 'inOut')
  }
  return n
}
/** What is still wrong at t: the series at the trees standing, between two trees eased along the sip. */
export function still2(t: number): number {
  if (!STILL.length) return 1
  const n = count2(t)
  const i = Math.min(STILL.length - 1, Math.floor(n) - 1)
  const j = Math.min(STILL.length - 1, i + 1)
  const k = n - Math.floor(n)
  return STILL[i] + (STILL[j] - STILL[i]) * k
}
/** A tree's sip: the drop it makes, as a share of the first tree's error. */
export const drop = (i: number) => (i <= 0 || i >= STILL.length ? 0 : STILL[i - 1] - STILL[i])

/**
 * "Still wrong" as a thing you can see (list 3): the rows the first tree still gets wrong, PILE_N hot beads heaped in
 * the pit. Each new tree reaches in and lifts out its true share (figs.tree.still_wrong), the top of the heap first, so
 * the beads left are always round(PILE_N x still_wrong): 100, 95, 91, ... 58 at the hold.
 */
export const PILE_N = 100
const leftAfter = (i: number) => Math.round(PILE_N * (STILL.length ? STILL[Math.min(i, STILL.length - 1)] : 1))
/** The heap: rows of 16, 15, ... 9 from the floor up (100 in all), each row's beads from its middle out; offsets from
 *  the pit's centre. Bead b is counted from the top, so the top row is taken first and the heap stays a heap. */
const ROWS = [16, 15, 14, 13, 12, 11, 10, 9]
export const PILE: { x: number; y: number; row: number }[] = (() => {
  const out: { x: number; y: number; row: number }[] = []
  for (let k = ROWS.length - 1; k >= 0; k--) {
    const n = ROWS[k]
    const order = Array.from({ length: n }, (_, m) => m).sort((a, b) => Math.abs(a - (n - 1) / 2) - Math.abs(b - (n - 1) / 2))
    for (const m of order) out.push({ x: (m - (n - 1) / 2) * 22, y: -k * 18, row: k })
  }
  return out
})()
/** Which tree lifts bead b out (-1: it stays, still wrong at the end), its place among that tree's beads, and how many. */
export const TAKER: { tree: number; m: number; c: number }[] = PILE.map((_, b) => {
  for (let i = 1; i < N_TREES; i++) {
    if (b < PILE_N - leftAfter(i)) {
      const first = PILE_N - leftAfter(i - 1)
      return { tree: i, m: b - first, c: Math.max(1, leftAfter(i - 1) - leftAfter(i)) }
    }
  }
  return { tree: -1, m: 0, c: 1 }
})
/** Bead b's flight from the heap to its tree's foot (0 on the heap, 1 arrived), within its tree's sip. */
export function lift2(t: number, b: number): number {
  const k = TAKER[b]
  if (!k || k.tree < 0) return 0
  const at = treeAt(k.tree) - SIP + (k.c > 1 ? (k.m / (k.c - 1)) * SIP * 0.7 : 0)
  return phase(t, at, 440, 'inOut')
}
/** The heap gathers in the pit row by row from the floor up, as the pit opens. */
/** Bead b falls from one of the first tree's leaves into its place in the heap (list 4: the heap is that tree's
 *  mistakes, dropping off it, the floor of the heap first); 0 on the leaf, 1 in place. */
// List 9: one by one, on arcs, over a second, so the heap builds in front of the viewer.
export const fall2 = (t: number, b: number) => phase(t, 9400 + (PILE_N - 1 - b) * 10, 480, "in")
/** List 6: before it falls, a wrong guess turns orange where it lies, at its own leaf (not out of the whole canopy). */
export const warm2 = (t: number, b: number) => phase(t, 8300 + (PILE_N - 1 - b) * 5, 350, "out")
export const heap2 = (t: number, b: number) => (fall2(t, b) > 0 ? 1 : 0)
/** How many beads are left on the heap at t. */
export const left2 = (t: number) => PILE.reduce((a, _, b) => a + (lift2(t, b) > 0 ? 0 : 1), 0)

/** "Each new tree corrects the last", once, as the second tree drinks; "Still wrong" with the pool. */
export const label2 = (t: number) => phase(t, 10150, 420, 'out')
export const wrongLabel2 = (t: number) => phase(t, 10700, 400, 'out')

/** The camera's one idea: down to the floor with the stepping tree, so the grove stands over its pool. */
export const SHOTS2: Shot[] = [
  { at: 8000, x: 790, y: 402, zoom: 0.97 },
  { at: 8700, x: 800, y: 406, zoom: 1.015, ease: 'inOut' },
  { at: 9800, x: 798, y: 631, zoom: 1.53, ease: 'inOut' },
  { at: 13200, x: 798, y: 631, zoom: 1.53, ease: 'inOut' },
]
