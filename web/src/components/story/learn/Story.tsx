// Chapter 6 as one story (B11 R14): a sequencer over the chapter's own plates. When the chapter comes into view it plays
// its beats in order, each through spot() (the plate is lit, its line is the caption, its motion draws as it arrives):
// the simulated history, the models, the curve, the chief, the scorecards, the same question twice, your report, the
// loop, and the closing. About 66 s. A small bar stays on screen while it plays: "Simulated history", pause and replay.
// The visitor's own scroll, wheel or key pauses it, so it never fights them; "Do it all for me" lands here and it plays.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSpot } from '../spot'
import { SIM_LABEL } from '../../model/files'

const STEPS: { id: string; ms: number }[] = [
  { id: 'c6-data', ms: 7200 },
  { id: 'c6-models', ms: 7000 },
  { id: 'c6-curve', ms: 7600 },
  { id: 'c6-chief', ms: 7400 },
  { id: 'c6-cards', ms: 7000 },
  { id: 'c6-question', ms: 7400 },
  { id: 'c6-yours', ms: 6800 },
  { id: 'c6-loop', ms: 7000 },
  { id: 'c6-close', ms: 8000 },
]
const TOTAL_S = Math.round(STEPS.reduce((a, s) => a + s.ms, 0) / 1000)

type State = 'idle' | 'playing' | 'paused' | 'done'

export function StoryBar() {
  const { spot, clear } = useSpot()
  const [state, setState] = useState<State>('idle')
  const [at, setAt] = useState(0)
  const run = useRef(0)
  const idx = useRef(0)
  const started = useRef(0)
  const sentinel = useRef<HTMLDivElement>(null)

  const play = useCallback(async (from: number) => {
    const my = ++run.current
    idx.current = from
    started.current = performance.now()
    setState('playing')
    for (let i = from; i < STEPS.length; i++) {
      if (my !== run.current) return
      idx.current = i
      setAt(i)
      await spot({ id: STEPS[i].id, ms: STEPS[i].ms })
    }
    if (my === run.current) { setState('done'); setAt(STEPS.length) }
  }, [spot])

  const pause = useCallback(() => { run.current++; clear(); setState('paused') }, [clear])

  // Plays once when the chapter's top passes the middle of the screen and stays a moment (a fast scroll past does not
  // start it), unless the visitor already pressed play.
  useEffect(() => {
    const el = sentinel.current?.closest('.ln') ?? sentinel.current
    if (!el || typeof IntersectionObserver !== 'function') return
    let t = 0
    const io = new IntersectionObserver(([e]) => {
      window.clearTimeout(t)
      // B11 review: never auto-start while "Do it all for me" or a chapter's "Do it for me" runs, or while another part
      // holds the spotlight (the same guard as the journey's), so the two never fight for the caption or the scroll.
      const busy = () => !!document.querySelector('.s-auto, .s-do-btn.running') ||
        [...document.querySelectorAll('.is-spot')].some((n) => !el.contains(n))
      if (e.isIntersecting) t = window.setTimeout(() => { if (busy()) return; io.disconnect(); if (run.current === 0) void play(0) }, 700)
    }, { rootMargin: '0px 0px -50% 0px' })
    io.observe(el)
    return () => { window.clearTimeout(t); io.disconnect() }
  }, [play])

  // The visitor's own hand pauses it (after the first moment, so the arrival scroll does not count).
  useEffect(() => {
    if (state !== 'playing') return
    const onHand = () => { if (performance.now() - started.current > 1500) pause() }
    const onKey = (e: KeyboardEvent) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) onHand() }
    addEventListener('wheel', onHand, { passive: true })
    addEventListener('touchmove', onHand, { passive: true })
    addEventListener('keydown', onKey)
    return () => { removeEventListener('wheel', onHand); removeEventListener('touchmove', onHand); removeEventListener('keydown', onKey) }
  }, [state, pause])

  useEffect(() => () => { run.current++ }, [])

  const showBar = state === 'playing' || state === 'paused'
  return (
    <>
      <div ref={sentinel} className="ln-story" aria-label="Chapter 6 as one story">
        <p className="ln-story-t">
          <span className="ln-story-n">{TOTAL_S} s</span>
          The whole chapter as one story, from the simulated history to your report.
        </p>
        <button type="button" className="btn ghost" onClick={() => (state === 'playing' ? pause() : void play(state === 'paused' ? idx.current : 0))}>
          {state === 'playing' ? 'Pause the story' : state === 'paused' ? 'Resume the story' : state === 'done' ? 'Play it again' : 'Play the story'}
        </button>
      </div>
      {showBar && (
        <div className="ln-story-bar" role="group" aria-label="Chapter 6 story controls">
          <span className="ln-sim" title={SIM_LABEL}>Simulated history</span>
          <ol className="ln-story-dots" aria-hidden="true">{STEPS.map((s, i) => <li key={s.id} className={i < at ? 'done' : i === at ? 'now' : ''} />)}</ol>
          <button type="button" onClick={() => (state === 'playing' ? pause() : void play(idx.current))}>{state === 'playing' ? 'Pause' : 'Play'}</button>
          <button type="button" onClick={() => void play(0)}>Replay</button>
        </div>
      )}
    </>
  )
}
