// Chapters 4 and 5 embed a whole view (the officials' dashboard, the city's memory), each with its own map, so the
// chapter card becomes a bar across the top: the six stops, the title, the next thing to do, and Back, Next and Skip.
// The view fills the rest of the screen at its own layout (wide on a laptop, stacked on a phone).
import type { ReactNode } from 'react'
import { Mark } from '../bits'
import { Route } from './Card'

const Chevron = ({ back = false }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round"
    strokeLinejoin="round" aria-hidden="true"><path d={back ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} /></svg>
)

export function StageBar({
  at, title, hi, hint, onJump, onBack, onNext, onSkip, nextMain, restart, children,
}: {
  at: number
  title: string
  hi?: string
  /** The next thing to do, updated as the judge goes (read out as it changes). */
  hint: ReactNode
  onJump: (n: number) => void
  onBack: () => void
  onNext: () => void
  onSkip: () => void
  nextMain: boolean
  restart?: ReactNode
  /** The view under the bar. */
  children: ReactNode
}) {
  return (
    <div className="tour-stagewrap">
      <header className="stage-bar">
        <Mark size={36} />
        <div className="sb-route">
          <span className="tc-kicker">The judges’ tour · {at} of 6</span>
          <Route at={at} onJump={onJump} />
        </div>
        <div className="sb-text">
          <h1 id="sb-title">{title}{hi && <span className="sb-hi" lang="hi">{hi}</span>}</h1>
          <p className="sb-hint" aria-live="polite">{hint}</p>
        </div>
        <div className="sb-actions">
          {restart}
          <button type="button" className="btn ghost sb-btn" onClick={onBack} aria-label="Back"><Chevron back /><span>Back</span></button>
          <button type="button" className={`btn ${nextMain ? 'primary' : 'ghost'} sb-btn`} onClick={onNext} aria-label="Next"><span>Next</span><Chevron /></button>
          <button type="button" className="tc-skip" onClick={onSkip}>Skip</button>
        </div>
      </header>
      <div className="tour-stage" aria-labelledby="sb-title" role="region">{children}</div>
    </div>
  )
}
