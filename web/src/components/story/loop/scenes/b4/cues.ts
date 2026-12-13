// Beat 4's first screen, "Decision trees learn the patterns" (B18 TREE; docs/briefs/B18-final-polish.md, the tree screen,
// R93, R94, C109; docs/polish/lanes/TREE.md). THE CUE SHEET, written before the drawing: six blocks, one press each (R99).
// Every time is ms from the screen's start; one.tsx reads every time from here (one source).
//
//   block        end     what lands, in order (ms from the block's start)
//   tree-q1      2400    0-800 the tree draws, quiet, level by level; 600-900 box 1 lights with its badge; 800-1200
//                        question 1 writes in on the right, bright; 1300-1600 "Tonight: 1"; 1700-2000 its answer, No, and
//                        1700-2200 the taken branch draws to box 2 with a small "No" on it
//   tree-q2..q5  +1700   each: 0-400 the line before dims and box k lights with its badge; 200-600 question k writes in;
//                        600-900 "Tonight: N"; 1000-1300 Yes or No, and 1000-1500 the taken branch with its small Yes or No
//                        (block 5's branch reaches the leaf, unlit)
//   tree-answer  +2000   0-400 the five lines dim; 0-300 the leaf lights (the path's end); 300-700 the answer panel; 500-1100
//                        0.203, large and bold; 900-1300 "reports expected tonight"; 1100-1500 what it is the answer for;
//                        1400-1800 "0.180 without tonight's report"
//
// Each block ends 200 ms after its last motion; nothing moves between presses. The rest of this file (below the line) is
// round 4's sheets, kept only while LIST's climb.tsx imports them.
import { round4, round5, gauges } from '../../data'
import { fig, say } from '../../figs'
import { paceOf, readMs, sumTimes, type Cue, type CueSheet } from '../../kit/info'
import { PT, WEIGHT, est } from '../../kit/plain'

/** One question block's inner times (ms from its start). Block 1 also draws the tree first, so its times are later. */
export interface QTimes { box: number; q: number; tonight: number; answer: number; branch: number; label: number; dim: number; end: number }
const Q1: QTimes = { dim: 0, box: 600, q: 800, tonight: 1300, answer: 1700, branch: 1700, label: 1900, end: 2400 }
const QK: QTimes = { dim: 0, box: 0, q: 200, tonight: 600, answer: 1000, branch: 1000, label: 1200, end: 1700 }
/** How long each kind of landing takes. */
export const DUR = { draw: 800, box: 300, q: 400, tonight: 300, answer: 300, branch: 500, label: 300, dim: 400 } as const
/** The answer block's inner times (ms from its start). */
export const A_IN = { dim: 0, leaf: 0, panel: 300, fig: 500, figDur: 600, words: 900, meaning: 1100, before: 1400, end: 2000 } as const

export const NQ = round5.tree.questions.length
/** Where block k (0..NQ) starts, and its question times as absolute ms from the screen's start. */
const starts: number[] = []
{
  let s = 0
  for (let k = 0; k < NQ; k++) { starts.push(s); s += (k === 0 ? Q1 : QK).end }
  starts.push(s)
}
export const blockStart = (k: number) => starts[Math.max(0, Math.min(NQ, k))]
/** Question k's times (0-based), absolute. */
export const qAt = (k: number): QTimes => {
  const b = k === 0 ? Q1 : QK, s = blockStart(k)
  return { dim: s + b.dim, box: s + b.box, q: s + b.q, tonight: s + b.tonight, answer: s + b.answer, branch: s + b.branch, label: s + b.label, end: s + b.end }
}
/** The answer block, absolute. */
export const ansAt = (() => {
  const s = blockStart(NQ)
  return { start: s, dim: s + A_IN.dim, leaf: s + A_IN.leaf, panel: s + A_IN.panel, fig: s + A_IN.fig, figEnd: s + A_IN.fig + A_IN.figDur, words: s + A_IN.words, meaning: s + A_IN.meaning, before: s + A_IN.before, end: s + A_IN.end }
})()
/** The six blocks, loop.json's ids, each with its end. */
const IDS = [...round5.tree.questions.map((_, k) => `tree-q${k + 1}`), 'tree-answer']
export const TREE_BLOCKS = IDS.map((id, k) => ({ id, end: k < NQ ? qAt(k).end : ansAt.end }))
export const TREE_LEN = ansAt.end

