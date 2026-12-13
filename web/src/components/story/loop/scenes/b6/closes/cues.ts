// "The loop closes" (B18 CLOSE; R98 [F]; docs/briefs/B18-final-polish.md, "The loop closes"): the cue sheet, written
// before the scene. One screen, six blocks, one press each (R99). Times are ms from the SCREEN's start at rate 1; each
// block's `end` is where it holds. The scene reads every time from here (one source).
//
//   1 loop-report    the ring draws itself in the centre (the loop becomes the centre); Report lights; its card lands
//   2 loop-signals   the light runs Report → Signals along the ring; Signals lights; its card lands
//   3 loop-history   Signals → History; History lights; its card lands
//   4 loop-models    History → Models; Models lights; its card lands
//   5 loop-forecast  Models → Forecast; Forecast lights; its card lands
//   6 loop-closed    a light runs one lap, Report to Forecast and home, lighting the return arc; "The loop, closed."
//
// Rule 1: a block's motion is at most 4,000 ms (these: 1,050, 850 and 2,400), and it ends 100 ms after its last motion.
// Nothing moves between presses: the scene's only clock is `t` (no ambient life on this screen).

type At = { at: number; dur: number }

/** Block 1: the ring draws clockwise from Report; each station comes in (unlit) as the sweep passes it. */
const DRAW: At = { at: 0, dur: 600 }
/** Block 1: Report lights. */
const LIGHT0: At = { at: 450, dur: 300 }
/** Block 1: Report's card lands (fade and a short rise from its station). */
const CARD0: At = { at: 600, dur: 450 }
const END0 = CARD0.at + CARD0.dur + 100

/** Blocks 2 to 5, each from its start: the light travels the arc from the station before; this station lights; its card
 *  lands while the card before steps back (its heading cream, its edge quiet). */
const LEG = { travel: { at: 0, dur: 450 }, light: { at: 350, dur: 300 }, card: { at: 400, dur: 450 }, back: { at: 400, dur: 350 } }
const STEP_LEN = LEG.card.at + LEG.card.dur + 100

/** Block 6, from its start: the last card steps back; one lap of the light, 400 ms a leg, each station answering as it is
 *  reached and the return arc (Forecast → Report) lighting as it passes; then the words land in the middle. */
const LAP = { back: { at: 0, dur: 300 }, lap: { at: 100, dur: 2000 }, words: { at: 2050, dur: 350 } }
const LAP_LEN = LAP.words.at + LAP.words.dur + 100

/** Each block's start and end (ms from the screen's start). */
export const STARTS: number[] = [0]
for (let i = 1; i < 6; i++) STARTS.push(i === 1 ? END0 : STARTS[i - 1] + STEP_LEN)
export const ENDS: number[] = STARTS.map((s, i) => (i === 0 ? END0 : i < 5 ? s + STEP_LEN : s + LAP_LEN))
export const LEN = ENDS[5]
export const IDS = ['loop-report', 'loop-signals', 'loop-history', 'loop-models', 'loop-forecast', 'loop-closed'] as const

const off = (b: number, a: At): At => ({ at: STARTS[b] + a.at, dur: a.dur })

/** Every landing, screen ms. Station i (0 Report .. 4 Forecast) is block i. */
export const T = {
  draw: DRAW,
  /** The arc from station i-1 into station i (none for Report: the ring is drawn whole in block 1). */
  travel: [null, ...[1, 2, 3, 4].map((i) => off(i, LEG.travel))] as (At | null)[],
  /** Station i lights. */
  light: [LIGHT0, ...[1, 2, 3, 4].map((i) => off(i, LEG.light))] as At[],
  /** Station i's card lands. */
  card: [CARD0, ...[1, 2, 3, 4].map((i) => off(i, LEG.card))] as At[],
  /** Station i steps back from current to visited (when the next one takes over; the last one in block 6). */
  back: [1, 2, 3, 4].map((i) => off(i, LEG.back)).concat([off(5, LAP.back)]) as At[],
  /** Block 6: one lap, Report → Signals → History → Models → Forecast → home. */
  lap: off(5, LAP.lap),
  /** Block 6: "The loop, closed." in the middle. */
  words: off(5, LAP.words),
}
/** One leg of the lap. */
export const LAP_LEG = LAP.lap.dur / 5

/** For the record (pace.mjs reads blocks from the part): each block's landings, with the words each puts on screen
 *  counted as the brief counts them (the sample report's own words are not judged by length, C78). */
export const SHEET = [
  { id: IDS[0], end: ENDS[0], lands: ['ring', 'Report lit', 'card: the station name, the sample tag, the report\'s time and own words'], words: 4 },
  { id: IDS[1], end: ENDS[1], lands: ['light Report → Signals', 'Signals lit', 'card: Signals · Where, When, What'], words: 14 },
  { id: IDS[2], end: ENDS[2], lands: ['light → History', 'History lit', 'card: History · Fixed tonight · three ticked · Sample reports'], words: 13 },
  { id: IDS[3], end: ENDS[3], lands: ['light → Models', 'Models lit', 'card: the tree small, its path lit; the model\'s answer beside it'], words: 5 },
  { id: IDS[4], end: ENDS[4], lands: ['light → Forecast', 'Forecast lit', 'card: Forecast · four rows with bars, red at the centre'], words: 14 },
  { id: IDS[5], end: ENDS[5], lands: ['one lap of the light, the return arc lit', 'The loop, closed.'], words: 3 },
]
