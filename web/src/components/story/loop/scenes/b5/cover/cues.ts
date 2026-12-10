// Press 7, "The crews" (B16 CREWS; beat 5 step 2): the cue sheet, written before the scene (C79). Every landing and every
// travel in order, ms from the step's start at rate 1. The scene reads its times from here (one source); `paceOf(CUES)`
// returns [] (the pacing rule: read time after words, rows of one table 1.4 s apart after the first row's read time,
// travel at least 900 ms, one thing at a time, the last arrival 2 s before the end).
// The crews' words come from round4.bins.crews (short, from, fix_s) and loop.json beat 5 (fix_tag, ahead, citizen,
// header), so a change in the files moves the times with it.
import { round4, type CrewRow } from '../../../data'
import { say } from '../../../figs'
import { readMs, type Cue, type CueSheet } from '../../../kit/info'

const W = (k: string) => say(5, k)

/** Press 6's own ornaments (columns, agents) fade under the eight rows before anything moves. */
export const OPEN = 600
/** The eight rows make room: from press 6's table to the list's place on the left (one travel). */
export const COMPACT = { at: OPEN, dur: 900 }
/** The city of lights arrives beside them: each row's place lit as bright as its priority. */
export const MAP_IN = { at: COMPACT.at + COMPACT.dur, dur: 700 }
/** The sum the list is sorted by, over the bars. */
export const HEADER = { at: MAP_IN.at + MAP_IN.dur, dur: 400, words: W('header') }
/** The sort: the rows fly into priority order, largest first, each keeping its bar. They land once the header has had its
 *  read time (the rule counts landing to landing, and nothing else lands meanwhile). */
const SORT_DUR = 1500
export const SORT = { at: HEADER.at + HEADER.dur + readMs(HEADER.words) - SORT_DUR, dur: SORT_DUR }

/** One crew: it travels from the chief to its place (TRAVEL ms), then its row's tick and words land (LAND ms). */
export const TRAVEL = 900
export const LAND = 300
/** The words a crew's row lands: the task, the time, the crew's tag (and, for the citizen's report, its label). */
export const crewWords = (c: CrewRow): string =>
  [c.short, c.from, `${W('fix_tag')} ${c.fix_s} h`, c.yours ? W('citizen') : ''].filter(Boolean).join(' ')

const crews = round4.bins.crews
/** The crews placed ahead of any complaint (every crew but the citizen's), then the citizen's. */
const ahead = crews.filter((c) => !c.yours)

export interface CrewTimes { at: number; land: number; end: number; words: string }
/** A later crew's row lands this long after the one before (the row rule's 1.4 s, and a breath for the presenter). */
const ROW_GAP = 1600
/** When each crew goes, in round4.bins.crews' order (C69). The rule counts landing to landing: a crew may set out while
 *  the row before is read, and its row lands once that read time is over. The first row has its full read time; the next
 *  crews placed ahead follow the row rule; "Placed ahead" lands after the last of them; the citizen's crew last. */
export const CREW_T: CrewTimes[] = []
let aheadAt = 0
crews.forEach((c, i) => {
  const words = crewWords(c)
  let end: number
  if (i === 0) end = SORT.at + SORT.dur + TRAVEL + LAND
  else {
    const prev = CREW_T[i - 1]
    if (!crews[i - 1].yours && c.yours) {
      aheadAt = prev.end + ROW_GAP - LAND
      end = aheadAt + LAND + readMs(W('ahead'))
    } else end = prev.end + (i === 1 ? readMs(prev.words) : ROW_GAP)
  }
  const at = end - TRAVEL - LAND
  CREW_T.push({ at, land: at + TRAVEL, end, words })
})
/** The thin line under the last crew placed ahead, and its label (when no crew is the citizen's: after the last crew). */
export const AHEAD = { at: aheadAt || CREW_T[CREW_T.length - 1].end + ROW_GAP - LAND, dur: LAND, n: ahead.length, words: W('ahead') }

const lastEnd = Math.max(CREW_T[CREW_T.length - 1].end, AHEAD.at + AHEAD.dur)
/** The step's length: the last arrival, then 2 s of rest before the hold. */
export const LEN = Math.ceil((lastEnd + 2000) / 100) * 100

export const CUES: CueSheet = {
  id: 'crews',
  len: LEN,
  cues: ([
    { at: COMPACT.at, dur: COMPACT.dur, words: '', kind: 'travel', note: "the eight rows make room: press 6's table to the list" },
    { at: MAP_IN.at, dur: MAP_IN.dur, words: '', kind: 'shape', note: 'the city of lights beside them, each place as bright as its priority' },
    { at: HEADER.at, dur: HEADER.dur, words: HEADER.words, kind: 'text', note: 'the sum the list is sorted by' },
    { at: SORT.at, dur: SORT.dur, words: '', kind: 'travel', note: 'the rows fly into priority order, each keeping its bar' },
    ...CREW_T.map((c, i): Cue => ({
      at: c.at, dur: TRAVEL + LAND, words: c.words, kind: 'row', table: 'crews',
      note: `crew ${i + 1}: from the chief to ${crews[i].place} (${TRAVEL} ms travel), then its row's tick and words`,
    })),
    ...(aheadAt ? [{ at: AHEAD.at, dur: AHEAD.dur, words: AHEAD.words, kind: 'text' as const, note: 'the thin line under the crews placed ahead' }] : []),
    { at: MAP_IN.at, dur: MAP_IN.dur, words: W('crews_label'), kind: 'text', off: true, note: 'the honest label, quiet, with the map (not read as it lands)' },
  ] as Cue[]).sort((a, b) => a.at - b.at),
}

/** The step's storyboard moments and the frame its figure has landed. */
export const KEYS = [SORT.at + SORT.dur, CREW_T[Math.min(1, CREW_T.length - 1)].end, LEN]
export const FIGURE_AT = lastEnd