// ---- the layout both one.tsx and LIST read (scene units, the 1600 x 900 safe area) ----------------------------------------

/** The walk: one numbered line a question, on the right half; each line is a badge, the question on two lines, and
 *  "Tonight: N" over Yes or No at the right edge. */
export const WALK = { x: 800, right: 1576, top: 74, pitch: 104, lead: 40, badge: { w: 46, h: 34 } } as const
/** The answer panel, lower right: 0.203 on its left edge, its words under it, then the figure without tonight's report. */
export const PANEL = { x: 800, y: 594, w: 776, h: 290, pad: 44, size: 132 } as const
const FIG_X = PANEL.x + PANEL.pad
export const FIG_Y = PANEL.y + 34 + PANEL.size * 0.74

/** B18 (the lead's seam, kept by TREE): where 0.203 rests at the end of the tree screen, in the scene's 1600x900 units: the
 *  centre of the figure's baseline and its font size. LIST starts its figure here and imports nothing else from this file. */
export const ANSWER_AT = { x: Math.round(FIG_X + est(round5.bins.after, PANEL.size, WEIGHT.big) / 2), y: Math.round(FIG_Y), size: PANEL.size }
export const ANSWER_LEFT = FIG_X
void PT

// ==== round 4 (B16), kept only while LIST's climb.tsx imports CARRY, CLIMB, ONE, SUM_SLIDE, dept, listSize ==============

/** One cue to place: its id, kind, duration and words. `hold` adds a pause before it (ms). `with` starts it with another
 *  cue (only for cues the rule does not read: `off`). `tail`: it runs in the end of the read time before it, so it lands
 *  just as that read time ends (it never starts before the landing before it, nor before `lead` ms after it). */
interface Spec { id: string; kind: Cue['kind']; dur: number; words?: string; table?: string; off?: boolean; hold?: number; with?: string; tail?: boolean; lead?: number; note?: string }

export interface Timed { sheet: CueSheet; at: (id: string) => number; end: (id: string) => number; cue: (id: string) => Cue; len: number }

/** Lays the cues end to end under the rule; the step ends `rest` ms after the last arrival (at least 2 s). */
function lay(id: string, specs: Spec[], rest = 2000): Timed {
  const cues: (Cue & { id: string })[] = []
  let free = 0, landed = 0
  for (const s of specs) {
    const w = s.with ? cues.find((c) => c.id === s.with) : undefined
    const at = w ? w.at : s.tail ? Math.max(landed + (s.lead ?? 0), free - s.dur) + (s.hold ?? 0) : free + (s.hold ?? 0)
    const c = { id: s.id, at, dur: s.dur, words: s.words ?? '', kind: s.kind, ...(s.table ? { table: s.table } : {}), ...(s.off ? { off: true } : {}), note: s.note ?? s.id }
    cues.push(c)
    if (!s.off) {
      landed = at + s.dur
      free = landed + (c.words && c.kind !== 'travel' ? readMs(c.words) : 0)
    }
  }
  const last = cues.filter((c) => !c.off).reduce((m, c) => Math.max(m, c.at + c.dur), 0)
  const len = Math.ceil((last + rest) / 100) * 100
  const by = new Map(cues.map((c) => [c.id, c]))
  const get = (k: string) => {
    const c = by.get(k)
    if (!c) throw new Error(`b4 cues: no cue ${k} in ${id}`)
    return c
  }
  return { sheet: { id, len, cues }, at: (k) => get(k).at, end: (k) => get(k).at + get(k).dur, cue: get, len }
}

