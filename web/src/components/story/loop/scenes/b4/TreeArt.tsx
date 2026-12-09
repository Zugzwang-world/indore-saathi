// Beat 4's one tree, drawn (B14 S3) in ART's look (docs/loop2/ART.md): a tree of the models' violet light. Its limbs are
// fine violet lines; inside them the rows run as a stream of pale light as wide as their true share, carried by beads,
// and the stream is the lead (the brightest thing); each fork is a gate; each leaf a blossom whose light is in
// proportion to the tree's answer there (no digits). A picture of what it is given: no clock.
import { memo, type ReactElement } from 'react'
import { BARK, LABEL, LAMP, Label, MODEL, MOON, Marble, SHADOW, STAGE, litEdge, mixLab } from '../../art'
// KIT's perf pass (3996fde): a marble redraws only when its props change.
const StillMarble = memo(Marble)
import { measure } from '../../cast'
import { hash } from '../../kit'
import { figs } from '../../figs'
/** List 6: FIGS's split of each question into its lead and the part that differs between the three. */
const QSPLIT = new Map((figs.tree?.nodes ?? []).map((r) => [r.id, r] as const))
import { EDGE_TO, EDGES, INFLOW, LEAF_MAX, LEAVES, NODES, ROOT, SPLITS, STREAM_W, TRUNK, at, pathOf, type TEdge } from './tree'
import { MAIN } from './s1-one-tree'
/** The lit path's leaf: the one blossom that glows brightest (list 3: the lit path ends in the brightest leaf). */
const LEAD = MAIN[MAIN.length - 1]

/** Beat 4's colours, all from ART's tokens: violet is the models' light only (limbs, forks, blossoms); the history's rows
 *  running through them are cream (amber is only tonight's and what a report changed, and tonight's rows do not enter). */
export const CREAM_BEAD = ['#FFFFFF', LABEL.cream, mixLab(LABEL.cream, MODEL.dim, 0.42)] as const
export const TP = {
  // ART round 4: the bark catches the hanging lantern on its lit side (warm), the "Yes" branches stay near unlit bark;
  // violet only in the marble leaves.
  limb: litEdge(LAMP.warm, BARK.base),
  limbDim: mixLab(BARK.base, STAGE.grove.bg, 0.3),
  limbOff: litEdge(LAMP.warm, BARK.base, 0.22),
  stream: LABEL.cream,
  streamCore: CREAM_BEAD[0],
  blossom: MODEL.glow,
  blossomHot: MODEL.core,
  gate: MODEL.glow,
  word: LABEL.cream,
}

/** How far each branch has grown (0..1), by the id of the node it leads to; the trunk is -1. */
export type Grow = (to: number) => number

/** Leaf light: the halo's area is in proportion to the leaf's answer. */
export const leafK = (v: number) => Math.sqrt(Math.max(0, v) / LEAF_MAX)

/** The limbs and the stream as they have grown. The main way (`main`) is lit; the other limbs are quieter. */
/** A limb's width at a level (ART: a tree is a tree, with thickness): the trunk widest, each level about 0.78 of the last. */
const LIMB_W = (level: number) => 22 * Math.pow(0.78, Math.max(0, level))
const levelOf = (id: number) => (id < 0 ? -1 : NODES.get(id)?.level ?? 1)
/** An edge as a tapered outline from its fork up to g of its length, w0 wide at the fork and w1 at the tip; x squeezed by f. */
export function taper(e: TEdge, g: number, w0: number, w1: number, f: (x: number) => number = (x) => x): string {
  const end = e.length * Math.max(0, Math.min(1, g))
  const P: [number, number][] = []
  for (let i = 0; i < e.pts.length; i++) {
    if (e.len[i] >= end) { P.push(at(e, end)); break }
    P.push(e.pts[i])
  }
  if (P.length < 2) return ''
  const L: string[] = [], R: string[] = []
  for (let i = 0; i < P.length; i++) {
    const [x, y] = P[i]
    const [ax, ay] = P[Math.max(0, i - 1)], [bx, by] = P[Math.min(P.length - 1, i + 1)]
    const dx = f(bx) - f(ax), dy = by - ay, m = Math.hypot(dx, dy) || 1
    const w = (w0 + (w1 - w0) * (i / (P.length - 1)) * g) / 2
    L.push(`${(f(x) - (dy / m) * w).toFixed(1)} ${(y + (dx / m) * w).toFixed(1)}`)
    R.push(`${(f(x) + (dy / m) * w).toFixed(1)} ${(y - (dx / m) * w).toFixed(1)}`)
  }
  return `M${L.join(' L')} L${R.reverse().join(' L')} Z`
}
/** The limb outline's two widths: from its fork's level to its own. */
const widths = (e: TEdge): [number, number] => {
  const lv = levelOf(e.to)
  return e === TRUNK ? [LIMB_W(-1) * 1.15, LIMB_W(0)] : [LIMB_W(lv - 1), LIMB_W(lv)]
}

