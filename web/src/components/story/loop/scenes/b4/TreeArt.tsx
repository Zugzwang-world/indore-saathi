// Beat 4's one tree, drawn (B14 S3): a tree of light. Its limbs are fine violet lines (the model's colour); inside them
// the rows run as a stream of light as wide as their true share, carried by beads; each fork is a gate, each leaf a
// blossom whose light is in proportion to the tree's answer there (no digits). A picture of what it is given: no clock.
import { memo, type ReactElement } from 'react'
import { measure } from '../../cast'
import { hash } from '../../kit'
import { EDGES, LEAF_MAX, LEAVES, ROOT, SPLITS, STREAM_W, TRUNK, at, pathOf, plates, type TEdge } from './tree'

/** Stand-in palette until ART's tokens land (docs/loop2/ART.md): violet structure, warm light. */
export const TP = {
  limb: '#B89CFF',
  limbDim: '#5E4C8E',
  stream: '#FFE7C2',
  bead: '#FFF3E6',
  blossom: '#FFD68A',
  blossomHot: '#FFF1C9',
  gate: '#D9C8FF',
  plate: '#1B1433',
  plateLine: '#7A66B8',
  word: '#FFF3E6',
  wordDim: '#CDBFD3',
}
const FONT = "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"

/** How far each branch has grown (0..1), by the id of the node it leads to; the trunk is -1. */
export type Grow = (to: number) => number

/** Leaf light: the halo's area is in proportion to the leaf's answer. */
export const leafK = (v: number) => Math.sqrt(Math.max(0, v) / LEAF_MAX)

const PLATES = plates()
const QUESTION = 30
const LINE = 36

/** A question's lines, wrapped to the plate's width at the label size. */
function wrap(q: string, w: number): string[] {
  const out: string[] = []
  let line = ''
  for (const word of q.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (line && measure(next, QUESTION, 800) > w) {
      out.push(line)
      line = word
    } else line = next
  }
  if (line) out.push(line)
  return out
}
const WRAPPED = new Map(PLATES.map((p) => [p.id, wrap(p.q, p.w)]))

/** The limbs and the stream as they have grown. */
function Limbs({ grow, stream, dim }: { grow: Grow; stream: number; dim: number }) {
  const all = [TRUNK, ...EDGES]
  return (
    <g>
      {all.map((e) => {
        const g = grow(e.to)
        if (g <= 0) return null
        const off = e.length * (1 - g)
        const w = e.share * STREAM_W
        return (
          <g key={e.to}>
            <path d={e.d} fill="none" stroke={dim > 0.5 ? TP.limbDim : TP.limb} strokeWidth={2.4} strokeLinecap="round"
              strokeDasharray={`${e.length.toFixed(1)} ${(e.length + 4).toFixed(1)}`} strokeDashoffset={off.toFixed(1)} opacity={0.85} />
            {w > 0.35 && stream > 0 && (
              <path d={e.d} fill="none" stroke={TP.stream} strokeWidth={Math.max(0.8, w).toFixed(2)} strokeLinecap="round"
                strokeDasharray={`${e.length.toFixed(1)} ${(e.length + 4).toFixed(1)}`} strokeDashoffset={off.toFixed(1)}
                opacity={(0.22 + 0.3 * Math.min(1, e.share * 3)) * stream} />
            )}
          </g>
        )
      })}
    </g>
  )
}

/** The rows in the stream: bead i enters the trunk at i / RATE s on the flow clock and climbs at SPEED; its path is drawn
 * from its own seeded number, so beads fall in the tree's true shares. A bead shows only where its limb has grown. */
const RATE = 24
const SPEED = 430
const PATHS = new Map<number, ReturnType<typeof pathOf>>()
function beadPath(i: number) {
  let p = PATHS.get(i % 4096)
  if (!p) {
    p = pathOf(hash(i % 4096, 404) % 100000 / 100000)
    PATHS.set(i % 4096, p)
  }
  return p
}
function Beads({ flow, grow, k, fill }: { flow: number; grow: Grow; k: number; fill: string }) {
  if (k <= 0) return null
  const now = flow / 1000
  const first = Math.floor((now - 3.6) * RATE)
  const last = Math.floor(now * RATE)
  const out: ReactElement[] = []
  for (let i = Math.max(0, first); i <= last; i++) {
    const p = beadPath(i)
    let s = (now - i / RATE) * SPEED
    if (s < 0 || s > p.length) continue
    let e: TEdge | undefined
    for (const ed of p.edges) {
      if (s <= ed.length) { e = ed; break }
      s -= ed.length
    }
    if (!e || s > e.length * grow(e.to)) continue
    const [x, y] = at(e, s)
    const v = leafK(p.leaf.leaf ?? 0)
    out.push(<circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={4.2 + 2 * v} fill={fill} opacity={(0.45 + 0.55 * v) * k} />)
  }
  return <g>{out}</g>
}

/** A fork: a small gate of light. Levels 1 to 3 flash when their question is asked; deeper ones are small plates. */
function Gates({ grow, ask }: { grow: Grow; ask: (id: number) => number }) {
  return (
    <g>
      {SPLITS.map((n) => {
        const g = grow(n.id)
        if (g < 1) return null
        const a = ask(n.id)
        if (n.level > 3) return <rect key={n.id} x={n.x - 9} y={n.y - 5} width={18} height={10} rx={4} fill={TP.plate} stroke={TP.plateLine} strokeWidth={1.6} />
        return (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={9 + 5 * a} fill={TP.gate} opacity={0.25 + 0.5 * a} />
            <circle cx={n.x} cy={n.y} r={5.5} fill={TP.gate} />
          </g>
        )
      })}
    </g>
  )
}

