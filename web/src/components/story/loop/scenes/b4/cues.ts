// Beat 4's cue sheets (B16 TREE; docs/briefs/B16-loop-round-4.md, "Pacing", presses 4 and 5; docs/loop4/lanes/TREE.md).
// Written before the drawing (C79): every landing and every travel of `one-tree` and `climb`, in order. The times are not
// typed: each cue starts when the pacing rule lets it (the last one's end, plus its read time when it landed words), so a
// word changed in loop.json moves everything after it and paceOf stays []. The scenes read every time from here (one
// source): `ONE.at('fly2')`, `ONE.end('ans2')`.
import { round4, gauges } from '../../data'
import { fig, say } from '../../figs'
import { hoursOf } from '../../words'
import { paceOf, readMs, type Cue, type CueSheet } from '../../kit/info'

/** One cue to place: its id, kind, duration and words; `hold` adds a pause before it (ms); `with` starts it with another
 *  cue (only for cues the rule does not read: `off`). */
interface Spec { id: string; kind: Cue['kind']; dur: number; words?: string; table?: string; off?: boolean; hold?: number; with?: string; note?: string }

export interface Timed { sheet: CueSheet; at: (id: string) => number; end: (id: string) => number; cue: (id: string) => Cue; len: number }

/** Lays the cues end to end under the rule; the step ends `rest` ms after the last arrival (at least 2 s). */
function lay(id: string, specs: Spec[], rest = 2200): Timed {
  const cues: (Cue & { id: string })[] = []
  let free = 0
  for (const s of specs) {
    const w = s.with ? cues.find((c) => c.id === s.with) : undefined
    const at = w ? w.at : free + (s.hold ?? 0)
    const c = { id: s.id, at, dur: s.dur, words: s.words ?? '', kind: s.kind, ...(s.table ? { table: s.table } : {}), ...(s.off ? { off: true } : {}), note: s.note ?? s.id }
    cues.push(c)
    if (!s.off) free = at + s.dur + (c.words ? readMs(c.words) : 0)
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
/** The list's size as the screen writes it ("2,352"): fig('SUMMIT_RANK_OF'), the same figure (B15's key). */
export const ROWS_S = (() => { try { return fig('SUMMIT_RANK_OF') } catch { return '' } })()
const B = round4.bins

// ---- the words each cue lands (the screen's own strings; numbers from the files, never formatted here) ----------------

/** The strip's heading, by its parts (the "·" is drawn as a thin rule, not read). */
export const STRIP_PARTS = tryKey('strip').split('·').map((s) => s.trim()).filter(Boolean)
/** The three counts the tree asks about: name, before (faint slips), after (the number). */
export const COUNTS = B.counts.map((c) => ({ ...c, label: tryKey(`count_${c.key}`) || c.name }))
/** "more than 9": the gauge's tick. The number is the file's whole number (gauges[i].more_than). */
export const tickWords = (i: number) => `${tryKey('more_than')} ${gauges[i].more_than}`
export const answerWord = (i: number) => tryKey(gauges[i].answer === 'yes' ? 'yes' : 'no')
const sumWords = (s: { expected: string; severity: string; factor: string; priority: string }) => `${s.expected} × ${s.severity} × ${s.factor} = ${s.priority}`

// ---- press 4, one-tree ---------------------------------------------------------------------------------------------------

const checks: Spec[] = gauges.flatMap((g, i): Spec[] => [
  { id: `fly${i}`, kind: 'travel', dur: 1000, note: `tonight's ${g.value} travels from its count on the strip to gauge ${i + 1}` },
  { id: `ans${i}`, kind: 'text', dur: 400, words: `${g.value} ${answerWord(i)}`, note: `the marker lands on its side of the tick; ${answerWord(i)} lights` },
  { id: `branch${i}`, kind: 'shape', dur: 600, note: i + 1 < gauges.length ? `the branch lights; box ${i + 2} lights` : 'the branch lights to the leaf; the leaf fills' },
])

export const ONE: Timed = lay('one-tree', [
  { id: 'draw', kind: 'shape', dur: 800, note: 'the tree draws, whole and faint, level by level' },
  { id: 'strip', kind: 'text', dur: 1400, words: [...STRIP_PARTS, ...COUNTS.flatMap((c) => [c.label, String(c.after)])].join(' '), note: 'the strip: tonight, the place, the kind, the slot; three counts as report slips (earlier faint, then tonight\'s bright), then every word of it at once' },
  { id: 'tree', kind: 'text', dur: 600, words: gauges.map((_, i) => tickWords(i)).join(' '), note: 'the five gauges, level with their boxes, with their ticks, all at once' },
  { id: 'box0', kind: 'shape', dur: 300, note: 'the root lights; its gauge steps forward' },
  ...checks,
  { id: 'trees', kind: 'travel', dur: 1200, words: tryKey('trees'), note: 'faint copies of the tree gather behind it' },
  { id: 'answer', kind: 'travel', dur: 1000, words: `${B.cell.s.expected.after} ${tryKey('expected_here')} ${B.cell.s.expected.before} ${tryKey('before_report')}`, note: 'the answer forms from the leaf; the before figure faint beside it' },
])

// ---- press 5, climb ------------------------------------------------------------------------------------------------------

const others = B.severity_of.filter((d) => d.agent !== B.cell.agent)
export const CLIMB: Timed = lay('climb', [
  { id: 'back', kind: 'travel', dur: 1100, note: 'the tree and its gauges step back to the left third, dim but whole' },
  { id: 'carry', kind: 'travel', dur: 1000, note: 'the answer travels into the sum' },
  { id: 'land0', kind: 'text', dur: 700, words: `${B.sums.after.expected} ${tryKey('s_expected')}`, note: 'it lands as the sum\'s first factor, with its name' },
  { id: 'sev', kind: 'text', dur: 700, words: `× ${B.sums.after.severity} ${tryKey('s_severity')} ${dept(B.cell.agent)} ${B.cell.severity}`, note: 'severity, and where it comes from: the seven departments, Sanitation lit' },
  { id: 'sevrest', kind: 'text', dur: 700, with: 'sev', off: true, words: others.map((d) => `${dept(d.agent)} ${d.severity}`).join(' '), note: 'the other six weights, quiet (data-pace off: the lit one is the one read)' },
  { id: 'open', kind: 'text', dur: 700, words: `× ${B.sums.after.factor} ${tryKey('s_open')}`, note: 'open here, and where it comes from: our one report slip' },
  { id: 'product', kind: 'text', dur: 700, words: `= ${B.sums.after.priority} ${tryKey('s_priority')}`, note: 'the product: the priority' },
  { id: 'before', kind: 'text', dur: 500, words: sumWords(B.sums.before), note: 'the sum before the report, faint' },
  { id: 'list', kind: 'text', dur: 800, words: `${tryKey('list')} ${B.list_of.places} ${tryKey('list_places')} × ${B.list_of.departments} ${tryKey('list_departments')} × ${B.list_of.slots} ${tryKey('list_slots')} = ${ROWS_S} ${tryKey('list_rows')} ${B.cell.rank.before} ${dept(B.cell.agent)} ${B.cell.place} ${hoursOf(B.cell.slot)} ${B.sums.before.priority}`, note: 'the list: its header, its size once, our row at 69 among its real neighbours' },
  { id: 'rows', kind: 'row', dur: 800, with: 'list', off: true, table: 'list', note: 'the neighbours\' rows (context, data-pace row/off: read during the climb and the hold)' },
  { id: 'grow', kind: 'shape', dur: 1000, words: B.sums.after.priority, note: 'our bar grows from 0.36 to 0.49' },
  { id: 'climb', kind: 'travel', dur: 2600, words: `${B.cell.rank.after} ${dept(B.cell.agent)} ${B.cell.place} ${hoursOf(B.cell.slot)} ${B.sums.after.priority}`, note: 'our row climbs past the rows between, which slide down one each; the rank ticks 69 to 45' },
])

/** Both sheets' problems ([] when they pass). */
export const PACE = [...paceOf(ONE.sheet), ...paceOf(CLIMB.sheet)]