/** ART's Branch look in two paths for a whole tree (the frame budget): the lit edge, the bark laid over it a little
 *  towards the key's far side, so the models' violet shows only on the lit side (key from the upper left, 200 degrees). */
const LIT = { x: Math.cos((200 * Math.PI) / 180), y: Math.sin((200 * Math.PI) / 180) }
export function BarkTree({ bark, lit, litOn, w, litColor = TP.limb, onColor = TP.limb, barkColor = BARK.base }: { bark: string; lit: string; litOn?: string; w: number; litColor?: string; onColor?: string; barkColor?: string }) {
  const tf = `translate(${(LIT.x * w).toFixed(2)} ${(LIT.y * w).toFixed(2)})`
  return (
    <g>
      <path d={lit} fill={litColor} transform={tf} />
      {litOn && <path d={litOn} fill={onColor} transform={tf} />}
      <path d={bark} fill={barkColor} />
    </g>
  )
}

function Limbs({ grow, stream, dim, main }: { grow: Grow; stream: number; dim: number; main: (id: number) => boolean }) {
  const all = [TRUNK, ...EDGES]
  let on = '', off = ''
  for (const e of all) {
    const g = grow(e.to)
    if (g <= 0) continue
    const [w0, w1] = widths(e)
    const d = taper(e, g, w0, w1)
    if (main(e.to)) on += d
    else off += d
  }
  return (
    <g>
      <BarkTree bark={on + off} lit={off} litOn={on} w={2.6} litColor={dim > 0.5 ? TP.limbDim : TP.limbOff} onColor={dim > 0.5 ? TP.limbDim : TP.limb} />
      {all.map((e) => {
        const g = grow(e.to)
        if (g <= 0) return null
        const off = e.length * (1 - g)
        const w = e.share * STREAM_W
        const dash = `${e.length.toFixed(1)} ${(e.length + 4).toFixed(1)}`
        return (
          <g key={e.to}>
            {w > 0.35 && stream > 0 && (
              <path d={e.d} fill="none" stroke={TP.stream} strokeWidth={Math.max(0.8, w).toFixed(2)} strokeLinecap="round"
                strokeDasharray={dash} strokeDashoffset={off.toFixed(1)} opacity={(0.3 + 0.5 * Math.min(1, e.share * 2)) * stream} />
            )}
          </g>
        )
      })}
    </g>
  )
}

/** The stream again, for the light layer (KIT's Lights): the wide limbs' ribbons, blurred and laid over. */
export function StreamLights({ grow, k }: { grow: Grow; k: number }) {
  if (k <= 0) return null
  return (
    <g>
      {[TRUNK, ...EDGES].filter((e) => e.share > 0.05).map((e) => {
        const g = grow(e.to)
        if (g <= 0) return null
        return <path key={e.to} d={e.d} fill="none" stroke={TP.streamCore} strokeWidth={Math.max(2, e.share * STREAM_W * 0.7).toFixed(2)} strokeLinecap="round"
          strokeDasharray={`${e.length.toFixed(1)} ${(e.length + 4).toFixed(1)}`} strokeDashoffset={(e.length * (1 - g)).toFixed(1)} opacity={0.5 * k * Math.min(1, e.share * 1.5)} />
      })}
    </g>
  )
}

