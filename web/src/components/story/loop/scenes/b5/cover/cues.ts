// Press 7, "The crews" (B16 CREWS; beat 5 step 2): the cue sheet, written before the scene (C79). Every landing and every
// travel in order, ms from the step's start at rate 1. The scene reads its times from here (one source); `paceOf(CUES)`
// returns [] (KIT's rule, landing to landing: after words land, their read time; a table's first row its read time, later
// rows 1.4 s; a travel carries and starts no read time; one thing at a time; the last arrival 2 s before the end).
// The step opens on press 6's end frame: its rows, "Priority" and "expected × severity × open here" are carried, not new.
// The crews' words come from round4.bins.crews (short, from, fix_s) and loop.json beat 5 (fix_tag, ahead, citizen), so a
// change in the files moves the times with it. Budget (the lead, 00:28): at most 16 s at rate 1.
import { round4, type CrewRow } from '../../../data'
import { say } from '../../../figs'
import { readMs, type Cue, type CueSheet } from '../../../kit/info'

const W = (k: string) => say(5, k)

/** Press 6's end frame holds (carried whole; nothing new lands). */
export const OPEN = 500
/** The table makes room: the two answer columns fold away under the priority, which slides left beside the places (each
 *  row's sum carried, so the priority is seen to come from press 6's sums); the aside and "Called up tonight" leave; the
 *  dimmed rows light up again. At least 0.9 s (the lead, 00:41). */
export const COMPACT = { at: OPEN, dur: 1000 }
/** Then our slip goes back from Sanitation's raised hand to our row, and the arm comes down (one travel). */
export const SLIP = { at: COMPACT.at + COMPACT.dur, dur: 900 }
/** The city of lights arrives beside the list: each row's place lit as bright as its priority. */
export const MAP_IN = { at: SLIP.at + SLIP.dur, dur: 700 }
/** The sort: the rows fly into priority order, largest first, each keeping its bar. */
export const SORT = { at: MAP_IN.at + MAP_IN.dur, dur: 1500 }

/** One crew: it travels from the chief to its place (TRAVEL ms), then its row's tick and words land (LAND ms). */
export const TRAVEL = 900
export const LAND = 300
/** The words a crew's row lands: the task, the time, the crew's tag (and, for the citizen's report, its label). */
export const crewWords = (c: CrewRow): string =>
  [c.short, c.from, tagOf(c), c.yours ? W('citizen') : ''].filter(Boolean).join(' ')
/** The crew's tag in press 6's own question words ("Hours to fix?"): "7.2 h to fix". */
export const tagOf = (c: CrewRow): string => `${c.fix_s} h ${W('fix_tag')}`

const crews = round4.bins.crews
/** The crews placed ahead of any complaint (every crew but the citizen's). */
const ahead = crews.filter((c) => !c.yours)

export interface CrewTimes { at: number; land: number; end: number; words: string }
/** A later crew's row lands this long after the one before (the row rule's 1.4 s, and a breath for the presenter). */
const ROW_GAP = 1600
/** The probe steps t by 100 ms: a margin on the gaps that are exactly their read time. */
const MARGIN = 100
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
      end = aheadAt + LAND + readMs(W('ahead')) + MARGIN
    } else end = prev.end + (i === 1 ? readMs(prev.words) + MARGIN : ROW_GAP)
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
    { at: COMPACT.at, dur: COMPACT.dur, words: '', kind: 'travel', note: 'the table makes room: the answers fold under the priority, which slides beside the places' },
    { at: SLIP.at, dur: SLIP.dur, words: '', kind: 'travel', note: "our slip goes back from Sanitation's hand to our row" },
    { at: MAP_IN.at, dur: MAP_IN.dur, words: '', kind: 'shape', note: 'the city of lights beside the list, each place as bright as its priority' },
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
