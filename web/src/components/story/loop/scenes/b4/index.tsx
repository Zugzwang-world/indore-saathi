// Beat 4, "Decision trees learn the patterns" (B14 S3; docs/briefs/B14-loop-round-2.md, beat 4; docs/loop2/lanes/S3.md).
// One place, one camera: the machine's night garden (MachineSet, the grove bay). The rows leave the sheet in the
// history bay and run along the floor into one tree of light, the real first tree of the Sanitation model (step 1); the
// tree steps back and a grove grows, each new tree drinking from the pool of what is still wrong (step 2); the grove
// gathers into its model and sixteen more models grow beside it, 1,927 trees in all (step 3).
import type { ReactElement } from 'react'
import type { SceneArgs, SceneModule } from '../../engine/types'
import { AGENT_COLOR, Lantern, RowStrip } from '../../cast'
import { Camera, Glow, Lights, lensAt, phase, sway, type Lens } from '../../kit'
import { MachineSet } from '../../sets'
import { FIELD, PATCHES, SAN_PATCH, STEP_BACK, lanternAt, tiny } from './grove'
import { ask1, beads1, grow1, LEAVING, light1, plate1, queue1, S1, SHOTS1, stream1 } from './s1-one-tree'
import { back2, count2, drop, label2, pool2, S2, SHOTS2, still2, treeAt, wrongLabel2 } from './s2-corrects'
import { gather3, groupLabel3, lantern3, leave3, lgbm3, once3, patch3, S3, SHOTS3, total3 } from './s3-seventeen'
import { INFLOW, ROOT, SHEET_EDGE, FLOOR } from './tree'
import { BeadDefs, BlossomLights, MiniTreeDefs, Plates, TP, TreeArt } from './TreeArt'

const FONT = "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"
const SHOTS = [...SHOTS1, ...SHOTS2.slice(1), ...SHOTS3.slice(1)]
const RX = ROOT?.x ?? 800

/** A world point to the screen, through the lens. */
const scr = (l: Lens, x: number, y: number): [number, number] => [l.ox + (x - l.x) * l.zoom, l.oy + (y - l.y) * l.zoom]

/** The sheet's foot in the history bay, as beat 3 leaves it: history rows, and tonight's three in amber at the foot.
 *  Tonight's rows stay: the trees were trained once on the simulated half year, never on tonight (S3.md, call 3). */
function SheetFoot({ t }: { t: number }) {
  const rows = Array.from({ length: 10 }, (_, i) => i)
  const ALL = Array.from({ length: 18 }, (_, i) => i)
  return (
    <g>
      {rows.map((i) => (
        <RowStrip key={i} x={-800} y={318 + i * 36} s={0.99} changed={i >= 7 ? ALL : []} o={i >= 7 ? 1 : 0.8} />
      ))}
      {LEAVING.map((at, j) => {
        const p = phase(t, at, 420, 'in')
        if (p <= 0 || p >= 1) return null
        const y = 390 + j * 36
        const x = -800 + (SHEET_EDGE.x + 390 - -800 - 390) * p
        const sx = 1 - 0.985 * p
        return <g key={j} transform={`translate(${(x + 390 * p).toFixed(1)} ${(y + (SHEET_EDGE.y - y) * p * p).toFixed(1)}) scale(${sx.toFixed(3)} ${(1 - 0.7 * p).toFixed(3)})`}><RowStrip x={0} y={0} s={0.99} /></g>
      })}
    </g>
  )
}

/** The stream along the floor from the sheet to the trunk. */
function Inflow({ g, k }: { g: number; k: number }) {
  if (g <= 0 || k <= 0) return null
  return (
    <path d={INFLOW.d} fill="none" stroke={TP.stream} strokeWidth={10} strokeLinecap="round" opacity={0.3 * k}
      strokeDasharray={`${INFLOW.length.toFixed(0)} ${(INFLOW.length + 4).toFixed(0)}`} strokeDashoffset={(INFLOW.length * (1 - g)).toFixed(1)} />
  )
}

/** "Still wrong": a dark pool on the floor at the grove's foot. Its area is in proportion to what is still wrong; the
 *  ring of its first size stays, so the shrink reads against it. It never runs dry. */
