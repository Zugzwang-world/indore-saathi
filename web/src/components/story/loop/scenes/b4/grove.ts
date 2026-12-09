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

/** Step 2: where the one tree steps back to, and the slots of the trees that grow after it, nearest first. */
export const STEP_BACK: Slot = { x: 360, y: 742, s: 0.42 }

const N_SAN = figs.models?.find((m) => m.id === figs.tree?.model)?.trees ?? figs.models?.[0]?.trees ?? 0

/**
 * The garden runs back in rows, seen from above the crowns: a tree's size is in proportion to its feet's distance below
 * the horizon (HORIZON), as one camera sees a level floor, so the field reads as depth and not as a band. Row 1 starts
 * right of the one tree; far rows narrow towards the vanishing point. Seeded jitter, so no row is a ruler line.
 */
const HORIZON = 300
export const FIELD: Slot[] = (() => {
  const out: Slot[] = [STEP_BACK]
  const k = STEP_BACK.s / (STEP_BACK.y - HORIZON)
  let row = 0
  while (out.length < N_SAN && row < 40) {
    row++
    const y = HORIZON + (STEP_BACK.y - HORIZON) * Math.pow(0.8, row)
    const s = k * (y - HORIZON)
    const half = 720 * (0.5 + 0.5 * (y - HORIZON) / (STEP_BACK.y - HORIZON))
    const x0 = row === 1 ? 700 : 820 - half
    const x1 = 820 + half
    const n = Math.max(1, Math.round((x1 - x0) / (1150 * s * 0.74)))
    for (let i = 0; i < n && out.length < N_SAN; i++) {
      const j = (hash(row, i + 11) % 1000) / 1000 - 0.5
      const jy = (hash(i + 5, row) % 1000) / 1000 - 0.5
      const yy = y + jy * (y - HORIZON) * 0.08
      out.push({ x: x0 + (i + 0.5) * ((x1 - x0) / n) + j * 1150 * s * 0.25, y: yy, s: k * (yy - HORIZON) })
    }
  }
  return out
})()

export type ModelKind = 'demand' | 'ttf' | 'doubt'
export interface Patch {
  id: string
  kind: ModelKind
  agent: AgentId | null
  trees: number
  /** The patch's middle on the floor, and its scale (the back row is smaller). */
  x: number
  y: number
  s: number
  /** Each tree's place in the patch, relative to its middle, at s 1. */
  pts: [number, number][]
  /** Its order of arrival in step 3 (0 the Sanitation model, already there). */
  order: number
}

/** A patch's density: one tree to every (3.8 units)^2 of the spiral's circle, the same for every patch. */
const DENSITY = 3.8

/** A patch's tree places: a sunflower spiral squashed to the floor, so its area is in proportion to its count. */
function spiral(n: number): [number, number][] {
  const out: [number, number][] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const r = DENSITY * Math.sqrt(i + 0.5)
    const a = i * golden
    out.push([Math.cos(a) * r, Math.sin(a) * r * 0.42])
  }
  // Nearer trees are drawn last.
  return out.sort((a, b) => a[1] - b[1])
}

const MODELS = figs.models ?? []
const ORDER_AGENT = MODELS.filter((m) => m.kind === 'demand').map((m) => m.agent)

/** The seventeen, in three groups: eight "How many reports tonight?" in front, eight "How long to fix?" behind them,
 *  and "Is this report real?" set apart on the right. */
export const PATCHES: Patch[] = (() => {
  const out: Patch[] = []
  const front = { x0: 150, x1: 1190, y: FLOOR - 6, s: 1 }
  const back = { x0: 230, x1: 1150, y: FLOOR - 170, s: 0.8 }
  MODELS.forEach((m) => {
    if (m.kind === 'doubt') {
      out.push({ id: m.id, kind: m.kind, agent: null, trees: m.trees, x: 1420, y: FLOOR - 64, s: 0.92, pts: spiral(m.trees), order: 0 })
      return
    }
    const row = m.kind === 'demand' ? front : back
    const i = Math.max(0, ORDER_AGENT.indexOf(m.agent))
    const x = row.x0 + (i + 0.5) * ((row.x1 - row.x0) / 8)
    out.push({ id: m.id, kind: m.kind, agent: m.agent, trees: m.trees, x, y: row.y, s: row.s, pts: spiral(m.trees), order: 0 })
  })
  // Arrival: the Sanitation model first (it is the grove we watched grow), then the rest of the front row, then the back
  // row, then the one set apart, last.
  const rank = (p: Patch) => (p.id === figs.tree?.model ? 0 : p.kind === 'demand' ? 1 : p.kind === 'ttf' ? 2 : 3)
  out.sort((a, b) => rank(a) - rank(b) || a.x - b.x)
  out.forEach((p, i) => (p.order = i))
  return out
})()

export const SAN_PATCH = PATCHES.find((p) => p.id === figs.tree?.model) ?? PATCHES[0]

/** Where the lantern of a patch hangs: above its trees. */
export const lanternAt = (p: Patch): { x: number; y: number } => ({ x: p.x, y: p.y - 70 * p.s - Math.sqrt(p.trees) * 1.6 * p.s })

/** The tiny tree a patch is drawn with, about its feet, as path data: a stem and a crown, about 6 by 10 units at s 1. */
export function tiny(x: number, y: number, s = 1): string {
  const f = (v: number) => v.toFixed(1)
  return `M${f(x)} ${f(y)}V${f(y - 4 * s)}M${f(x - 3.2 * s)} ${f(y - 3.6 * s)}L${f(x)} ${f(y - 10.5 * s)}L${f(x + 3.2 * s)} ${f(y - 3.6 * s)}Z`
}
