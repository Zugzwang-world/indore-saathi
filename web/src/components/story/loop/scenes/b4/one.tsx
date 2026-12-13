// Beat 4's first screen, "Decision trees learn the patterns" (B18 TREE; docs/briefs/B18-final-polish.md, the tree screen,
// R93, R94, C109; cue sheet in cues.ts). Six blocks, one press each. Left: tree 0 of the Sanitation model, whole and quiet;
// tonight's path lights box by box, each lit box carrying its number, each taken branch a small Yes or No. Right: the walk,
// one numbered line a press: the question in plain words (round5.tree.questions), "Tonight: N", Yes or No. One thing bright
// at a time: the line being asked; the ones before it dim. Block 6: the path reaches its leaf, the walk dims, and the
// model's answer lands in its own panel at the lower right: 0.203, large and bold, "reports expected tonight", what it is
// the answer for, then the figure without tonight's report. Never 0.203 in or touching the leaf; never the leaf's value.
// No backdrop (b4/index.tsx draws the sky). A picture of t.
import type { ReactElement } from 'react'
import { alpha } from '../../art'
import { round5 } from '../../data'
import { C } from '../../engine/kit'
import type { Part } from '../../engine/parts'
import type { SceneArgs } from '../../engine/types'
import { PT, WEIGHT, Words, est, write } from '../../kit/plain'
import { A_IN, ANSWER_AT, ANSWER_LEFT, DUR, FIG_Y, NQ, PANEL, TREE_BLOCKS, TREE_LEN, WALK, ansAt, blockStart, qAt } from './cues'
import { BOX, LEAF, PATH, QuietTree, at, branch, nodeOf } from './tree'

const QS = round5.tree.questions
const B = round5.bins
const tryKey = (say: (k: string) => string, k: string) => { try { return say(k) } catch { return '' } }

/** A question on two lines: before " at " (what is counted) and from it (where and over what time); else at the space
 *  nearest the middle. The words are the figures' own, only broken. */
export function twoLines(q: string): [string, string] {
  const i = q.indexOf(' at ')
  if (i > 0) return [q.slice(0, i), q.slice(i + 1)]
  const mid = q.length / 2
  let best = -1
  for (let j = 0; j < q.length; j++) if (q[j] === ' ' && (best < 0 || Math.abs(j - mid) < Math.abs(best - mid))) best = j
  return best > 0 ? [q.slice(0, best), q.slice(best + 1)] : [q, '']
}

/** Where block k+1 starts (the line of block k dims from there). */
const nextStart = (k: number) => blockStart(k + 1)

/** A lit box: the question box in amber, its number inside (the badge). Centred on (x, y). */
function Badge({ x, y, n, o = 1 }: { x: number; y: number; n: string; o?: number }) {
  if (o <= 0) return null
  return (
    <g opacity={o}>
      <rect x={x - BOX.w / 2} y={y - BOX.h / 2} width={BOX.w} height={BOX.h} rx={BOX.r} fill={C.accent} />
      <Words x={x} y={y + PT.min * 0.35} text={n} size={PT.min} weight={WEIGHT.big} anchor="middle" fill={C.accentInk} />
    </g>
  )
}

/** Tonight's path on the tree: box k lights with its number, then its taken branch draws with a small Yes or No beside
 *  the stem, on the side it takes. At the answer the path steps back and the leaf lights. */
