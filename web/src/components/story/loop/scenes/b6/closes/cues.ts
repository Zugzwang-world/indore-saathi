// Press 8, "The loop closes" (B16 CLOSE; beat 6 step 1, `closes`): the cue sheet, written before the scene (C79). Every
// landing and every travel in order, ms from the step's start at rate 1. The scene and the part's ring read their times
// from here (one source). paceOf(SHEET) must return [] (kit/info.tsx). Story (docs/briefs/B16-loop-round-4.md, press 8):
//   1. BCC as forecast: the street, the crews at work; three fixes land as ticks where they happen (bins, Gate 2, the lamp)
//   2. the street steps back and the loop grows large; the three ticked report slips travel to the chief at its centre
//   3. the chief passes them on: three new rows on the small history table beside the History stop
//   4. the model improves: beside the Models stop five bars rise, day 1 to day 90, each with its count
//   5. the light makes one slow lap through the five stops, each lighting as it is reached; "The loop, closed."
import { paceOf, type Cue, type CueSheet } from '../../../kit/info'
import { round4 } from '../../../data'
import { say } from '../../../figs'

type At = { at: number; dur: number }

/** The lap: the light rests at a stop LAP_REST ms after reaching it, then travels LAP_TRAVEL ms to the next (the Ring's
 *  hits mode uses the same two numbers, ring/geom.ts LAP). Five legs: Report → Signals → History → Models → Forecast →
 *  home to Report. */
export { LAP_REST, LAP_TRAVEL } from '../../../ring/geom'
import { LAP_REST, LAP_TRAVEL } from '../../../ring/geom'
const LEG = LAP_REST + LAP_TRAVEL

export const T = {
  /** The street is there from the first frame, its label with it. */
  caption: { at: 0, dur: 300 },
  /** Sanitation empties the bins (ours, first): the tick lands at the bins as the bin empties (it lands after the label's
   *  read time; landing to landing, as paceOf and pace.mjs measure). */
  bins: { at: 800, dur: 1000 },
  /** Traffic waves Gate 2 open and the jam moves: the tick at the gate. */
  gate: { at: 1900, dur: 1000 },
  /** The electrician relights the dead lamp: the tick at the lamp. */
  lamp: { at: 3000, dur: 1000 },
  /** The street steps back; the loop grows from the thumbnail to the large loop (the engine's ring.large); the small history
   *  table's earlier rows come up beside the History stop (the sample words, not read as they land). */
  ring: { at: 4100, dur: 1100 },
  /** The three ticked slips, one after another, from their ticks to the chief at the loop's centre. */
  slip: [{ at: 5300, dur: 900 }, { at: 6300, dur: 900 }, { at: 7300, dur: 900 }] as At[],
  /** The chief passes them on: they travel together and land as three new rows on the history table. */
  pass: { at: 8300, dur: 1000 },
  /** The curve's frame: its header, what it counts, "Simulated", and the five days under their slots. */
  curve: { at: 9400, dur: 400 },
  /** The five bars rise, left to right, in proportion: they land as the frame's read time ends. */
  bars: { at: 15300, dur: 1400 },
  /** Their counts, on top of the bars. */
  counts: { at: 16700, dur: 300 },
  /** The lap of light, Report first, home to Report: five legs; it comes home after the counts' read time. */
  lap: { at: 18200, dur: 5 * LEG },
  /** "The loop, closed." */
  closed: { at: 18200 + 5 * LEG + 100, dur: 400 },
}

/** Each stop's pop (0 Report .. 4 Forecast), ms from the step's start: the light reaches it (Report: it sets off). */
export const POPS: number[] = [0, 1, 2, 3, 4].map((i) => T.lap.at + i * LEG)
/** When the light comes home to Report: the loop is closed. */
export const HOME = T.lap.at + 5 * LEG

/** The step's length: the last arrival plus the 2 s rest before the hold. */
export const LEN = T.closed.at + T.closed.dur + 2000
/** When the figure has landed (at least 2 s before LEN). */
export const FIGURE_AT = T.closed.at + T.closed.dur
export const KEYS = [T.lamp.at + T.lamp.dur, T.pass.at + T.pass.dur, T.counts.at + T.counts.dur, LEN]

/** The words the screen writes, from loop.json beat 6's labels and round4 (the scene draws these same strings). */
export const W = {
  caption: say(6, 'crews_label'),
  head: say(6, 'curve_head'),
  of: say(6, 'curve_of'),
  simulated: say(6, 'simulated'),
  days: round4.curve.map((p) => `${say(6, 'day')} ${p.day}`),
  counts: round4.curve.map((p) => String(p.hits)),
  closed: say(6, 'closed'),
}

/** The words each landing puts on screen, as the screen writes them (a number counts as a word). */
export interface SheetWords { caption: string; curve: string; counts: string; closed: string }

export function sheetOf(w: SheetWords): CueSheet {
  const cues: Cue[] = [
    { ...T.caption, words: w.caption, kind: 'text', note: 'Crews simulated, with the street' },
    { ...T.bins, words: '', kind: 'shape', note: 'the bins emptied, tick (ours, first)' },
    { ...T.gate, words: '', kind: 'shape', note: 'the jam at Gate 2 moving, tick' },
    { ...T.lamp, words: '', kind: 'shape', note: 'the light back on, tick' },
    { ...T.ring, words: '', kind: 'shape', note: 'street steps back; loop grows large (stop names are the Ring\'s, as on the arrival); table frame (sample words: off)' },
    ...T.slip.map((s, i): Cue => ({ ...s, words: '', kind: 'travel', note: `slip ${i + 1} to the chief` })),
    { ...T.pass, words: '', kind: 'travel', note: 'the chief passes them on: three new rows (sample words: off)' },
    { ...T.curve, words: w.curve, kind: 'text', note: 'curve frame: header, of 560, Simulated, the five days' },
    { ...T.bars, words: '', kind: 'shape', note: 'five bars rise left to right' },
    { ...T.counts, words: w.counts, kind: 'number', note: 'the five counts' },
    { ...T.lap, words: '', kind: 'travel', note: 'one lap: Report, Signals, History, Models, Forecast, home' },
    { ...T.closed, words: w.closed, kind: 'text', note: 'The loop, closed.' },
  ]
  return { id: 'closes', len: LEN, cues }
}

/** The step's cue sheet with the screen's own words. */
export const SHEET: CueSheet = sheetOf({
  caption: W.caption,
  curve: [W.head, W.of, W.simulated, ...W.days].join(' '),
  counts: W.counts.join(' '),
  closed: W.closed,
})
/** The pacing rule's problems on this sheet: [] when it passes (checked in dev on load). */
export const PACE: string[] = paceOf(SHEET)
