// Beat 3, one step: "Six months of Indore, simulated" (B15 HIST; docs/briefs/B15-loop-round-3.md, press 3: R65, R66, C46,
// C48, C49). An empty table with its headers; row 1 writes itself (the citizen's sample words, then its cells left to
// right), row 2 a little faster, rows 3 to 6 faster still: the same garbage report at the BCC Food Court on six evenings.
// Real things carry the brass mark. The first rows then fold into many thin rules (the table's length) and three counts
// land in words; last, tonight's row is written in amber with its last cell empty: "?". That cell is beat 4's hand-off.
// No metaphor objects: words, numbers, cells and lines. A picture of t; every value from a row, fig() or say().
import { LAMP, STAGE, alpha } from '../../art'
import { round3, type HistRow } from '../../data'
import { C, lin, smooth } from '../../engine/kit'
import type { SceneArgs, SceneModule } from '../../engine/types'
import { stepsOf } from '../../figs'
import { Cell, PT, RULE, RULE_HEAD, RealMark, WEIGHT, Words, write } from '../../kit/plain'
import { BODY, Header, NCOL, PAD, ROW_H, Row, Rule, SIZE, Ticks, W, X0, block, cellsOf, colW, colX, measure, rowTop, type RowPlan } from './table'
import { T3 } from './cues'

const ids = stepsOf(3).map((s) => s.id)
// B16 round 2 (the 46 s budget): four rows land, at the row rule's floor; the two that fold are the first two samples, the
// two kept are the last two (the end frame's rows are unchanged)
const ALL = round3.history.samples
const ROWS: HistRow[] = ALL.length > 4 ? [...ALL.slice(0, 2), ...ALL.slice(-2)] : ALL
const TONIGHT: HistRow = round3.history.tonight
/** The rows that stay readable on the end frame: the last two, nearest tonight. The ones before fold into the rules. */
const KEEP = Math.min(2, ROWS.length)
const FOLDED = ROWS.length - KEEP

// ---- the clock (beat ms at rate 1): every time is the cue sheet's (cues.ts, B16)
const HEAD_AT = T3.head
/** A row's plan: its sample words, then its cells from `cells`, each a little after the one on its left, all landing at
 *  `land` (one landing a row; the pacing rule, B16). */
function rowPlan(words: number, wordsDur: number, cells: number, land: number): RowPlan {
  const p = block(words, wordsDur, land, 0)
  p.at = p.at.map((a, c) => (c === 0 ? a : cells))
  p.dur = p.dur.map((d, c) => (c === 0 ? d : land - cells))
  return p
}
const PLANS: RowPlan[] = ROWS.map((_, i) => {
  const r = T3.rows[Math.min(i, T3.rows.length - 1)]
  return rowPlan(r.words, r.wordsDur, r.cells, r.land)
})
const WRITTEN = T3.rows[T3.rows.length - 1].land
const FOLD_AT = T3.fold
const FOLD = T3.foldDur
const COUNT_AT = T3.count
const TONIGHT_AT = T3.tonightWords
const TONIGHT_PLAN = rowPlan(T3.tonightWords, T3.tonightWordsDur, T3.tonightCells, T3.tonightLand)
const FIGURE_AT = T3.tonightLand
const END = T3.end

// ---- the end frame's geometry (safe-area units)
/** The block of thin rules the folded rows become, at the table's head, with a band in its middle for the counts and the
 *  line that says what the rules are (the lead's list, 17:50: a stranger took them for empty rows). */
const BLOCK_H = 290
const BAND = 124
const PITCH = 7
/** Room above tonight's row for its name, "Tonight" (the lead's list: it is the case to predict, not a past one). */
const GAP = 50
const keptTop = (k: number) => BODY + BLOCK_H + k * ROW_H
const TONIGHT_TOP = keptTop(KEEP) + GAP
const BAND_Y = BODY + (BLOCK_H - BAND) / 2
const LINES: number[] = (() => {
  const ys: number[] = []
  for (let y = BODY + PITCH; y < BAND_Y - 4; y += PITCH) ys.push(y)
  for (let y = BAND_Y + BAND + 4; y < BODY + BLOCK_H - 2; y += PITCH) ys.push(y)
  return ys
})()
const LEGEND_Y = 872

