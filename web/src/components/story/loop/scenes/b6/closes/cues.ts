// Press 8, "The loop closes" (B16 CLOSE; beat 6 step 1, `closes`): the cue sheet, written before the scene (C79). Every
// landing and every travel in order, ms from the step's start at rate 1. The scene and the part's ring read their times
// from here (one source). paceOf(SHEET) must return [] (kit/info.tsx). Story (docs/briefs/B16-loop-round-4.md, press 8):
//   1. BCC as forecast: the street, the crews at work; three fixes land as ticks where they happen (bins, Gate 2, the lamp)
//   2. the street steps back and the loop grows large; the three ticked report slips travel to the chief at its centre
//   3. the chief passes them on: three new rows on the small history table beside the History stop
//   4. the model improves: beside the Models stop the claim lands, then five bars rise with their days and counts
//   5. the light makes one lap through the five stops, each lighting as it is reached; "The loop, closed."
// Round 1 (the lead, 00:28 to 00:58): press 8 at most 18 s at rate 1. The curve's words land in two landings (the claim
// with the rows' head; then, as the last bar lands, the days, the axis and the counts); the 3.2 s lap covers most of the
// second's read time. The bars rise one at a time inside one move (the feed), their counts half-bright until they land.
import { paceOf, type Cue, type CueSheet } from '../../../kit/info'
import { round4 } from '../../../data'
import { say } from '../../../figs'

type At = { at: number; dur: number }

/** The lap: the light rests at a stop LAP_REST ms after reaching it, then travels LAP_TRAVEL ms to the next (the Ring's
 *  hits mode uses the same two numbers, ring/geom.ts). Five legs, 640 ms each: Report → Signals → History → Models →
 *  Forecast → home to Report, 3.2 s. */
export { LAP_REST, LAP_TRAVEL } from '../../../ring/geom'
import { LAP_REST, LAP_TRAVEL } from '../../../ring/geom'
const LEG = LAP_REST + LAP_TRAVEL

export const T = {
  /** "Crews simulated" is carried from press 7's end frame (same words, same place, the honest label, not read). */
  caption: { at: 0, dur: 0 },
  /** Sanitation empties the bins (ours, first): the bin empties at 0.35 s, the tick lands as the crew turns to the cart. */
  bins: { at: 0, dur: 800 },
  /** Traffic waves Gate 2 open and the jam moves: the tick over the cars as they roll. */
  gate: { at: 800, dur: 750 },
  /** The electrician relights the dead lamp: the tick at the lamp as it comes on. */
  lamp: { at: 1550, dur: 750 },
  /** The street steps back (the night over it) and the loop grows large, the chief at its centre. */
  ring: { at: 2300, dur: 600 },
  /** The three slips, one after another, each lifting off from its tick and travelling to the chief. */
  slip: [{ at: 2900, dur: 900 }, { at: 3800, dur: 900 }, { at: 4700, dur: 900 }] as At[],
  /** The chief passes them on: the three slips travel together to three new rows on the history table. */
  pass: { at: 5600, dur: 900 },
  /** "Fixed tonight" over the new rows, and the claim beside the Models stop ("More history, better forecasts", "trouble
   *  spots named ahead", press 9's words): one landing, 10 words, 3.9 s. 18.3 s in all (the lead's 0.3 s, round 2). */
  curve: { at: 6500, dur: 250 },
  /** History feeds the model: a light runs along the ring from History to Models (FEED_LIGHT ms), then the five bars rise
   *  out of it one at a time, left to right, each count riding half-bright on its bar. One move, no new words. */
  feed: { at: 9350, dur: 1300 },
  /** As the last bar lands: the days, "days of history", the five counts and "of 560" under 222 brighten together (15
   *  words, 5.4 s). */
  counts: { at: 10350, dur: 300 },
  /** One lap of the light, landing at the counts' read time. */
  lap: { at: 12850, dur: 5 * LEG },
  /** "The loop, closed.", as the light settles home at Report. */
  closed: { at: 12850 + 5 * LEG, dur: 250 },
}
/** The feed's light, History to Models along the ring; the bars rise in the rest of the feed. */
export const FEED_LIGHT = 450

