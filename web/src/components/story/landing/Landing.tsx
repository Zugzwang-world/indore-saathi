// Chapter 1, the landing (B9). The top fifth: the header "Indore Saathi", its line, and the QR code that opens the site
// on a phone (in the same sandbox), with Start and "Do it all for me". The other four fifths: the one-minute pitch
// (Pitch.tsx), which loads after the first paint and plays on its own. On a phone it all stacks: the header and the
// QR, the pitch, then the two buttons.
import { lazy, Suspense, useEffect, useState } from 'react'
import './landing.css'
import { G } from '../glyphs'
import { Icon } from '../../bits'

const Pitch = lazy(() => import('./Pitch'))
const Qr = lazy(() => import('../../Qr').then((m) => ({ default: m.Qr })))

export const LANDING_NAME = 'Indore Saathi'
export const LANDING_LINE = 'Indore’s AI companion for visitors, citizens and the city'

export function Landing({ qrUrl = '', phone = false, setup, setupError, running = false, onStart, onRunAll, onStartOver }: {
  setup: 'busy' | 'ok' | 'error'
  setupError: string
  onStart: () => void
  /** B12 contract: the props below leave the landing (the QR, "Do it all for me" and "Start over" go to STAGE's
   *  presenter menu). Optional now so STAGE can stop passing them; LAND removes them with the new landing. */
  qrUrl?: string
  phone?: boolean
  running?: boolean
  onRunAll?: () => void
  onStartOver?: () => void
}) {
  // The pitch loads once the page has painted (and the browser is idle), never in the first paint.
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
  const qrSize = phone ? 64 : 96

  return (
    <section id="ch-1" data-ch="1" className="s-ch s-land" aria-labelledby="ch-1-h">
      <div className="ld-brand">
        <h1 id="ch-1-h">{LANDING_NAME}</h1>
        <span className="ld-hi" lang="hi">इंदौर साथी</span>
        <p className="ld-line">{LANDING_LINE}</p>
      </div>

      <aside className="ld-qr" aria-label="Open the site on your phone">
        <Suspense fallback={<div className="qr" style={{ width: qrSize, height: qrSize }} />}>
          <Qr text={qrUrl} size={qrSize} label="QR code that opens Indore Saathi on a phone, in this sandbox" />
        </Suspense>
        <p><b>{phone ? 'Share it' : 'On your phone'}</b><span>{phone ? 'Scan to open it on another phone' : 'Scan to open the site there'}</span></p>
      </aside>

      <div className="ld-act">
        <button type="button" className="btn primary" onClick={onStart}>Start</button>
        <button type="button" className="btn ghost" onClick={() => onRunAll?.()} disabled={running || setup === 'busy'}>
          <G name="spark" size={18} />Do it all for me
        </button>
        <button type="button" className="restart" onClick={() => onStartOver?.()} disabled={setup === 'busy'} title="Start over in a fresh sandbox">
          <Icon name="reset" size={15} /><span className="ld-word">{setup === 'busy' ? 'Setting up…' : 'Start over'}</span>
        </button>
        {setup === 'error' && <p className="s-note error" role="alert">Your sandbox could not be set up ({setupError}). Start over tries again.</p>}
      </div>

      <div className="ld-pitch">
        {load ? (
          <Suspense fallback={<div className="ld-pitch-wait" />}>
            <Pitch onStart={onStart} />
          </Suspense>
        ) : <div className="ld-pitch-wait" />}
      </div>
    </section>
  )
}
