// Beat 4's one tree (B14 S3): the real first tree of the Sanitation model (figs.tree, 29 nodes), laid out by hand (no
// d3-hierarchy here). It stands upright in the machine's night garden: its root is the trunk at the floor, where the rows
// come in along the channel; each split is a fork; each leaf is a blossom of light at a branch's end. "No" goes left,
// "Yes" right, everywhere. Pure geometry: no clock.
import { figs, type FigNode } from '../../figs'

export const FLOOR = 756
/** The height of each level's fork (level 1 is the root's fork, at the top of the trunk). */
const LEVEL_Y = [0, 640, 520, 400, 305, 228, 162]
/** Leaf slots across the tree, in units. */
const SLOT = 82
/** Width of the stream at share 1 (the trunk), in units. */
export const STREAM_W = 30

export interface TNode extends FigNode {
  x: number
  y: number
  parent?: number
  /** Which side of its parent: the "no" (left) or the "yes" (right) branch. */
  side?: 'no' | 'yes'
}

export interface TEdge {
  from: number
  to: number
  d: string
  /** Sampled points along the path, from the fork to the child, and their running length. */
  pts: [number, number][]
  len: number[]
  length: number
  share: number
}

const RAW = figs.tree?.nodes ?? []

function build() {
  const byId = new Map<number, FigNode>(RAW.map((n) => [n.id, n]))
  const nodes = new Map<number, TNode>()
  let slot = 0
  // In order, "no" (left) first: each leaf takes the next slot; a split sits over the middle of its two children.
  const place = (id: number, parent?: number, side?: 'no' | 'yes'): number => {
    const n = byId.get(id)
    if (!n) return 0
    let x: number
    if (n.leaf !== undefined || n.no === undefined || n.yes === undefined) {
      x = slot++
    } else {
      const a = place(n.no, id, 'no')
      const b = place(n.yes, id, 'yes')
      x = (a + b) / 2
    }
    nodes.set(id, { ...n, x, y: LEVEL_Y[Math.min(6, n.level)] ?? 160, parent, side })
    return x
  }
  if (byId.has(0)) place(0)
  // Centre the crown on the stage (the trunk need not be at the middle: the tree is lopsided, as it is).
  const xs = [...nodes.values()].map((n) => n.x)
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2
  for (const n of nodes.values()) n.x = 800 + (n.x - mid) * SLOT
  return nodes
}

export const NODES = build()
export const ROOT = NODES.get(0)
export const LIST = [...NODES.values()].sort((a, b) => a.id - b.id)
export const LEAVES = LIST.filter((n) => n.leaf !== undefined)
export const SPLITS = LIST.filter((n) => n.leaf === undefined)
/** The largest leaf answer (1 by the file's own scale) and the smallest, for lighting. */
export const LEAF_MAX = Math.max(1e-6, ...LEAVES.map((n) => n.leaf ?? 0))

function sample(x0: number, y0: number, c1: [number, number], c2: [number, number], x1: number, y1: number, n = 24) {
  const pts: [number, number][] = []
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u
    pts.push([
      v * v * v * x0 + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * x1,
      v * v * v * y0 + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * y1,
    ])
  }
  const len = [0]
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  return { pts, len }
}

const f = (v: number) => v.toFixed(1)

/** A branch leaves its fork sideways, then turns up into its child: a tree's limb, not an org chart's elbow. */
function edge(a: TNode, b: TNode): TEdge {
  const dy = b.y - a.y
  const c1: [number, number] = [a.x + (b.x - a.x) * 0.62, a.y + dy * 0.08]
  const c2: [number, number] = [b.x, a.y + dy * 0.5]
  const { pts, len } = sample(a.x, a.y, c1, c2, b.x, b.y)
  return {
    from: a.id, to: b.id, share: b.share ?? 0, pts, len, length: len[len.length - 1],
    d: `M${f(a.x)} ${f(a.y)}C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(b.x)} ${f(b.y)}`,
  }
}

/** The trunk: from the floor up into the root's fork. */
export const TRUNK: TEdge = (() => {
  const r = ROOT ?? ({ x: 800, y: 640 } as TNode)
  const { pts, len } = sample(r.x, FLOOR, [r.x, FLOOR - 30], [r.x, r.y + 30], r.x, r.y, 8)
  return { from: -1, to: 0, share: 1, pts, len, length: len[len.length - 1], d: `M${f(r.x)} ${FLOOR}L${f(r.x)} ${f(r.y)}` }
})()

/** Where the rows come from: the sheet's right edge in the history bay (MachineSet's bay 1, 1,600 units to the left of
 *  the garden), down to the channel on the floor, along it, and into the foot of the trunk. Its id is -2. */
