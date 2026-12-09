// Beat 4 (B13, lane S3): "Decision trees learn the patterns". Rows leave the history's sheet and pour into the top of
// one tree, the real first tree of the Sanitation model, which grows level by level: its first questions in plain words,
// rows falling to one side or the other by the real split, each leaf filling as a bar as long as the tree's own answer.
// The tree shrinks to a mark; a row of trees grows beside it, faster and faster, while "Still wrong" shortens on the
// model's real error; the row gathers into the first seal and each other model forms from its own trees, one at a time,
// in three groups, the tree count climbing to the files' total. Poster: the 17 seals, the count, "Trained once".
// Timeline and calls: docs/loop/lanes/s3.md.
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../../shared/types'
import { Seal } from '../cast'
import { Big, twoLines } from '../engine/common'
import { C, FONT_DISPLAY, FONT_TEXT, arc, cam, lerp, ph, shown, smooth } from '../engine/kit'
import type { SceneArgs, SceneModule } from '../engine/types'
import { figs } from '../figs'
import { MarkDef, TREE, Tree } from './b4-tree'

const DURATION = 15000
const KEYS: [number, number, number, number, number] = [1500, 6600, 9800, 12700, 15000]

// --- the pour: the sheet carried in from beat 3, its rows peeling off one after another into the root
const SHEET = { x: 250, y: 380, w: 360, rows: 16, pitch: 17 }
const POUR_AT = 150
const POUR_N = 15
const POUR_STEP = 105
const POUR_FLY = 700
const SHEET_OUT = 1900

// --- each new tree corrects the last: a row of marks, the first model's trees, faster and faster
const SHRINK = 7200
const MARK = 2.1
const ROW = { y: 400, x0: 118, dx: 88 }
const BAR = { x: 300, y: 560, w: 520, h: 30 }
const ROW_N = (() => {
  const last = ((figs as unknown as { models?: { trees: number }[] }).models ?? [])[0]?.trees ?? 0
  return [...[1, 2, 3, 4, 5, 6, 10, 20, 40, 80, 140].filter((n) => n < last), last]
})()
const ROW_AT = [7800, 8050, 8280, 8490, 8680, 8850, 9000, 9130, 9240, 9330, 9400, 9460].slice(0, ROW_N.length)
const rowXY = (i: number): [number, number] => [ROW.x0 + i * ROW.dx, ROW.y]

// --- the seals: the row gathers into the first; each other model forms from its own few trees, one at a time
const GATHER = 10400
const FLY = 500
const SPRIG = GATHER + 400
const SPRIG_STEP = 80
type Kind = 'demand' | 'ttf' | 'doubt'
interface Model { id: string; agent?: AgentId; kind: Kind; trees: number }
const RAW = ((figs as unknown as { models?: Model[] }).models ?? []) as Model[]
const AGENTS = [...new Set(RAW.filter((m) => m.kind === 'demand').map((m) => m.agent))]
const MODELS: Model[] = [...RAW.filter((m) => m.kind === 'demand'), ...RAW.filter((m) => m.kind === 'ttf'), ...RAW.filter((m) => m.kind === 'doubt')]
const CUM = MODELS.reduce<number[]>((a, m) => [...a, (a[a.length - 1] ?? 0) + m.trees], [])
const ROWS_Y = { demand: 210, ttf: 478 }
const DOUBT: [number, number] = [1075, 344]
const sealXY = (m: Model): [number, number] =>
  m.kind === 'doubt' ? DOUBT : [88 + Math.max(0, AGENTS.indexOf(m.agent)) * 110, ROWS_Y[m.kind]]
/** When seal j starts forming: the first from the row, the others from their sprigs. */
const formAt = (j: number) => (j === 0 ? GATHER : SPRIG + (j - 1) * SPRIG_STEP)
const sealAt = (j: number) => formAt(j) + (j === 0 ? FLY * 0.6 : 330)
const SPRIG_AT: [number, number][] = [[-30, 44], [0, 54], [30, 44]]

/** The tree count: 1 to 6 with the first trees, then faster to the first model's count; then each model's true count
 *  as its seal forms, at an even pace, landing on the files' total. */
