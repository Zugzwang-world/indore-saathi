// Beat 2's cue sheet (B16 EDGE; docs/briefs/B16-loop-round-4.md, "Pacing", R81, R79). One source: lay.ts reads its clock
// from here. Round 2 (the 46 s budget, the lead 00:28): "Claude reads the words" goes (the band's line says it); what is
// read as it lands: the three chips (a small table: the first gets its read time, then 1.4 s each), the five group names
// as one landing, and the legend with the figure's label as the last landing. Not read as they land (data-pace="off"):
// the card's sample words and its tag, each group's question and the 18 signals (table cells, read on the hold).
import { paceOf, type Cue, type CueSheet } from '../../kit/info'

/** Ms from the step's start, at rate 1. A chip starts at its `at` and its words land `chipWords + chipFade` later. */
export const T2 = {
  card: 0,
  /** The sample tag fades in with the card (not read as it lands). */
  reads: 0,
  readsDur: 400,
  sweep: [250, 750] as const,
  /** Chips: each box slides out from its time; its label and value fade in together from `chipWords` after it, over
   *  `chipFade`. */
  chips: [600, 2700, 4100],
  chipWords: 350,
  chipFade: 250,
  /** Groups: all five names (and their questions, not read as they land) fade in together; their signals write after. */
  groups: [5800, 5800, 5800, 5800, 5800],
  groupFade: 300,
  legend: 8700,
  legendDur: 400,
  end: 8700,
  endDur: 400,
  figure: 9100,
  stepEnd: 11200,
} as const
const land = (at: number, dur: number, words: string, kind: Cue['kind'], table?: string): Cue => ({ at, dur, words, kind, table })
const GROUPS = 'Recent reports Time Weather Calendar Right now'
export const CUES: CueSheet = {
  id: '2.1',
  len: T2.stepEnd,
  cues: [
    { at: T2.card, dur: 400, words: '', kind: 'shape', off: true, note: 'the bins card and its sample tag: the citizen\'s words' },
    { at: T2.sweep[0], dur: T2.sweep[1], words: '', kind: 'shape', off: true, note: 'the reading sweep under the sample words' },
    // the chips: a small table; the first gets its read time, the rest are rows, 1.4 s apart
    land(T2.chips[0] + T2.chipWords, T2.chipFade, 'Where BCC Food Court', 'row', 'chips'),
    land(T2.chips[1] + T2.chipWords, T2.chipFade, '', 'row', 'chips'),
    land(T2.chips[2] + T2.chipWords, T2.chipFade, '', 'row', 'chips'),
    // the five group names, one landing; their questions and signals are not read as they land
    land(T2.groups[0], T2.groupFade, GROUPS, 'text'),
    { at: T2.groups[0] + T2.groupFade, dur: 900, words: '', kind: 'shape', off: true, note: 'the 18 signals write under their names' },
    land(T2.legend, T2.legendDur, 'Bright: changed by this report. 18 signals for the models', 'text'),
  ],
}

if (import.meta.env?.DEV) { const p = paceOf(CUES); if (p.length) console.warn('[pace 2.1]', p) }
