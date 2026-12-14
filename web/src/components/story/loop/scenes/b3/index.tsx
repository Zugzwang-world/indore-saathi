// Beat 3: "Six months of Indore, simulated" (B18 TABLES; docs/briefs/B18-final-polish.md, R92, R99, C112). One screen, four
// blocks, one press each: the header and two example rows; one more row; the table's length (thin rules and the three
// counts); tonight's row, its last two cells empty and red: "?" and "?", with the two questions under them. A vertical
// line at every column edge, a heavy rule under the header, every cell padded. Real places and dates keep the brass mark.
// A picture of t (never of the block), so a merged block, ← and a press mid-block all draw right.
import { LAMP, STAGE, AGENT, alpha } from '../../art'
import { round3, type HistRow } from '../../data'
import { words } from '../../figs'
import { C } from '../../engine/kit'
import { beatOfParts, screenIds, type Part } from '../../engine/parts'
import type { SceneArgs } from '../../engine/types'
import { PT, RealMark, WEIGHT, Words, write } from '../../kit/plain'
import { BODY, ColLines, Header, LINE, NCOL, PAD, ROW_H, Row, Rule, SIZE, TONIGHT_H, W, X0, cellsOf, colW, colX, inner, measure, wrap } from './table'
import { BLOCKS3, T3 } from './cues'

/** The one red (C112): Emergency's own colour, on the two "?" boxes and their questions only. */
const RED = AGENT.emergency

// ---- the three example rows (R92: "two, one, and then the final tonight"). FIGS names them in loop.json: `ex_N` is sample
// row N's short Report cell (six words at most). Without those keys: one night with an event at BCC, one with a festival,
// one with nothing on, never one whose words are tonight's.
const ALL = round3.history.samples
const TONIGHT: HistRow = round3.history.tonight
const EX = Object.keys((words as unknown as { beats: { labels: Record<string, string> }[] }).beats[2]?.labels ?? {})
  .map((k) => /^ex_(\d+)$/.exec(k)).filter((m): m is RegExpExecArray => Boolean(m)).map((m) => Number(m[1]))
  .filter((n) => n >= 1 && n <= ALL.length).sort((a, b) => a - b)
function pick(rows: HistRow[]): HistRow[] {
  if (rows.length <= 3) return rows
  const ok = rows.filter((r) => r.words !== TONIGHT.words)
  const out: HistRow[] = []
  const take = (f: (r: HistRow) => boolean, last = false) => {
    const c = (last ? [...ok].reverse() : ok).find((r) => f(r) && !out.includes(r))
    if (c) out.push(c)
  }
  take((r) => Boolean(r.event) && !r.festival)
  take((r) => Boolean(r.festival))
  take((r) => !r.event && !r.festival, true)
  for (const r of ok) if (out.length < 3 && !out.includes(r)) out.push(r)
  return rows.filter((r) => out.includes(r))
}
/** Each example row with the key of its Report cell's words ('' : the row's own words). */
const ROWS: { row: HistRow; key: string }[] = EX.length >= 3
  ? EX.slice(0, 3).map((n) => ({ row: ALL[n - 1], key: `ex_${n}` }))
  : pick(ALL).map((row) => ({ row, key: '' }))

// ---- the geometry (safe-area units, 1600 x 900)
const rowTop = (r: number) => BODY + r * ROW_H
const ROWS_END = rowTop(ROWS.length)
/** The table's length (the lead's list 1): more rows like these, squeezed, each a little shorter and fainter than the one
 *  above, the column lines running through them and a faint bar where each cell's words would be; then the three counts
 *  on their own clear band. */
const SQ = [36, 27, 20, 15, 10]
const SQ_K = [0.78, 0.6, 0.45, 0.33, 0.22]
const LEN_TOP = ROWS_END
const SQ_TOP = SQ.map((_, i) => LEN_TOP + SQ.slice(0, i).reduce((s, h) => s + h, 0))
const SQ_END = LEN_TOP + SQ.reduce((s, h) => s + h, 0)
/** The counts' own band (the reads, 23:43: across the column lines it read as a table row): a quiet box apart from the
 *  table, a gap above it, no line through it. */
