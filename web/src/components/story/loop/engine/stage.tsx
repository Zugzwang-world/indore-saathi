// The loop's stage (B14 ENGINE; docs/briefs/B14-loop-round-2.md, "The page" and "The contracts"): one stage, stepped by hand,
// step by step. `at`: 0 the arrival, 1 to 6 the beats, 7 the closing page; `step`: the step inside a beat. The state, the
// steps and the two clocks live in store.ts, the drawing in drawing.tsx, the stage's chrome (the band, the ring, the head,
// the closing page, the phone's list) in ../LoopPanel.tsx. Split so nothing imports in a circle.
import LoopPanel, { type LoopHead } from '../LoopPanel'

export {
  CLOSING, FUTURE, RING_MS, beatOf, holdLife, holdsAt, lengthOf, lifeNow, lineOf, loopGo, loopNext, loopPrev, loopSeek, loopSnap,
  playLoop, rateOf, resetLoop, ringK, ringMove, type RingMove, ringStop, spanOf, stepAt, stopLoop, titleOf, useLife, useLoop, useLoopAt, useLoopFact, useRingK,
  yearsOf, ringQuiet, ringScale, ringYears, ringWords, WORDS_OUT_MS, ringYearsLit, YEARS_LIT_MS, ringReact, popsOf, REACT_TURN_MS,
} from './store'
export type { LoopSnap, LoopState } from './store'
export { BeatDrawing, stageView, toPx, useBox } from './drawing'
export { EDGE_IN_MS, EdgeBox, GrainBox, edgeOf } from './skin'
export { arrivalLightsOnStage, type StageLight } from './arrival'
export { railEdgeOnStage, ringStopOnStage, type StopName } from './ringstop'
export { ringBox, settle, type FlightBox } from './flight'
export { RING_STAGE } from './types'
export type { LoopHead }

/** Chapter 6's stage: the arrival, the six beats stepped by hand, the closing page; under 700 px the beats as a list. */
export function LoopStage(p: { head?: LoopHead }) {
  return <LoopPanel head={p.head} />
}
