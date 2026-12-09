// Beat 4 (B13, lane S3): "Decision trees learn the patterns". Rows leave the history's sheet and pour into the top of
// one tree, the real first tree of the Sanitation model, which grows level by level: its first questions in plain words,
// rows falling to one side or the other by the real split, each leaf filling as a bar as long as the tree's own answer.
// The tree shrinks to a mark; a row of trees grows beside it, faster and faster, while "Still wrong" shortens on the
// model's real error; the row closes into one tree that hops into the first seal, and after a hold each other model
// forms from its own trees, one at a time, in three groups, the tree count climbing to the files' total. Poster: the 17
// seals, "17 models, 1,927 decision trees" (each number once), "Trained once".
// Timeline and calls: docs/loop/lanes/s3.md.
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../../shared/types'
import { Seal } from '../cast'
import { Big, twoLines } from '../engine/common'
import { C, FONT_DISPLAY, FONT_TEXT, arc, cam, lerp, lin, ph, shown, smooth } from '../engine/kit'
import type { SceneArgs, SceneModule } from '../engine/types'
import { figs } from '../figs'
import { SHEET as B3, H, Rows as B3Rows } from './b3-parts'
import { MarkDef, ROOT_CALM, TREE, Tree } from './b4-tree'

const DURATION = 15000
const KEYS: [number, number, number, number, number] = [1300, 5900, 8650, 10100, 15000]

// --- the pour: beat 3's sheet, drawn as S2's b3-parts draws it (the same rows, cells and pitch), 388 units wide and
// centred at (250, 516). In the hand-off beat 3's poster shrinks onto exactly this sheet (its handOut's s is its pushed
// sheet's width over 388), so the cut does not move. Its rows then leave it, top first, and stream into the root question.
const IN = { x: 250, y: 516, w: 388 }
const B3_ROWS = Math.max(1, H.rows.length)
const B3_PITCH = Math.min(19, (B3.rowsEnd - B3.rows) / B3_ROWS)
const B3_H = Math.max(4, B3_PITCH - 4)
const B3_CX = (B3.x0 + B3.x1) / 2
const B3_CY = (B3.top + B3.bottom) / 2
const IN_K = IN.w / (B3.x1 - B3.x0)
/** The pour waits for the hand-off (420 ms) to land the sheet, then empties it, top row first. */
const POUR_AT = 450
const POUR_STEP = 44
const POUR_FLY = 820
const SHEET_OUT = POUR_AT + B3_ROWS * POUR_STEP

// --- each new tree corrects the last: a row of marks, the first model's trees, faster and faster
const SHRINK = 6400
const MARK = 2.1
const ROW = { y: 400, x0: 118, dx: 88 }
const BAR = { x: 300, y: 560, w: 500, h: 30 }
const ROW_N = (() => {
  const last = ((figs as unknown as { models?: { trees: number }[] }).models ?? [])[0]?.trees ?? 0
  return [...[1, 2, 3, 4, 5, 6, 10, 20, 40, 80, 140].filter((n) => n < last), last]
})()
const ROW_AT = [7000, 7220, 7420, 7600, 7760, 7900, 8020, 8120, 8200, 8265, 8315, 8355].slice(0, ROW_N.length)
const rowXY = (i: number): [number, number] => [ROW.x0 + i * ROW.dx, ROW.y]

// --- the seals: the row closes into one tree and hops into the first seal; after a hold, each other model forms from
// its own few trees, one at a time, 80 ms apart
const COLLAPSE = 8800
const HOP = 9200
const HOP_DUR = 450
/** The first seal lands by HOP + 550; a 600 ms hold; then the others. */
const OTHERS = HOP + 550 + 600
const STEP = 80
type Kind = 'demand' | 'ttf' | 'doubt'
interface Model { id: string; agent?: AgentId; kind: Kind; trees: number }
const RAW = ((figs as unknown as { models?: Model[] }).models ?? []) as Model[]
const AGENTS = [...new Set(RAW.filter((m) => m.kind === 'demand').map((m) => m.agent))]
const MODELS: Model[] = [...RAW.filter((m) => m.kind === 'demand'), ...RAW.filter((m) => m.kind === 'ttf'), ...RAW.filter((m) => m.kind === 'doubt')]
const CUM = MODELS.reduce<number[]>((a, m) => [...a, (a[a.length - 1] ?? 0) + m.trees], [])
const ROWS_Y = { demand: 210, ttf: 478 }
const DOUBT: [number, number] = [1062, 344]
const sealXY = (m: Model): [number, number] =>
  m.kind === 'doubt' ? DOUBT : [88 + Math.max(0, AGENTS.indexOf(m.agent)) * 110, ROWS_Y[m.kind]]
