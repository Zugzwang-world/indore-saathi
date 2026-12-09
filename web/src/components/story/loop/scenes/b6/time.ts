// Beat 6's clock (B14 S4): every key moment in beat ms, from docs/loop2/lanes/S4.md. The scene is a picture of `t`;
// these are the only times it knows. Steps: 1 "Tonight joins the memory" 0 to 7,000; 2 "The same question, day 1 and
// day 90" 7,000 to 16,000; 3 "In place before the first report" 16,000 to 26,000.

export const END = [7000, 16000, 26000] as const
export const START = [0, 7000, 16000] as const

/** Step 1: the fold, the flight to the ribbon, the wrap round the loop, two laps of light. */
export const M = {
  antic: 0, // beat 5's scene dims as one layer (to 450)
  foldA: 450, // the dark closes round the summit night: it is seen through one window, its frame comes in
  foldB: 950, // the same picture, in its window, shrinks to one small lit night, settling under where the loop will be
  born: 1800, // the panes are in: it is one glowing night tile, still travelling
  ring: 600, // the loop grows in place (at RING_SCALE) with the memory round it, so the eye sees where tonight goes
  ringDur: 900,
  fly: 950, // from the fold, no wait: tonight shrinks into one tile while it travels on one arc into the ribbon
  landed: 2300, // in at the History stop: past its slot by a hair, settled; its neighbours flick on, the ribbon has gained one
  lap: 2700, // one eased lap of light round the memory; the event nights flare gold, a few more beads stay lit
  figure: 5300, // the hold (about 1.7 s): the memory at rest round the loop, BCC's thirteen gold
} as const

/** Step 2 (beat ms). */
export const Q = {
  letGo: 7000, // the loop shrinks back (ENGINE, 900 ms); the orbit lets go
  ask: 7300, // the question lands as 6.1 clears, and is read alone for about 800 ms before either picture starts
  arches: 7800, // Day 1 puffs out with an overshoot, Day 90 a beat later
  archGap: 2900, // Day 90 only once Day 1 has guessed, just before the chief turns to it
  nights: 8500, // Day 1's one night, then Day 90's thirteen poured one by one, each landing with a tick (to 11,300)
  lookL: 8700, // the chief turns to Day 1
  day1: 9100, // one person, one lit phone, one volunteer
  guesses: 10700,
  lookR: 11300, // the chief turns to Day 90; Day 1 dims
  day90: 11700, // the arch warms; nineteen arrive; phones light
  crews90: 13000, // three volunteers stride in
  figure: 14000,
  lean: 11400, // the camera leans in to Day 90 (to 14,000)
} as const

/** Step 3 (beat ms). */
export const R = {
  open: 16000, // the camera pushes through Day 90's arch into BCC at 18:00, low sun (to 16,800)
  open_ms: 800,
  light: 16800, // once the arch has opened (no arrival hidden by the push-in): the electrician walks in from the left edge with the ladder
  place: 16700, // "The next summit at BCC, 2027" and the clock: a low sun, 18:00
  words: 17100, // "What the forecast tells the chief to prepare." under the place (gone when the crowd comes)
  crowd: 17300, // three volunteers walk in from the right on an arc to Gate 2 and settle
  garbage: 17800, // the bin crew wheels the extra bins in from the right (one crew a beat: ladder, volunteers, cart, patrol, cone)
  traffic: 18300, // the officer at Gate 2 (his cone is down at +2,000); the crowd waits at the frame's edges, held
  still: 17900, // kept for the spot: every crew at its post, lit
  arrive: 21300, // after the lamp, the cone, the broom and the clock to 18:00: the crowd walks in from the edges in staggered groups, filling the forecourt
  figure: 21900,
  honest: 24300, // once the crowd has settled: one caption line, large, clear of the honest label
  proof: 24400, // the honest line steps down; the proof line comes in
} as const
