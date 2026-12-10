// Beat 6's clock (B14 S4): every key moment in beat ms, from docs/loop2/lanes/S4.md. The scene is a picture of `t`;
// these are the only times it knows. Steps: 1 "Tonight joins the memory" 0 to 7,000; 2 "The same question, day 1 and
// day 90" 7,000 to 16,000; 3 "In place before the first report" 16,000 to 26,000.

export const END = [6000, 14600, 24600] as const // B15: 6.2 holds, so its last 0.4 s (waiting on 6.3) is gone; 6.3 400 ms earlier // list 11: 6.1 a second shorter (the run's 115 s limit)
export const START = [0, 6000, 14600] as const

/** Step 1: the fold, the flight to the ribbon, the wrap round the loop, two laps of light. */
export const M = {
  antic: 0, // beat 5's scene dims as one layer (to 450)
  foldA: 450, // the dark closes round the summit night: it is seen through one window, its frame comes in
  foldB: 950, // the same picture, in its window, shrinks to one small lit night, settling under where the loop will be
  born: 1300, // the card, large enough to read, held to the right of the loop while the ring draws
  ring: 600, // the loop grows in place (at RING_SCALE) with the memory round it, so the eye sees where tonight goes
  ringDur: 900,
  fly: 2200, // after the dip, one arc onto the top of History's stack
  landed: 2900, // on top of the stack with a squash and settle; History's count ticks up by one; History pulses
  lap: 3050, // one eased lap of light from History, the Ring's stops popping as it reaches them (ring.react)
  figure: 4900, // the hold (about 1.1 s): the memory at rest, 2027 lit, Forecast lit as the hand-off
} as const

/** Step 2 (beat ms). */
export const Q = {
  letGo: 6000, // the loop shrinks back (ENGINE, 900 ms); the orbit lets go
  ask: 6150, // the question, large, alone before anything else moves (it settles smaller as the clouds come)
  arches: 7100, // Day 1's grey cloud forms round its one night
  archGap: 1700, // Day 90's cloud forms only as its thirteen land (lookR + 300): never an empty outline
  nights: 7300, // Day 1's one night, out of the lamp
  lookL: 7300, // the chief turns to Day 1
  day1: 11400, // the answer lands on both: Day 1's one report and one crew
  guesses: 9700,
  lookR: 8500, // the chief turns to Day 90; its thirteen nights fly in first, 120 ms apart; then 1 against 13 holds alone
  day90: 11400, // the answer: the arch warms fully, nineteen arrive, phones light
  crews90: 11800, // three crews walk in; then 12.6x large on the gold cloud
  figure: 12900,
  lean: 8600, // the camera leans in to Day 90
} as const

/** Step 3 (beat ms). */
export const R = {
  open: 14600, // the camera pushes through Day 90's arch into BCC at 18:00, low sun (to 16,800)
  open_ms: 800,
  light: 15400, // once the arch has opened (no arrival hidden by the push-in): the electrician walks in from the left edge with the ladder
  place: 15300, // "The next summit at BCC, 2027" and the clock: a low sun, 18:00
  words: 15700, // "What the forecast tells the chief to prepare." under the place (gone when the crowd comes)
  crowd: 16600, // three volunteers walk in from the right on an arc to Gate 2 and settle
  garbage: 17200, // list 11: the crews arrive left to right (lamp, traffic, volunteers, bins); was 17,150 — // the bin crew wheels the extra bins in from the right (one crew a beat: ladder, volunteers, cart, patrol, cone)
  traffic: 16000, // list 11: left to right, second; was 18,000 — // the officer at Gate 2 (his cone is down at +2,000); the crowd waits at the frame's edges, held
  still: 16500, // kept for the spot: every crew at its post, lit
  arrive: 19900, // after the lamp, the cone, the broom and the clock to 18:00: the crowd walks in from the edges in staggered groups, filling the forecourt
  figure: 20500,
  honest: 23500, // once the crowd has settled: one caption line, large, clear of the honest label
  proof: 23900, // the honest line steps down; the proof line comes in
} as const