/** The rows in the stream: bead i enters the trunk at i / RATE s on the flow clock and climbs at SPEED; its path is drawn
 * from its own seeded number, so beads fall in the tree's true shares. A bead shows only where its limb has grown. */
const RATE = 24
const SPEED = 520
const PATHS = new Map<number, ReturnType<typeof pathOf>>()
function beadPath(i: number) {
  let p = PATHS.get(i % 4096)
  if (!p) {
    p = pathOf(hash(i % 4096, 404))
    PATHS.set(i % 4096, p)
  }
  return p
}
/** The longest way a bead goes (the inflow, the trunk and the deepest limbs), in seconds at SPEED. */
const LONGEST = Math.max(...LEAVES.map((n) => {
  let len = 0
  let id: number | undefined = n.id
  while (id !== undefined && id >= 0) { len += EDGE_TO.get(id)?.length ?? 0; id = NODES.get(id)?.parent }
  return len
})) + TRUNK.length + INFLOW.length
const SPAN = LONGEST / SPEED + 0.1

/** Where the stream's beads are. `inflowOnly`: only those still on the floor (while the root's queue holds the trunk). */
function Beads({ flow, grow, k, fill, inflowOnly, front = Infinity }: { flow: number; grow: Grow; k: number; fill: string; inflowOnly?: boolean; front?: number }) {
  if (k <= 0) return null
  const now = flow / 1000
  const first = Math.floor((now - SPAN) * RATE)
  const last = Math.floor(now * RATE)
  const out: ReactElement[] = []
  for (let i = Math.max(0, first); i <= last; i++) {
    const p = beadPath(i)
    let s = (now - i / RATE) * SPEED
    if (s > front) continue
    if (s < 0 || s > p.length) continue
    let e: TEdge | undefined
    for (const ed of p.edges) {
      if (s <= ed.length) { e = ed; break }
      s -= ed.length
    }
    if (!e || s > e.length * grow(e.to)) continue
    if (inflowOnly && e !== INFLOW) continue
    const [x, y] = at(e, s)
    const v = leafK(p.leaf.leaf ?? 0)
    out.push(<circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={6.5 + 2 * v} fill={fill} opacity={(0.85 + 0.15 * v) * k} />)
  }
  return <g>{out}</g>
}

/**
 * The root's queue (STUDY move 18: a split is a gate). While the first question is asked, the rows that have come up the
 * trunk line up under the fork, one above the other; when the gate opens they go their ways in the tree's true shares
 * (each its own seeded number), the top one first, the rest following close behind, each riding the growing front.
 * `fill` 0..1: how many have lined up; `release`: ms since the gate opened (negative before).
 */
const QUEUE_N = 11
const QUEUE_GAP = 12.5
// At the root 98.9 % of rows go "No": of eleven, the nearest whole number going "Yes" is none, so their numbers are kept
// under the root's "No" share (x 0.985); below the root each takes its own way in the true shares.
const QUEUE = Array.from({ length: QUEUE_N }, (_, j) => ({ j, p: pathOf(hash(j + 1, 77) * 0.985), s0: INFLOW.length + TRUNK.length - 9 - j * QUEUE_GAP }))
function Queue({ fill, release, grow, k, beadFill }: { fill: number; release: number; grow: Grow; k: number; beadFill: string }) {
  if (k <= 0 || fill <= 0) return null
  const out: ReactElement[] = []
  for (const q of QUEUE) {
    // The first to come up the trunk goes to the top of the line; the rest line up under it.
    const shown = fill * QUEUE_N - q.j
    if (shown <= 0) continue
    // Released: up the fork and on, ever faster for a moment (a gate dropping), the one below 45 ms later.
    const r = Math.max(0, release - q.j * 45) / 1000
    let s = q.s0 + (r > 0 ? SPEED * (r * r * 1.4 + r * 0.55) : 0)
    if (s > q.p.length) continue
    let e: TEdge | undefined
    for (const ed of q.p.edges) {
      if (s <= ed.length) { e = ed; break }
      s -= ed.length
    }
    if (!e) continue
    s = Math.min(s, e.length * grow(e.to))
    const [x, y] = at(e, s)
    const v = leafK(q.p.leaf.leaf ?? 0)
    out.push(<circle key={q.j} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(4.2 + 2 * v) * Math.min(1, shown)} fill={beadFill} opacity={(0.6 + 0.4 * v) * k} />)
  }
  return <g>{out}</g>
}