function treeCount(t: number): number {
  if (!ROW_N.length || t < ROW_AT[0]) return ROW_N.length && t >= SHRINK + 600 ? ROW_N[0] : 0
  if (t < formAt(1) + 120) {
    let i = 0
    while (i + 1 < ROW_N.length && t >= ROW_AT[i + 1]) i++
    const next = ROW_AT[i + 1]
    if (next === undefined || ROW_N[i + 1] - ROW_N[i] <= 1) return ROW_N[i]
    return Math.round(lerp(ROW_N[i], ROW_N[i + 1], (t - ROW_AT[i]) / (next - ROW_AT[i])))
  }
  let n = CUM[0] ?? 0
  for (let j = 1; j < MODELS.length; j++) {
    const at = formAt(j) + 120
    if (t < at) break
    n = Math.round(lerp(CUM[j - 1], CUM[j], Math.min(1, (t - at) / 260)))
  }
  return n
}

/** "Still wrong": the first model's real error after its n-th tree (loop.figs.json `tree.still_wrong`; 1 = the first
 *  tree's), so the bar shortens with each new tree. No number is drawn on it. */
const SW = ((figs as unknown as { tree?: { still_wrong?: number[] } }).tree?.still_wrong ?? []) as number[]
const wrong = (n: number) => (SW.length ? SW[Math.max(0, Math.min(SW.length, n) - 1)] : 1)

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
        <Row key={i} x={SHEET.x} y={SHEET.y + 4 + i * SHEET.pitch} w={SHEET.w} h={10} o={0.55 + (0.45 * ((i * 7) % 5)) / 4} />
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
    // an even arc (smooth, not the ease), so the rows read as a stream rather than a pile at the plate
    const p = smooth(t, s, POUR_FLY)
    const [x0, y0, x1, y1] = [SHEET.x, SHEET.y + 4, root.x + ((i % 3) - 1) * 50, root.y - root.h / 2 + 6]
    const cx = (x0 + x1) / 2
    const cy = Math.min(y0, y1) - 50
    const u = 1 - p
    const x = u * u * x0 + 2 * u * p * cx + p * p * x1
    const y = u * u * y0 + 2 * u * p * cy + p * p * y1
    out.push(<Row key={i} x={x} y={y} w={lerp(SHEET.w * 0.8, 60, p)} h={lerp(10, 6, p)} o={1 - ph(t, s + POUR_FLY - 220, 220)} />)
  }
  return <g>{out}</g>
}