/** When seal j starts forming: the first from the row's hop, the others from their sprigs. */
const formAt = (j: number) => (j === 0 ? HOP : OTHERS + (j - 1) * STEP)
const sealAt = (j: number) => formAt(j) + 250
const SPRIG_AT: [number, number][] = [[-30, 44], [0, 54], [30, 44]]
/** The running counts settle, then leave before the poster's sentence arrives; it lands at 12.8 s. */
const COUNTS_OUT = 12050
const SAY_AT = 12350
const FIGURE_AT = SAY_AT + 450

/** The tree count: 1 to 6 with the first trees, then faster to the first model's count; then each model's true count
 *  as its seal forms, at an even pace, landing on the files' total. */
function treeCount(t: number): number {
  if (!ROW_N.length || t < ROW_AT[0]) return 0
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
    n = Math.round(lerp(CUM[j - 1], CUM[j], Math.min(1, (t - at) / 220)))
  }
  return n
}

/** "Still wrong": the first model's real error after its n-th tree (loop.figs.json `tree.still_wrong`; 1 = the first
 *  tree's), so the bar shortens with each new tree. No number is drawn on it. */
const SW = ((figs as unknown as { tree?: { still_wrong?: number[] } }).tree?.still_wrong ?? []) as number[]
const wrong = (n: number) => (SW.length ? SW[Math.max(0, Math.min(SW.length, n) - 1)] : 1)

const count = (n: number, final: string, done: boolean) => (done ? final : n.toLocaleString('en-IN'))

/** Beat 3's sheet at beat 4's size and place. Each row goes as it leaves. */
function Sheet({ t }: { t: number }) {
  const o = 1 - ph(t, SHEET_OUT, 400)
  if (o <= 0) return null
  return (
    <g opacity={o} transform={`translate(${IN.x} ${IN.y}) scale(${IN_K.toFixed(4)}) translate(${-B3_CX} ${-B3_CY})`}>
      <rect x={B3.x0} y={B3.top} width={B3.x1 - B3.x0} height={B3.bottom - B3.top} rx={16} fill={C.surface} />
      <B3Rows at={(i) => (t < POUR_AT + i * POUR_STEP ? 1 : 0)} pitch={B3_PITCH} />
      {[0, 1, 2].map((k) => (
        <rect key={k} x={B3.x0 + 4} y={B3.rows + B3_ROWS * B3_PITCH + k * B3_PITCH} width={B3.x1 - B3.x0 - 8} height={B3_H} rx={4} fill={C.map.building} opacity={0.6 - k * 0.18} />
      ))}
    </g>
  )
}