/** A fork: a small gate of light that flashes while its question is asked; the deeper ones are small knots. */
function Gates({ grow, ask }: { grow: Grow; ask: (id: number) => number }) {
  return (
    <g>
      {SPLITS.map((n) => {
        const g = grow(n.id)
        if (g < 1) return null
        const a = ask(n.id)
        return (
          <g key={n.id}>
            {a > 0 && <circle cx={n.x} cy={n.y} r={10 + 8 * a} fill={TP.gate} opacity={0.4 * a} />}
            <circle cx={n.x} cy={n.y} r={n.level > 3 ? 3.5 : 5.5} fill={a > 0 ? MODEL.core : TP.gate} opacity={0.7 + 0.3 * a} />
          </g>
        )
      })}
    </g>
  )
}

/** The leaves: blossoms whose light is the tree's answer there (never brighter than the stream). */
function Blossoms({ grow, light }: { grow: Grow; light: (id: number) => number }) {
  return (
    <g>
      {LEAVES.map((n) => {
        const g = grow(n.id)
        if (g < 1) return null
        const l = light(n.id)
        const v = leafK(n.leaf ?? 0)
        // ART: leaves are violet marbles; the lit path's leaf the brightest and the only one that throws a glow.
        const lead = n.id === LEAD
        return <StillMarble key={n.id} x={n.x} y={n.y - 6} r={lead ? 14 : 7 + 6 * v} kind="violet" k={lead ? 0.2 + 0.8 * l : 0.15 + 0.55 * l * (0.35 + 0.65 * v)} glow={lead} light={200} />
      })}
    </g>
  )
}

/** The rows that reached each leaf, in a small pile resting in it (list 4: by the hold "every row" has landed), as many
 *  as its true share of the rows (48 in all), the busiest pile in the lit path's leaf; k fills them from the floor up. */
const PILE_ALL = 48
const LEAF_PILES = LEAVES.map((n) => {
  const share = EDGE_TO.get(n.id)?.share ?? 0
  const count = share >= 0.004 ? Math.max(1, Math.round(share * PILE_ALL)) : 0
  const pts: [number, number][] = []
  let w = Math.max(1, Math.ceil((Math.sqrt(8 * count + 1) - 1) / 2)), row = 0
  while (pts.length < count) {
    for (let m = 0; m < w && pts.length < count; m++) pts.push([n.x + (m - (w - 1) / 2) * 10, n.y - 22 - row * 8.5])
    row++
    w = Math.max(1, w - 1)
  }
  return pts
})
export function LeafPiles({ k, fill }: { k: number; fill: string }) {
  const out: ReactElement[] = []
  LEAF_PILES.forEach((pts, j) => {
    const shown = Math.floor(pts.length * Math.min(1, k) + 1e-6)
    for (let i = 0; i < shown; i++) out.push(<circle key={`${j}-${i}`} cx={pts[i][0].toFixed(1)} cy={pts[i][1].toFixed(1)} r={4.6} fill={fill} />)
  })
  return <g>{out}</g>
}

/** The blossoms' cores again, for the light layer (KIT's Lights): drawn at the same places, blurred and laid over. */
export function BlossomLights({ grow, light }: { grow: Grow; light: (id: number) => number }) {
  return (
    <g>
      {LEAVES.map((n) => {
        const l = light(n.id)
        if (grow(n.id) < 1 || l <= 0) return null
        const v = leafK(n.leaf ?? 0)
        return <circle key={n.id} cx={n.x} cy={n.y - 6} r={n.id === LEAD ? 16 : 6 + 12 * v} fill={n.id === LEAD ? TP.blossomHot : TP.blossom} opacity={n.id === LEAD ? l * 0.6 : l * 0.3 * Math.min(0.6, v) * Math.min(0.6, v)} />
      })}
    </g>
  )
}

