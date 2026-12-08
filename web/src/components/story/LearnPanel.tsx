// Chapter 6, the city learns (B9 LEARN; docs/briefs/B9-final-build.md, chapter 6; docs/story/MODEL-SPEC.md, section
// 10). A technical deck in plates: "Updated from your issue" live beside the headline, then how the model is wired,
// how it learns, day 1 against day 90, each agent's scorecard, the chief's replay, the architecture and the closing.
// Every number is read from web/content/model/ (eval, cards, decisions) or the live forecast; simulated labels show.
import type { ReactNode } from 'react'
import type { DecideResponse, ForecastResponse } from '../../../shared/types'
import type { Source } from '../../lib/api'
import { FIXTURE, SIM_LABEL } from '../model/files'
import { ClosingPlate } from './learn/Closing'
import { CurvePlate } from './learn/Curve'
import { DayVsPlate } from './learn/DayVs'
import { HistoryPlate } from './learn/History'
import { LoopPlate } from './learn/Loop'
import { ReplayPlate } from './learn/Replay'
import { ScorecardsPlate } from './learn/Scorecards'
import { StackPlate } from './learn/Stack'
import { YourIssue } from './learn/YourIssue'
import './learn/learn.css'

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
  /** Every report the presenter made in this room (STAGE's OwnReport; tightened once it lands). */
  mine?: unknown[]
}) {
  const { room, head } = props
  return (
    <div className="ln">
      {FIXTURE && <p className="ln-fixture" role="note">Stand-in numbers: the model lane’s first run has not landed on this build.</p>}
      <div className="ln-top">
        <div className="ln-copy">
          {head.num}
          <h2 id="ch-6-h">{head.title}</h2>
          <p className="s-line">{head.line}</p>
          {props.actions && <div className="s-actions">{props.actions}</div>}
          {props.note}
          <p className="ln-truth">{SIM_LABEL}</p>
        </div>
        <YourIssue room={room} forecast={props.forecast} source={props.source} error={props.error} reported={props.reported} fixed={props.fixed} onReport={props.onReport} onApproved={props.onApproved} />
      </div>
      <HistoryPlate />
      <LoopPlate />
      <CurvePlate />
      <ReplayPlate />
      <ScorecardsPlate />
      <DayVsPlate />
      <StackPlate />
      <ClosingPlate room={room} />
    </div>
  )
}
