// Beat 4, step 1, "One tree" (8 s): the step's action as times (beat ms) and what each thing does between them.
// The timeline in words is docs/loop2/lanes/S3.md. A picture of t only.
import type { Shot } from '../../kit'
import { phase, track } from '../../kit'
import { INFLOW, LEAVES, NODES, ROOT, at } from './tree'

export const S1 = {
  start: 0,
  end: 8000,
  /** The storyboard's moments: the rows on their way along the floor; the root asks its question; the crown lit. */
  keys: [1200, 2700, 4600, 8000],
  figureAt: 6000,
}

/** Each level's limbs grow over [start, dur] (level of the node they lead to; 1 is the trunk up to the root's fork). */
const LEVEL: [number, number][] = [
  [0, 0],
  [1850, 450], // the trunk
  [2950, 520], // the root's split: the stream parts, most of it to "No"
  [3600, 420],
  [4200, 330],
  [4560, 270],
  [4880, 230],
]
/** The inflow: the rows' stream along the floor from the sheet to the trunk's foot; the camera rides its front. */
const INFLOW_AT: [number, number] = [380, 1470]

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
const ON_MAIN = new Set(MAIN)
export const onMain = (id: number) => id < 0 || ON_MAIN.has(id)

/** The questions on that way (levels 1 to 3), each asked when its fork has formed: large while asked, then small. */
export const ASKED: { id: number; at: number; until: number }[] = (() => {
  const times = [2350, 3550, 4300]
  const qs = MAIN.filter((id) => (NODES.get(id)?.level ?? 9) <= 3)
  return qs.map((id, i) => ({ id, at: times[i] ?? 5000, until: times[i + 1] ?? 5300 }))
})()

/** How far the limb leading to `id` has grown (the inflow along the floor is -2). */
export function grow1(t: number, id: number): number {
  if (id === -2) return phase(t, INFLOW_AT[0], INFLOW_AT[1], 'inOut')
  const [s, d] = LEVEL[levelOf(id)] ?? [5000, 200]
  return phase(t, s, d, 'out')
}

/** A question's presence (0..1) and its size (1 large while asked, 0 small after). */
export function question1(t: number, id: number): { k: number; big: number } {
  const a = ASKED.find((q) => q.id === id)
  if (!a) return { k: 0, big: 0 }
  return { k: phase(t, a.at, 360, 'out'), big: 1 - phase(t, a.until, 450, 'inOut') }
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
  if (id === HOT?.id) return phase(t, 5450, 700, 'out')
  const [s, d] = LEVEL[levelOf(id)] ?? [5000, 200]
  return phase(t, s + d, 420, 'out')
}

/** The stream's light, and the beads in it. */
export const stream1 = (t: number) => phase(t, 400, 500, 'out')
export const beads1 = (t: number) => phase(t, 350, 400, 'out')

/** The root's queue: the rows line up under the fork while the question is asked (2,250 to 2,900), the gate opens with
 *  the split (2,950), and the stream's own beads stay on the floor until the line has gone up (3,450). */
export const queue1 = (t: number) => ({ fill: phase(t, 2250, 650, 'out'), release: t - 2950, k: 1, holding: t > 1900 && t < 3450 })

/** The history rows that leave the sheet first, one by one (the first at once, the rest in a rush). */
export const LEAVING = [300, 420, 510, 580, 640, 690, 730]

/**
 * The camera's one idea: it starts where beat 3 left it (on the sheet), travels with the rows' front along the floor to
 * the trunk, rises with the trunk to the root's question, and lands on the whole crown (an ease out: it arrives, it does
 * not stop dead).
 */
const R = ROOT ?? { x: 800, y: 640 }
export const SHOTS1: Shot[] = (() => {
  const out: Shot[] = [
    { at: 0, x: -800, y: 470, zoom: 1.05 },
    { at: INFLOW_AT[0], x: -800, y: 470, zoom: 1.05 },
  ]
  // Ride the front: its place along the inflow, sampled; the zoom opens a little on the way and closes on arrival.
  const N = 8
  for (let i = 1; i <= N; i++) {
    const tt = INFLOW_AT[0] + (INFLOW_AT[1] * i) / N
    const g = phase(tt, INFLOW_AT[0], INFLOW_AT[1], 'inOut')
    const [fx] = at(INFLOW, INFLOW.length * g)
    const u = i / N
    // The camera leads the front a little (it looks where the rows are going), and lets the sheet go gently at first.
    const x = -800 + (Math.min(fx + 220 * Math.sin(Math.PI * u), R.x + 90) + 800) * (1 - Math.pow(1 - u, 3))
    out.push({ at: Math.round(tt), x, y: 470 + 110 * u, zoom: 1.05 - 0.2 * Math.sin(Math.PI * u), ease: 'linear' })
  }
  out.push({ at: 2450, x: R.x + 90, y: 600, zoom: 1.1, ease: 'inOut' })
  out.push({ at: 3200, x: R.x + 20, y: 590, zoom: 1.1, ease: 'inOut' })
  // Up the main way with each question as it is asked, then back to the whole crown.
  out.push({ at: 3800, x: 720, y: 530, zoom: 1.06, ease: 'inOut' })
  out.push({ at: 4550, x: 560, y: 470, zoom: 1.03, ease: 'inOut' })
  out.push({ at: 6000, x: 800, y: 452, zoom: 1, ease: 'out' })
  return out
})()