/**
 * The questions on the main way, in plain words, in ART's one label style (no box): each beside its fork, large (44)
 * while it is asked, then small (30) once the next is asked, so the hold shows only the way's questions. The root's
 * sits to its right, below the "Yes" limb; the others to their left, below the limb they came up.
 */
const BIG = LABEL.size.big
const SMALL = LABEL.min
const Q_SIZE = 42
const WRAP_W = 620
function wrap(q: string): string[] {
  const out: string[] = []
  let line = ''
  for (const word of q.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (line && measure(next, BIG, 800) > WRAP_W) {
      out.push(line)
      line = word
    } else line = next
  }
  if (line) out.push(line)
  return out
}
/**
 * The model's own words, kept, over two lines with the key words first while asked (once passed, only its window stays, a short dim tag): what is counted ("More than 9 reports here") on
 * the first, the window ("in the last 7 days?") on the second, smaller. Breaks after "here", else before the first
 * "in", "at", "on" or "over"; a question with neither wraps by width.
 */
function twoLines(q: string): string[] {
  const here = q.indexOf(' here ')
  if (here > 0) return [q.slice(0, here + 5), q.slice(here + 6)]
  const m = / (in|at|on|over) /.exec(q)
  if (m && m.index > 0) return [q.slice(0, m.index), q.slice(m.index + 1)]
  return wrap(q)
}
export function Questions({ ids, q }: { ids: number[]; q: (id: number) => { k: number; big: number } }) {
  return (
    <g>
      {ids.map((id) => {
        const n = NODES.get(id)
        const { k, big } = q(id)
        if (!n || !n.q || k <= 0) return null
        const root = id === ROOT?.id
        const ax = root ? n.x + 36 : n.x - 90
        const ay = root ? n.y + 56 : n.y + 50
        // Pinned (list 4): a fixed size and place beside its node, never sliding or resizing; only the one being asked is
        // at full strength, the passed ones dimmer, all three back at the hold. About 1.3 times the old size (the root's
        // line must still fit inside the frame on the right).
        // List 6: only the question being asked is bright; the part that differs between the three (FIGS's q_diff) is the
        // large line, the shared lead small above it; a passed question shrinks to the floor size and dims.
        const split = QSPLIT.get(id)
        const s2 = Math.round(Q_SIZE * (0.6 + 0.4 * big) * (root ? 0.95 : 1))
        const s1 = Math.max(30, Math.round(s2 * 0.78))
        const [l1, ...rest] = split?.q_lead && split.q_diff ? [split.q_lead, split.q_diff] : twoLines(n.q)
        const o = k * (0.42 + 0.58 * big)
        // The gate's rail (list 7): every word stays right of the story rail and inside the frame at all sizes; in 4.1's
        // camera the safe world is about x 40 to 1580, so a line that would cross it is moved in (by its widest size).
        const s2m = Math.round(Q_SIZE * (root ? 0.95 : 1)), s1m = Math.max(30, Math.round(s2m * 0.78))
        const wm = Math.max(measure(l1, s1m, 800), measure(rest.join(' '), s2m, 800))
        const qx = root ? Math.min(ax, 1580 - wm) : Math.max(ax, 100 + wm)
        const qy = ay + (qx > ax + 1 ? 104 : 0)
        // List 9: each question pinned to its own fork by a short leader (ART's Label leader), kept as it shrinks to a tag.
        return (
          <g key={id} transform={`translate(${qx.toFixed(1)} ${qy})`}>
            <Label x={0} y={0} text={l1} size={s1} anchor={root ? "start" : "end"} o={o * 0.8 * big} long to={Math.abs(qx - ax) < 1 ? [n.x - qx, n.y - qy + 8] : undefined} />
            {rest.length > 0 && <Label x={0} y={s1 * 0.6 + s2 * 0.92} text={rest.join(" ")} size={s2} anchor={root ? "start" : "end"} o={o * big} long />}
          </g>
        )
      })}
    </g>
  )
}