const POOL = { x: 840, y: 862, rx: 290, ry: 34 }
function Pool({ k, still, life }: { k: number; still: number; life: number }) {
  if (k <= 0) return null
  const r = Math.sqrt(Math.max(0, still))
  // Idle life moves only the pool's sheen, never its size (the size is the figure).
  const sheen = 0.07 + 0.03 * sway(41, life, 0.3)
  return (
    <g opacity={k}>
      <ellipse cx={POOL.x} cy={POOL.y} rx={POOL.rx * k} ry={POOL.ry * k} fill="none" stroke={TP.limbDim} strokeWidth={2} strokeDasharray="6 8" />
      <ellipse cx={POOL.x} cy={POOL.y} rx={POOL.rx * r * k} ry={POOL.ry * r * k} fill="#0A0716" stroke={TP.limb} strokeWidth={2.2} opacity={0.95} />
      <ellipse cx={POOL.x - POOL.rx * r * 0.25} cy={POOL.y - POOL.ry * r * 0.3} rx={POOL.rx * r * 0.45} ry={POOL.ry * r * 0.18} fill={TP.limb} opacity={sheen} />
    </g>
  )
}

/** The grove's trees after the first: each a small whole tree (the same tree, drawn once) that grows from its foot. In
 *  step 3 each gathers into the Sanitation model's patch. */
