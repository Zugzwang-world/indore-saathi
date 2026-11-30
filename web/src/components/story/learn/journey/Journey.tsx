// R16 (B11): "How it is built" as one report's journey. The Rajwada bins report travels box by box, from the Saathi
// chat to the forecast and back to the chief. Each box lights as the report reaches it, with one plain line and the
// model (and effort) that runs there. Plays once when it comes into view (about 26 s), with pause and replay; each
// step awaits its beat (spot({ id: 'c6-j-<step>' })) when the box is on screen, else lights itself, so the loop never
// scrolls the page on its own. Reduced motion: every box lit, every line shown, no playback.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useSpot } from '../../spot'
import { G } from '../../glyphs'
import { reducedMotion } from '../reveal'
import { MEASURED, REPORT_LINE, STEPS, beatId } from './steps'
import './journey.css'

const STEP_MS = 2200
const pace = () => {
  if (typeof location === 'undefined') return 1
  const p = Number(new URLSearchParams(location.search).get('pace') || '1')
  return p > 0 ? p : 1
}
const onScreen = (el: Element | null) => {
  if (!el) return false
  const r = el.getBoundingClientRect()
  return r.bottom > 0 && r.top < innerHeight
}
/** Another part of the page holds the spotlight (a chapter's own beat, "Do it all for me"): don't take it from it. */
const spotHeldElsewhere = (root: Element | null) =>
  [...document.querySelectorAll('.is-spot')].some((n) => !root?.contains(n))

type Mode = 'idle' | 'playing' | 'paused' | 'done'

export function Journey() {
  const rootRef = useRef<HTMLDivElement>(null)
  const { spot, clear } = useSpot()
  const [still] = useState(reducedMotion)
  const [at, setAt] = useState(still ? STEPS.length : -1)
  const [mode, setModeState] = useState<Mode>(still ? 'done' : 'idle')
  const modeRef = useRef<Mode>(mode)
  const setMode = useCallback((m: Mode) => { modeRef.current = m; setModeState(m) }, [])
  const run = useRef(0)
  const atRef = useRef(at)
  const spotted = useRef(false)
  const inView = useRef(false)
  const userPaused = useRef(false)

  const stop = useCallback(() => {
    run.current++
    if (spotted.current) { clear(); spotted.current = false }
  }, [clear])

  const play = useCallback(async (from: number) => {
    const token = ++run.current
    setMode('playing')
    for (let i = from; i < STEPS.length; i++) {
      if (token !== run.current) return
      atRef.current = i
      setAt(i)
      const el = rootRef.current?.querySelector(`[data-beat="${beatId(STEPS[i].id)}"]`) ?? null
      if (onScreen(el) && !spotHeldElsewhere(rootRef.current)) {
        spotted.current = true
        await spot({ id: beatId(STEPS[i].id), el, ms: STEP_MS })
      } else {
        await new Promise((res) => setTimeout(res, STEP_MS * pace()))
      }
    }
    if (token !== run.current) return
    if (spotted.current) { clear(); spotted.current = false }
    atRef.current = STEPS.length
    setAt(STEPS.length)
    setMode('done')
  }, [spot, clear, setMode])

  // Play when in view, pause when it leaves; resume where it stopped unless the visitor paused it.
  useEffect(() => {
    if (still || typeof IntersectionObserver !== 'function') { if (!still) { setAt(STEPS.length); setMode('done') } return }
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      inView.current = e.isIntersecting
      if (e.isIntersecting) {
        if (userPaused.current) return
        if (modeRef.current === 'idle' || modeRef.current === 'paused') void play(Math.max(0, atRef.current))
      } else if (modeRef.current === 'playing') {
        stop()
        setMode('paused')
      }
    }, { threshold: 0.3 })
    io.observe(el)
    return () => { io.disconnect(); run.current++ }
  }, [still, play, stop, setMode])

  const onPause = () => { userPaused.current = true; stop(); setMode('paused') }
  const onPlay = () => { userPaused.current = false; void play(Math.max(0, atRef.current)) }
  const onReplay = () => { userPaused.current = false; stop(); atRef.current = 0; void play(0) }

  const cur = at >= 0 && at < STEPS.length ? STEPS[at] : null
  const back = at >= STEPS.length - 1
  const status = cur ? `${at + 1} of ${STEPS.length}: ${cur.title}` : mode === 'done' ? 'The whole journey' : 'Starts when you scroll here'

  return (
    <div ref={rootRef} className={`jr${still ? ' jr-still' : ''}${mode === 'done' ? ' jr-done' : ''}`}>
      <div className="jr-top">
        <p className="jr-report"><span className="jr-dot" aria-hidden="true" /><span className="jr-report-l">One report’s journey</span><q>{REPORT_LINE}</q></p>
        {!still && (
          <div className="jr-ctl">
            {mode === 'playing'
              ? <button type="button" className="jr-btn" onClick={onPause}>Pause</button>
              : mode !== 'done' && <button type="button" className="jr-btn" onClick={onPlay}><G name="play" size={14} />Play</button>}
            <button type="button" className="jr-btn" onClick={onReplay}><G name="loop" size={14} />Replay</button>
          </div>
        )}
      </div>

      <ol className="jr-track" aria-label="The steps one report takes">
        {STEPS.map((s, i) => {
          const lit = still || i === at
          const passed = still || mode === 'done' || (at >= 0 && i < at)
          const hover = [s.who + (s.effort ? `, effort ${s.effort}` : ''), s.ids, s.also].filter(Boolean).join('. ')
          return (
            <li
              key={s.id}
              data-beat={beatId(s.id)}
              className={`jr-box jr-${s.kind}${lit ? ' lit' : ''}${passed ? ' passed' : ''}${s.id === 'chief' && back && !still ? ' back' : ''}`}
              style={{ '--i': i } as CSSProperties}
              title={hover}
              aria-current={i === at ? 'step' : undefined}
            >
              <span className="jr-n">{i + 1}</span>
              <span className="jr-ic"><G name={s.icon} size={18} /></span>
              <b className="jr-t">{s.title}</b>
              <span className="jr-who">{s.who}{s.effort && <em>{s.effort}</em>}</span>
              <span className="jr-line">{s.line}</span>
            </li>
          )
        })}
      </ol>

      <p className={`jr-loop${back ? ' on' : ''}`}><span aria-hidden="true" />The forecast goes back to the chief, who ranks tomorrow’s crews</p>

      <p className="jr-now" aria-live="polite">
        <span className="jr-now-s">{status}</span>
        {cur && <><span className="jr-now-l">{cur.line}</span><span className="jr-now-w">{cur.who}{cur.effort ? `, ${cur.effort}` : ''}</span></>}
      </p>

      <p className="jr-key"><span className="ai" />AI step<span className="code" />code step</p>
      {MEASURED && <p className="jr-measured">{MEASURED}</p>}
    </div>
  )
}