/** "No" and "Yes", once, on the root's two branches (they come with the root's split). */
/** "No" and "Yes" on each asked fork as the row chooses there (list 4): the taken side twice the size, the other small
 *  and dim; the latest choice full, the earlier ones a little dimmer. Pinned: they never move. */
export function YesNo({ ids, k, say }: { ids: number[]; k: (j: number) => number; say: (key: string) => string }) {
  return (
    <g>
      {ids.map((id, j) => {
        const n = NODES.get(id)
        const kk = k(j)
        if (!n || kk <= 0 || n.no === undefined || n.yes === undefined) return null
        const next = j + 1 < ids.length ? k(j + 1) : 0
        const o = kk * (1 - 0.35 * next)
        return (['no', 'yes'] as const).map((side) => {
          const e = EDGE_TO.get(side === 'no' ? n.no! : n.yes!)
          if (!e) return null
          const taken = MAIN.includes(e.to) // list 5: Yes and No the same size; the side not taken at 60 % (both critics read 2x as Yes being invisible)
          const [x, y] = at(e, e.length * 0.42)
          // List 6: off the stroke, out to its own side of the branch.
          return <Label key={`${id}-${side}`} x={x + (side === 'no' ? 26 : 30)} y={y - 30} text={say(side)} size={Math.round(SMALL * 1.4)} anchor="middle" o={o * (taken ? 1 : 0.6)} />
        })
      })}
    </g>
  )
}

export interface TreeArtProps {
  grow: Grow
  /** The stream's light (0..1). */
  stream: number
  /** The beads' clock (ms) and their strength (0..1). */
  flow: number
  beads: number
  /** How far the pour of rows has come along their ways (units; list 4: the stream pours after the first row's walk). */
  front?: number
  /** How full the piles of rows at the leaves are (0..1). */
  piles?: number
  ask: (id: number) => number
  light: (id: number) => number
  dim?: number
  /** The beads' glossy fill: a gradient id from BeadDefs. */
  beadFill: string
  /** The root's queue: how full (0..1) and ms since its gate opened; while it holds, the stream's beads stay on the floor. */
  queue?: { fill: number; release: number; k: number; holding: boolean }
  /** Whether the limb leading to a node is on the main way (lit as the lead); the others are quieter. */
  main?: (id: number) => boolean
}

export function TreeArt(p: TreeArtProps) {
  return (
    <g>
      <Limbs grow={p.grow} stream={p.stream} dim={p.dim ?? 0} main={p.main ?? (() => true)} />
      <Beads flow={p.flow} grow={p.grow} k={p.beads} fill={p.beadFill} inflowOnly={p.queue?.holding} front={p.front} />
      {p.piles !== undefined && p.piles > 0 && <LeafPiles k={p.piles} fill={p.beadFill} />}
      {p.queue && <Queue fill={p.queue.fill} release={p.queue.release} grow={p.grow} k={p.queue.k} beadFill={p.beadFill} />}
      <Gates grow={p.grow} ask={p.ask} />
      <Blossoms grow={p.grow} light={p.light} />
    </g>
  )
}

/** A bead of light, as in the look's frames: a row of the history in cream glass, with a highlight up and to the left. */
export const BeadDefs = memo(function BeadDefs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={id} cx="0.4" cy="0.38" r="0.62">
        <stop offset="0" stopColor={CREAM_BEAD[0]} />
        <stop offset="0.38" stopColor={CREAM_BEAD[1]} />
        <stop offset="1" stopColor={CREAM_BEAD[2]} />
      </radialGradient>
    </defs>
  )
})

/**
 * The same tree, small and whole, for the grove and the garden: its limbs, its stream and its blossoms, drawn once. A
 * grove tree's crown is narrower than the one tree's (x drawn `narrow` as far from its foot), so a bed of them reads as
 * trees and not a carpet; the blossoms stay round.
 */