function Grove({ t, uid }: { t: number; uid: string }) {
  const n = FIELD.length
  const out: ReactElement[] = []
  // Far trees first, so near ones stand in front of them.
  for (let i = n - 1; i >= 1; i--) {
    const at = treeAt(i)
    const g = phase(t, at - 120, 380, 'out')
    if (g <= 0) continue
    const slot = FIELD[i]
    const q = gather3(t, i, n)
    const pt = SAN_PATCH.pts[i] ?? [0, 0]
    const tx = SAN_PATCH.x + pt[0] * SAN_PATCH.s, ty = SAN_PATCH.y + pt[1] * SAN_PATCH.s
    if (q >= 1) continue
    const x = slot.x + (tx - slot.x) * q
    const y = slot.y + (ty - slot.y) * q
    const s = Math.exp(Math.log(slot.s) + (Math.log(0.009 * SAN_PATCH.s) - Math.log(slot.s)) * q) * g
    out.push(<use key={i} href={`#${uid}-mini`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)}) translate(${-RX} ${-FLOOR})`} opacity={0.55 + 0.45 * g} />)
  }
  return <g>{out}</g>
}

/** Each new tree's sip from the pool: a thread of light from the pool to its foot, as thick as its true drop. */
function Sips({ t }: { t: number }) {
  const out: ReactElement[] = []
  for (let i = 1; i < Math.min(FIELD.length, 14); i++) {
    const at = treeAt(i)
    // The thread draws itself up from the pool to the new tree's foot, then lets go as the tree grows.
    const up = phase(t, at - 320, 320, 'inOut')
    const k = up * (1 - phase(t, at + 100, 300, 'in'))
    if (k <= 0) continue
    const slot = FIELD[i]
    const w = Math.max(1.2, drop(i) * 200)
    const x0 = POOL.x + (slot.x - POOL.x) * 0.25, y0 = POOL.y - 8
    const d = `M${x0.toFixed(1)} ${y0}Q${((x0 + slot.x) / 2).toFixed(1)} ${(Math.min(y0, slot.y) - 70).toFixed(1)} ${slot.x.toFixed(1)} ${slot.y.toFixed(1)}`
    out.push(<path key={i} d={d} fill="none" stroke={TP.stream} strokeWidth={w.toFixed(2)} strokeLinecap="round" opacity={0.8 * k} pathLength={100} strokeDasharray={`${(100 * up).toFixed(1)} 200`} />)
  }
  return <g>{out}</g>
}

/** The seventeen: each model's trees as a patch on the floor, its true number of them, and its lantern above. */
function Patches({ t, life }: { t: number; life: number }) {
  return (
    <g>
      {PATCHES.map((p) => {
        const k = patch3(t, p)
        if (k <= 0) return null
        const m = p.order === 0 ? Math.min(1, k * 1.15) : 1
        const n = p.order === 0 ? Math.round(p.trees * Math.min(1, phase(t, 16050, 500, 'out'))) : Math.round(p.trees * k)
        let d = ''
        for (let i = 0; i < n; i++) {
          const [px, py] = p.pts[i]
          const r = p.order === 0 ? 1 : 0.6 + 0.4 * k
          d += tiny(p.x + px * p.s * r, p.y + py * p.s * r, p.s)
        }
        const L = lanternAt(p)
        const lk = lantern3(t, p)
        const col = p.agent ? AGENT_COLOR[p.agent] : TP.limb
        const bob = 2 * sway(p.order + 50, life, 0.25)
        return (
          <g key={p.id}>
            <path d={d} fill={TP.blossom} stroke={TP.limb} strokeWidth={0.8} opacity={0.75 * m} />
            {lk > 0 && <Glow x={L.x} y={L.y} r={90 * p.s} color={col} k={0.5 * lk} />}
            <Lantern x={L.x} y={L.y + bob} s={0.5 * p.s} kind={p.kind} agent={p.agent ?? undefined} lit={lk} k={lk} />
          </g>
        )
      })}
    </g>
  )
}

/** Words on the screen, at their size whatever the camera does: each placed by the lens at the thing it names. */
function Word({ x, y, k, size = 30, children, anchor = 'middle', fill = TP.word, weight = 800 }: { x: number; y: number; k: number; size?: number; children: string; anchor?: 'start' | 'middle' | 'end'; fill?: string; weight?: number }) {
  if (k <= 0 || !children) return null
  return <text x={x.toFixed(1)} y={(y + (1 - k) * 8).toFixed(1)} opacity={k} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={fill} style={{ fontVariantNumeric: 'tabular-nums' }}>{children}</text>
}

function Scene({ t, life, view, fig, say, uid }: SceneArgs): ReactElement {
  const lens = lensAt(t, SHOTS, view)
  const flow = 100000 + life
  const inS1 = t < S1.end + 400
  const b = back2(t)
  const lv = leave3(t)
  // The one tree: whole in step 1; stepping back to its place in the grove in step 2; gathering with the rest in step 3.
  const q0 = gather3(t, 0, FIELD.length)
  const s0 = Math.exp(Math.log(1) + (Math.log(STEP_BACK.s) - Math.log(1)) * b)
  const tx0 = RX + (STEP_BACK.x - RX) * b, ty0 = FLOOR + (STEP_BACK.y - FLOOR) * b
  const p0 = SAN_PATCH.pts[0] ?? [0, 0]
  const gx = tx0 + (SAN_PATCH.x + p0[0] * SAN_PATCH.s - tx0) * q0
  const gy = ty0 + (SAN_PATCH.y + p0[1] * SAN_PATCH.s - ty0) * q0
  const gs = Math.exp(Math.log(s0) + (Math.log(0.009 * SAN_PATCH.s) - Math.log(s0)) * q0)
  const tree0 = `translate(${gx.toFixed(1)} ${gy.toFixed(1)}) scale(${gs.toFixed(4)}) translate(${-RX} ${-FLOOR})`
  const dim = phase(t, 8100, 600, 'out')
  const n = count2(t)
  const still = still2(t)

  // The count line in step 3: "17 models, 1,927 decision trees", counting as the patches arrive.
  const arrived = PATCHES.reduce((a, p) => a + (p.order === 0 ? 1 : Math.min(1, patch3(t, p) * 1.0001)), 0)
  const treesNow = PATCHES.reduce((a, p) => a + (p.order === 0 ? p.trees : p.trees * patch3(t, p)), 0)
  const total = say('total')
  const done = t >= S3.figureAt
  const models = done ? fig('MODELS_N') : String(Math.floor(arrived + 1e-6))
  const trees = done ? fig('TREES_TOTAL') : Math.round(treesNow).toLocaleString('en-IN')
  const totalNow = total.replace(fig('MODELS_N'), models).replace(fig('TREES_TOTAL'), trees)

  const [pwx, pwy] = scr(lens, POOL.x + POOL.rx + 20, POOL.y)
  const groups: { kind: 'demand' | 'ttf' | 'doubt'; key: string; x: number; y: number }[] = [
    { kind: 'demand', key: 'demand', x: 670, y: 842 },
    { kind: 'ttf', key: 'ttf', x: 690, y: 470 },
    { kind: 'doubt', key: 'doubt', x: 1420, y: 560 },
  ]

  return (
    <g>
      <MiniTreeDefs id={`${uid}-mini`} />
      <BeadDefs id={`${uid}-bead`} />
      <Camera t={t} view={view} shots={SHOTS} life={life} drift={2.5}>
        <MachineSet part="grove" view={view} uid={uid} />
        {t < S2.start + 600 && <SheetFoot t={t} />}
        {inS1 && <Inflow g={grow1(t, -2)} k={1 - dim} />}
        <Pool k={pool2(t) * (1 - lv)} still={still} life={life} />
        {t >= S2.start && <Sips t={t} />}
        {t >= S2.start && <Grove t={t} uid={uid} />}
        {q0 < 1 && (
          <g transform={tree0}>
            <TreeArt grow={(id) => grow1(t, id)} stream={stream1(t) * (1 - 0.6 * dim)} flow={flow} beads={beads1(t) * (1 - dim)}
              ask={(id) => ask1(t, id)} light={(id) => light1(t, id)} dim={dim} beadFill={`url(#${uid}-bead)`} queue={t < S2.start ? queue1(t) : undefined} />
            {t < S2.start + 600 && <g opacity={1 - phase(t, 8000, 450, 'in')}><Plates k={(id) => (id === -1 ? phase(t, 2950, 350, 'out') : plate1(t, id))} say={say} /></g>}
          </g>
        )}
        {t >= S3.start && <Patches t={t} life={life} />}
        {/* The light layer: the blossoms' cores and the lanterns' hearts, blurred and laid over (KIT's bloom). */}
        <Lights blur={10} strength={0.9}>
          {q0 < 1 && <g transform={tree0}><BlossomLights grow={(id) => grow1(t, id)} light={(id) => light1(t, id) * (1 - 0.5 * dim)} /></g>}
          {t >= S3.start && PATCHES.map((p) => {
            const lk = lantern3(t, p)
            if (lk <= 0) return null
            const L = lanternAt(p)
            return <circle key={p.id} cx={L.x} cy={L.y + 2 * sway(p.order + 50, life, 0.25)} r={13 * p.s} fill={p.agent ? AGENT_COLOR[p.agent] : TP.limb} opacity={lk} />
          })}
        </Lights>
      </Camera>

      {/* Step 2's words: the line once, "Still wrong" at the pool, and the count of trees. */}
      <Word x={800} y={96} k={label2(t) * (1 - lv)} size={40}>{say('corrects')}</Word>
      <Word x={pwx} y={pwy + 10} k={wrongLabel2(t) * (1 - lv)} anchor="start">{say('wrong')}</Word>
      {t >= S2.start && t < S3.start + 500 && (
        <g opacity={phase(t, 9900, 300, 'out') * (1 - lv)}>
          <path d={tiny(1352, 150, 3.6)} fill={TP.blossom} stroke={TP.limb} strokeWidth={1.5} />
          <Word x={1380} y={150} k={1} size={48} anchor="start">{t >= S2.figureAt ? fig('TREE_SANITATION_N') : String(Math.floor(n))}</Word>
        </g>
      )}

      {/* Step 3's words. */}
      {t >= S3.start && (
        <g>
          <Word x={800} y={104} k={total3(t)} size={52}>{totalNow}</Word>
          <Word x={800} y={152} k={lgbm3(t)} size={30} fill={TP.wordDim} weight={700}>{say('lgbm')}</Word>
          {groups.map((g) => {
            const [x, y] = scr(lens, g.x, g.y)
            return <Word key={g.key} x={x} y={y} k={groupLabel3(t, g.kind)} size={32}>{say(g.key)}</Word>
          })}
          <Word x={800} y={884} k={once3(t)} size={30} fill={TP.wordDim} weight={700}>{say('once')}</Word>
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
  // The sheet's foot (tonight's rows) on the first frame; the seventeen's middle on the last.
  handIn: { x: 800 + (-800 - -360) * 0.7, y: 450 + (600 - 470) * 0.7, s: 0.7 },
  handOut: { x: 800, y: 680, s: 1 },
}

export default mod