function Trees(a: SceneArgs): ReactElement {
  const { t, view: v, fig, say, uid } = a
  const mk = `${uid}-mk`
  const glow = `${uid}-glow`
  const root = TREE.root

  // the first tree, then its shrink into the row's first mark
  const sh = smooth(t, SHRINK + 250, 550)
  const [r0x, r0y] = rowXY(0)
  const treeH = TREE.base + TREE.bar - 60
  const s = lerp(1, (MARK * 46) / treeH, sh)
  const treeO = 1 - ph(t, SHRINK + 700, 150)
  const words = 1 - ph(t, SHRINK, 250)

  // the row: each new tree corrects the last, faster and faster; then it gathers into the first seal
  const marks: ReactElement[] = []
  ROW_N.forEach((_, i) => {
    const g = i === 0 ? ph(t, SHRINK + 600, 200) : ph(t, ROW_AT[i], 260)
    if (g <= 0) return
    const go = GATHER + i * 25
    const fly = smooth(t, go, FLY)
    if (fly >= 1) return
    const [x, y] = fly > 0 && MODELS.length ? arc(t, go, FLY, rowXY(i), sealXY(MODELS[0]), 50) : rowXY(i)
    const sc = MARK * (i === 0 ? 1 : lerp(0.5, 1, g)) * lerp(1, 0.25, fly)
    marks.push(<use key={i} href={`#${mk}${i % 3}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})`} opacity={g * (1 - ph(t, go + FLY * 0.6, FLY * 0.4))} />)
  })
  // each other model's own few trees, sprouting at its seal and folding into it
  const sprigs: ReactElement[] = []
  MODELS.forEach((m, j) => {
    if (j === 0) return
    const at = formAt(j)
    const [sx, sy] = sealXY(m)
    SPRIG_AT.forEach(([dx, dy], k) => {
      const g = ph(t, at + k * 30, 180)
      const fold = smooth(t, at + 190, 220)
      if (g <= 0 || fold >= 1) return
      const x = lerp(sx + dx, sx, fold)
      const y = lerp(sy + dy, sy, fold)
      sprigs.push(<use key={`${j}-${k}`} href={`#${mk}${(j + k) % 3}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(1.1 * lerp(0.6, 1, g) * lerp(1, 0.4, fold)).toFixed(3)})`} opacity={g * (1 - fold)} />)
    })
  })

  const n = treeCount(t)
  const landed = MODELS.filter((_, j) => t >= sealAt(j) + 200).length
  const treesFig = fig('TREES_TOTAL')
  const modelsFig = fig('MODELS_N')
  const allIn = MODELS.length > 0 && landed === MODELS.length
  const row = shown(t, SHRINK + 500, 400, GATHER, 400)
  const counts = shown(t, SHRINK + 600, 400, 13300, 500)
  const poster = (k: number) => ph(t, 13300 + k * 150, 500)
  const heading = (k: Kind) => {
    const j = MODELS.findIndex((m) => m.kind === k)
    return j < 0 ? 0 : ph(t, sealAt(j) + 150, 400)
  }
  const H = { fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 36, fill: C.fg } as const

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
      {root && <ellipse cx={root.x} cy={root.y} rx={360} ry={130} fill={`url(#${glow})`} opacity={shown(t, 300, 600, 2400, 900)} />}
      <Pour t={t} />

      {/* 2. the first tree, then 3. its shrink to the row's first mark */}
      {treeO > 0 && (
        <g opacity={treeO} transform={sh > 0 ? `translate(${lerp(TREE.cx, r0x, sh).toFixed(1)} ${lerp(TREE.cy, r0y, sh).toFixed(1)}) scale(${s.toFixed(4)}) translate(${-TREE.cx} ${-TREE.cy})` : undefined}>
          <Tree t={t} words={words} glow={glow} />
        </g>
      )}

      {/* 3. each new tree corrects the last */}
      <Big x={600} y={262} text={say('corrects')} v={v} o={row} k={1.2} />
      {marks}
      <g opacity={row}>
        <text x={BAR.x - 22} y={BAR.y + BAR.h / 2 + 12} textAnchor="end" {...H}>{say('wrong')}</text>
        <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={9} fill={C.map.building} />
        <rect x={BAR.x} y={BAR.y} width={BAR.w * wrong(n)} height={BAR.h} rx={9} fill={C.muted} />
      </g>

      {/* the counts: trees, then models; they settle on the files' figures */}
      <g opacity={counts}>
        {treesFig && (
          <g>
            <use href={`#${mk}0`} transform={`translate(${BAR.x + BAR.w + 70} ${BAR.y + 12}) scale(1.3)`} />
            <text x={BAR.x + BAR.w + 108} y={BAR.y + BAR.h / 2 + 15} {...H} fontSize={44} style={{ fontVariantNumeric: 'tabular-nums' }}>{count(n, treesFig, allIn)}</text>
          </g>
        )}
        {modelsFig && landed > 0 && (
          <g opacity={ph(t, sealAt(0) + 200, 300)}>
            <Seal x={BAR.x + 250} y={BAR.y + 14} s={0.45} kind="demand" k={1} />
            <text x={BAR.x + 284} y={BAR.y + BAR.h / 2 + 15} {...H} fontSize={44} style={{ fontVariantNumeric: 'tabular-nums' }}>{count(landed, modelsFig, allIn)}</text>
          </g>
        )}
      </g>

      {/* 4. the seals, one model at a time, in three groups under their questions */}
      {sprigs}
      {MODELS.map((m, j) => {
        const k = ph(t, sealAt(j), 380)
        if (k <= 0) return null
        const [x, y] = sealXY(m)
        return <Seal key={m.id} x={x} y={y} s={1} kind={m.kind} agent={m.agent} k={k} />
      })}
      <text x={40} y={ROWS_Y.demand - 74} {...H} opacity={heading('demand')}>{say('demand')}</text>
      <text x={40} y={ROWS_Y.ttf - 74} {...H} opacity={heading('ttf')}>{say('ttf')}</text>
      <text textAnchor="middle" {...H} fontSize={34} opacity={heading('doubt')}>
        {twoLines(say('doubt'), true).map((l, i, all) => <tspan key={i} x={DOUBT[0]} y={DOUBT[1] - 74 - (all.length - 1 - i) * 40}>{l}</tspan>)}
      </text>

      {/* 5. the poster's words */}
      <Big x={600} y={662} text={say('total')} v={v} o={poster(0)} k={1.5} />
      <text x={600} y={716} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={700} fontSize={32} fill={C.muted} opacity={poster(1)}>{say('lgbm')}</text>
      <Big x={600} y={822} text={say('once')} v={v} o={poster(2)} k={1.1} />
    </g>
  )
}

const mod: SceneModule = {
  duration: DURATION,
  Scene: Trees,
  keys: KEYS,
  figureAt: 12700,
  handIn: { x: SHEET.x, y: SHEET.y + (SHEET.rows * SHEET.pitch) / 2, s: 1 },
  handOut: { x: 560, y: 344, s: 1 },
}
export default mod
