// Beat 4 (B13, lane S3): "Decision trees learn the patterns". Rows leave the history's sheet and pour into the top of
// one tree, the real first tree of the Sanitation model, which grows level by level: its first questions in plain words,
// rows falling to one side or the other, each leaf filling as a bar as long as the tree's own answer there. The tree
// shrinks to a mark; more trees grow beside it, faster and faster, while "Still wrong" shortens; the field of trees
// gathers into 17 seals, one model at a time, in three groups. Poster: the seals, the count, "Trained once".
// Timeline and calls: docs/loop/lanes/s3.md.
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../../shared/types'
import { Seal } from '../cast'
import { Big, twoLines } from '../engine/common'
import { C, FONT_DISPLAY, FONT_TEXT, arc, cam, lerp, ph, seeded, shown, smooth } from '../engine/kit'
import type { SceneArgs, SceneModule } from '../engine/types'
import { figs } from '../figs'
import { MarkDef, TREE, Tree } from './b4-tree'

const DURATION = 15000
const KEYS: [number, number, number, number, number] = [1500, 6600, 9900, 12400, 15000]

// --- the pour: the sheet carried in from beat 3, its rows leaving one after another into the root
const SHEET = { x: 250, y: 360, w: 360, rows: 16, pitch: 17 }
const POUR_AT = 150
const POUR_N = 15
const POUR_STEP = 105
const POUR_FLY = 700
const SHEET_OUT = 1900

// --- the forest: a field of cells, each model owning a run as long as its share of the trees
const COLS = 22
const ROWS = 7
const DX = 43
const DY = 56
const FX = 600 - ((COLS - 1) * DX) / 2
const FY = 232
const N = COLS * ROWS
const JIT = (() => {
  const r = seeded(4)
  return Array.from({ length: COLS * ROWS }, () => [(r() - 0.5) * 10, (r() - 0.5) * 10, Math.floor(r() * 3)])
})()
const cellXY = (i: number): [number, number] => [FX + (i % COLS) * DX + (i ? JIT[i][0] : 0), FY + Math.floor(i / COLS) * DY + (i ? JIT[i][1] : 0)]
const SHRINK = 7200
const FIRST = [7800, 7950, 8150, 8330, 8490, 8630]
const RUSH = [8750, 9800]
const cellAt = (i: number) => (i < FIRST.length ? FIRST[i] : RUSH[0] + (RUSH[1] - RUSH[0]) * Math.pow((i - FIRST.length + 1) / (N - FIRST.length), 0.6))
const MARK_S = 0.064

// --- the seals: eight demand, eight time-to-fix in the same agent columns, the doubt set apart
const GATHER = 10400
const GATHER_STEP = 80
const GATHER_FLY = 500
type Kind = 'demand' | 'ttf' | 'doubt'
interface Model { id: string; agent?: AgentId; kind: Kind; trees: number }
const RAW = ((figs as unknown as { models?: Model[] }).models ?? []) as Model[]
const AGENTS = [...new Set(RAW.filter((m) => m.kind === 'demand').map((m) => m.agent))]
const MODELS: Model[] = [...RAW.filter((m) => m.kind === 'demand'), ...RAW.filter((m) => m.kind === 'ttf'), ...RAW.filter((m) => m.kind === 'doubt')]
const TOTAL = MODELS.reduce((s, m) => s + m.trees, 0)
const SEAL_S = 1.4
const ROW_Y = { demand: 215, ttf: 445 }
const DOUBT: [number, number] = [1045, 335]
const sealXY = (m: Model): [number, number] =>
  m.kind === 'doubt' ? DOUBT : [92 + Math.max(0, AGENTS.indexOf(m.agent)) * 104, ROW_Y[m.kind]]

