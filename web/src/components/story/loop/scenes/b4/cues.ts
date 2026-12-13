// Beat 4's cue sheets (B16 TREE; docs/briefs/B16-loop-round-4.md, "Pacing", presses 4 and 5; docs/loop4/lanes/TREE.md).
// Written before the drawing (C79): every landing and every travel of `one-tree` and `climb`, in order. The times are not
// typed: each cue starts when the pacing rule lets it (the last landing, plus its read time when it landed words), so a
// word changed in loop.json moves everything after it and paceOf stays []. The scenes read every time from here (one
// source): `ONE.at('check2')`, `ONE.end('answer')`.
// Round 1, item 1 (the lead, 11 Dec 00:28): press 4 at most 22 s, press 5 at most 12 s, at rate 1. What lands together is
// one landing (a check's count, threshold, value and answer; the whole sum with the sum before it); a travel may run in the
// last part of the read time before it (`tail`): it lands as the read time ends, never before.
import { round4, gauges } from '../../data'
import { fig, say } from '../../figs'
import { paceOf, readMs, sumTimes, type Cue, type CueSheet } from '../../kit/info'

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

/** B18 (the lead, shared with LIST): where 0.203 rests at the end of the tree screen, in the scene's 1600x900 units: the
 *  centre of the figure's baseline and its font size. TREE moves it to its answer panel and keeps the name; LIST starts
 *  its figure here and imports nothing else from this file. */
export const ANSWER_AT = { x: 1260, y: 700, size: 120 }
