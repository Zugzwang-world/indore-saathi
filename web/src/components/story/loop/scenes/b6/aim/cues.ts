// Press 10's cue sheet, "The result, 2036" (B16 RESULT; beat 6 step 3, `aim`). Written before the scene (C79). The three
// pairs are rows of one table (today on the left, 2036 on the right) under its header row, "Our aim": the header has its
// read time, the pairs land 1.4 s apart (the brief's row rule). Times come from `lay` (result/cues.ts), so paceOf() passes by construction.
import type { CueSheet } from '../../../kit/info'
import { fig, say } from '../../../figs'
import { bare, lay, lastOf, type Item } from '../result/cues'

const safe = (f: () => string) => { try { return f() } catch { return '' } }
const s6 = (k: string) => safe(() => say(6, k))

/** The two column heads: this year and the horizon, the same figures as the loop's year row (2026, 2036). */
export const NOW = safe(() => fig('YEAR_NOW'))
export const THEN = safe(() => fig('YEAR_HORIZON'))

/** The three pairs, today → 2036 (loop.json beat 6 pair1_now .. pair3_then; C77: 2036 is an aim in words, no number). */
export const PAIRS: [string, string][] = [
  [s6('pair1_now'), s6('pair1_then')],
  [s6('pair2_now'), s6('pair2_then')],
  [s6('pair3_now'), s6('pair3_then')],
]

/** Press 10 at most 7 s at rate 1 (lead, 00:28). "Our aim" is the header row of the pairs table; the two column heads
 *  (2026, 2036) land with the first pair; the pairs land 1.4 s apart (lead, 00:34). Every write is 450 ms on the 100 ms
 *  grid, so the gaps are exact and need no margin. */
export const ITEMS: Item[] = lay(50, [
  { id: 'head', kind: 'row', table: 'pairs', dur: 450, words: s6('aim') },
  // the second pair takes 1350 ms: "180 days" lifts out of press 9's strip, below the card, into the row (a 900 ms travel,
  // R74), then the rest writes in beside it
  ...PAIRS.map(([a, b], i) => ({
    id: `pair${i + 1}`, kind: 'row' as const, table: 'pairs', dur: i === 1 ? 1350 : 450,
    words: i === 0 ? `${NOW} ${THEN} ${a} ${b}` : `${a} ${b}`,
  })),
], 0)

export const AT: Record<string, number> = Object.fromEntries(ITEMS.map((x) => [x.id, x.at]))
export const DUR: Record<string, number> = Object.fromEntries(ITEMS.map((x) => [x.id, x.dur]))

export const SHEET: CueSheet = {
  id: 'aim',
  len: Math.ceil((lastOf(ITEMS) + 2000) / 100) * 100,
  // the words as the rule reads them: signs are not words (bare), so paceOf agrees with pace.mjs before KIT matches it
  cues: ITEMS.map(({ id: _id, gap: _gap, ...cue }) => ({ ...cue, words: bare(cue.words).replace(/\s+/g, " ").trim(), note: _id })),
}
