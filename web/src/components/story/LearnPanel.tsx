// Chapter 6, the city learns, as one loop (B14 ENGINE; docs/briefs/B14-loop-round-2.md): a thin wrapper. The loop tells one
// fixed summit night (C28), so it no longer builds a thread from his report: the props stay so StoryPage's wiring does not
// move. The presenter's keys step it (useStageKeys(6)): each press plays one step and holds its end frame.
import type { ReactNode } from 'react'
import type { DecideResponse, ForecastResponse } from '../../../shared/types'
import type { Source } from '../../lib/api'
import type { OwnReport } from '../../lib/story'
import { LoopStage, loopNext, loopPrev, stopLoop } from './loop/engine/stage'
import { useStageKeys } from './stage'

export default function LearnPanel(props: {
  room: string
  head: { num: ReactNode; title: string; line: string }
  actions?: ReactNode
  note?: ReactNode
  forecast?: ForecastResponse
  source?: Source
  error?: string
  reported: boolean
  fixed: boolean
  onReport: () => void
  onApproved: (r: DecideResponse) => void
  /** Every report the presenter made in this room (STAGE's OwnReport). */
  mine?: OwnReport[]
}) {
  const { head } = props
  useStageKeys(6, {
    next: () => { stopLoop(); return loopNext() },
    prev: () => { stopLoop(); return loopPrev() },
  })
  return (
    <div className="lp-chapter">
      <LoopStage head={{ ...head, actions: props.actions, note: props.note }} />
    </div>
  )
}