const tryKey = (k: string) => { try { return say(4, k) } catch { return '' } }
/** A department's short name (beat 1's agent_<id>). */
export const dept = (id: string) => { try { return say(1, `agent_${id}`) } catch { return id } }
/** The list's size as the screen writes it ("2,352"): round4.bins.list_of.s.rows, else fig('SUMMIT_RANK_OF'). */
const B = round4.bins
const LS = (B.list_of as typeof B.list_of & { s?: { places: string; departments: string; slots: string; rows: string } }).s
export const ROWS_S = LS?.rows ?? (() => { try { return fig('SUMMIT_RANK_OF') } catch { return '' } })()

// ---- the words each cue lands (the screen's own strings; numbers from the files, never formatted here) ----------------

/** The strip's heading, by its parts (the "·" is drawn as a thin rule, not read). */
export const STRIP_PARTS = tryKey('strip').split('·').map((s) => s.trim()).filter(Boolean)
/** The three counts the tree asks about: short name (loop.json count_<key>), before (faint slips), after (the number). */
export const COUNTS = B.counts.map((c) => ({ ...c, label: tryKey(`count_${c.key}`) || c.name }))
/** A gauge's count, by its key: the same short name the strip writes. */
export const countName = (i: number) => COUNTS.find((c) => c.key === gauges[i].key)?.label ?? ''
/** The gauge's threshold with its sign, "> 9" (loop.json `more_than` is the sign: a sign is not a word, R79). */
export const tickWords = (i: number) => `${tryKey('more_than')} ${gauges[i].more_than}`
export const answerWord = (i: number) => tryKey(gauges[i].answer === 'yes' ? 'yes' : 'no')
/** Everything check i lands at once: its count's name, its threshold, tonight's value, Yes or No. */
const checkWords = (i: number) => `${countName(i)} ${tickWords(i)} ${gauges[i].value} ${answerWord(i)}`
/** The list's size as its product: "56 places × 7 departments × 6 slots = 2,352 rows" (R74: where 2,352 comes from). */
export const listSize = () => {
  const s = LS ?? { places: String(B.list_of.places), departments: String(B.list_of.departments), slots: String(B.list_of.slots), rows: ROWS_S }
  return `${s.places} ${tryKey('list_places')} × ${s.departments} ${tryKey('list_departments')} × ${s.slots} ${tryKey('list_slots')} = ${s.rows} ${tryKey('list_rows')}`
}
const SA = B.sums.after, SB = B.sums.before
const sumWords = `${SA.expected} ${tryKey('s_expected')} × ${SA.severity} ${tryKey('s_severity')} × ${SA.factor} ${tryKey('s_open')} = ${SA.priority} ${tryKey('s_priority')}`
const beforeWords = `${tryKey('s_before')} ${SB.expected} × ${SB.severity} × ${SB.factor} = ${SB.priority}`
/** Press 5's two travels from press 4's end frame, each at least 0.9 s (`fly`: 0.20's, `before`: 0.18's); `after`: how
 *  long press 4 takes to step back (a shape, it runs on under the sum's landing). */
export const CARRY = { after: 1400, before: 1600, fly: 900 }
/** A check on press 4: its threshold's tick travels from its node to its track (TICK), a breath, then tonight's value
 *  flies from the strip (FLY); the check lands as the value arrives. */
export const CHECK = { tick: 900, breath: 200, fly: 900 }
export const CHECK_DUR = CHECK.tick + CHECK.breath + CHECK.fly

// ---- press 4, one-tree ---------------------------------------------------------------------------------------------------

/** The stack's gathering, before 0.20 rises from it. */
export const GATHER = 900
const checks: Spec[] = gauges.map((g, i): Spec => ({
  id: `check${i}`, kind: 'text', dur: CHECK_DUR, tail: true, words: checkWords(i),
  note: `box ${i + 1} lights and its cut-off's tick travels 900 ms from the box to its track; then tonight's ${g.value} flies 900 ms from its count on the strip to gauge ${i + 1}; the row's count name, its threshold, the value and ${answerWord(i)} land as one, and the branch lights`,
}))

