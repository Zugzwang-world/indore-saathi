// Beat 6's clock (B14 S4): every key moment in beat ms, from docs/loop2/lanes/S4.md. The scene is a picture of `t`;
// these are the only times it knows. Steps: 1 "Tonight joins the memory" 0 to 7,000; 2 "The same question, day 1 and
// day 90" 7,000 to 16,000; 3 "In place before the first report" 16,000 to 26,000.

export const END = [7000, 16000, 26000] as const
export const START = [0, 7000, 16000] as const

/** Step 1: the fold, the flight to the ribbon, the wrap round the loop, two laps of light. */
export const M = {
  antic: 0, // beat 5's scene dims as one layer (to 500)
  foldA: 500, // the dark closes round the summit night: it is seen through one window
  foldB: 1000, // the window shrinks to one night's size, warming to amber
  born: 1300, // one amber night
  ribbonIn: 900, // the wall of nights rises, far row first, and holds still with its gap open
  fly: 1700, // tonight flies to the gap on one arc: a small dip, up, past the gap
  landed: 2300, // in the gap: it settles (to 2,600) with one pulse; then a beat of stillness
  wrap: 3000, // the loop grows (ENGINE) and the rows curve round it, nearest first
  wrapDur: 1100,
  rowGap: 140, // one row after the next
  rowDur: 820, // one row's curve
  lap1: 4700, // a front of light lights every night
  lap2: 5250, // faster: the event nights flare
  figure: 5600, // the memory lit; 2027
} as const

/** Step 2 (beat ms). */
export const Q = {
  letGo: 7000, // the loop shrinks back (ENGINE, 900 ms); the orbit lets go
  ask: 7700, // once 6.1 has cleared: the question lands; the chief steps up and reads
  arches: 8200, // Day 1 puffs out with an overshoot, Day 90 a beat later
  archGap: 450,
  nights: 8900, // Day 1's one night, then Day 90's thirteen poured one by one, each landing with a tick (to 11,300)
  lookL: 9300, // the chief turns to Day 1
  day1: 9700, // one person, one lit phone, one volunteer
  guesses: 10700,
  lookR: 10900, // the chief turns to Day 90; Day 1 dims
  day90: 11300, // the arch warms; nineteen arrive; phones light
  crews90: 12600, // three volunteers stride in
  figure: 13400,
  lean: 11000, // the camera leans in to Day 90 (to 14,000)
} as const

/** Step 3 (beat ms). */
export const R = {
  open: 16000, // the camera pushes through Day 90's arch into BCC at first light (to 17,200)
  place: 16900, // "The next summit at BCC, 2027"
  still: 17200, // the empty street at gold: the dead lamp, the empty forecourt, a beat of stillness (to 17,800)
  crowd: 18300, // three volunteers come out to Gate 2
  garbage: 18900, // the bin crew wheels the extra bins in from the right
  light: 17800, // the electrician walks in from the left, the ladder goes up, the climb; the lamp is lit at about 21,560
  traffic: 19500, // the officer at Gate 2 (his cone is down at +2,000); then a beat of stillness
  arrive: 22400, // the crowd streams in from the sides in groups: after every crew is in place
  words: 17300, // "What the forecast tells the chief to prepare." under the place (gone when the crowd comes)
  figure: 23000,
  foot: 24300, // its own beat after the crowd: the proof line, then the honest line, at the foot
} as const