/** Each model's run of cells (at least one), in group order, the runs filling the field exactly. */
const RUNS = (() => {
  if (!MODELS.length) return [] as { a: number; b: number; before: number }[]
  const out: { a: number; b: number; before: number }[] = []
  let a = 0
  let before = 0
  MODELS.forEach((m, j) => {
    const left = MODELS.length - j - 1
    const want = Math.round(((before + m.trees) / TOTAL) * N)
    const b = j === MODELS.length - 1 ? N : Math.max(a + 1, Math.min(N - left, want))
    out.push({ a, b, before })
    a = b
    before += m.trees
  })
  return out
})()
const modelOf = (i: number) => RUNS.findIndex((r) => i >= r.a && i < r.b)

/** Trees grown once cell i has filled: 1 to 6 for the first six, then each model's true count at the end of its run. */
function treesAt(i: number): number {
  const j = modelOf(i)
  if (j < 0) return 0
  const r = RUNS[j]
  const m = MODELS[j]
  if (j === 0 && i < FIRST.length) return i + 1
  const from = j === 0 ? FIRST.length : 0
  const k = i - r.a + 1 - from
  const n = r.b - r.a - from
  return r.before + from + Math.round(((m.trees - from) * k) / Math.max(1, n))
}

/** "Still wrong": shorter with each new tree of the first model, by less each time. No number: a picture of the error. */
function wrong(t: number): number {
  const n = RUNS.length ? RUNS[0].b : FIRST.length
  let e = 1
  for (let k = 1; k < n; k++) e -= (Math.pow(0.7, k - 1) - Math.pow(0.7, k)) * 0.9 * ph(t, cellAt(k), 240)
  return e
}

const digits = (s: string) => Number(s.replace(/[^0-9]/g, '')) || 0
const count = (n: number, final: string, done: boolean) => (done ? final : n.toLocaleString('en-IN'))

/** A row of the history: the five buckets' cells and the last column, as one strip of segments. */
const SEG = [6, 3, 3, 3, 3, 1.6]
function Row({ x, y, w, h, o = 1, fill = C.muted }: { x: number; y: number; w: number; h: number; o?: number; fill?: string }) {
  const gap = Math.max(2, w * 0.018)
  const unit = (w - gap * (SEG.length - 1)) / SEG.reduce((a, b) => a + b, 0)
  let cx = x - w / 2
  return (
    <g opacity={o}>
      {SEG.map((n, i) => {
        const r = <rect key={i} x={cx} y={y - h / 2} width={n * unit} height={h} rx={Math.min(3, h / 3)} fill={fill} opacity={i === SEG.length - 1 ? 0.6 : 1} />
        cx += n * unit + gap
        return r
      })}
    </g>
  )
}

/** The sheet carried in from beat 3: a stack of rows, with the column groups' tabs on top. It stays full: rows peel off. */
function Sheet({ t }: { t: number }) {
  const o = 1 - ph(t, SHEET_OUT, 500)
  if (o <= 0) return null
  return (
    <g opacity={o}>
      <rect x={SHEET.x - SHEET.w / 2 - 14} y={SHEET.y - 34} width={SHEET.w + 28} height={SHEET.rows * SHEET.pitch + 46} rx={14} fill={C.surface} />
      <Row x={SHEET.x} y={SHEET.y - 16} w={SHEET.w} h={12} fill={C.map.major} />
      {Array.from({ length: SHEET.rows }, (_, i) => (
        <Row key={i} x={SHEET.x} y={SHEET.y + 4 + i * SHEET.pitch} w={SHEET.w} h={10} o={0.55 + 0.45 * ((i * 7) % 5) / 4} />
      ))}
    </g>
  )
}

/** Rows peel off the sheet's top, one after another, and arc into the root's plate. */
function Pour({ t }: { t: number }) {
  const root = TREE.root
  if (!root) return null
  const out: ReactElement[] = []
  for (let i = 0; i < POUR_N; i++) {
    const s = POUR_AT + i * POUR_STEP
    if (t < s || t > s + POUR_FLY) continue
    const p = smooth(t, s, POUR_FLY)
    const [x, y] = arc(t, s, POUR_FLY, [SHEET.x, SHEET.y + 4], [root.x + (i % 3 - 1) * 60, root.y - root.h / 2 + 4], 120)
    out.push(<Row key={i} x={x} y={y} w={lerp(SHEET.w, 70, p)} h={lerp(10, 7, p)} o={1 - ph(t, s + POUR_FLY - 150, 150)} />)
  }
  return <g>{out}</g>
}

