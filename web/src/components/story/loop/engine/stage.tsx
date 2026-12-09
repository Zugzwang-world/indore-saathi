// The loop's stage (B13 ENGINE; docs/briefs/B13-the-loop.md, "The page" and "The contracts"): one stage, stepped by hand.
// `at`: 0 the arrival, 1 to 6 the beats, 7 the future page. The contract's one module: the state and the steps live in
// store.ts, the drawing in drawing.tsx, the stage's chrome (the dial, the head, the words, the future page, the phone's
// list) in ../LoopPanel.tsx. Split so nothing imports in a circle.
import type { ForecastResponse } from '../../../../../shared/types'
import type { Source } from '../../../../lib/api'
import type { Thread } from '../data'
import LoopPanel, { type LoopHead } from '../LoopPanel'

export { FUTURE, beatOf, lineOf, loopGo, loopNext, loopPrev, loopSeek, loopSnap, playLoop, rateOf, resetLoop, stopLoop, titleOf, useLoop, useLoopAt } from './store'
export type { LoopSnap, LoopState } from './store'
export { BeatDrawing, SceneBox, useBox } from './drawing'

export interface LoopStageProps { thread: Thread; forecast?: ForecastResponse; source?: Source }

/** Chapter 6's stage: the dial, the six beats stepped by hand, the future page; under 700 px the posters as a list. */
export function LoopStage(p: LoopStageProps & { head?: LoopHead }) {
  return <LoopPanel thread={p.thread} forecast={p.forecast} source={p.source} head={p.head} />
}
