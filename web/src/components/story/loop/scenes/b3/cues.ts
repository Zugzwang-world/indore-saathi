// Beat 3's cue sheet (B18 TABLES; docs/briefs/B18-final-polish.md, "Six months of Indore, simulated", R92, R99). One screen,
// four blocks, one press each: two example rows; one more; the table's length; tonight's row. Times are ms from the
// screen's start at rate 1; each block ends within 300 ms of its last motion (rule 1). The scene reads every time here.

export const T3 = {
  // block 1, history-rows: the header, its heavy rule, the column lines, then two example rows
  head: 0,
  headDur: 400,
  cols: 150,
  colsDur: 600,
  rows: [600, 900, 1600] as const,
  rowDur: 400,
  b1: 1500,
  // block 2, history-more: the third row (rows[2]); the column lines extend under it
  b2: 2100,
  // block 3, history-length: thin rules under the rows, the column lines through them; the counts and the legend
  rules: 2150,
  rulesDur: 600,
  count: 2700,
  countDur: 350,
  b3: 3300,
  // block 4, history-tonight: "Tonight" and its band, the cells, then the two red "?" boxes and their questions
  tonight: 3350,
  tonightDur: 300,
  cells: 3500,
  cellsDur: 400,
  ask: 3850,
  askDur: 300,
  b4: 4450,
} as const

/** The screen's blocks: loop.json's ids, in order, each with its end. */
export const BLOCKS3 = [
  { id: 'history-rows', end: T3.b1 },
  { id: 'history-more', end: T3.b2 },
  { id: 'history-length', end: T3.b3 },
  { id: 'history-tonight', end: T3.b4 },
]