const FAR_BARK = mixLab(BARK.base, STAGE.grove.bg, 0.6)
const IVORY = mixLab(LABEL.cream, BARK.base, 0.3)
const FOOT_X = TRUNK.pts[0][0]
const nx = (x: number, k: number) => FOOT_X + (x - FOOT_X) * k
const polyline = (e: TEdge, k: number) => e.pts.map(([x, y], i) => `${i ? 'L' : 'M'}${nx(x, k).toFixed(1)} ${y.toFixed(1)}`).join('')

export const MiniTreeDefs = memo(function MiniTreeDefs({ id, narrow }: { id: string; narrow: number }) {
  const stream = [TRUNK, ...EDGES].filter((e) => e.share > 0.2).map((e) => polyline(e, narrow)).join('')
  const f = (x: number) => nx(x, narrow)
  // List 9 (one tree for the chapter): the grove is copies of 4.1's tree: its own limb widths, its ivory lit path, violet leaves.
  const bark = [TRUNK, ...EDGES].map((e) => { const [w0, w1] = widths(e); return taper(e, 1, w0 * 1.1, w1 * 1.1, f) }).join("")
  return (
    <defs>
      <g id={id}>
        <ellipse cx={FOOT_X} cy={TRUNK.pts[0][1] + 4} rx={120} ry={24} fill={SHADOW} opacity={0.42} />
        {/* ART: a tree is a tree; drawn small, so its limbs are drawn thicker and its lit edge wider to stay a tree. */}
        <BarkTree bark={bark} lit={bark} w={7} />
        <path d={stream} fill="none" stroke={TP.stream} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
        <radialGradient id={`${id}-leaf`} cx="0.38" cy="0.34" r="0.7">
          <stop offset="0" stopColor={MODEL.core} />
          <stop offset="0.45" stopColor={MODEL.glow} />
          <stop offset="1" stopColor={MODEL.deep} />
        </radialGradient>
        {LEAVES.map((n) => {
          const v = leafK(n.leaf ?? 0)
          return <circle key={n.id} cx={nx(n.x, narrow).toFixed(1)} cy={n.y - 6} r={(10 + 8 * v).toFixed(1)} fill={`url(#${id}-leaf)`} opacity={0.7 + 0.3 * v} />
        })}
      </g>
      {/* List 9, after M7 #8: 4.3's seventeen as the same tree lit, ivory limbs and lit violet nodes (the frame's key lifted). */}
      <g id={`${id}-lit`}>
        <ellipse cx={FOOT_X} cy={TRUNK.pts[0][1] + 4} rx={120} ry={24} fill={SHADOW} opacity={0.3} />
        <BarkTree bark={bark} lit={bark} w={7} barkColor={IVORY} litColor={LABEL.cream} />
        <path d={stream} fill="none" stroke={LABEL.cream} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />
        {LEAVES.map((n) => {
          const v = leafK(n.leaf ?? 0)
          return <circle key={n.id} cx={nx(n.x, narrow).toFixed(1)} cy={n.y - 6} r={(15 + 9 * v).toFixed(1)} fill={`url(#${id}-leaf)`} />
        })}
      </g>
      {/* The same tree further back (list 4: rows of depth, darker, never a haze): opaque, its lit edge and leaves dim. */}
      <g id={`${id}-far`}>
        {/* ART round 4: the older rows step back into the dark (bark mixed 0.6 towards the grove's night) with a faint moonlit rim; no violet glow. */}
        <BarkTree bark={bark} lit={bark} w={7} litColor={litEdge(MOON, FAR_BARK, 0.28)} barkColor={FAR_BARK} />
        {/* All its leaves as one path (the frame budget: about 150 of these stand at once). */}
        <path d={LEAVES.map((n) => { const x = nx(n.x, narrow), y = n.y - 6; return `M${(x - 12).toFixed(1)} ${y}a12 12 0 1 0 24 0a12 12 0 1 0 -24 0` }).join('')} fill={mixLab(MODEL.dim, STAGE.grove.bg, 0.45)} />
      </g>
    </defs>
  )
})