export const ONE: Timed = lay('one-tree', [
  { id: 'strip', kind: 'text', dur: 1000, words: [...STRIP_PARTS, ...COUNTS.flatMap((c) => [c.label, String(c.after)])].join(' '), note: 'the strip (the place; three counts as report slips, earlier faint, tonight\'s bright, each with its number and short name) lands as one, as the tree draws' },
  { id: 'draw', kind: 'shape', dur: 800, with: 'strip', off: true, note: 'the tree draws, whole and faint, level by level; the five gauges\' scales, faint, no words' },
  ...checks,
  { id: 'answer', kind: 'text', dur: GATHER + 900, tail: true, words: `${tryKey('trees')} ${B.cell.s.expected.after} ${tryKey('expected_here')}`, note: 'faint copies of the tree gather behind it, a stack (0.9 s); then 0.20 rises from "many trees, added", written under the stack, to its place beside it (0.9 s); the label, 0.20 and its words land as one' },
  { id: 'without', kind: 'text', dur: 900, tail: true, words: `${B.cell.s.expected.before} ${tryKey('before_report')}`, note: 'tonight\'s report is taken out: the strip\'s three bright slips dim, and 0.18 rises from the same stack to its place beside "without tonight\'s report"; the slips come back after' },
])

// ---- press 5, climb ------------------------------------------------------------------------------------------------------

/** The sum's parts all start together and land together (KIT's Sum: per-part `at`, `productAt`; sumTimes() gives it). */
export const SUM_SLIDE = 600
export const CLIMB: Timed = lay('climb', [
  { id: 'carry', kind: 'travel', dur: CARRY.fly, note: 'press 4 steps back to the top left (1.4 s) as its 0.20 travels (0.9 s) from its answer line into the sum\'s first place; "reports expected tonight" and "0.18 without tonight\'s report" stay where they were' },
  { id: 'sevrow', kind: 'text', dur: CARRY.fly, with: 'carry', off: true, note: 'the seven departments\' weights write in under the sum, Sanitation\'s lit (context, data-pace off)' },
  { id: 'sum', kind: 'text', dur: SUM_SLIDE, words: sumWords, note: 'the sum lands whole: 0.20 gains its third decimal, 0.203; 2 slides up from Sanitation\'s weight, 1.2 from our report slip, = 0.49; "reports expected tonight" then fades' },
  { id: 'before', kind: 'text', dur: CARRY.before + SUM_SLIDE, tail: true, hold: 200, words: beforeWords, note: '0.18 travels from its line into the before sum (1.6 s) and the before sum lands with it, labelled "before", 0.18 gaining its third decimal, 0.180; its line then fades, and the press 4 panel fades away' },
  { id: 'list', kind: 'text', dur: 500, tail: true, words: `${tryKey('list')} ${B.cell.rank.before}`, note: 'the chief\'s list: our row at 69 among its real neighbours (their rows, our row\'s place words and its 0.36, the before sum\'s just read, are context: data-pace off)' },
  { id: 'rows', kind: 'row', dur: 500, with: 'list', off: true, table: 'list', note: 'the neighbours\' rows (data-pace off)' },
  { id: 'climb', kind: 'travel', dur: 1800, tail: true, note: 'our bar grows from 0.36 to 0.49 as the row climbs past the rows between, which slide down one each; the rank ticks 69 to 45' },
  { id: 'arrive', kind: 'text', dur: 100, words: `${B.cell.rank.after} ${SA.priority} ${B.cell.rank.before} ${listSize()}`, note: 'the row at rest at 45 with 0.49, the faint amber 69 it left, and the list\'s size as its product, as one landing' },
])

/** Both sheets' problems ([] when they pass). */
export const PACE = [...paceOf(ONE.sheet), ...paceOf(CLIMB.sheet)]
/** The sum's one landing, as KIT's sumTimes() has it (a check that the sheet and the kit agree). */
export const SUM_LANDS = sumTimes({ factors: [{ value: '', name: '' }, { value: '', name: '' }, { value: '', name: '' }], at: CLIMB.at('sum'), step: 0, slide: SUM_SLIDE, productAt: CLIMB.at('sum') })