export const SHEET_EDGE = { x: -400, y: 560 }
/** MachineSet's channel of light along the floor (sets/machine.tsx: FLOOR + 60). */
export const CHANNEL_Y = FLOOR + 60
export const INFLOW: TEdge = (() => {
  const r = ROOT ?? ({ x: 800, y: 640 } as TNode)
  // Off the sheet's edge, down into the channel, along it, and up into the foot of the trunk.
  const a = sample(SHEET_EDGE.x, SHEET_EDGE.y, [SHEET_EDGE.x + 110, SHEET_EDGE.y - 20], [SHEET_EDGE.x + 150, CHANNEL_Y], SHEET_EDGE.x + 300, CHANNEL_Y, 12)
  const b = sample(SHEET_EDGE.x + 300, CHANNEL_Y, [SHEET_EDGE.x + 700, CHANNEL_Y], [r.x - 220, CHANNEL_Y], r.x - 70, CHANNEL_Y, 12)
  const c = sample(r.x - 70, CHANNEL_Y, [r.x - 10, CHANNEL_Y], [r.x, CHANNEL_Y - 30], r.x, FLOOR, 8)
  const pts = [...a.pts, ...b.pts.slice(1), ...c.pts.slice(1)]
  const len = [0]
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const d = `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}`
  return { from: -3, to: -2, share: 1, pts, len, length: len[len.length - 1], d }
})()

export const EDGES: TEdge[] = LIST.filter((n) => n.parent !== undefined).map((n) => edge(NODES.get(n.parent!)!, n))
export const EDGE_TO = new Map<number, TEdge>(EDGES.map((e) => [e.to, e]))

/** The point at distance s along an edge. */
export function at(e: TEdge, s: number): [number, number] {
  if (s <= 0) return e.pts[0]
  if (s >= e.length) return e.pts[e.pts.length - 1]
  let i = 1
  while (i < e.len.length && e.len[i] < s) i++
  const k = (s - e.len[i - 1]) / Math.max(1e-6, e.len[i] - e.len[i - 1])
  const [x0, y0] = e.pts[i - 1], [x1, y1] = e.pts[i]
  return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k]
}

/**
 * Where a row with the number u (0..1) goes: at each fork it takes "yes" when u falls in the yes side's share of the
 * node's, so rows fall in the tree's true shares. Returns the edges from the trunk to its leaf, and the leaf.
 */
export function pathOf(u: number): { edges: TEdge[]; leaf: TNode; length: number } {
  const edges: TEdge[] = [INFLOW, TRUNK]
  let n = ROOT!
  let v = u
  while (n && n.leaf === undefined && n.yes !== undefined && n.no !== undefined) {
    const yes = NODES.get(n.yes)!, no = NODES.get(n.no)!
    const sy = yes.share ?? 0, sn = no.share ?? 0
    const k = sy + sn > 0 ? sy / (sy + sn) : 0.5
    // "Yes" is the far end of the interval, so the rare busy rows are the ones with u near 1.
    if (v >= 1 - k) {
      v = k > 0 ? (v - (1 - k)) / k : 0
      edges.push(EDGE_TO.get(yes.id)!)
      n = yes
    } else {
      v = 1 - k > 0 ? v / (1 - k) : 0
      edges.push(EDGE_TO.get(no.id)!)
      n = no
    }
  }
  return { edges, leaf: n, length: edges.reduce((a, e) => a + e.length, 0) }
}

/** Which plain question each of the first three levels shows, where its plate sits, and how wide it may run. */
export interface Plate { id: number; q: string; x: number; y: number; w: number; anchor: 'start' | 'middle' | 'end' }

/**
 * The plates for levels 1 to 3, placed by hand against this tree's shape: beside the stem below a fork when the crown
 * above it is crowded, above the fork where the two branches leave room. A threshold on the time slot would be written
 * as its slots (figs `slots`); this tree's only one is at level 4, so it is a small plate with no words.
 */
export function plates(): Plate[] {
  const out: Plate[] = []
  for (const n of SPLITS) {
    if (n.level > 3 || !n.q) continue
    // Left of the stem when the crown is to the left, or when a neighbour's limb rises on the right (the verified share's
    // fork has the "23 in 7 days" fork's leaf rising beside it).
    const crowdedRight = SPLITS.some((m) => m.level === n.level && m.x > n.x && m.x - n.x < 380) || LEAVES.some((m) => m.level === n.level && m.x > n.x && m.x - n.x < 380)
    const side = n.x < 800 || crowdedRight ? 'end' : 'start'
    if (n.level === 1) out.push({ id: n.id, q: n.q, x: n.x + 30, y: n.y + 32, w: 420, anchor: 'start' })
    else out.push({ id: n.id, q: n.q, x: n.x + (side === 'end' ? -34 : 34), y: n.y + 26, w: 330, anchor: side })
  }
  return out
}
