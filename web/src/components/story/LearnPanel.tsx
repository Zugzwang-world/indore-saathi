// Chapter 6, the city learns, as frames (B12 LEARN; docs/briefs/B12-stage-round-1.md, "LEARN: chapter 6 as frames").
// One screen each, stepped with the presenter's keys (learn/Frame.tsx): your report moved tonight's forecast, six months
// of a city, how it learns, the curve, eight agents, crews go out first, the same question twice; then BUILT's frames
// (how it is built, the closing). The old plates' details sit in one "Under the hood" fold at the chapter's end.
// Every number is read from web/content/model/ (eval, cards, decisions) or the live forecast; simulated labels show.
import { useEffect, type ReactNode } from 'react'
import type { DecideResponse, ForecastResponse } from '../../../shared/types'
import type { Source } from '../../lib/api'
import type { OwnReport } from '../../lib/story'
import { FIXTURE, SIM_LABEL } from '../model/files'
import { useStageKeys } from './stage'
import { CurvePlate } from './learn/Curve'
import { DayVsPlate } from './learn/DayVs'
import { YoursFrame } from './learn/F1Yours'
import { HistoryFrame } from './learn/F2History'
import { RingFrame } from './learn/F3Ring'
import { CurveFrame } from './learn/F4Curve'
import { AgentsFrame } from './learn/F5Agents'
import { RaceFrame } from './learn/F6Race'
import { QuestionFrame } from './learn/F7Question'
import { framesNext, framesPrev, stopFrames } from './learn/Frame'
import { LoopPlate } from './learn/Loop'
import { ReplayPlate } from './learn/Replay'
import { ScorecardsPlate } from './learn/Scorecards'
import { BuiltFrame, ClosingFrame } from './learn/tech'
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
  // Until STAGE's root listener is mounted, the chapter's own keys, with the same rules. It runs before the root's
  // (a child's effect is registered first) and marks a key it used, so the root then leaves it alone.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const dir = e.key === 'ArrowRight' || e.key === 'PageDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'PageUp' ? -1 : 0
      if (!dir) return
      const t = e.target instanceof Element ? e.target : null
      if (t && t !== document.body && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], canvas, .s-scene, [data-stage-keys="off"]')) return
      const ch = document.getElementById('ch-6')
      if (!ch) return
      const r = ch.getBoundingClientRect()
      const mid = window.innerHeight / 2
      if (r.top > mid || r.bottom < mid) return
      stopFrames()
      if (dir > 0 ? framesNext() : framesPrev()) e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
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
      <AgentsFrame />
      <RaceFrame />
      <QuestionFrame />
      <BuiltFrame />
      <ClosingFrame room={room} />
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
