// Beat 3's cue sheet (B16 EDGE; docs/briefs/B16-loop-round-4.md, "Pacing", R81, C71). One source: the scene reads every
// time below. A row of the table lands as one (its cells start left to right and all land together, table.tsx `block`), so
// the probe sees one landing a row. The header is the table's first row: it gets its full read time; later rows land 1.4 s
// apart or more. The citizens' sample words write between landings and are not read
// as they land (data-pace="off"). The counts and the legend land together, the table's summary; then tonight's row, then
// the two questions, one at a time, word for word as press 6 asks them.
import { paceOf, type Cue, type CueSheet } from '../../kit/info'

/** Ms from the step's start, at rate 1. `land`: when a row's cells (and its marks) have all landed. B16 round 2 (the 46 s
 *  budget, the lead 00:28): the header is 14 words (the lead's), four rows land at the row rule's floor, the fold and the
 *  counts land as one, and tonight's row lands with its two questions as the last landing. 18.0 s. */
export const T3 = {
  head: 0,
  headLand: 500,
  /** Each row: its sample words write (`words` for `wordsDur`), then its cells from `cells`, all landing at `land`. Row 1's
   *  words write slowly while the header is read. */
  rows: [
    { words: 1300, wordsDur: 3400, cells: 5200, land: 5600 },
    { words: 5700, wordsDur: 500, cells: 6600, land: 7000 },
    { words: 7100, wordsDur: 500, cells: 8000, land: 8400 },
    { words: 8500, wordsDur: 500, cells: 9400, land: 9800 },
  ],
  /** The first rows fold into the thin rules; the last two step down under the block. */
  fold: 10100,
  foldDur: 1100,
  /** The three counts and the legend land together, as the fold settles. */
  count: 10750,
  countLand: 11200,
  /** Tonight's row: its words, then "Tonight", its cells and the two questions land together (the last landing). */
  tonightWords: 14900,
  tonightWordsDur: 600,
  tonightCells: 15550,
  tonightLand: 16000,
  end: 18000,
} as const

const W = 'header: Report Where When Event Weather Last 7 days Reports that night Hours to fix'
const row = (i: number, words: string): Cue => {
  const r = T3.rows[i]
  return { at: r.cells, dur: r.land - r.cells, words, kind: 'row', table: 'history', note: `row ${i + 1}'s cells land together` }
}
export const CUES: CueSheet = {
  id: '3.1',
  len: T3.end,
  cues: ([
    { at: T3.head, dur: T3.headLand - T3.head, words: W.slice(8), kind: 'text', note: 'the header: the table\'s first row, its full read time' },
    ...T3.rows.map((r, i): Cue => ({ at: r.words, dur: r.wordsDur, words: '', kind: 'shape', off: true, note: `row ${i + 1}'s sample words (not read as they land)` })),
    // Rows: cells are table cells (the word budget does not count them); a row needs 1.4 s before the next.
    ...T3.rows.map((_, i) => row(i, '')),
    { at: T3.fold, dur: T3.foldDur, words: '', kind: 'shape', note: 'rows 1 and 2 fold into thin rules' },
    { at: T3.count, dur: T3.countLand - T3.count, words: '180 days 56 places 20,155 reports Highlighted: real places and dates. Reports simulated.', kind: 'text', note: 'the counts and the legend, together, as the fold settles' },
    { at: T3.tonightWords, dur: T3.tonightWordsDur, words: '', kind: 'shape', off: true, note: "tonight's sample words" },
    { at: T3.tonightCells, dur: T3.tonightLand - T3.tonightCells, words: 'Tonight Reports tonight? Hours to fix?', kind: 'text', note: 'tonight\'s row, its two "?" cells and their questions: the last landing' },
  ] as Cue[]).sort((a, b) => a.at - b.at),
}

if (import.meta.env?.DEV) { const p = paceOf(CUES); if (p.length) console.warn('[pace 3.1]', p) }
