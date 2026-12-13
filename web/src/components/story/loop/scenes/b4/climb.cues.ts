// B18 LIST: the cue sheet of "The forecast moves the chief's list" (beat 4's second screen; docs/briefs/B18-final-polish.md).
// Four blocks, one press each; every time is ms from the screen's start. The scene reads every time from here.
import type { Block } from '../../engine/parts'

/** The blocks in order, each with its end (ms from the screen's start); the last end is the screen's len. */
export const BLOCKS: Block[] = [
  { id: 'list-arrive', end: 2000 },
  { id: 'list-severity', end: 4500 },
  { id: 'list-priority', end: 6800 },
  { id: 'list-climb', end: 9800 },
]
export const LEN = BLOCKS[BLOCKS.length - 1].end
