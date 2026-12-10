// Beat 3's cue sheet (B16 EDGE; docs/briefs/B16-loop-round-4.md, "Pacing", R81, C71). One source: the scene reads every
// time below. A row of the table lands as one (its cells start left to right and all land together, table.tsx `block`), so
// the probe sees one landing a row. The header is the table's first row: it gets its full read time; later rows land 1.4 s
// apart or more. The citizens' sample words write between landings and are not read
// as they land (data-pace="off"). The counts and the legend land together, the table's summary; then tonight's row, then
// the two questions, one at a time, word for word as press 6 asks them.
import { paceOf, type Cue, type CueSheet } from '../../kit/info'

/** Ms from the step's start, at rate 1. `land`: when a row's cells (and its marks) have all landed. */
export const T3 = {
  head: 150,
  headLand: 550,
  /** Each row: its sample words write (`words` for `wordsDur`), then its cells from `cells`, all landing at `land`. Row 1's
   *  words write slowly while the header is read. */
  rows: [
    { words: 3000, wordsDur: 4300, cells: 7450, land: 7950 },
    { words: 8450, wordsDur: 900, cells: 9400, land: 9850 },
    { words: 10850, wordsDur: 400, cells: 11250, land: 11650 },
    { words: 12650, wordsDur: 400, cells: 13050, land: 13450 },
    { words: 14450, wordsDur: 400, cells: 14850, land: 15250 },
    { words: 16250, wordsDur: 400, cells: 16650, land: 17050 },
  ],
  /** The first rows fold into the thin rules; the last two step down under the block. */
  fold: 17350,
  foldDur: 1100,
  /** The three counts and the legend land together. */
  count: 18450,
  countLand: 18950,
  /** Tonight's row: its words, then "Tonight" and its cells land together. */
  tonightWords: 23100,
  tonightWordsDur: 600,
  tonightCells: 23750,
  tonightLand: 24250,
  /** The two questions beside their "?" cells. */
  q1: 25650,
  q1Land: 26050,
  q2: 27550,
  q2Land: 27950,
  end: 30000,
} as const

const W = 'header: The report, Where, When, What was on, Weather, Reports here, the 7 days before, Reports that night, Hours to fix'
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
    row(0, ''), row(1, ''), row(2, ''), row(3, ''), row(4, ''), row(5, ''),
    { at: T3.fold, dur: T3.foldDur, words: '', kind: 'shape', note: 'rows 1 to 4 fold into thin rules' },
    { at: T3.count, dur: T3.countLand - T3.count, words: '180 days 56 places 20,155 reports Highlighted: real places and dates. Reports simulated.', kind: 'text', note: 'the counts and the legend, together' },
    { at: T3.tonightWords, dur: T3.tonightWordsDur, words: '', kind: 'shape', off: true, note: "tonight's sample words" },
    { at: T3.tonightCells, dur: T3.tonightLand - T3.tonightCells, words: '', kind: 'row', table: 'history', note: 'Tonight and its cells, the two "?" among them' },
    { at: T3.q1, dur: T3.q1Land - T3.q1, words: 'Reports tonight?', kind: 'text' },
    { at: T3.q2, dur: T3.q2Land - T3.q2, words: 'Hours to fix?', kind: 'text' },
  ] as Cue[]).sort((a, b) => a.at - b.at),
}

if (import.meta.env?.DEV) { const p = paceOf(CUES); if (p.length) console.warn('[pace 3.1]', p) }
