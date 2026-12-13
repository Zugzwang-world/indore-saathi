// "Crews go out before the complaints" (B18 SORT; docs/briefs/B18-final-polish.md, R97 [F]: "This gets created by the
// motion of the first slide, and then the screen appears... And hence this become coherent"): the cue sheet, written before
// the scene. One screen, three blocks, one press each (R99). Times are ms from the SCREEN's start at rate 1. At t = 0 the
// scene draws the answers screen's end frame exactly (../answers/table.tsx at fold 0): nothing cut or redrawn.
//
//   crews-room     the sorted, red-marked table narrows to the left: the two answer columns fold away under the
//                  priority, which slides left beside the places (each row keeps its product and its bar; the factors
//                  leave); the column heads and Emergency's line leave with them; the city of lights comes in on the right,
//                  the chief under it, "Crews simulated" at its foot. The band changes the title (loop.json).
//   crews-ahead    the three crews placed ahead (round5.crews, not the citizen's) go out in order, each from the chief to
//                  its place; as each lands, its row ticks: the task, the time, the hours to fix; a line runs from the row
//                  to the crew. Then a gap opens under the last of them and "Placed ahead" lands with its bracket.
//   crews-citizen  the citizen's crew goes out the same way to the food court; its row ticks; a gap opens under that row
//                  and "A citizen reported" lands.
import type { Block } from '../../../engine/parts'
import { round5 } from '../../../data'

/** Block 1, in two moves so nothing passes over text (the press read): the two answers, the sums' factors, the questions,
 *  the formula and Emergency fade in place (FADE_OUT); only then the priority slides left and the list narrows (FOLD). The
 *  city of lights comes in on the right meanwhile. */
export const FADE_OUT = { at: 0, dur: 400 }
export const FOLD = { at: FADE_OUT.at + FADE_OUT.dur, dur: 750 }
/** The city comes in once the sliding priorities have cleared its side (about two thirds into the slide), so nothing of the
 *  list passes over it. */
export const MAP_IN = { at: FOLD.at + Math.round(FOLD.dur * 0.7), dur: 700 }
export const C1 = Math.max(FOLD.at + FOLD.dur, MAP_IN.at + MAP_IN.dur) + 200

/** A crew travels from the chief to its place (TRAVEL), then its row's tick and words land (LAND); the route fades (FADE). */
export const TRAVEL = 900
export const LAND = 300
export const FADE = 400

const crews = round5.crews
const ahead = crews.map((c, i) => ({ c, i })).filter(({ c }) => !c.citizen)
const citizen = crews.map((c, i) => ({ c, i })).filter(({ c }) => c.citizen)

/** Block 2: the crews placed ahead, 450 ms apart. */
const STAGGER = 450
export interface CrewTime { at: number; land: number }
export const CREW_T: CrewTime[] = crews.map(() => ({ at: Number.POSITIVE_INFINITY, land: Number.POSITIVE_INFINITY }))
ahead.forEach(({ i }, j) => { const at = C1 + 100 + STAGGER * j; CREW_T[i] = { at, land: at + TRAVEL } })
const lastAheadLand = ahead.length ? Math.max(...ahead.map(({ i }) => CREW_T[i].land)) : C1
/** "Placed ahead": the gap under the last crew placed ahead opens, then the bracket and the label land. */
export const AHEAD = { gap: { at: lastAheadLand, dur: 400 }, at: lastAheadLand + 100, dur: LAND }
export const C2 = Math.max(lastAheadLand + Math.max(LAND, FADE), AHEAD.at + AHEAD.dur, AHEAD.gap.at + AHEAD.gap.dur) + 200

/** Block 3: the citizen's crew; the gap under its row and "A citizen reported". */
citizen.forEach(({ i }, j) => { const at = C2 + 100 + STAGGER * j; CREW_T[i] = { at, land: at + TRAVEL } })
const citizenLand = citizen.length ? Math.max(...citizen.map(({ i }) => CREW_T[i].land)) : C2
export const CITIZEN = { gap: { at: citizenLand, dur: 400 }, at: citizenLand + 100, dur: LAND }
export const C3 = Math.max(citizenLand + Math.max(LAND, FADE), CITIZEN.at + CITIZEN.dur, CITIZEN.gap.at + CITIZEN.gap.dur) + 200

export const BLOCKS: Block[] = [
  { id: 'crews-room', end: C1 },
  { id: 'crews-ahead', end: C2 },
  { id: 'crews-citizen', end: C3 },
]
export const LEN = C3
