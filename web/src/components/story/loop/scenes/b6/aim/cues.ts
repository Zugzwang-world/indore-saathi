// Press 10's cue sheet, "The result, 2036" (B16 RESULT; beat 6 step 3, `aim`). Written before the scene (C79). The three
// pairs are rows of one table (today on the left, 2036 on the right): the first row has its read time, the next two land
// 1.4 s apart (the brief's row rule). Times come from `lay` (result/cues.ts), so paceOf() passes by construction.
import type { CueSheet } from '../../../kit/info'
import { fig, say } from '../../../figs'
import { lay, lastOf, type Item } from '../result/cues'

const safe = (f: () => string) => { try { return f() } catch { return '' } }
const s6 = (k: string) => safe(() => say(6, k))

/** The two column heads: this year and the horizon, the same figures as the loop's year row (2026, 2036). */
export const NOW = safe(() => fig('YEAR_NOW'))
export const THEN = safe(() => fig('YEAR_HORIZON'))

/** The three pairs, today → 2036 (loop.json beat 6 pair1_now .. pair3_then; C77: 2036 is an aim in words, no number). */
export const PAIRS: [string, string][] = [1, 2, 3].map((i) => [s6(`pair${i}_now`), s6(`pair${i}_then`)])

export const ITEMS: Item[] = lay(0, [
  // the result steps back (dims and recedes) so the aim can come forward
  { id: 'back', kind: 'shape', dur: 900, words: '' },
  // "Our aim", over two column heads: 2026 and 2036; 2036 lights (and the loop's year row lights 2036 with it)
  { id: 'head', kind: 'text', dur: 700, words: [s6('aim'), NOW, THEN].join(' ') },
  // the pairs, one row at a time: today's side, an arrow, 2036's side
  ...PAIRS.map(([a, b], i) => ({ id: `pair${i + 1}`, kind: 'row' as const, table: 'pairs', dur: 700, words: `${a} ${b}` })),
])

export const AT: Record<string, number> = Object.fromEntries(ITEMS.map((x) => [x.id, x.at]))
export const DUR: Record<string, number> = Object.fromEntries(ITEMS.map((x) => [x.id, x.dur]))

export const SHEET: CueSheet = {
  id: 'aim',
  len: Math.ceil((lastOf(ITEMS) + 2000) / 100) * 100,
  cues: ITEMS.map(({ id: _id, gap: _gap, ...cue }) => ({ ...cue, note: _id })),
}