function Trees(a: SceneArgs): ReactElement {
  const { t, view: v, fig, say, uid } = a
  const mk = `${uid}-mk`
  const glow = `${uid}-glow`
  const root = TREE.root

  // the first tree, then its shrink into the field's first cell
  const sh = smooth(t, SHRINK + 250, 550)
  const [c0x, c0y] = cellXY(0)
  const s = lerp(1, MARK_S, sh)
  const tx = lerp(TREE.cx, c0x, sh)
  const ty = lerp(TREE.cy, c0y, sh)
  const treeO = 1 - ph(t, SHRINK + 700, 150)
  const words = 1 - ph(t, SHRINK, 250)

  // the field, and its gather into the seals
  const filled = (() => {
    let k = -1
    for (let i = 0; i < N; i++) if (t >= cellAt(i)) k = i
    return k
  })()
  const cells: ReactElement[] = []
  for (let i = 1; i < N && RUNS.length; i++) {
    const g = ph(t, cellAt(i), 260)
    if (g <= 0) continue
    const j = modelOf(i)
    const gs = GATHER + j * GATHER_STEP + Math.min(150, (i - RUNS[j].a) * 10)
    const fly = smooth(t, gs, GATHER_FLY)
    if (fly >= 1) continue
    const [x, y] = fly > 0 ? arc(t, gs, GATHER_FLY, cellXY(i), sealXY(MODELS[j]), 40) : cellXY(i)
    const sc = lerp(0.55, 1, g) * lerp(1, 0.4, fly)
    cells.push(<use key={i} href={`#${mk}${JIT[i][2]}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})`} opacity={g * (1 - ph(t, gs + GATHER_FLY * 0.6, GATHER_FLY * 0.4))} />)
  }
  // the first cell: the shrunk tree's own mark, gathered with the first model
  const g0 = GATHER + Math.min(0, 0)
  const fly0 = smooth(t, g0, GATHER_FLY)
  const mark0 = ph(t, SHRINK + 600, 200) * (1 - ph(t, g0 + GATHER_FLY * 0.6, GATHER_FLY * 0.4))
  const [m0x, m0y] = fly0 > 0 && MODELS.length ? arc(t, g0, GATHER_FLY, cellXY(0), sealXY(MODELS[0]), 40) : cellXY(0)

  const landed = MODELS.filter((_, j) => t >= GATHER + j * GATHER_STEP + GATHER_FLY).length
  const allIn = MODELS.length > 0 && landed === MODELS.length
  const treesNow = filled >= 0 ? treesAt(filled) : 0
  const treesFig = fig('TREES_TOTAL')
  const modelsFig = fig('MODELS_N')
  const treesDone = filled === N - 1 && treesNow === digits(treesFig)

  const field = shown(t, SHRINK + 500, 400, GATHER, 400)
  const counts = shown(t, SHRINK + 600, 400, 13000, 500)
  const poster = (k: number) => ph(t, 13000 + k * 150, 500)
  const label = (j0: number) => ph(t, GATHER + j0 * GATHER_STEP + 450, 400)
  const firstOf = (k: Kind) => MODELS.findIndex((m) => m.kind === k)

  return (
    <g transform={cam(t, v, DURATION, 600, 0.03)}>
      <defs>
        <radialGradient id={glow}>
          <stop offset="0" stopColor={C.model} stopOpacity={0.32} />
          <stop offset="1" stopColor={C.model} stopOpacity={0} />
        </radialGradient>
        {[0, 1, 2].map((k) => <MarkDef key={k} id={`${mk}${k}`} v={k} />)}
      </defs>

      {/* 1. the pour */}
      <Sheet t={t} />
      {root && <ellipse cx={root.x} cy={root.y} rx={340} ry={150} fill={`url(#${glow})`} opacity={shown(t, 400, 600, 2400, 900)} />}
      <Pour t={t} />

      {/* 2. the first tree, then 3. its shrink to a mark */}
      {treeO > 0 && (
        <g opacity={treeO} transform={sh > 0 ? `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(4)}) translate(${-TREE.cx} ${-TREE.cy})` : undefined}>
          <Tree t={t} words={words} />
        </g>
      )}

      {/* 3. the field: more trees, faster and faster */}
      {mark0 > 0 && <use href={`#${mk}0`} transform={`translate(${m0x.toFixed(1)} ${m0y.toFixed(1)}) scale(${lerp(1, 0.4, fly0).toFixed(3)})`} opacity={mark0} />}
      {cells}
      <Big x={600} y={150} text={say('corrects')} v={v} o={field} k={1.15} />
      <g opacity={field}>
        <text x={330} y={694} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={34} fill={C.fg}>{say('wrong')}</text>
        <rect x={352} y={672} width={560} height={26} rx={8} fill={C.map.building} />
        <rect x={352} y={672} width={560 * wrong(t)} height={26} rx={8} fill={C.muted} />
      </g>

      {/* the counts: trees, then models; they settle on the files' figures */}
      <g opacity={counts}>
        {treesFig && (
          <g>
            <use href={`#${mk}0`} transform="translate(1000 682) scale(1.15)" />
            <text x={1040} y={696} fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={40} fill={C.fg} style={{ fontVariantNumeric: 'tabular-nums' }}>{count(treesNow, treesFig, treesDone)}</text>
          </g>
        )}
        {modelsFig && landed > 0 && (
          <g opacity={ph(t, GATHER + GATHER_FLY, 300)}>
            <Seal x={790} y={682} s={0.55} kind="demand" k={1} />
            <text x={826} y={696} fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={40} fill={C.fg} style={{ fontVariantNumeric: 'tabular-nums' }}>{count(landed, modelsFig, allIn)}</text>
          </g>
        )}
      </g>

      {/* 4. the seals, one model at a time, in their three groups */}
      {MODELS.map((m, j) => {
        const k = ph(t, GATHER + j * GATHER_STEP + GATHER_FLY * 0.7, 350)
        if (k <= 0) return null
        const [x, y] = sealXY(m)
        return <Seal key={m.id} x={x} y={y} s={SEAL_S} kind={m.kind} agent={m.agent} k={k} />
      })}
      {firstOf('demand') >= 0 && <text x={44} y={ROW_Y.demand - 76} fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={34} fill={C.fg} opacity={label(firstOf('demand'))}>{say('demand')}</text>}
      {firstOf('ttf') >= 0 && <text x={44} y={ROW_Y.ttf - 76} fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={34} fill={C.fg} opacity={label(firstOf('ttf'))}>{say('ttf')}</text>}
      {firstOf('doubt') >= 0 && (
        <text textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={34} fill={C.fg} opacity={label(firstOf('doubt'))}>
          {twoLines(say('doubt'), true).map((l, i, all) => <tspan key={i} x={DOUBT[0]} y={DOUBT[1] - 70 - (all.length - 1 - i) * 40}>{l}</tspan>)}
        </text>
      )}

      {/* 5. the poster's words */}
      <Big x={600} y={640} text={say('total')} v={v} o={poster(0)} k={1.4} />
      <text x={600} y={694} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={700} fontSize={30} fill={C.muted} opacity={poster(1)}>{say('lgbm')}</text>
      <Big x={600} y={810} text={say('once')} v={v} o={poster(2)} k={1.05} />
    </g>
  )
}

const mod: SceneModule = {
  duration: DURATION,
  Scene: Trees,
  keys: KEYS,
  figureAt: 12400,
  handIn: { x: SHEET.x, y: SHEET.y + (SHEET.rows * SHEET.pitch) / 2, s: 1 },
  handOut: { x: 560, y: 335, s: 1 },
}
export default mod
