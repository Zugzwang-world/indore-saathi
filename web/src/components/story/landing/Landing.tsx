// Chapter 1, the landing (B12 R24): the problem and nothing else. On top, the name, its Hindi, its line and Start.
// Below, the problem in four numbered parts (Problem.tsx), which loads after the first paint, plays once, muted, and
// holds on the last; the presenter steps it with → and ←. "Do it all for me", "Start over" and the QR card left the
// landing for STAGE's presenter menu on the mark (C6).
import { lazy, Suspense, useEffect, useState } from 'react'
import './landing.css'

const Problem = lazy(() => import('./Problem'))

export const LANDING_NAME = 'Indore Saathi'
export const LANDING_LINE = 'Indore’s AI companion for visitors, citizens and the city'

export function Landing({ setup, setupError, onStart }: {
  setup: 'busy' | 'ok' | 'error'
  setupError: string
  onStart: () => void
  /** B12 contract: these left the landing (STAGE's presenter menu has them). Still accepted, and ignored, until
   *  StoryPage stops passing them. */
  qrUrl?: string
  phone?: boolean
  running?: boolean
  onRunAll?: () => void
  onStartOver?: () => void
}) {
  // The player loads once the page has painted (and the browser is idle), never in the first paint.
  const [load, setLoad] = useState(false)
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (n: number) => void }
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setLoad(true), { timeout: 900 })
      return () => w.cancelIdleCallback?.(id)
    }
    const tm = setTimeout(() => setLoad(true), 250)
    return () => clearTimeout(tm)
  }, [])

  return (
    <section id="ch-1" data-ch="1" className="s-ch s-land" aria-labelledby="ch-1-h">
      <div className="ld-brand">
        <h1 id="ch-1-h">{LANDING_NAME}</h1>
        <span className="ld-hi" lang="hi">इंदौर साथी</span>
        <p className="ld-line">{LANDING_LINE}</p>
      </div>

      <div className="ld-act">
        <button type="button" className="btn primary" onClick={onStart}>Start</button>
        {setup === 'error' && <p className="s-note error" role="alert">Your sandbox could not be set up ({setupError}). Start over, in the menu on the mark, tries again.</p>}
      </div>

      <div className="ld-pitch">
        {load ? (
          <Suspense fallback={<div className="ld-pitch-wait" />}>
            <Problem />
          </Suspense>
        ) : <div className="ld-pitch-wait" />}
      </div>
    </section>
  )
}
