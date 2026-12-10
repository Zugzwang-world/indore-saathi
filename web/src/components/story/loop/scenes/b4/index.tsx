// Beat 4, "Decision trees learn the patterns" (B14 S3; docs/briefs/B14-loop-round-2.md, beat 4; docs/loop2/lanes/S3.md).
// One place, one camera, in ART's machine at deep night (docs/loop2/ART.md): the camera starts on beat 3's sheet and
// rides the history's rows along the floor into one tree of the models' violet light, the real first tree of the
// Sanitation model, the stream of rows its lead (step 1); the tree steps back and a grove grows over the dark pool of
// what is still wrong, each new tree drinking from it (step 2); the grove gathers into one tree with its lantern, and
// sixteen more grow beside it in three beds, each its true size, 1,927 trees in all (step 3).
import { memo, type ComponentProps, type ReactElement } from 'react'
import { BEAD, BRASS, LABEL, LAMP, Label, MODEL, NIGHT, SHADOW, mixLab } from '../../art'
import { AGENT_COLOR, AGENT_ICON, Icon, RowStrip } from '../../cast'
import type { SceneArgs, SceneModule } from '../../engine/types'
import { Camera, Lights, phase, sway } from '../../kit'
import { MachineSet, SHEET_BOX, grovePoint } from '../../sets'
import { say as sayIn } from '../../figs'
import { cellsOf } from '../b2/model'
import { B3_LAST_SHOT } from '../b3/geom'
import { Ledger, rowY } from '../b3/ledger'
import { COL0, COLW, D_FRONT, FIELD, GROVE_SIZE, PATCHES, SAN_PATCH, NARROW, STEP_BACK, bedFront, groveTree, lanternAt, place, type Patch } from './grove'
import { ASKED, CHOSEN, LAND, seek1, ask1, bead1, beads1, pour1, grow1, piles1, HX, LEAVING, LS, LX, light1, onMain, queue1, question1, ROW, row1, S1, SHOTS1, stream1 } from './s1-one-tree'
import { back2, count2, drop, fall2, left2, warm2, lift2, PILE, pool2, S2, SHOTS2, still2, TAKER, treeAt, wrongLabel2 } from './s2-corrects'
import { RUN0, RUN1, flare3, gatherMid3, gather3, ground3, groupLabel3, landAt, litAt, lantern3, patchStart, leave3, lgbm3, lit3, once3, patch3, S3, SHOTS3, shrink3, swap3, total3 } from './s3-seventeen'
import { CHANNEL_Y, FLOOR, INFLOW, LEAVES, ROOT, SHEET_EDGE, TRUNK } from './tree'
import { BeadDefs, BlossomLights, MiniTreeDefs, Questions, StreamLights, TP, TreeArt, YesNo } from './TreeArt'

// List 8: beat 3 now ends on its ledger (b3/ledger), tonight's three rows inside the table under the six history rows.
// Beat 4 opens on that same ledger and lifts from where its rows sit: each row's eighteen beads are a RowStrip at the
// ledger's row height, centred on the ledger's bead columns (LX), at the scale that matches their spacing (LS).
const TONIGHT = { row: (i: number) => ({ x: LX, y: rowY(6 + i), s: LS }) }
// KIT's perf pass (3996fde): a RowStrip is about 30 elements that never change; redraw one only when its props do.
const StillRow = memo(RowStrip, (a: ComponentProps<typeof RowStrip>, b: ComponentProps<typeof RowStrip>) => a.x === b.x && a.y === b.y && a.s === b.s && a.shown === b.shown && a.o === b.o && String(a.changed ?? '') === String(b.changed ?? ''))

const SHOTS = [...SHOTS1, ...SHOTS2.slice(1), ...SHOTS3.slice(1)]
const RX = ROOT?.x ?? 800
const TREES_AT = 19500
const DOUBT = PATCHES.find((p) => p.kind === 'doubt') ?? PATCHES[PATCHES.length - 1]
/** Three clearly separate pieces of ground (list 5): the two terraces of eight and the one apart's own. */
const terrace = (kind: 'demand' | 'ttf') => { const b = bedFront(kind); return { x: b.x0 - 30, w: b.x1 - b.x0 + 60, y: b.y - 46 - 14, h: 30 } }
const GROUND = {
  demand: terrace('demand'),
  ttf: terrace('ttf'),
  doubt: { x: DOUBT.x - DOUBT.w / 2 - 30, w: DOUBT.w + 60, y: DOUBT.y - 14, h: 30 },
}
/** The forest's middle and its shrink into the Sanitation grove's place (list 5: the forest becomes the first grove). */
const FOREST = { x: 798, y: FLOOR, w: 1140 }
/** List 7: the forest keeps its one silhouette (a uniform scale) as it compresses into one model, lands large in the
 *  centre of the light and holds there for a beat (a), then goes to its place in the grid (b). */
const MID = { x: 800, y: 700, s: 0.4 }
function forestT(a: number, b: number): string {
  if (a <= 0) return ''
  const end = (SAN_PATCH.w + 40) / FOREST.w
  const s = Math.exp(Math.log(MID.s) * a + (Math.log(end) - Math.log(MID.s)) * b)
  const ox = FOREST.x + (MID.x - FOREST.x) * a + (SAN_PATCH.x - MID.x) * b, oy = FOREST.y + (MID.y - FOREST.y) * a + (SAN_PATCH.y - MID.y) * b
  return `translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${s.toFixed(4)}) translate(${-FOREST.x} ${-FOREST.y})`
}
void grovePoint
const IDS = ['garbage', 'traffic', 'dark'] as const

/** The sheet as beat 3 leaves it: the texture of thousands of rows, seven history rows, tonight's three at its foot.
 *  The history rows leave as beads into the stream; tonight's stay (the trees were trained once, on the simulated half
 *  year, never on tonight: S3.md, call 3). */