/** The lap's pops (Report, Signals, History, Models, Forecast): each stop lights as the light reaches it. */
export const POPS: number[] = [0, 1, 2, 3, 4].map((i) => T.lap.at + i * LEG)
/** The light is home at Report. */
export const HOME = T.lap.at + 5 * LEG
/** The rest after the last landing: 2 s. */
export const LEN = T.closed.at + T.closed.dur + 2000
/** The step's figure is whole once "The loop, closed." has landed. */
export const FIGURE_AT = T.closed.at + T.closed.dur
/** Presses: the street's three ticks; the rows; the curve; the end. */
export const KEYS = [T.lamp.at + T.lamp.dur, T.pass.at + T.pass.dur, T.counts.at + T.counts.dur, LEN]

/** The words the screen writes, from loop.json beat 6's labels and round4 (the scene draws these same strings). */
export const W = {
  caption: say(6, 'crews_label'),
  head: say(6, 'curve_head'),
  /** Press 9's tile's words, the same key (one name for one thing), then "of 560" on the next line. */
  named: say(6, 'tile_named'),
  of: say(6, 'curve_of'),
  simulated: say(6, 'simulated'),
  /** The days axis, once, under the day numbers. */
  axis: say(6, 'days_axis'),
  fixed: say(6, 'fixed_head'),
  /** Press 1's honest tag for the three reports, the same key: with their words on screen, it is there too. */
  sample: say(1, 'sample'),
  days: round4.curve.map((p) => String(p.day)),
  counts: round4.curve.map((p) => String(p.hits)),
  closed: say(6, 'closed'),
}

/** The words each landing puts on screen, as the screen writes them (a number counts as a word). */
export interface SheetWords { caption: string; claim: string; axis: string; closed: string }

export function sheetOf(w: SheetWords): CueSheet {
  const cues: Cue[] = [
    { ...T.caption, words: w.caption, kind: 'text', off: true, note: 'Crews simulated, carried from press 7 (quiet, the honest label)' },
    { ...T.bins, words: '', kind: 'shape', note: 'the bins emptied, tick (ours, first)' },
    { ...T.gate, words: '', kind: 'shape', note: 'the jam at Gate 2 moving, tick' },
    { ...T.lamp, words: '', kind: 'shape', note: 'the light back on, tick' },
    { ...T.ring, words: '', kind: 'shape', note: 'street steps back; loop grows large (stop names are the Ring\'s); table frame (sample words: off)' },
    ...T.slip.map((s, i): Cue => ({ ...s, words: '', kind: 'travel', note: `slip ${i + 1} to the chief` })),
    { ...T.pass, words: '', kind: 'travel', note: 'the chief passes them on: three new rows (the reports\' own words: off)' },
    { ...T.curve, words: w.claim, kind: 'text', note: 'Fixed tonight (the rows head); the claim: header, of 560' },
    { ...T.feed, words: '', kind: 'travel', note: 'a light History to Models along the ring; the bars rise out of it one at a time, counts half-bright' },
    { ...T.counts, words: w.axis, kind: 'number', note: 'days, days of history, the five counts brighten (Simulated, the chart tag on its heading line: off, the honest label)' },
    { ...T.lap, words: '', kind: 'travel', note: 'one lap: Report, Signals, History, Models, Forecast, home' },
    { ...T.closed, words: w.closed, kind: 'text', note: 'The loop, closed.' },
  ]
  return { id: 'closes', len: LEN, cues }
}

/** The step's cue sheet with the screen's own words. */
export const SHEET: CueSheet = sheetOf({
  caption: W.caption,
  claim: [W.fixed, W.head, W.named].join(' '),
  axis: [W.axis, ...W.days, ...W.counts, W.of].join(' '),
  closed: W.closed,
})
/** The pacing rule's problems on this sheet: [] when it passes (checked in dev on load). */
export const PACE: string[] = paceOf(SHEET)
