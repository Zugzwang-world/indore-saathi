// Beat 4's grove and its seventeen (B14 S3): where every tree stands. Step 2: the Sanitation model's trees, one by one,
// in a garden that runs back from the one tree (each slot a place on the floor and a size, nearer is larger). Step 3:
// the same trees gather into their model's patch, and the other sixteen models' patches grow beside it, each with its
// true number of trees (figs.models[].trees), in three groups as the brief names them. Pure geometry: no clock.
import type { AgentId } from '../../../../../../shared/types'
import { figs } from '../../figs'
import { hash } from '../../kit'
import { FLOOR } from './tree'

export interface Slot { x: number; y: number; s: number }

/** The one tree's own size, at s 1: about 1,150 wide and 620 tall, feet at FLOOR. A grove tree is drawn about its feet. */
export const TREE_FOOT = { x: 800, y: FLOOR }

/** Step 2: where the one tree steps back to (the front row's middle), and the trees after it, nearest first. */
export const STEP_BACK: Slot = { x: 800, y: 812, s: 0.5 }

const N_SAN = figs.models?.find((m) => m.id === figs.tree?.model)?.trees ?? figs.models?.[0]?.trees ?? 0

/**
 * The grove stands on the arcade's floor (until SETS's garden floor recedes): ten rows from the front (feet at 806,
 * half size) back to the wall (feet near 758, a fifth), sizes in proportion to the feet's distance below one horizon,
 * as one camera sees a level floor. Each row fills from the middle outwards; seeded jitter, so no row is a ruler line.
 */
/** A grove tree is the one tree drawn narrower (its crown 0.62 as wide), so a bed of them reads as trees, not a carpet. */
export const NARROW = 0.62
const BACK = { y: 758, s: 0.084 }
const PER = (STEP_BACK.s - BACK.s) / (STEP_BACK.y - BACK.y)
const HORIZON = STEP_BACK.y - STEP_BACK.s / PER
const X0 = 70, X1 = 1530
export const FIELD: Slot[] = (() => {
  const out: Slot[] = [STEP_BACK]
  for (let row = 0; row < 16 && out.length < N_SAN; row++) {
    const s = STEP_BACK.s * Math.pow(0.82, row)
    const y = HORIZON + s / PER
    const gap = 1150 * s * NARROW * 0.36
    const n = Math.floor((X1 - X0) / gap)
    // From the middle outwards: 0, +1, -1, +2, -2, ...
    const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(a - (n - 1) / 2) - Math.abs(b - (n - 1) / 2))
    for (const i of order) {
      if (out.length >= N_SAN) break
      const x = X0 + (i + 0.5) * ((X1 - X0) / n) + (((hash(row, i + 11) % 1000) / 1000) - 0.5) * gap * 0.5
      if (row === 0 && Math.abs(x - STEP_BACK.x) < gap * 0.6) continue
      const yy = y + (((hash(i + 5, row) % 1000) / 1000) - 0.5) * 3
      out.push({ x, y: yy, s: PER * (yy - HORIZON) })
    }
  }
  return out
})()

export type ModelKind = 'demand' | 'ttf' | 'doubt'
/** One of the seventeen: one tree, sized by its model's true tree count, standing in its bed, its lantern at its foot. */
export interface Patch {
  id: string
  kind: ModelKind
  agent: AgentId | null
  trees: number
  /** The tree's feet on the floor, and its scale (the tree of 264 trees is the largest; back rows smaller by depth). */
  x: number
  y: number
  s: number
  /** Its order of arrival in step 3 (0 the Sanitation model, the grove we watched grow). */
  order: number
}

const MODELS = figs.models ?? []
const ORDER_AGENT = MODELS.filter((m) => m.kind === 'demand').map((m) => m.agent)
const MOST = Math.max(1, ...MODELS.map((m) => m.trees))

/** A tree's size for its count: its area in proportion to the count (s by the square root), the smallest still a tree. */
export const sizeFor = (trees: number) => 0.1 + 0.3 * Math.sqrt(trees / MOST)

/**
 * The garden of seventeen (the colour script's panel 9): three beds on the floor. "How many reports tonight?", eight,
 * on the left, two rows of four running back; "How long to fix?", eight, on the right, the same; "Is this report
 * real?" set apart, in front, between them. Depth as in step 2: the back row stands nearer the wall and smaller.
 */
export const BED = {
  demand: { x0: 175, x1: 705 },
  ttf: { x0: 945, x1: 1475 },
  rows: [{ y: 846, d: 1 }, { y: 766, d: 0.78 }],
  doubt: { x: 826, y: 884 },
}
export const PATCHES: Patch[] = (() => {
  const out: Patch[] = []
  MODELS.forEach((m) => {
    if (m.kind === 'doubt') {
      out.push({ id: m.id, kind: m.kind, agent: null, trees: m.trees, x: BED.doubt.x, y: BED.doubt.y, s: sizeFor(m.trees) * 1.1, order: 0 })
      return
    }
    const bed = m.kind === 'demand' ? BED.demand : BED.ttf
    const i = Math.max(0, ORDER_AGENT.indexOf(m.agent))
    const row = BED.rows[i < 4 ? 0 : 1]
    const col = i % 4
    const w = (bed.x1 - bed.x0) / 4
    // The back row sits between the front row's trees.
    const x = bed.x0 + (col + 0.5) * w + (i < 4 ? 0 : w * 0.5 - w * 0.25)
    out.push({ id: m.id, kind: m.kind, agent: m.agent, trees: m.trees, x, y: row.y, s: sizeFor(m.trees) * row.d, order: 0 })
  })
  // Arrival: the Sanitation model first (it is the grove we watched grow), then its bed, then the other bed, then the
  // one set apart, last.
  const rank = (p: Patch) => (p.id === figs.tree?.model ? 0 : p.kind === 'demand' ? 1 : p.kind === 'ttf' ? 2 : 3)
  out.sort((a, b) => rank(a) - rank(b) || b.y - a.y || a.x - b.x)
  out.forEach((p, i) => (p.order = i))
  return out
})()

export const SAN_PATCH = PATCHES.find((p) => p.id === figs.tree?.model) ?? PATCHES[0]

/** Where a model's lantern hangs: in the middle of its tree's crown (the crown's middle is 146 left of the foot and 300
 *  above it in the one tree's own drawing), so a model reads as one thing, its trees and its light. */
// Each row's lanterns hang at one height (a row of lights, as the colour script draws them), in their crowns.
export const lanternAt = (p: Patch): { x: number; y: number } => ({
  x: p.x - 146 * p.s * NARROW,
  y: p.y - 300 * 0.27 * (p.kind === 'doubt' ? 1 : p.y > 800 ? 1 : 0.78) - (p.y > 800 ? 0 : 12),
})