function Sheet({ t, sm, uid, fig }: { t: number; sm: SceneArgs['summit']; uid: string; fig: (k: string) => string }) {
  const cx = HX + LX
  // List 8: the first frame is beat 3's last (its ledger, as it stands); the ledger's words and dots give way to the
  // same rows as strips, in place, as the one row lifts.
  const lo = 1 - phase(t, 120, 480, 'inOut'), so = 1 - lo
  return (
    <g opacity={1 - 0.55 * row1(t).focus}>
      {lo > 0 && (
        <g transform={`translate(${HX} 0)`} opacity={lo.toFixed(3)}>
          <Ledger t={1e6} at={0} tonightAt={0} names={['recent', 'time', 'calendar', 'weather', 'now'].map((k) => sayIn(2, k))} col={sayIn(3, 'col')}
            tonight={sayIn(3, 'tonight')} sm={sm} fig={fig} say={(k) => sayIn(3, k)} />
        </g>
      )}
      {so > 0 && <g opacity={so.toFixed(3)}>
      {LEAVING.map((at, j) => {
        if (j === ROW.j) return null
        const y = rowY(j)
        const p = phase(t, at, 520, 'in')
        if (p >= 1) return null
        if (p <= 0) return <StillRow key={j} x={cx} y={y} s={LS} shown={18} />
        // The row slides to the sheet's edge, narrowing to a bead where the stream begins.
        const x = cx + (SHEET_EDGE.x - cx) * p
        const yy = y + (SHEET_EDGE.y - y) * p * p
        return <g key={j} transform={`translate(${x.toFixed(1)} ${yy.toFixed(1)}) scale(${(1 - 0.985 * p).toFixed(3)} ${(1 - 0.75 * p).toFixed(3)})`}><StillRow x={0} y={0} s={LS} shown={18} /></g>
      })}
      {IDS.map((id, i) => {
        const r = TONIGHT.row(i)
        const moved = cellsOf(sm, id).filter((c) => c.moved).map((c) => c.i)
        return <StillRow key={id} x={HX + r.x} y={r.y} s={r.s} shown={18} changed={moved} />
      })}
      </g>}
    </g>
  )
}

/** A RowStrip's eighteen signal beads, about its centre (its five buckets: 6, 3, 3, 3, 3, 30 apart, 12 between). */
const CELLS: number[] = (() => {
  const out: number[] = []
  let x = -318
  for (const n of [6, 3, 3, 3, 3]) {
    for (let i = 0; i < n; i++) out.push((x += i ? 30 : 0))
    x += 42
  }
  return out
})()
/** Round 6: the row rides the stream and the trunk as a small strip (RIDE_S), its beads centred on the path (CELL_MID). */
const CELL_MID = -(CELLS[0] + CELLS[CELLS.length - 1]) / 2
const RIDE_S = 0.32

/**
 * One row, shown as a row once: lifted out of the sheet and drawn large over a soft shadow, its place and its eighteen
 * signals; the signals gather into one bead, and that bead rides the stream's front to the tree and up its trunk.
 */
function CarriedRow({ t, uid }: { t: number; uid: string }) {
  const { lift, gather } = row1(t)
  const s = ROW.s + (ROW.big - ROW.s) * lift
  const b = bead1(t)
  return (
    <g>
      {gather < 1 && (
        <g>
          <rect x={ROW.x - 400 * s} y={ROW.y - 10 * s} width={800 * s} height={40 * s} rx={14 * s} fill={SHADOW} opacity={0.5 * lift * (1 - gather)} />
          {/* Round 6: the row never becomes a plain dot: it shrinks, still a strip of the same dots in the same order. */}
          <StillRow x={ROW.x + CELL_MID * RIDE_S * gather} y={ROW.y} s={s * (1 - gather) + RIDE_S * gather} shown={18} />
        </g>
      )}
      {gather >= 1 && b.k > 0 && <StillRow x={b.x + CELL_MID * RIDE_S} y={b.y} s={RIDE_S} shown={18} o={b.k} />}
    </g>
  )
}

/** The stream along the floor from the sheet to the trunk. */
function Inflow({ g, k }: { g: number; k: number }) {
  if (g <= 0 || k <= 0) return null
  return (
    <path d={INFLOW.d} fill="none" stroke={TP.stream} strokeWidth={10} strokeLinecap="round" opacity={0.35 * k}
      strokeDasharray={`${INFLOW.length.toFixed(0)} ${(INFLOW.length + 4).toFixed(0)}`} strokeDashoffset={(INFLOW.length * (1 - g)).toFixed(1)} />
  )
}

/** "Still wrong": a dark pool on the floor in front of the grove. Its area is in proportion to what is still wrong; the
 *  ring of its first size stays, so the shrink reads against it. It never runs dry. */
// The blind comparison (01:42): the pit lies on the near floor, in front of the floor's line, and the heap is large, so
// the hold reaches into the lower third and the correction (the outline of the start beside the small end) leads.
const POOL = { x: 906, y: 850, rx: 230, ry: 26 }
const BEAD_R = 10.5
/** The first heap's outline, dashed, kept as the before beside the after (list 4: the end must not read as failure). */
const HEAP_OUTLINE = `M${POOL.x - 181} ${POOL.y + 6} L${POOL.x + 181} ${POOL.y + 6} L${POOL.x + 100} ${POOL.y - 144} L${POOL.x - 100} ${POOL.y - 144} Z`
/** The room's hanging lantern (ART round 4, after NightStage): its cone to the floor, its warm pool, its lamp. */
function RoomLamp({ uid, x, y, floor, k }: { uid: string; x: number; y: number; floor: number; k: number }) {
  const w = 260
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-cone`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={LAMP.warm} stopOpacity={0.18 * k} /><stop offset="1" stopColor={LAMP.warm} stopOpacity={0.03 * k} /></linearGradient>
        <radialGradient id={`${uid}-fall`}><stop offset="0" stopColor={LAMP.warm} stopOpacity={0.32 * k} /><stop offset="1" stopColor={LAMP.warm} stopOpacity={0} /></radialGradient>
      </defs>
      <path d={`M${x - 24} ${y} L${x + 24} ${y} L${x + w} ${floor} L${x - w} ${floor} Z`} fill={`url(#${uid}-cone)`} />
      <ellipse cx={x} cy={floor + 10} rx={w * 1.2} ry={36} fill={`url(#${uid}-fall)`} />
      <path d={`M${x} ${y - 60} V${y - 14}`} stroke={BRASS.shade} strokeWidth={2} />
      <path d={`M${x - 16} ${y - 12} L${x - 10} ${y - 20} H${x + 10} L${x + 16} ${y - 12} Z`} fill={BRASS.base} />
      <circle cx={x} cy={y} r={11} fill={LAMP.glass} opacity={0.6 + 0.4 * k} />
      <circle cx={x} cy={y} r={6} fill={LAMP.core} />
    </g>
  )
}

/** The pit: a dark hollow in the floor that holds the heap (a contact, not the figure: the beads are the figure). */
function Pool({ k }: { k: number; still: number; life: number }) {
  if (k <= 0) return null
  return <ellipse cx={POOL.x} cy={POOL.y} rx={POOL.rx * k} ry={POOL.ry * k} fill={NIGHT} stroke={MODEL.dim} strokeWidth={2} opacity={k} />
}

/** List 4, "every row": the sheet's other rows wait dimly at the left, stacked over the floor's channel, while the first
 *  row walks; then, as the pour begins, the top ones slide down into the channel one by one (two stay: there are always
 *  more rows). */