function Path({ t, yes, no }: { t: number; yes: string; no: string }) {
  const back = write(t, ansAt.dim, DUR.dim)
  const leaf = PATH[PATH.length - 1], lp = leaf ? at(leaf.id) : null
  const lk = write(t, ansAt.leaf, DUR.box)
  return (
    <g>
      {QS.map((q, k) => {
        const n = nodeOf(q.node), c = PATH[k + 1]
        if (!n || t < qAt(k).box) return null
        const T = qAt(k), cur = t <= nextStart(k)
        const o = (cur ? 1 : 0.78) * (1 - 0.45 * back)
        const br = c ? branch(n, c) : null
        const bk = write(t, T.branch, DUR.branch), lab = write(t, T.label, DUR.label)
        const p = at(n.id)
        return (
          <g key={k}>
            {br && bk > 0 && <path d={br.d} fill="none" stroke={C.accent} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${br.len} ${br.len + 4}`} strokeDashoffset={br.len * (1 - bk)} opacity={o} />}
            {br && lab > 0 && (
              <Words x={br.stemX + br.side * 12} y={br.barY - 12} text={q.yes ? yes : no} size={PT.min} weight={WEIGHT.big} fill={C.accent} anchor={br.side > 0 ? 'start' : 'end'} o={lab * o} />
            )}
            {cur && <rect x={p.x - BOX.w / 2 - 7} y={p.y - BOX.h / 2 - 7} width={BOX.w + 14} height={BOX.h + 14} rx={BOX.r + 6} fill="none" stroke={alpha(C.accent, 0.5)} strokeWidth={2} opacity={write(t, T.box, DUR.box)} />}
            <Badge x={p.x} y={p.y} n={String(q.n)} o={write(t, T.box, DUR.box) * o} />
          </g>
        )
      })}
      {lp && lk > 0 && (
        <rect x={lp.x - LEAF.w / 2 - 3} y={lp.y - LEAF.h / 2 - 3} width={LEAF.w + 6} height={LEAF.h + 6} rx={LEAF.r + 2} fill={C.accent} opacity={0.8 * lk} />
      )}
    </g>
  )
}

/** Line k of the walk: its number, the question on two lines, "Tonight: N" over Yes or No at the right edge. Bright while
 *  it is asked; it dims gently when the next block starts. */
function Line({ k, t, tonight, yes, no }: { k: number; t: number; tonight: string; yes: string; no: string }) {
  const q = QS[k], T = qAt(k)
  if (!q || t < T.box) return null
  const y1 = WALK.top + k * WALK.pitch, y2 = y1 + WALK.lead
  const cur = t <= nextStart(k)
  const dim = 1 - 0.5 * write(t, nextStart(k), DUR.dim)
  const [a, b] = twoLines(q.q)
  const tx = WALK.x + BOX.w + 20
  const vw = est(q.value, PT.head, WEIGHT.big)
  const qk = write(t, T.q, DUR.q), tk = write(t, T.tonight, DUR.tonight), ak = write(t, T.answer, DUR.answer)
  return (
    <g opacity={dim}>
      <Badge x={WALK.x + BOX.w / 2} y={y1 - PT.body * 0.34} n={String(q.n)} o={write(t, T.box, DUR.box)} />
      <Words x={tx} y={y1} text={a} size={PT.body} weight={WEIGHT.head} tone="plain" o={qk} />
      <Words x={tx} y={y2} text={b} size={PT.body} tone="plain" o={qk} />
      <Words x={WALK.right - vw - 12} y={y1} text={tonight} size={PT.body} tone="plain" anchor="end" o={tk * 0.8} />
      <Words x={WALK.right} y={y1} text={q.value} size={PT.head} weight={WEIGHT.big} tone="plain" anchor="end" o={tk} />
      <Words x={WALK.right} y={y2} text={q.yes ? yes : no} size={PT.head} weight={WEIGHT.big} fill={cur ? C.accent : C.fg} anchor="end" o={ak} />
    </g>
  )
}

/** The answer panel, lower right: 0.203 on the panel's left edge, large and bold, the brightest thing on the screen;
 *  "reports expected tonight"; what it is the answer for; then the figure without tonight's report, on the same edge. */
function Answer({ t, say }: { t: number; say: (k: string) => string }) {
  const pk = write(t, ansAt.panel, 400)
  if (pk <= 0) return null
  const fk = write(t, ansAt.fig, A_IN.figDur)
  const b0 = B.before, b0w = est(b0, PT.head, WEIGHT.big)
  return (
    <g>
      <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={18} fill={alpha(C.accent, 0.07)} stroke={alpha(C.accent, 0.42)} strokeWidth={2} opacity={pk} />
      <Words x={ANSWER_LEFT} y={FIG_Y + 16 * (1 - fk)} text={B.after} size={ANSWER_AT.size} weight={WEIGHT.big} fill={C.accent} o={fk} />
      <Words x={ANSWER_LEFT} y={FIG_Y + 52} text={tryKey(say, 'expected_here')} size={PT.head} weight={WEIGHT.head} tone="plain" o={write(t, ansAt.words, 400)} />
      <Words x={ANSWER_LEFT} y={FIG_Y + 94} text={B.meaning} size={PT.min} tone="quiet" o={write(t, ansAt.meaning, 400)} />
      <g opacity={write(t, ansAt.before, 400)}>
        <Words x={ANSWER_LEFT} y={FIG_Y + 142} text={b0} size={PT.head} weight={WEIGHT.big} tone="plain" />
        <Words x={ANSWER_LEFT + b0w + 12} y={FIG_Y + 142} text={tryKey(say, 'before_report')} size={PT.head} tone="plain" />
      </g>
    </g>
  )
}

function Scene({ t, say }: SceneArgs): ReactElement {
  const yes = tryKey(say, 'yes'), no = tryKey(say, 'no')
  // "Tonight:" (FIGS adds `tonight` with appendix A); until it lands, the beat's own "Tonight" label.
  const tonight = tryKey(say, 'tonight') || tryKey(say, 'row')
  const lv = 6.6 * Math.min(1, Math.max(0, t / DUR.draw))
  return (
    <g>
      <QuietTree lv={lv} />
      <Path t={t} yes={yes} no={no} />
      {QS.map((_, k) => <Line key={k} k={k} t={t} tonight={tonight} yes={yes} no={no} />)}
      <Answer t={t} say={say} />
    </g>
  )
}

export const part: Part = { id: TREE_BLOCKS[0].id, len: TREE_LEN, blocks: TREE_BLOCKS, keys: TREE_BLOCKS.map((b) => b.end), Scene }
void NQ

// ---- thin stand-ins for LIST's climb.tsx (round 4), until LIST drops them ----------------------------------------------
/** Round 4's press 4, retired: draws nothing now (LIST's climb.tsx still imports it until its first merge). */
export function OneTree(_: { t: number; say: (k: string) => string; bare?: boolean; held?: boolean }): ReactElement | null {
  void _
  return null
}
/** Round 4's answer lines, as a stand-in pointing at the new panel (same shape, so climb.tsx compiles and flies from here). */
export function answerLines(say: (k: string) => string) {
  const fig = B.after, figW = est(fig, ANSWER_AT.size, WEIGHT.big), bSize = PT.head
  const b0 = B.before, b0w = est(b0, bSize, WEIGHT.head), rest = tryKey(say, 'before_report')
  const restX = ANSWER_LEFT + b0w + 12
  return {
    fig, figW, figX: ANSWER_LEFT, figY: FIG_Y,
    label: tryKey(say, 'expected_here'), labelX: ANSWER_LEFT, labelY: FIG_Y + 52,
    b0, b0X: ANSWER_LEFT, b0W: b0w, beforeY: FIG_Y + 142, bSize,
    rest, restX, slipX: restX + est(rest, bSize, WEIGHT.body) + 34, slipY: FIG_Y + 150,
  }
}
