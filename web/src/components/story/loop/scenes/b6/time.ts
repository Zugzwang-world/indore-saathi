// Beat 6's clock (B14 S4): every key moment in beat ms, from docs/loop2/lanes/S4.md. The scene is a picture of `t`;
// these are the only times it knows. Steps: 1 "Tonight joins the memory" 0 to 7,000; 2 "The same question, day 1 and
// day 90" 7,000 to 16,000; 3 "In place before the first report" 16,000 to 24,000.

export const END = [7000, 16000, 24000] as const
export const START = [0, 7000, 16000] as const

/** Step 1: the fold, the flight to the ribbon, the wrap round the loop, two laps of light. */
export const M = {
  antic: 250, // the ticks lift, the lamps brighten
  foldA: 450, // the dark closes round the summit night: it is seen through one window
  foldB: 950, // the window shrinks to one night's size, warming to amber
  born: 1250, // one amber night
  ribbonIn: 900, // the half year's rows rise, oldest first
  fly: 1500, // tonight flies to its slot, the one after the last cream night
  landed: 2000, // and lands (squash to 2,220); then a beat of stillness: one more
  wrap: 2800, // the loop grows (ENGINE) and the rows lift as rows and curve round it, nearest first
  wrapDur: 1100,
  rowGap: 140, // one row after the next
  rowDur: 820, // one row's lift and curve
  lap1: 4500, // a front of light lights every night
  lap2: 5100, // faster: the event nights flare
  figure: 5500, // the memory lit; 2027
} as const

/** Step 2 (beat ms). */
export const Q = {
  letGo: 7000, // the loop shrinks back (ENGINE, 900 ms); the orbit lets go
  arches: 7300, // the two arches draw on
  nights: 7400, // the thirteen and the one fly to the crowns (to 8,500)
  ask: 8500, // the question rises; the chief steps up and reads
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
  crowd: 17300, // three volunteers
  garbage: 18300, // the bin crew and the extra bin
  light: 19100, // the electrician, the lamp, the patrol
  traffic: 19400, // the officer at Gate 2 (his cone is down at +2,000, before the crowd)
  arrive: 21400, // the crowd, phones away: after every crew is in place
  words: 21500, // "What the forecast tells the chief to prepare." under the place
  figure: 22000,
  foot: 22700, // after the crowd: the proof line, then the honest line, at the foot
} as const