const QUEUE_N = 7
function RowQueue({ t, k }: { t: number; k: number }) {
  if (k <= 0) return null
  const out: ReactElement[] = []
  for (let j = 0; j < QUEUE_N; j++) {
    const y = CHANNEL_Y - 30 - j * 22
    const go = j >= 2 ? phase(t, 5000 + (QUEUE_N - 1 - j) * 260, 420, 'in') : 0
    if (go >= 1) continue
    const x = 60 + (330 - 60) * go
    const yy = y + (CHANNEL_Y - y) * go * go
    out.push(<g key={j} transform={`translate(${x.toFixed(1)} ${yy.toFixed(1)}) scale(${(1 - 0.9 * go).toFixed(3)} ${(1 - 0.6 * go).toFixed(3)})`}><StillRow x={0} y={0} s={0.46} shown={15} /></g>)
  }
  return <g opacity={(0.85 * k).toFixed(3)}>{out}</g>
}

/** The heap of what is still wrong: hot beads in the pit, lifted out by each new tree along its reach, to its foot. */
function Heap({ t, uid, from, sink }: { t: number; uid: string; from: (b: number) => [number, number]; sink: number }) {
  const out: ReactElement[] = []
  for (let b = 0; b < PILE.length; b++) {
    const p = PILE[b]
    const a = fall2(t, b)
    if (a <= 0) {
      // List 6: first it turns orange at its own leaf, where the tree put it, then it falls.
      const w = warm2(t, b)
      if (w > 0) { const [lx, ly] = from(b); out.push(<circle key={b} cx={lx.toFixed(1)} cy={ly.toFixed(1)} r={(BEAD_R * 0.8).toFixed(1)} fill={`url(#${uid}-hot)`} opacity={w.toFixed(3)} />) }
      continue
    }
    const f = lift2(t, b)
    // A bead a tree has taken stays in that tree's crown (list 4: the beads taken still visible in their branches).
    let x = POOL.x + p.x, y = POOL.y - 6 + p.y + 30 * sink, r = BEAD_R
    if (a < 1) {
      // Falling off the first tree's leaf into its place: across in a line, down as a fall.
      const [lx, ly] = from(b)
      x = lx + (x - lx) * a
      y = ly + (y - ly) * a * a - 80 * a * (1 - a) ** 2
      // List 10: popped off its own leaf with a small hop first, then the fall.
    }
    if (f > 0) {
      // Up along the tree's reach into its crown, to one of its leaves, shrinking to that tree's depth.
      const slot0 = treeSlot(Math.max(1, TAKER[b].tree), 0)
      const lf = LEAVES[(b * 5) % Math.max(1, LEAVES.length)]
      const slot = { x: slot0.x + ((lf ? TRUNK.pts[0][0] + (lf.x - TRUNK.pts[0][0]) * NARROW : RX) - RX) * slot0.s, y: slot0.y + ((lf?.y ?? FLOOR) - 6 - FLOOR) * slot0.s - 14 * slot0.s, s: slot0.s }
      const cx = (x + slot.x) / 2, cy = Math.min(y, slot.y) - 70
      const u = 1 - f
      x = u * u * x + 2 * u * f * cx + f * f * slot.x
      y = u * u * y + 2 * u * f * cy + f * f * slot.y
      r = BEAD_R * (1 + (Math.max(0.55, slot.s / STEP_BACK.s) - 1) * f)
    }
    // List 9 (ART): amber is only the heap of errors left; a ball a tree has taken becomes one of its violet leaves.
    // List 10: a taken ball lands on the front tree as a violet leaf and is absorbed as that tree steps back.
    const gone = lift2(t - 520, b)
    if (gone >= 1) continue
    // List 10: a small squash as it lands in the dish (wider and lower for about a tenth of a second, then round).
    const land = a >= 1 && f <= 0 ? fall2(t - 480, b) : 1
    if (land < 0.3) {
      const sq = Math.sin(Math.PI * land / 0.3) * 0.28
      out.push(<ellipse key={b} cx={x.toFixed(1)} cy={(y + r * sq).toFixed(1)} rx={(r * (1 + sq)).toFixed(1)} ry={(r * (1 - sq)).toFixed(1)} fill={`url(#${uid}-hot)`} />)
      continue
    }
    out.push(<circle key={b} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(1)} fill={f >= 0.92 ? MODEL.glow : `url(#${uid}-hot)`} opacity={(a * (1 - gone)).toFixed(3)} />)
  }
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-hot`} cx="0.4" cy="0.38" r="0.62">
          <stop offset="0" stopColor={LAMP.core} />
          <stop offset="0.4" stopColor={LAMP.amber} />
          <stop offset="1" stopColor={LAMP.ember} />
        </radialGradient>
      </defs>
      {out}
    </g>
  )
}

/** The grove's trees after the first: each a small whole tree (the same tree, drawn once) that grows from its foot,
 *  dimmer as it stands further back. In step 3 they gather into the Sanitation model's one tree. */
/** List 10: tree i's place at a given age (0 the newest): its own lane across the floor (eight lanes, either side of
 *  the aisle), and a depth that grows with its age, so the newest stands bright at the front and the older recede
 *  smaller, dimmer and higher along their lanes: 199 read as depth, not a tangle. */
const laneU = (i: number) => { const j = (i - 1) % 8; return (j % 2 ? 1 : -1) * (0.36 + (j >> 1) * 0.16) }
const AGE_N = Math.max(1, FIELD.length - 1)
export const treeSlot = (i: number, age: number) => {
  const a = Math.pow(Math.min(1, Math.max(0, age) / AGE_N), 0.5)
  return place(laneU(i), D_FRONT + (1 - D_FRONT) * a, GROVE_SIZE * (1 - 0.35 * a))
}
function Grove({ t, uid }: { t: number; uid: string }) {
  const n = FIELD.length
  const out: ReactElement[] = []
  // Each tree's age: how many trees have grown since it (each counted as it grows, so the steps back are smooth).
  const grown: number[] = new Array(n).fill(0)
  for (let i = 1; i < n; i++) grown[i] = phase(t, treeAt(i) - 120, 300, 'inOut')
  const after: number[] = new Array(n + 1).fill(0)
  for (let i = n - 1; i >= 1; i--) after[i] = after[i + 1] + (i + 1 < n ? grown[i + 1] : 0)
  const q0 = gather3(t, 1, n)
  for (let i = 1; i < n; i++) {
    const g = phase(t, treeAt(i) - 120, 380, 'out')
    if (g <= 0) continue
    const age = after[i]
    const sl = treeSlot(i, age)
    const s = sl.s * g
    const far = age > 10
    const o = (0.6 + 0.4 * g) * (q0 < 0.8 ? 1 : 1 - (q0 - 0.8) / 0.2)
    out.push(<use key={i} href={`#${uid}-mini${far ? '-far' : age < 1 ? '-lit' : ''}`} transform={`translate(${sl.x.toFixed(1)} ${sl.y.toFixed(1)}) scale(${s.toFixed(4)}) translate(${-RX} ${-FLOOR})`} opacity={o.toFixed(3)} />)
  }
  // The oldest drawn first (deepest), the newest last (in front).
  return <g>{out}</g>
}