/** Where tonight's row sits on the last frame, for beat 4 (TREE): its box and each column's left edge. */
export const HIST_OUT = { x: X0, y: TONIGHT_TOP, w: W, h: ROW_H, cols: Array.from({ length: 7 }, (_, c) => ({ x: colX(c), w: colW(c) })) }

function Scene({ t, view, say: sayRaw, fig, summit, uid }: SceneArgs) {
  // Never throw on a missing word: an empty string draws nothing.
  const say = (k: string) => { try { return sayRaw(k) } catch { return '' } }
  const summitSlot = summit.reports.find((r) => r.id === 'garbage')?.slot ?? TONIGHT.slot
  const slot = (s: string) => {
    let base = ''
    try { base = fig('SUMMIT_GARBAGE_SLOT') } catch { /* fall back to the slot as stored */ }
    if (!base) return s
    const [a, b] = s.split('-'), [A, B] = summitSlot.split('-')
    return s === summitSlot ? base : base.replace(A, a).replace(B, b)
  }
  const w3 = { say, slot }
  const f = smooth(t, FOLD_AT, FOLD)
  const fade = 1 - lin(t, FOLD_AT, 380)
  const tonightK = write(t, TONIGHT_AT, 500)
  const counts = ['days', 'places', 'reports'].map(say).filter(Boolean)
  const cw = counts.map((s) => measure(s, PT.big, WEIGHT.big))
  const cgap = 90
  let cx = X0 + (W - cw.reduce((s, w) => s + w, 0) - cgap * (counts.length - 1)) / 2
  // B16 (R79): the short legend; it lands with the counts, the table's summary (cues.ts)
  const legend = say('legend_short') || say('legend')
  const legendHead = legend.includes(':') ? legend.slice(0, legend.indexOf(':')) : ''
  const legendO = write(t, COUNT_AT, T3.countLand - COUNT_AT)
  const tonight = say('tonight')
  // the kept rows only move in the fold: not a new landing (pace off once they move)
  const moved = t >= FOLD_AT
  // the two "?" cells (C71) and their questions, word for word as press 6 asks them
  const Q = [
    { c: 6, text: say('q_reports'), at: T3.tonightCells, land: T3.tonightLand },
    { c: 7, text: say('q_fix'), at: T3.tonightCells, land: T3.tonightLand },
  ]
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-lamp`} cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor={LAMP.warm} stopOpacity={0.08} />
          <stop offset="1" stopColor={LAMP.warm} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* a quiet dark room: the machine's warm black, a faint warmth from above */}
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={STAGE.machine.bg} />
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={`url(#${uid}-lamp)`} />

      <Header t={t} at={HEAD_AT} say={say} />
      {/* the empty table: one ruled line per row to come */}
      {ROWS.map((_, r) => {
        const folded = r < FOLDED
        const top = folded ? rowTop(r) + (BODY + r * PITCH - rowTop(r)) * f : rowTop(r) + (keptTop(r - FOLDED) - rowTop(r)) * f
        return <Rule key={`r${r}`} t={t} at={HEAD_AT + 300 + r * 90} y={top + ROW_H * (folded ? 1 - f : 1)} o={folded ? 1 - f : 1} />
      })}
      {/* the history's length: the first rows fold into many thin rules, written fast, top to bottom */}
      {f > 0 && LINES.map((y, j) => <Rule key={`l${j}`} t={t} at={FOLD_AT + 220 + (j * 760) / LINES.length} y={y} sw={1.2} o={0.9} />)}
      {f > 0 && LINES.map((y, j) => <Ticks key={`k${j}`} t={t} at={FOLD_AT + 220 + (j * 760) / LINES.length} y={y} h={PITCH - 2} o={0.75} />)}
      {counts.map((text, i) => {
        const x = cx
        cx += cw[i] + cgap
        // all three landing together, with the legend (one landing)
        return <Words key={text} x={x} y={BAND_Y + 76} text={text} size={PT.big} weight={WEIGHT.big} tone="plain" o={write(t, COUNT_AT, T3.countLand - COUNT_AT)} />
      })}

      {ROWS.map((row, r) => {
        const folded = r < FOLDED
        const top = folded ? rowTop(r) + (BODY + r * PITCH - rowTop(r)) * f : rowTop(r) + (keptTop(r - FOLDED) - rowTop(r)) * f
        const cells = cellsOf(row, w3, row.words || say(`words_${r + 1}`))
        return <Row key={row.date + r} t={t} cells={cells} p={PLANS[r]} top={top} o={folded ? fade : 1} pace={moved ? 'off' : 'row'} />
      })}

      {/* tonight: the bins report, in the citizen's amber, its last cell empty */}
      {tonightK > 0 && (
        <g>
          <rect x={X0} y={TONIGHT_TOP} width={W} height={ROW_H} fill={alpha(C.accent, 0.07 * tonightK)} />
          <Rule t={t} at={TONIGHT_AT} y={TONIGHT_TOP} color={alpha(C.accent, 0.6)} sw={2} />
          <Rule t={t} at={TONIGHT_AT + 100} y={TONIGHT_TOP + ROW_H} color={alpha(C.accent, 0.6)} sw={2} />
        </g>
      )}
      {/* "Tonight" lands with its row's cells (one landing) */}
      {tonight && <Words x={X0 + PAD} y={TONIGHT_TOP - 16} text={tonight} size={PT.body} weight={WEIGHT.head} tone="bright" pace="row" o={write(t, T3.tonightCells, T3.tonightLand - T3.tonightCells)} />}
      <Row t={t} cells={cellsOf(TONIGHT, w3, TONIGHT.words || say('words_1'))} p={TONIGHT_PLAN} top={TONIGHT_TOP} bright />
      {/* the two empty cells, boxed in amber, each question under its own: they land with tonight's row (C71) */}
      {Q.map(({ c, text, at, land }, i) => {
        const x = colX(c), w = colW(c)
        const box = write(t, T3.tonightCells, T3.tonightLand - T3.tonightCells)
        const k = write(t, at, land - at)
        const y = TONIGHT_TOP + ROW_H + 44 + i * 50
        return (
          <g key={c}>
            {box > 0 && <rect x={x + 6} y={TONIGHT_TOP + 8} width={w - 12} height={ROW_H - 16} rx={10} fill="none" stroke={C.accent} strokeWidth={2.5} opacity={box} />}
            {k > 0 && text && (
              <g>
                <line x1={x + w / 2} x2={x + w / 2} y1={TONIGHT_TOP + ROW_H - 8} y2={y - PT.head * 0.85} stroke={C.accent} strokeWidth={2.5} opacity={k} />
                <Words x={x + w / 2 + 14} y={y} text={text} size={PT.head} weight={WEIGHT.head} tone="bright" anchor="end" o={k} />
              </g>
            )}
          </g>
        )
      })}

      {/* one legend line, at the foot: what the brass mark means, and that the reports are simulated */}
      {legendO > 0 && (
        <g opacity={legendO}>
          {legendHead && <RealMark x={X0 + PAD} y={LEGEND_Y} w={measure(legendHead)} size={SIZE} />}
          <Words x={X0 + PAD} y={LEGEND_Y} text={legend} size={SIZE} tone="plain" />
        </g>
      )}
      {/* the head rule again over the folding rows, so the table's top edge stays crisp */}
      {f > 0 && f < 1 && <line x1={X0} x2={X0 + W} y1={BODY} y2={BODY} stroke={RULE_HEAD} strokeWidth={2} />}
      {f > 0 && <line x1={X0} x2={X0 + W} y1={BODY + BLOCK_H} y2={BODY + BLOCK_H} stroke={RULE} strokeWidth={1.5} opacity={f} />}
    </g>
  )
}

const beat: SceneModule = {
  steps: [
    { id: ids[0] ?? 'history', end: END, keys: [PLANS[0]?.end ?? 4000, WRITTEN, TONIGHT_AT, END], figureAt: Math.min(FIGURE_AT, END - 2000) },
  ],
  Scene,
  // Tonight's row on the last frame: the centre of its box (HIST_OUT), at scale 1. Beat 4 takes it from there as a strip.
  handOut: { x: X0 + W / 2, y: TONIGHT_TOP + ROW_H / 2, s: 1 },
}
export default beat
