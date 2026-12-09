// Chapter 6, the city learns, as one loop (B13 ENGINE; docs/briefs/B13-the-loop.md): a thin wrapper. His report from
// chapter 3 (or the sample) becomes the thread that travels the loop: threadOf(mine, forecast, source) into LoopStage.
// The presenter's keys step it (useStageKeys(6)): each press plays one beat and holds its poster. Nothing under learn/
// is imported. onApproved has no use in the loop: chapter 5 keeps the approvals.
import { useMemo, type ReactNode } from 'react'
import type { DecideResponse, ForecastResponse } from '../../../shared/types'
import type { Source } from '../../lib/api'
import type { OwnReport } from '../../lib/story'
import { threadOf } from './loop/data'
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
  const { mine, forecast, source, head } = props
  const thread = useMemo(() => threadOf(mine, forecast, source), [mine, forecast, source])
  useStageKeys(6, {
    next: () => { stopLoop(); return loopNext() },
    prev: () => { stopLoop(); return loopPrev() },
  })
  return (
    <div className="lp-chapter">
      <LoopStage thread={thread} forecast={forecast} source={source} head={{ ...head, actions: props.actions, note: props.note }} />
    </div>
  )
}