/** Each new tree's sip from the pool: a thread of light from the pool to its foot, as thick as its true drop. */
function Sips({ t }: { t: number }) {
  const out: ReactElement[] = []
  const left = left2(t)
  for (let i = 1; i < Math.min(FIELD.length, 14); i++) {
    const at = treeAt(i)
    const up = phase(t, at - 320, 320, 'inOut')
    const k = up * (1 - phase(t, at + 100, 300, 'in'))
    if (k <= 0) continue
    const slot = treeSlot(i, 0)
    const w = Math.max(1.2, drop(i) * 200)
    const top = [16, 31, 45, 58, 70, 81, 91, 100].findIndex((c) => c >= left)
    const x0 = POOL.x + (slot.x - POOL.x) * 0.1, y0 = POOL.y - 18 - Math.max(0, top) * 18
    const d = `M${x0.toFixed(1)} ${y0}Q${((x0 + slot.x) / 2).toFixed(1)} ${(Math.min(y0, slot.y) - 60).toFixed(1)} ${slot.x.toFixed(1)} ${slot.y.toFixed(1)}`
    out.push(<path key={i} d={d} fill="none" stroke={TP.stream} strokeWidth={w.toFixed(2)} strokeLinecap="round" opacity={0.85 * k} pathLength={100} strokeDasharray={`${(100 * up).toFixed(1)} 200`} />)
  }
  return <g>{out}</g>
}

/** A model's lantern: CAST-T's, small, its shape its kind (a globe for "How many", a tall lantern with clock ticks for
 *  "How long", a diamond with an eye for "Is this real"). No icon (the board critic: no badges on the trees): the agent's
 *  mark is only the colour of its glass. Hung in its tree's crown, sized with the tree. */
const lanternScale = (p: Patch) => p.ds * 1.6
function Lantern({ p, k, lit, swing = 0, at, big = 1 }: { p: Patch; k: number; lit: number; swing?: number; at?: { x: number; y: number }; big?: number }) {
  if (k <= 0) return null
  const L = at ?? lanternAt(p)
  const s = lanternScale(p) * big * (0.6 + 0.4 * Math.min(1, k))
  // List 5: the lantern stands dark with its grove; it lights in "Trained once"'s one sweep.
  const kk = Math.min(1, lit)
  // ART, "the machine's things are things": a brass and glass lantern, its shape its kind, the agent only as its glass's
  // colour, lit from inside by the models' light. No icon, no badge.
  const tintC = p.agent ? AGENT_COLOR[p.agent] : MODEL.glass
  const glass = mixLab(mixLab(MODEL.dim, tintC, 0.55), MODEL.core, 0.35 * kk)
  const body = p.kind === 'demand' ? 'M0 -34 C22 -34 31 -18 31 0 C31 18 22 34 0 34 C-22 34 -31 18 -31 0 C-31 -18 -22 -34 0 -34 Z'
    : p.kind === 'ttf' ? 'M-22 -36 H22 Q28 -36 28 -30 V30 Q28 36 22 36 H-22 Q-28 36 -28 30 V-30 Q-28 -36 -22 -36 Z'
    : 'M0 -38 L30 0 L0 38 L-30 0 Z'
  return (
    <g transform={`translate(${L.x.toFixed(1)} ${L.y.toFixed(1)}) scale(${s.toFixed(3)})${swing ? ` rotate(${swing.toFixed(2)} 0 -61)` : ''}`} opacity={Math.min(1, k)}>
      <path d="M0 -58 V-44" stroke={BRASS.shade} strokeWidth={3} />
      <circle cx={0} cy={-61} r={4} fill="none" stroke={BRASS.base} strokeWidth={2.5} />
      <path d={body} fill={glass} />
      <ellipse cx={-8} cy={-12} rx={10} ry={14} fill={MODEL.core} opacity={0.18 + 0.3 * kk} />
      {/* List 7: the agent's own icon from CAST inside the glass (no circle, no badge), with its colour; no centre bar. */}
      {p.agent && AGENT_ICON[p.agent] ? <Icon d={AGENT_ICON[p.agent]} size={46} color={mixLab(tintC, LABEL.cream, 0.7)} w={2.4} /> : null}
      <path d="M0 -36 V36" stroke={BRASS.base} strokeWidth={3} opacity={p.kind === 'doubt' || p.agent ? 0 : 0.9} />
      <path d="M-24 -38 L-16 -48 H16 L24 -38 Z" fill={BRASS.base} />
      <path d="M-16 -48 H16" stroke={BRASS.lit} strokeWidth={2} />
      <path d="M-18 36 H18 L22 46 H-22 Z" fill={BRASS.base} />
      <path d="M-18 36 H18" stroke={BRASS.lit} strokeWidth={1.6} />
    </g>
  )
}

/** The seventeen: each model a bundle of trees in proportion to its tree count, its lantern lit in its crown. */
/** A column's name in lines that fit its width at 30 (about 0.48 of the size a letter): words wrap; one long word
 *  (more than 11 letters) is hyphenated at its middle. */
function wrapName(name: string): string[] {
  // List 11: a single word stays on one line ("Streetlights"); a name of two or more words wraps at its last space.
  const words = name.split(" ")
  if (words.length > 1) return [words.slice(0, -1).join(" "), words[words.length - 1]]
  return [name]
}

