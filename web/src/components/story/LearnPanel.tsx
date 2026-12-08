// Chapter 6, the city learns, as frames (B12 LEARN; docs/briefs/B12-stage-round-1.md, "LEARN: chapter 6 as frames").
// One screen each, stepped with the presenter's keys (learn/Frame.tsx): your report moved tonight's forecast, six months
// of a city, how it learns, the curve, eight agents, crews go out first, the same question twice; then BUILT's frames
// (how it is built, the closing). The old plates' details sit in one "Under the hood" fold at the chapter's end.
// Every number is read from web/content/model/ (eval, cards, decisions) or the live forecast; simulated labels show.
import type { ReactNode } from 'react'
import type { DecideResponse, ForecastResponse } from '../../../shared/types'
import type { Source } from '../../lib/api'
import type { OwnReport } from '../../lib/story'
import { FIXTURE, SIM_LABEL } from '../model/files'
import { useStageKeys } from './stage'
import { ClosingPlate } from './learn/Closing'
import { CurvePlate } from './learn/Curve'
import { DayVsPlate } from './learn/DayVs'
import { YoursFrame } from './learn/F1Yours'
import { HistoryFrame } from './learn/F2History'
import { RingFrame } from './learn/F3Ring'
import { CurveFrame } from './learn/F4Curve'
import { Frame, framesNext, framesPrev, stopFrames } from './learn/Frame'
import { LoopPlate } from './learn/Loop'
import { ReplayPlate } from './learn/Replay'
import { ScorecardsPlate } from './learn/Scorecards'
import { StackPlate } from './learn/Stack'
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
  /** Every report the presenter made in this room (STAGE's OwnReport). */
  mine?: OwnReport[]
}) {
  const { room, head } = props
  useStageKeys(6, {
    next: () => { stopFrames(); return framesNext() },
    prev: () => { stopFrames(); return framesPrev() },
  })
  return (
    <div className="ln ln-frames">
      {FIXTURE && <p className="ln-fixture" role="note">Stand-in numbers: the model lane’s first run has not landed on this build.</p>}
      <div className="ln-intro">
        {head.num}
        <h2 id="ch-6-h">{head.title}</h2>
        <p className="s-line">{head.line}</p>
        {props.actions && <div className="s-actions">{props.actions}</div>}
        {props.note}
      </div>
      <YoursFrame room={room} forecast={props.forecast} source={props.source} error={props.error} mine={props.mine} onReport={props.onReport} onApproved={props.onApproved} />
      <HistoryFrame />
      <RingFrame forecast={props.forecast} mine={props.mine} />
      <CurveFrame />
      <Frame id="agents" title="Eight agents, eight models" sim><ScorecardsPlate bare /></Frame>
      <Frame id="race" title="Crews go out first" sim><ReplayPlate bare /></Frame>
      <Frame id="question" title="The same question, day 1 and 90" sim><DayVsPlate bare /></Frame>
      <StackPlate />
      <ClosingPlate room={room} />
      <details className="ln-hood lf-hood">
        <summary>Under the hood</summary>
        <div className="ln-hood-body">
          <p className="ln-truth">{SIM_LABEL}</p>
          <LoopPlate />
          <CurvePlate />
          <ScorecardsPlate />
          <ReplayPlate />
          <DayVsPlate />
        </div>
      </details>
    </div>
  )
}
