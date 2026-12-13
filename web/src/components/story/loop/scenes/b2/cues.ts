// Beat 2's cue sheet (B18 TABLES; docs/briefs/B18-final-polish.md, "Each report becomes signals", R91, R99). One screen,
// seven blocks, one press each: the report with its picture and its place; where, when, what; then the five groups in his
// order (Recent reports, Time, Weather, Calendar, Right now). Times are ms from the screen's start at rate 1; each block
// ends within 300 ms of its last motion (rule 1). The scene reads every time here.
import type { BucketId } from '../../data'

export const T2 = {
  // block 1, signals-report: the card, the photo, the plan, the pin
  card: 0,
  cardDur: 400,
  photo: 250,
  plan: 500,
  inDur: 450,
  pin: 950,
  pinDur: 300,
  b1: 1500,
  // block 2, signals-read: the reading sweep, then where, when, what
  sweep: 1600,
  sweepDur: 650,
  read: [2250, 2450, 2650] as const,
  readDur: 300,
  sweepOut: 2650,
  b2: 3100,
} as const

/** Blocks 3 to 7: one group each, in his order. Each starts at `at`: its icon, name and question, its rule, then its signals. */
export const GROUP_ORDER: BucketId[] = ['recent', 'time', 'weather', 'calendar', 'now']
export const GROUP_AT: Record<BucketId, number> = { recent: 3150, time: 4450, weather: 5550, calendar: 6650, now: 7750 }
/** Inside a group: the head fades in (`head`), the rule writes (`rule` after, over `ruleDur`), each signal `each` ms apart. */
export const IN = { head: 300, rule: 100, ruleDur: 400, sig: 300, each: 90, sigDur: 300 }
/** The figure, "18 signals for the models", lands with the last group. */
export const END_AT = 8600
export const END_DUR = 300

export const BLOCKS2 = [
  { id: 'signals-report', end: T2.b1 },
  { id: 'signals-read', end: T2.b2 },
  { id: 'signals-recent', end: 4400 },
  { id: 'signals-time', end: 5500 },
  { id: 'signals-weather', end: 6600 },
  { id: 'signals-calendar', end: 7700 },
  { id: 'signals-now', end: 9100 },
]