const BAND = 72
const BAND_Y = SQ_END + 16
const LEN_END = BAND_Y + BAND
/** A cell's bar: its share of the cell's room, varied by column and row so the rows read as words, not stripes. */
const share = (c: number, i: number) => 0.42 + 0.42 * (((c * 7 + i * 3) % 5) / 4)
/** Tonight's row, with room above it for its name. */
const TONIGHT_TOP = LEN_END + 56
const TONIGHT_END = TONIGHT_TOP + TONIGHT_H
const ASK_Y = TONIGHT_END + 42
const LEGEND_Y = 874

/** Where tonight's row sits on the last frame (for beat 4): its box and each column's left edge. */
export const HIST_OUT = { x: X0, y: TONIGHT_TOP, w: W, h: TONIGHT_H, cols: Array.from({ length: NCOL }, (_, c) => ({ x: colX(c), w: colW(c) })) }

function Scene({ t, view, say: sayRaw, fig, summit, uid }: SceneArgs) {
  // Never throw on a missing word: an empty string draws nothing.
  const say = (k: string) => { try { return sayRaw(k) } catch { return '' } }
  const summitSlot = summit.reports.find((r) => r.id === 'garbage')?.slot ?? TONIGHT.slot
  const slot = (s: string) => {
    let base = ''
    try { base = fig('SUMMIT_GARBAGE_SLOT') } catch { /* the slot as stored */ }
    if (!base) return s
    const [a, b] = s.split('-'), [A, B] = summitSlot.split('-')
    return s === summitSlot ? base : base.replace(A, a).replace(B, b)
  }
  const w3 = { say, slot }
  const counts = ['days', 'places', 'reports'].map(say).filter(Boolean)
  const cw = counts.map((s) => measure(s, PT.big, WEIGHT.big))
  const cgap = 110
  let cx = X0 + (W - cw.reduce((s, w) => s + w, 0) - cgap * (counts.length - 1)) / 2
  const countK = write(t, T3.count, T3.countDur)
  const legend = say('legend_short') || say('legend')
  const legendHead = legend.includes(':') ? legend.slice(0, legend.indexOf(':')) : ''
  const tonightK = write(t, T3.tonight, T3.tonightDur)
  const askK = write(t, T3.ask, T3.askDur)
  const Q = [{ c: 6, text: say('q_reports') }, { c: 7, text: say('q_fix') }]
  // the column lines grow with the table: the header and the first two rows, then row 3, then the thin rules (not
  // across the counts' band), then tonight's row
  const twoEnd = rowTop(Math.min(2, ROWS.length))
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-lamp`} cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor={LAMP.warm} stopOpacity={0.08} />
          <stop offset="1" stopColor={LAMP.warm} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={STAGE.machine.bg} />
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={`url(#${uid}-lamp)`} />

      {/* block 1: the header, the column lines, two rows */}
      <ColLines t={t} at={T3.cols} dur={T3.colsDur} y0={0} y1={twoEnd} />
      <Header t={t} at={T3.head} dur={T3.headDur} say={say} />
      {ROWS.map(({ row, key }, r) => {
        const at = T3.rows[Math.min(r, T3.rows.length - 1)]
        return (
          <g key={row.date}>
            <Row t={t} cells={cellsOf(row, w3, (key && say(key)) || row.words)} at={at} dur={T3.rowDur} top={rowTop(r)} />
            <Rule t={t} at={at} y={rowTop(r) + ROW_H} />
          </g>
        )
      })}
      {/* block 2: row 3's column lines */}
      {ROWS.length > 2 && <ColLines t={t} at={T3.rows[2]} dur={T3.rowDur} y0={twoEnd} y1={ROWS_END} />}

      {/* block 3: the table's length: more rows like these, squeezed and fading, the column lines through them; the counts */}
      {SQ.map((h, i) => {
        const k = write(t, T3.rules + i * 90, 260)
        if (k <= 0) return null
        const y = SQ_TOP[i], o = SQ_K[i] * k
        const bh = Math.max(3, h * 0.22)
        return (
          <g key={`sq${i}`} opacity={o}>
            {Array.from({ length: NCOL + 1 }, (_, c) => (c === NCOL ? X0 + W : colX(c))).map((x) => <line key={x} x1={x} x2={x} y1={y} y2={y + h} stroke={LINE.col} strokeWidth={LINE.colW} />)}
            {Array.from({ length: NCOL }, (_, c) => <rect key={c} x={colX(c) + PAD} y={y + h / 2 - bh / 2} width={inner(c) * share(c, i)} height={bh} rx={bh / 2} fill={alpha(C.fg, 0.5)} />)}
            <line x1={X0} x2={X0 + W} y1={y + h} y2={y + h} stroke={LINE.row} strokeWidth={LINE.rowW} />
          </g>
        )
      })}
      {countK > 0 && (() => {
        const bw = cw.reduce((s, w) => s + w, 0) + cgap * (counts.length - 1) + 2 * 70
        return <rect x={X0 + (W - bw) / 2} y={BAND_Y} width={bw} height={BAND} rx={16} fill={alpha(C.fg, 0.05)} stroke={alpha(C.fg, 0.24)} strokeWidth={2} opacity={countK} />
      })()}
      {counts.map((text, i) => {
        const x = cx
        cx += cw[i] + cgap
        return <Words key={text} x={x} y={BAND_Y + BAND / 2 + PT.big * 0.36} text={text} size={PT.big} weight={WEIGHT.big} tone="plain" o={countK} />
      })}
      {countK > 0 && legend && (
        <g opacity={countK}>
          {legendHead && <RealMark x={X0 + PAD} y={LEGEND_Y} w={measure(legendHead)} size={SIZE} />}
          <Words x={X0 + PAD} y={LEGEND_Y} text={legend} size={SIZE} tone="plain" />
        </g>
      )}

      {/* block 4: tonight, in the citizen's amber; its last two cells empty, in the one red */}
      {tonightK > 0 && (
        <g opacity={tonightK}>
          <rect x={X0} y={TONIGHT_TOP} width={W} height={TONIGHT_H} fill={alpha(C.accent, 0.08)} />
          <line x1={X0} x2={X0 + W} y1={TONIGHT_TOP} y2={TONIGHT_TOP} stroke={LINE.head} strokeWidth={LINE.headW} />
          <line x1={X0} x2={X0 + W} y1={TONIGHT_END} y2={TONIGHT_END} stroke={LINE.head} strokeWidth={LINE.headW} />
        </g>
      )}
      <ColLines t={t} at={T3.tonight} dur={T3.tonightDur} y0={TONIGHT_TOP} y1={TONIGHT_END} />
      {say('tonight') && <Words x={X0 + PAD} y={TONIGHT_TOP - 16} text={say('tonight')} size={PT.body} weight={WEIGHT.head} tone="bright" o={tonightK} />}
      <Row t={t} cells={cellsOf(TONIGHT, w3, TONIGHT.words || say('words_1'))} at={T3.cells} dur={T3.cellsDur} top={TONIGHT_TOP} h={TONIGHT_H} tone="bright" ask={{ at: T3.ask, dur: T3.askDur, fill: RED }} />
      {(() => {
        // each question under its box, inside the table's right edge, and the two kept 36 apart (the narrow fix column's
        // label is wider than its column)
        const qs = Q.map(({ c, text }) => {
          const lines = wrap(text, colW(c) - 8, PT.head, WEIGHT.head, 2)
          return { c, lines, lw: Math.max(0, ...lines.map((l) => measure(l, PT.head, WEIGHT.head))) }
        })
        const cx = qs.map(({ c }) => colX(c) + colW(c) / 2)
        cx[1] = Math.min(cx[1], X0 + W - qs[1].lw / 2)
        cx[0] = Math.min(cx[0], cx[1] - qs[1].lw / 2 - 36 - qs[0].lw / 2)
        return qs.map(({ c, lines }, i) => (
          <g key={c} opacity={askK}>
            <rect x={colX(c) + 10} y={TONIGHT_TOP + 10} width={colW(c) - 20} height={TONIGHT_H - 20} rx={10} fill={alpha(RED, 0.1)} stroke={RED} strokeWidth={3} />
            {lines.map((l, j) => <Words key={j} x={cx[i]} y={ASK_Y + j * (PT.head + 6)} text={l} size={PT.head} weight={WEIGHT.head} anchor="middle" fill={RED} />)}
          </g>
        ))
      })()}
    </g>
  )
}

const ids = screenIds(3, 'history')
export const part: Part = {
  id: ids[0] ?? BLOCKS3[0].id,
  len: T3.b4,
  blocks: BLOCKS3.map((b, i) => ({ ...b, id: ids[i] ?? b.id })),
  Scene,
}

// Tonight's row on the last frame: the centre of its box (HIST_OUT), at scale 1.
export default beatOfParts([part], { handOut: { x: X0 + W / 2, y: TONIGHT_TOP + TONIGHT_H / 2, s: 1 } })