/** The leaves: blossoms whose light is the tree's answer there. */
function Blossoms({ grow, light }: { grow: Grow; light: (id: number) => number }) {
  return (
    <g>
      {LEAVES.map((n) => {
        const g = grow(n.id)
        if (g < 1) return null
        const l = light(n.id)
        const v = leafK(n.leaf ?? 0)
        return (
          <g key={n.id}>
            {l > 0 && <circle cx={n.x} cy={n.y - 6} r={(14 + 58 * v) * (0.6 + 0.4 * l)} fill={TP.blossom} opacity={0.18 * l * (0.5 + v)} />}
            <circle cx={n.x} cy={n.y - 6} r={7 + 7 * v} fill={l > 0 ? (v > 0.8 ? TP.blossomHot : TP.blossom) : TP.limbDim} opacity={0.35 + 0.65 * l * (0.45 + 0.55 * v)} />
          </g>
        )
      })}
    </g>
  )
}

/** The blossoms' cores again, for the light layer (KIT's Lights): drawn at the same places, blurred and laid over. */
export function BlossomLights({ grow, light }: { grow: Grow; light: (id: number) => number }) {
  return (
    <g>
      {LEAVES.map((n) => {
        const l = light(n.id)
        if (grow(n.id) < 1 || l <= 0) return null
        const v = leafK(n.leaf ?? 0)
        return <circle key={n.id} cx={n.x} cy={n.y - 6} r={6 + 12 * v} fill={v > 0.8 ? TP.blossomHot : TP.blossom} opacity={l * (0.35 + 0.65 * v)} />
      })}
    </g>
  )
}

/** The questions of the first three levels, in plain words. */
export function Plates({ k, say }: { k: (id: number) => number; say?: (key: string) => string }) {
  return (
    <g>
      {PLATES.map((p) => {
        const o = k(p.id)
        if (o <= 0) return null
        const lines = WRAPPED.get(p.id) ?? [p.q]
        const w = Math.max(...lines.map((l) => measure(l, QUESTION, 800)))
        const x0 = p.anchor === 'start' ? p.x : p.anchor === 'end' ? p.x - w : p.x - w / 2
        return (
          <g key={p.id} opacity={o} transform={`translate(0 ${((1 - o) * 10).toFixed(1)})`}>
            <rect x={x0 - 14} y={p.y - 6} width={w + 28} height={lines.length * LINE + 14} rx={10} fill={TP.plate} opacity={0.86} stroke={TP.plateLine} strokeWidth={1.4} />
            {lines.map((l, i) => (
              <text key={i} x={x0} y={p.y + 24 + i * LINE} fontFamily={FONT} fontWeight={800} fontSize={QUESTION} fill={TP.word}>{l}</text>
            ))}
          </g>
        )
      })}
      {say && <YesNo k={k(-1)} say={say} />}
    </g>
  )
}

/** "No" and "Yes", once, on the root's two branches (k(-1) is their own timing: they come with the root's split). */
function YesNo({ k, say }: { k: number; say: (key: string) => string }) {
  const r = ROOT
  if (k <= 0 || !r) return null
  const no = EDGES.find((e) => e.to === r.no) ?? EDGES[0]
  const yes = EDGES.find((e) => e.to === r.yes) ?? EDGES[1]
  const [nx, ny] = at(no, no.length * 0.42)
  const [yx, yy] = at(yes, yes.length * 0.42)
  return (
    <g opacity={k} fontFamily={FONT} fontWeight={800} fontSize={30}>
      <text x={nx} y={ny - 18} textAnchor="middle" fill={TP.wordDim}>{say('no')}</text>
      <text x={yx} y={yy - 18} textAnchor="middle" fill={TP.wordDim}>{say('yes')}</text>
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
  ask: (id: number) => number
  light: (id: number) => number
  dim?: number
  /** The beads' glossy fill: a gradient id from BeadDefs. */
  beadFill: string
}

export function TreeArt(p: TreeArtProps) {
  return (
    <g>
      <Limbs grow={p.grow} stream={p.stream} dim={p.dim ?? 0} />
      <Beads flow={p.flow} grow={p.grow} k={p.beads} fill={p.beadFill} />
      <Gates grow={p.grow} ask={p.ask} />
      <Blossoms grow={p.grow} light={p.light} />
    </g>
  )
}

/** A bead of light, as in the look's frames: pale violet glass with a highlight up and to the left. */
export const BeadDefs = memo(function BeadDefs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={id} cx="0.38" cy="0.34" r="0.7">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.35" stopColor="#E6DCFF" />
        <stop offset="1" stopColor="#9C86E0" />
      </radialGradient>
    </defs>
  )
})

/** The same tree, small and whole, for the grove: its limbs and blossoms as two paths, drawn once. */
export const MINI_LIMBS = [TRUNK, ...EDGES].map((e) => e.d).join('')
export const MINI_BLOSSOMS = LEAVES.map((n) => ({ x: n.x, y: n.y - 6, v: leafK(n.leaf ?? 0) }))

export const MiniTreeDefs = memo(function MiniTreeDefs({ id }: { id: string }) {
  return (
    <defs>
      <g id={id}>
        <path d={MINI_LIMBS} fill="none" stroke={TP.limb} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
        {MINI_BLOSSOMS.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={16 + 22 * b.v} fill={b.v > 0.8 ? TP.blossomHot : TP.blossom} opacity={0.55 + 0.45 * b.v} />)}
      </g>
    </defs>
  )
})