/** Each row leaves its place in the sheet whole and flies on an even arc into the root's question, narrowing as it goes. */
function Pour({ t }: { t: number }) {
  const root = TREE.root
  if (!root) return null
  const out: ReactElement[] = []
  for (let i = 0; i < B3_ROWS; i++) {
    const s = POUR_AT + i * POUR_STEP
    if (t < s || t > s + POUR_FLY) continue
    // half linear, half smooth: the rows spread along the path and read as a stream, not a pile at either end
    const p = (lin(t, s, POUR_FLY) + smooth(t, s, POUR_FLY)) / 2
    const ry = B3.rows + i * B3_PITCH + B3_H / 2
    const [x0, y0] = [IN.x, IN.y + (ry - B3_CY) * IN_K]
    const [x1, y1] = [root.x + ((i % 5) - 2) * 70, root.y - root.h / 2 + 8]
    const cx = lerp(x0, x1, 0.35)
    const cy = Math.min(y0, y1) - 60
    const u = 1 - p
    const x = u * u * x0 + 2 * u * p * cx + p * p * x1
    const y = u * u * y0 + 2 * u * p * cy + p * p * y1
    const sx = lerp(IN_K, 130 / (B3.x1 - B3.x0 - 8), p)
    const sy = lerp(IN_K, 0.6, p)
    out.push(
      <g key={i} opacity={1 - ph(t, s + POUR_FLY - 180, 180)} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-B3_CX} ${(-ry).toFixed(1)})`}>
        <B3Rows at={(j) => (j === i ? 1 : 0)} pitch={B3_PITCH} />
      </g>,
    )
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

  // the row: each new tree corrects the last, faster and faster; then it closes into one tree, which hops into the seal
  const marks: ReactElement[] = []
  const close = smooth(t, COLLAPSE, 400)
  ROW_N.forEach((_, i) => {
    const g = i === 0 ? ph(t, SHRINK + 600, 200) : ph(t, ROW_AT[i], 260)
    if (g <= 0) return
    if (i > 0 && t >= COLLAPSE + 400) return
    let [x, y] = rowXY(i)
    let sc = MARK * (i === 0 ? 1 : lerp(0.5, 1, g))
    let o = g
    if (i > 0) {
      x = lerp(x, r0x, close)
      o *= 1 - ph(t, COLLAPSE + 260, 140)
    } else if (t >= HOP && MODELS.length) {
      const p = smooth(t, HOP, HOP_DUR)
      ;[x, y] = arc(t, HOP, HOP_DUR, rowXY(0), sealXY(MODELS[0]), 70)
      sc = lerp(MARK, 1.1, p)
      o = 1 - ph(t, HOP + 300, 150)
      if (o <= 0) return
    }
    marks.push(<use key={i} href={`#${mk}${i % 3}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})`} opacity={o} />)
  })
  // each other model's own few trees, sprouting at its seal and folding into it
  const sprigs: ReactElement[] = []
  MODELS.forEach((m, j) => {
    if (j === 0) return
    const at = formAt(j)
    const [sx, sy] = sealXY(m)
    SPRIG_AT.forEach(([dx, dy], k) => {
      const g = ph(t, at + k * 25, 150)
      const fold = smooth(t, at + 150, 200)
      if (g <= 0 || fold >= 1) return
      sprigs.push(<use key={`${j}-${k}`} href={`#${mk}${(j + k) % 3}`} transform={`translate(${lerp(sx + dx, sx, fold).toFixed(1)} ${lerp(sy + dy, sy, fold).toFixed(1)}) scale(${(1.1 * lerp(0.6, 1, g) * lerp(1, 0.4, fold)).toFixed(3)})`} opacity={g * (1 - fold)} />)
    })
  })

  const n = treeCount(t)
  const landed = MODELS.filter((_, j) => t >= sealAt(j) + 100).length
  const treesFig = fig('TREES_TOTAL')
  const modelsFig = fig('MODELS_N')
  const allIn = MODELS.length > 0 && landed === MODELS.length
  const row = shown(t, SHRINK + 500, 400, COLLAPSE, 400)
  const counts = shown(t, SHRINK + 600, 400, COUNTS_OUT, 250)
  const heading = (k: Kind) => {
    const j = MODELS.findIndex((m) => m.kind === k)
    return j < 0 ? 0 : ph(t, sealAt(j) + 150, 400)
  }
  const H = { fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 40, fill: C.fg } as const
  const num = { ...H, fontSize: 48, style: { fontVariantNumeric: 'tabular-nums' } } as const

  return (
    <g transform={cam(t, v, DURATION, 600, 0.03)}>
      <defs>
        <radialGradient id={glow}>
          <stop offset="0" stopColor={C.model} stopOpacity={0.34} />
          <stop offset="1" stopColor={C.model} stopOpacity={0} />
        </radialGradient>
        {[0, 1, 2].map((k) => <MarkDef key={k} id={`${mk}${k}`} v={k} />)}
      </defs>

      {/* 1. the pour */}
      <Sheet t={t} />
      {root && <ellipse cx={root.x} cy={root.y} rx={540} ry={170} fill={`url(#${glow})`} opacity={shown(t, 150, 600, ROOT_CALM, 800)} />}
      <Pour t={t} />

      {/* 2. the first tree, then 3. its shrink to the row's first mark */}
      {treeO > 0 && (
        <g opacity={treeO} transform={sh > 0 ? `translate(${lerp(TREE.cx, r0x, sh).toFixed(1)} ${lerp(TREE.cy, r0y, sh).toFixed(1)}) scale(${s.toFixed(4)}) translate(${-TREE.cx} ${-TREE.cy})` : undefined}>
          <Tree t={t} words={words} glow={glow} />
        </g>
      )}

      {/* 3. each new tree corrects the last */}
      <Big x={600} y={262} text={say('corrects')} v={v} o={row} k={1.25} />
      {marks}
      {row > 0 && (<g opacity={row}>
        <text x={BAR.x - 22} y={BAR.y + BAR.h / 2 + 14} textAnchor="end" {...H}>{say('wrong')}</text>
        <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={9} fill={C.map.building} />
        <rect x={BAR.x} y={BAR.y} width={BAR.w * wrong(n)} height={BAR.h} rx={9} fill={C.muted} />
      </g>)}

      {/* the counts: trees, then models; they settle on the files' figures and leave before the sentence arrives (gone
          from the drawing once faded, so the poster's text carries each number once) */}
      {counts > 0 && (<g opacity={counts}>
        {treesFig && n > 0 && (
          <g>
            <use href={`#${mk}0`} transform={`translate(${BAR.x + BAR.w + 70} ${BAR.y + 12}) scale(1.4)`} />
            <text x={BAR.x + BAR.w + 110} y={BAR.y + BAR.h / 2 + 17} {...num}>{count(n, treesFig, allIn)}</text>
          </g>
        )}
        {modelsFig && landed > 0 && (
          <g opacity={ph(t, sealAt(0) + 200, 300)}>
            <Seal x={BAR.x + 240} y={BAR.y + 14} s={0.5} kind="demand" k={1} />
            <text x={BAR.x + 280} y={BAR.y + BAR.h / 2 + 17} {...num}>{count(landed, modelsFig, allIn)}</text>
          </g>
        )}
      </g>)}

      {/* 4. the seals, one model at a time, in three groups under their questions */}
      {sprigs}
      {MODELS.map((m, j) => {
        const k = ph(t, sealAt(j), 300)
        if (k <= 0) return null
        const [x, y] = sealXY(m)
        return <Seal key={m.id} x={x} y={y} s={1} kind={m.kind} agent={m.agent} k={k} />
      })}
      <text x={36} y={ROWS_Y.demand - 76} {...H} opacity={heading('demand')}>{say('demand')}</text>
      <text x={36} y={ROWS_Y.ttf - 76} {...H} opacity={heading('ttf')}>{say('ttf')}</text>
      <text textAnchor="middle" {...H} fontSize={38} opacity={heading('doubt')}>
        {twoLines(say('doubt'), true).map((l, i, all) => <tspan key={i} x={DOUBT[0]} y={DOUBT[1] - 76 - (all.length - 1 - i) * 44}>{l}</tspan>)}
      </text>

      {/* 5. the poster's words: the sentence lands by 12.8 s */}
      <Big x={600} y={664} text={say('total')} v={v} o={ph(t, SAY_AT, 450)} k={1.5} />
      <text x={600} y={722} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={700} fontSize={36} fill={C.muted} opacity={ph(t, SAY_AT + 150, 500)}>{say('lgbm')}</text>
      <Big x={600} y={826} text={say('once')} v={v} o={ph(t, SAY_AT + 300, 500)} k={1.15} />
    </g>
  )
}

const mod: SceneModule = {
  duration: DURATION,
  Scene: Trees,
  keys: KEYS,
  figureAt: FIGURE_AT,
  // the sheet's centre at its own size (388 units wide = s 1): beat 3's handOut is its sheet's centre, s its width over 388
  handIn: { x: IN.x, y: IN.y, s: 1 },
  handOut: { x: 560, y: 344, s: 1 },
}
export default mod
