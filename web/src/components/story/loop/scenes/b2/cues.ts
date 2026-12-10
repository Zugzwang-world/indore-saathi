// Beat 2's cue sheet (B16 EDGE; docs/briefs/B16-loop-round-4.md, "Pacing", R81, R79). One source: lay.ts reads its clock
// from here. What is read as it lands: the header with the sample tag, the three chips (a small table: the first gets its
// read time, then 1.4 s each), each group's name and reason (rows of the signals table, 1.5 s apart), the legend, the
// figure's label. The 18 signals themselves write under their group's name and are read on the hold (table cells:
// data-pace="off", like the card's sample words).
import { paceOf, type Cue, type CueSheet } from '../../kit/info'

/** Ms from the step's start, at rate 1. A chip or a group starts at its `at` and its words land `land` ms later. */
export const T2 = {
  card: 0,
  /** "Claude reads the words" and "Sample report" land together. */
  reads: 400,
  readsDur: 600,
  sweep: [1100, 900] as const,
  /** Chips: each box slides out from its time; its label and value fade in together from `chipWords` after it, over
   *  `chipFade`. */
  chips: [3350, 5700, 7350],
  chipWords: 350,
  chipFade: 250,
  /** Groups: each name and reason fade in together over `groupFade`; its signals write after (not read as they land). */
  groups: [9400, 11100, 12800, 14500, 16200],
  groupFade: 300,
  legend: 17500,
  legendDur: 500,
  end: 20400,
  endDur: 500,
  figure: 20900,
  stepEnd: 23000,
} as const

const land = (at: number, dur: number, words: string, kind: Cue['kind'], table?: string): Cue => ({ at, dur, words, kind, table })
export const CUES: CueSheet = {
  id: '2.1',
  len: T2.stepEnd,
  cues: [
    { at: T2.card, dur: 400, words: '', kind: 'shape', off: true, note: 'the bins card: its words are the sample' },
    land(T2.reads, T2.readsDur, 'Claude reads the words Sample report', 'text'),
    { at: T2.sweep[0], dur: T2.sweep[1], words: '', kind: 'shape', off: true, note: 'the reading sweep under the sample words' },
    // the chips: the first's words count (its read time before the second); the rest are rows, 1.4 s apart
    land(T2.chips[0] + T2.chipWords, T2.chipFade, 'Where BCC Food Court', 'text'),
    land(T2.chips[1] + T2.chipWords, T2.chipFade, '', 'row', 'signals'),
    land(T2.chips[2] + T2.chipWords, T2.chipFade, '', 'row', 'signals'),
    // each group's name and reason: a row of the signals table (its cells, the signals, do not count)
    ...T2.groups.map((g) => land(g, T2.groupFade, '', 'row', 'signals')),
    land(T2.legend, T2.legendDur, 'Bright: changed by this report.', 'text'),
    land(T2.end, T2.endDur, '18 signals for the models', 'text'),
  ],
}
if (import.meta.env?.DEV) { const p = paceOf(CUES); if (p.length) console.warn('[pace 2.1]', p) }