function Garden({ t, uid }: { t: number; uid: string }) {
  const sorted = [...PATCHES].sort((a, b) => a.y - b.y)
  // List 10, "trained once" as the picture: the sweep stops at the strip's end and at that instant all seventeen trees
  // and lanterns light, and the frame's key lifts (a broad warm wash).
  const L = phase(t, RUN1, 350, 'out')
  const wash = 0.35 + 0.65 * L
  return (
    <g>
      {wash > 0 && (
        <>
          <defs>
            <radialGradient id={`${uid}-wash`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor={LAMP.warm} stopOpacity={0.26 * wash} />
              <stop offset="0.7" stopColor={LAMP.warm} stopOpacity={0.12 * wash} />
              <stop offset="1" stopColor={LAMP.warm} stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={940} cy={600} rx={860} ry={400} fill={`url(#${uid}-wash)`} />
        </>
      )}
      {sorted.map((p) => {
        const k = patch3(t, p)
        if (k <= 0) return null
        // List 10: lit in a wave along each row, each growing in place with a small overshoot and settle, its lantern
        // swinging once on its hook and coming to rest (about 14 degrees, dying away over 0.9 s).
        const g = p.order === 0 ? 1 : Math.max(0.2, 1 - (1 - k) ** 3 + 0.12 * Math.sin(Math.PI * k) * k)
        const u = p.order === 0 ? 1 : phase(t, patchStart(p), 900)
        const swing = u > 0 && u < 1 ? 14 * Math.sin(2 * Math.PI * 1.5 * u) * (1 - u) ** 2 : 0
        const trees: ReactElement[] = []
        for (let j = p.n - 1; j >= 0; j--) {
          const tr = groveTree(p, j)
          const s = tr.s * g
          const tf = `translate(${tr.x.toFixed(1)} ${tr.y.toFixed(1)}) scale(${s.toFixed(4)}) translate(${-RX} ${-FLOOR})`
          if (L < 1) trees.push(<use key={`d${j}`} href={`#${uid}-mini`} transform={tf} />)
          if (L > 0) trees.push(<use key={`l${j}`} href={`#${uid}-mini-lit`} transform={tf} opacity={L.toFixed(3)} />)
        }
        return (
          <g key={p.id}>
            <g opacity={p.order === 0 ? k : Math.min(1, 0.4 + 0.6 * k)}>{trees}</g>
            <Lantern p={p} k={lantern3(t, p)} lit={lit3(t, p)} swing={swing} />
          </g>
        )
      })}
    </g>
  )
}

function Scene({ t, life, view, fig, say, summit, uid }: SceneArgs): ReactElement {
  const flow = 100000 + life
  const inS1 = t < S1.end + 400
  const b = back2(t)
  const lv = leave3(t)
  // The one tree: whole in step 1; stepping back to its place in the grove in step 2; gathering with the rest in step 3.
  const q0 = gather3(t, 0, FIELD.length)
  const s0 = Math.exp(Math.log(1) + (Math.log(STEP_BACK.s) - Math.log(1)) * b)
  const tx0 = RX + (STEP_BACK.x - RX) * b, ty0 = FLOOR + (STEP_BACK.y - FLOOR) * b
  const gx = tx0 + (SAN_PATCH.x - tx0) * q0
  const gy = ty0 + (SAN_PATCH.y - ty0) * q0
  const gs = Math.exp(Math.log(s0) + (Math.log(SAN_PATCH.s) - Math.log(s0)) * q0)
  const tree0 = `translate(${gx.toFixed(1)} ${gy.toFixed(1)}) scale(${gs.toFixed(4)}) translate(${-RX} ${-FLOOR})`
  const dim = phase(t, 8100, 600, 'out')
  const n = count2(t)
  const still = still2(t)
  const grow = (id: number) => grow1(t, id)
  const light = (id: number) => light1(t, id)

  // The count line in step 3: "17 models, 1,927 decision trees", counting as the models arrive.
  // List 6: a model counts the moment its grove lands, and the line drops a little and settles on each tick.
  const arrived = PATCHES.reduce((a, p) => a + (p.order === 0 || t >= landAt(p) ? 1 : 0), 0)
  const lastTick = Math.max(TREES_AT > t ? -1e9 : TREES_AT, ...PATCHES.filter((p) => p.order > 0 && t >= landAt(p)).map(landAt))
  const tickY = -10 * (1 - phase(t, lastTick, 340, 'out'))
  const treesNow = PATCHES.reduce((a, p) => a + (p.order === 0 ? p.trees : p.trees * patch3(t, p)), 0)
  const done = t >= S3.figureAt
  // The models tick first, as they land; the trees' count after, once all seventeen stand (list 3).
  const models = done ? fig('MODELS_N') : String(Math.floor(arrived + 1e-6))
  const treesK = phase(t, TREES_AT, 450, 'out')
  const trees = done ? fig('TREES_TOTAL') : Math.round(treesNow * treesK).toLocaleString('en-IN')
  const full = say('total')
  const cut = full.indexOf(fig('TREES_TOTAL'))
  const modelsPart = (cut > 0 ? full.slice(0, cut) : full).replace(/[,\s]+$/, '').replace(fig('MODELS_N'), models)
  const totalNow = t < TREES_AT || cut <= 0 ? modelsPart : full.replace(fig('MODELS_N'), models).replace(fig('TREES_TOTAL'), trees)
  // List 5: the forest shrinks as one into the first grove's place, then hands over to that grove.
  const sh = shrink3(t), ft = forestT(gatherMid3(t), sh), fo = 1 - swap3(t)
  // List 6's dim at 4.2's hold is gone (list 7): a group opacity on the whole forest put 4.2's worst frame over the
  // budget (37 ms against 23 without it, at load 8); the pile's numbers now carry the hold.
  const foH = fo
  // The heap and its words shrink aside as the camera pulls back, and go (they are what is left, not the models).
  // List 6: the errors left shrink into the model's own lantern (they are what it still gets wrong), not off the stage.
  // List 10: the pile sinks into the floor as the forest folds (it is what is left, not a model).
  const sink = phase(t, 15100, 650, 'in')
  const heapT = sink > 0 ? `translate(0 ${(110 * sink).toFixed(1)})` : ''
  const heapO = 1 - sink
  // Round 6: the pile's words cut cleanly before anything moves; the pile itself pours into the gathering forest.
  const cut3 = 1 - phase(t, 15000, 200)
  // The 199 becomes the first grove's tag ("199 trees"), pinned under that grove for the rest of the step (list 6).
  // List 6: in 4.2 the count stands left of the pile, on the floor, not stacked over "Still wrong".
  const C0 = { x: POOL.x - 205, y: POOL.y - 4 }
  // List 7: in 4.3 the tag sits just left of Sanitation's front bundle, tied to it by a short leader.
  const TAG = { x: SAN_PATCH.x - SAN_PATCH.w / 2 - 36, y: SAN_PATCH.y - 18 }
  const cAt = { x: C0.x + (TAG.x - C0.x) * sh, y: C0.y + (TAG.y - C0.y) * sh }
  const leafOf = (b: number): [number, number] => { const n = LEAVES[(b * 7) % Math.max(1, LEAVES.length)]; return [gx + ((n?.x ?? RX) - RX) * gs, gy + ((n?.y ?? FLOOR) - FLOOR) * gs] }

  // List 7: each question pinned to its row's first lantern, at the lantern's height, in two lines; the one apart's
  // over its own lantern, in its own light.
  const rowLantern = (kind: 'demand' | 'ttf') => lanternAt(PATCHES.filter((p) => p.kind === kind).sort((a, b) => a.x - b.x)[0] ?? SAN_PATCH)
  // Round 6: two large rows, each question large as its row's header, above its row at the left; the one apart's over
  // its own lantern at the right of the front row.
  const groups: { kind: 'demand' | 'ttf' | 'doubt'; x: number; y: number; anchor: 'middle' | 'start' | 'end'; two: boolean }[] = [
    { kind: 'demand', x: COL0 - 70, y: rowLantern('demand').y - 72, anchor: 'start', two: false },
    { kind: 'ttf', x: COL0 - 70, y: rowLantern('ttf').y - 80, anchor: 'start', two: false },
    { kind: 'doubt', x: lanternAt(DOUBT).x, y: lanternAt(DOUBT).y - 126, anchor: 'middle', two: true },
  ]
  const halves = (s: string): [string, string] => { const w = s.split(" "); let best = 1, bl = 1e9; for (let h = 1; h < w.length; h++) { const l = Math.max(w.slice(0, h).join(" ").length, w.slice(h).join(" ").length); if (l < bl) { bl = l; best = h } } return [w.slice(0, best).join(" "), w.slice(best).join(" ")] }
  // "Trained once" as a picture (list 7): one strip of the history, 3 Jun to 29 Nov, under all seventeen; one light runs
  // along it once, lighting each lantern as it passes, and then the strip goes dark.
  // Round 6: the strip stays inside the margins at every size; one bright sweep runs along it, leaves it lit (locked).
  const STRIP = { x0: COL0 - 60, x1: 1380, y: SAN_PATCH.y + 100 }
  const stripK = phase(t, 17300, 600, 'out')
  const runU = Math.max(0, Math.min(1, (t - RUN0) / (RUN1 - RUN0)))
  const runX = STRIP.x0 + (STRIP.x1 - STRIP.x0) * runU
  const runK = t > RUN0 && t < RUN1 + 500 ? 1 - phase(t, RUN1, 450) : 0
  const lockK = t > RUN0 ? 1 : 0
  const sum = say('models_sum')

  return (
    <g>
      <MiniTreeDefs id={`${uid}-mini`} narrow={NARROW} />
      <BeadDefs id={`${uid}-bead`} />
      <defs><linearGradient id={`${uid}-pass`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={LABEL.cream} stopOpacity={0} /><stop offset="0.5" stopColor={LABEL.cream} stopOpacity={0.55} /><stop offset="1" stopColor={LABEL.cream} stopOpacity={0} /></linearGradient></defs>
      <Camera t={t} view={view} shots={SHOTS} life={life} drift={2.5}>
        <MachineSet part="grove" view={view} uid={uid} />
        {/* ART round 4: the room's key, one hanging lantern (NightStage's light without its background, which would cover SETS's room): upper left over the one tree in 4.1, over the newest trees at the front in 4.2, at half in 4.3. */}
        {/* List 6: the cone finds the trunk as it rises (4.1), stays on the forest (4.2), follows the forest into its one
            model's place (4.3's start), then opens over the groves as they fill. */}
        {(() => {
          // List 7: in 4.3 the cone first holds the one model in the centre (m), then follows it to its place (c).
          const e = phase(t, 2300, 1300, 'inOut'), a = phase(t, 8200, 1500, 'inOut'), m = gatherMid3(t), c = shrink3(t), d = phase(t, 17500, 1600, 'inOut')
          // Round 6: the light moves along the path towards the leaf the row lands on.
          const x0 = 560 + (TRUNK.pts[0][0] - 560) * e, x1 = x0 + (LAND.x - x0) * 0.85 * seek1(t)
          const x2 = x1 + (800 - x1) * a, y2 = 70 + 290 * a, f2 = FLOOR - 116 * a
          const x3 = x2 + (MID.x - x2) * m, y3 = y2 + (-40 - y2) * m, f3 = f2 + (MID.y + 12 - f2) * m
          const x = (x3 * (1 - c) + SAN_PATCH.x * c) * (1 - d) + 800 * d
          const y = (y3 * (1 - c) - 40 * c) * (1 - d) - 40 * d
          const f = (f3 * (1 - c) + (SAN_PATCH.y + 12) * c) * (1 - d) + 740 * d
          return <RoomLamp uid={uid} x={x} y={y} floor={f} k={0.6 + 0.1 * d} />
        })()}
        {/* List 6: "Is this report real?" stands in its own light, a second lamp over the one apart. */}
        {/* List 9 (ART): one cone over the centre in 4.3; the one apart has no lamp of its own. */}
        {t < 3000 && <Sheet t={t} sm={summit} uid={uid} fig={fig} />}
        {inS1 && <Inflow g={grow1(t, -2)} k={1 - dim} />}
        {inS1 && <RowQueue t={t} k={phase(t, 1300, 500, 'out') * (1 - dim)} />}
        {heapO > 0 && (
          <g transform={heapT} opacity={heapO.toFixed(3)}>
            <Pool k={pool2(t)} still={still} life={life} />
            {/* List 5: the start's dashed outline stays where the first pile stood; the pile drains inside it. */}
            {t >= 10500 && <path d={HEAP_OUTLINE} fill="none" stroke={LAMP.warm} strokeWidth={2.5} strokeDasharray="7 8" strokeLinejoin="round" opacity={(0.7 * phase(t, 10500, 400, 'out')).toFixed(3)} />}
            {t >= S2.start && <Heap t={t} uid={uid} sink={0} from={leafOf} />}
            {/* List 6: the first wrong one named where it turns orange, at its leaf. */}
            {t >= 8300 && t < 10500 && (() => { const [lx, ly] = leafOf(PILE.length - 1); return <Label x={lx - 70} y={ly + 46} text={say('wrong_guess')} size={LABEL.min} anchor="end" to={[lx - 12, ly]} o={warm2(t, PILE.length - 1) * (1 - phase(t, 10100, 350))} /> })()}
            {/* Gate M6 (the lead, 04:20): no percentages on beat 4. The pile is named once, "Still wrong" (the brief's
                words), and shrinks to its true size inside the dashed outline of where it started; the count of trees
                climbs beside it to "199 trees". FIGS's errors_first and errors_last stay unused. */}
            {t >= S2.start && <Label x={POOL.x + 200} y={POOL.y - 4} text={say('wrong')} size={LABEL.size.name} anchor="start" o={wrongLabel2(t) * cut3} />}
          </g>
        )}
        {/* List 11: no wire from the heap to each tree; the balls themselves leave the heap along the arc. */}
        {false && <Sips t={t} />}
        {t >= S2.start && fo > 0 && <g transform={ft} opacity={foH.toFixed(3)}><Grove t={t} uid={uid} /></g>}
        {q0 < 1 && fo > 0 && (
          <g transform={ft} opacity={foH.toFixed(3)}><g transform={tree0}>
            <TreeArt grow={grow} stream={stream1(t) * (1 - 0.15 * dim) * (1 - 0.7 * phase(t, 9700, 600, 'inOut'))} flow={flow} beads={beads1(t) * (1 - dim)}
              ask={(id) => ask1(t, id)} light={light} dim={0} beadFill={`url(#${uid}-bead)`}
              queue={t < S2.start ? queue1(t) : undefined} main={onMain} front={pour1(t)} piles={piles1(t) * (1 - dim)} />
            {t < S2.start + 600 && (
              <g opacity={1 - phase(t, 8000, 450, 'in')}>
                <Questions ids={ASKED.map((a) => a.id)} q={(id) => question1(t, id)} />
                <YesNo ids={ASKED.map((a) => a.id)} k={(j) => phase(t, CHOSEN[j] ?? 1e9, 300, 'out')} say={say} />
              </g>
            )}
          </g></g>
        )}
        {t < 3100 && <CarriedRow t={t} uid={uid} />}
        {t >= S3.start && (['demand', 'ttf', 'doubt'] as const).map((kind) => { const k = ground3(t, kind); const g = GROUND[kind]; return k > 0 ? <rect key={kind} x={g.x.toFixed(1)} y={g.y} width={g.w.toFixed(1)} height={g.h} rx={g.h / 2} fill={mixLab(NIGHT, MODEL.dim, 0.55)} opacity={(0.7 * k).toFixed(3)} /> : null })}
        {t >= S3.start && <Garden t={t} uid={uid} />}
        {/* List 10, the fold: the forest gathers in the centre and Sanitation's lantern forms over it, large, and lights;
            then the lantern takes its column with its one tree (handed to the garden's own at 16.6 s). */}
        {t >= S3.start && t < 16650 && (() => {
          const a = phase(t, 15350, 450, 'out'), c = shrink3(t)
          const over = { x: MID.x, y: MID.y - 0.4 * 640 - 70 }, home = lanternAt(SAN_PATCH)
          const at = { x: over.x + (home.x - over.x) * c, y: over.y + (home.y - over.y) * c }
          return <Lantern p={SAN_PATCH} k={a} lit={phase(t, 15600, 350, 'out') * (1 - 0.8 * c)} at={at} big={1.7 - 0.7 * c} />
        })()}
        {/* Step 3's bed names, in the world beside their beds. */}
        {t >= S3.start && groups.map((g) => {
          // List 11: the one apart's question in three short lines centred over its own lantern, with room either side.
          const w = say(g.kind).split(' ')
          const lines = g.kind === 'doubt' && w.length >= 4 ? [w.slice(0, 2).join(' '), w[2], w.slice(3).join(' ')] : g.two ? halves(say(g.kind)) : [say(g.kind)]
          return <g key={g.kind}>
            {lines.map((ln, l) => <Label key={l} x={g.x} y={g.y + (l - (lines.length - 1) / 2) * 46} text={ln} size={g.kind === 'doubt' ? LABEL.size.name : LABEL.size.big} anchor={g.anchor} o={groupLabel3(t, g.kind)} />)}
          </g>
        })}
        {/* The history strip, 3 Jun to 29 Nov, under all seventeen (list 7: "Trained once" as a picture). */}
        {t >= S3.start && stripK > 0 && (
          <g opacity={stripK.toFixed(3)}>
            <rect x={STRIP.x0} y={STRIP.y - 7} width={STRIP.x1 - STRIP.x0} height={14} rx={7} fill={mixLab(NIGHT, LABEL.cream, 0.62)} />
            {[1, 2, 3, 4, 5].map((m) => <rect key={m} x={(STRIP.x0 + (STRIP.x1 - STRIP.x0) * m / 6 - 1.5).toFixed(1)} y={STRIP.y - 7} width={3} height={14} fill={NIGHT} opacity={0.7} />)}
            <Label x={STRIP.x0} y={STRIP.y + 38} text={fig('HISTORY_FROM_SHORT')} size={LABEL.min} anchor="start" o={1} />
            <Label x={STRIP.x1} y={STRIP.y + 38} text={fig('HISTORY_TO_SHORT')} size={LABEL.min} anchor="end" o={1} />
          </g>
        )}
        {/* List 8 (gate M6): the strip's caption, "Trained once, on the simulated half year.", as the light finishes its run. */}
        {t >= S3.start && <Label x={(STRIP.x0 + STRIP.x1) / 2} y={STRIP.y + 38} text={say('once')} size={LABEL.min} anchor="middle" o={0.95 * once3(t)} long />}
        {/* List 9 (the lead, after M7): each name centred under its own column on one baseline, at 30, wrapped inside the
            column when wider than it ("Women / safety", "Event / ops"; a long single word hyphenated, "Street- / lights"). */}
        {t >= S3.start && PATCHES.filter((p) => p.kind === 'demand' && p.agent).map((p) =>
          wrapName(sayIn(1, `agent_${p.agent}`)).map((ln, l) => (
            <Label key={`n-${p.id}-${l}`} x={p.x} y={p.y + 32 + l * 40} text={ln} size={LABEL.min} anchor="middle" o={0.92 * groupLabel3(t, 'demand')} />
          )),
        )}
        {/* List 9: no leader; the tag sits under Sanitation's bundle while it forms. */}
        {/* The light layer (KIT's bloom, one a scene, 'screen' in the machine): the stream, the blossoms, the pool's rim, the lanterns. */}
        <Lights blur={12} strength={0.9} mode="screen">
          {q0 < 1 && fo > 0 && (
            <g transform={ft} opacity={foH.toFixed(3)}><g transform={tree0}>
              <StreamLights grow={grow} k={0.4 * stream1(t) * (1 - 0.25 * dim) * (1 - phase(t, 9700, 600, 'inOut')) * (0.86 + 0.14 * sway(7, life, 0.25))} />
              <BlossomLights grow={grow} light={(id) => light(id)} />
            </g></g>
          )}
          {t < 3100 && (() => {
            // The row's bead: its light gathers as its signals do, and goes with it.
            const g = row1(t).gather, bd = bead1(t)
            return g > 0 && bd.k > 0 ? <ellipse cx={bd.x.toFixed(1)} cy={bd.y.toFixed(1)} rx={92} ry={12} fill={BEAD.pale[0]} opacity={0.4 * g * bd.k} /> : null
          })()}
          {pool2(t) * heapO > 0 && <g transform={heapT}><ellipse cx={POOL.x} cy={POOL.y - 44} rx={(195 * Math.sqrt(left2(t) / PILE.length)).toFixed(1)} ry={(60 * Math.sqrt(left2(t) / PILE.length)).toFixed(1)} fill={LAMP.amber} opacity={0.32 * pool2(t) * heapO} /></g>}
          {t >= S3.start && PATCHES.map((p) => {
            const lk = lantern3(t, p) * lit3(t, p)
            if (lk <= 0) return null
            const L = lanternAt(p)
            const sc = lanternScale(p)
            // A lantern's light breathes a little on idle life (its glow only; the lantern itself stands still).
            // ART round 4: a lantern throws a small pool on the counter (no glow pad, no haze); a little glow at its glass.
            // Light pass: a soft warm halo behind each flame and a little of its light on the tree's tuft; Sanitation's,
            // the one we followed, strongest. The flare lifts all seventeen at once, then settles to this end glow.
            const fl = flare3(t, p), san = p.order === 0 ? 1 : 0.55, H = 600 * p.s
            const breathe = 0.92 + 0.08 * sway(p.order + 50, life, 0.2)
            return <g key={p.id}>
              <ellipse cx={p.x} cy={(p.y - 0.62 * H).toFixed(1)} rx={(p.w / 2 + 6).toFixed(1)} ry={(0.26 * H).toFixed(1)} fill={LAMP.warm} opacity={(0.3 * san * lk + 0.32 * fl).toFixed(3)} />
              <circle cx={L.x} cy={L.y} r={(44 * sc).toFixed(1)} fill={LAMP.warm} opacity={((0.34 * san * lk) * breathe + 0.4 * fl).toFixed(3)} />
              <circle cx={L.x} cy={L.y} r={(22 * sc).toFixed(1)} fill={LAMP.warm} opacity={((0.62 * san * lk) * breathe + 0.38 * fl).toFixed(3)} />
              <ellipse cx={p.x} cy={p.y + 4} rx={(p.w / 2 + 8).toFixed(1)} ry={6} fill={MODEL.glow} opacity={(0.12 * lk + 0.3 * fl).toFixed(3)} />
              <ellipse cx={L.x} cy={L.y} rx={9 * sc} ry={11 * sc} fill={MODEL.core} opacity={((0.4 + 0.05 * sway(p.order + 50, life, 0.2)) * lk + 0.9 * fl).toFixed(3)} />
            </g>
          })}
          {/* List 7: as the light runs along the history, it rises once up each column into its bundles and lights the lanterns. */}
          {t >= 19300 && t < 21800 && PATCHES.filter((p) => p.kind !== 'ttf').map((p) => {
            const u = phase(t, litAt(p) - 320, 640)
            if (u <= 0 || u >= 1) return null
            const back = PATCHES.find((q) => q.kind === 'ttf' && q.agent === p.agent && p.agent)
            const top = lanternAt(back ?? p).y
            const y = STRIP.y - (STRIP.y - top) * u
            return <rect key={`r-${p.id}`} x={p.x - 10} y={y.toFixed(1)} width={20} height={(STRIP.y - y).toFixed(1)} rx={10} fill={`url(#${uid}-pass)`} opacity={(0.9 * Math.sin(Math.PI * u)).toFixed(3)} />
          })}
          {/* Round 6: the sweep leaves the half year lit behind it, and the strip stays lit (locked). */}
          {lockK > 0 && runX > STRIP.x0 + 14 && <rect x={STRIP.x0} y={STRIP.y - 6} width={(runX - STRIP.x0).toFixed(1)} height={12} rx={6} fill={LABEL.cream} opacity={0.5} />}
          {runK > 0 && runX > STRIP.x0 + 60 && <rect x={(runX - 110).toFixed(1)} y={STRIP.y - 7} width={110} height={14} rx={7} fill={LABEL.cream} opacity={(0.95 * runK).toFixed(3)} />}
        </Lights>
        {/* Step 2's count, "199 trees" (list 6: the unit in words); in step 3 it becomes the Sanitation grove's own tag, under it. */}
        {/* List 9: the counter runs in 4.2 and gives way to "After 199 trees" on the heap (no duplicate count at the hold). */}
        {t >= S2.start && t < S3.start + 200 && <Label x={C0.x} y={C0.y} text={t >= S2.figureAt ? say('unit_trees') : say('unit_trees').replace(fig('TREE_SANITATION_N'), String(Math.max(2, Math.floor(n))))} size={LABEL.size.big} anchor="end" o={phase(t, Math.max(10300, treeAt(1) - 300), 300, 'out') * (1 - phase(t, S3.start, 200))} />}
        {/* List 9 (truth): only Sanitation's bundle is tagged, "Sanitation: 199 trees", under the forest as it becomes that
            bundle; the tag goes once the next models land, so no other column reads as 199. */}
        {t >= S3.start && t < 17000 && <Label x={MID.x + (SAN_PATCH.x - MID.x) * sh} y={MID.y + (SAN_PATCH.y - MID.y) * sh + 48} text={`${sayIn(1, `agent_${SAN_PATCH.agent ?? 'sanitation'}`)}: ${say('unit_trees')}`} size={LABEL.size.name} anchor="middle" o={phase(t, 15600, 300, 'out') * (1 - phase(t, 16550, 300))} />}
      </Camera>


      {/* Step 3's words: the count line large, LightGBM small under it, "Trained once" at the foot. */}
      {t >= S3.start && (
        <g>
          <Label x={800} y={110 + tickY} text={totalNow} size={LABEL.size.title} anchor="middle" o={total3(t)} long />
          {/* List 7: where the 17 comes from, under the headline; LightGBM and "Trained once" as words are gone (the strip is the picture). */}
          {/* List 9: the sum line goes (it crowded the back row's header); the headline and LightGBM stay. */}
          {/* List 8: LightGBM, small, beside the sum (the brief's 4.3 hold). */}
          <Label x={STRIP.x1 + 30} y={STRIP.y + 14} text={say('lgbm')} size={LABEL.min} anchor="start" o={0.8 * lgbm3(t)} />
        </g>
      )}
    </g>
  )
}

const mod: SceneModule = {
  steps: [
    { id: 'one-tree', end: S1.end, keys: S1.keys, figureAt: S1.figureAt },
    { id: 'corrects', end: S2.end, keys: S2.keys, figureAt: S2.figureAt },
    { id: 'seventeen', end: S3.end, keys: S3.keys, figureAt: S3.figureAt },
  ],
  Scene,
  // In safe-area units on the frame: tonight's middle row on the first frame (beat 3's camera, 800 470 at 1.05); the
  // garden's middle (the lantern set apart) on the last.
  handIn: { x: 800 + (LX - B3_LAST_SHOT.x) * B3_LAST_SHOT.zoom, y: 450 + (TONIGHT.row(1).y - B3_LAST_SHOT.y) * B3_LAST_SHOT.zoom, s: LS * B3_LAST_SHOT.zoom },
  // List 5: step 3 ends at zoom 1 over the terraces, so the one apart's lantern is where it stands.
  handOut: { x: lanternAt(DOUBT).x, y: lanternAt(DOUBT).y, s: 1 },
}

export default mod
