// Chapter 1's player (B12 R24): the problem in four numbered parts, about 30 seconds, muted, played once and held on
// the last. 1. Visiting: a city portal is a page to read. 2. Complaining: a helpline bot is a fixed menu. 3. Learning:
// the same complaint on three nights, each closed and filed, nothing connecting them. 4. The turn: the founder's line.
// It starts when it is on screen and pauses off screen and in a hidden tab. The presenter steps it with → and ← (the
// stage keys, chapter 1) or the numbers; once he steps, it waits for him. No reel, no narration, no sound.
import { useEffect, useRef, useState } from 'react'
import './pitch.css'
import { BoldScene, BotScene, LogScene, MediaScene, PortalScene } from './Hook'
import { HOOK, PARTS } from './content'
import { useStageKeys } from '../stage'

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const LAST = PARTS.length - 1

export default function Problem() {
  const frame = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const [local, setLocal] = useState(0)
  const [auto, setAuto] = useState(true)
  const [gen, setGen] = useState(0)
  const [inView, setInView] = useState(false)
  const [tabOn, setTabOn] = useState(() => !document.hidden)
  const [still] = useState(reduced)

  // Plays while at least 40% of it is on screen and the tab is visible.
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    const vis = () => setTabOn(!document.hidden)
    document.addEventListener('visibilitychange', vis)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis) }
  }, [])

  // The clock: ms into the part on screen. By itself it moves on to the next part, once, and holds on the last.
  const ms = PARTS[i].ms
  const running = inView && tabOn && local < ms
  useEffect(() => {
    if (!running) return
    let raf = 0
    let last = performance.now()
    let t = local
    const tick = (now: number) => {
      t = Math.min(ms, t + Math.min(now - last, 120))
      last = now
      setLocal(t)
      if (t < ms) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [running, i, gen]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (auto && local >= ms && i < LAST) { setI(i + 1); setLocal(0) }
  }, [auto, local, ms, i])

  const go = (k: number) => {
    setAuto(false)
    setI(Math.max(0, Math.min(LAST, k)))
    setLocal(0)
    setGen((g) => g + 1)
  }
  useStageKeys(1, {
    next: () => { if (i >= LAST) return false; go(i + 1) },
    prev: () => { if (i <= 0) return false; go(i - 1) },
  })

  const part = PARTS[i]
  const caption = HOOK.captions[i] ?? ''
  const honest = part.id === 'portal' ? (HOOK.media?.portal?.label ?? HOOK.labels?.portal) : part.id === 'bot' ? (HOOK.media?.bot?.label ?? HOOK.labels?.bot) : part.id === 'log' ? HOOK.labels?.log : ''
  const sceneT = (k: number) => (still || k !== i ? PARTS[k].ms : local)

  const scene = (k: number) => {
    const id = PARTS[k].id
    const on = k === i
    if (id === 'portal') return HOOK.media?.portal ? <MediaScene media={HOOK.media.portal} label={HOOK.labels?.portal ?? ''} on={on} /> : <PortalScene />
    if (id === 'bot') return HOOK.media?.bot ? <MediaScene media={HOOK.media.bot} label={HOOK.labels?.bot ?? ''} on={on} /> : (on || k < i) && <BotScene t={sceneT(k)} />
    if (id === 'log') return <LogScene />
    return <BoldScene />
  }

  return (
    <div className={`pitch problem${still ? ' still' : ''}${running ? '' : ' paused'}${caption ? '' : ' no-cap'}`} ref={frame}>
      <div className="pt-stage" role="region" aria-roledescription="sequence" aria-label="The problem, in four parts, playing muted with captions">
        <div className="pt-hook on">
          {PARTS.map((p, k) => (
            <div key={k === i ? `on-${k}-${gen}` : `off-${k}`} className={`pt-scene pt-${p.id}${k === i ? ' on' : ''}`} aria-hidden={k !== i}>
              {scene(k)}
            </div>
          ))}
        </div>

        <div className="pt-top">
          {honest && <span className="pt-honest" key={`h-${i}`}>{honest}</span>}
        </div>

        <ol className="pr-steps" aria-label="Parts of the problem">
          {PARTS.map((p, k) => (
            <li key={p.id}>
              <button type="button" className={`${k === i ? 'on' : ''}${k < i ? ' done' : ''}`} onClick={() => go(k)} aria-current={k === i ? 'step' : undefined}
                aria-label={`Part ${k + 1} of ${PARTS.length}: ${p.name}`}>
                {k + 1}
              </button>
            </li>
          ))}
        </ol>

        {caption && (
          <p className="pt-caption" key={`c-${i}-${gen}`}>
            <b className="pr-num" aria-hidden="true">{i + 1}</b>
            <span>{caption}</span>
          </p>
        )}
        <p className="sr-only" aria-live="polite">{`Part ${i + 1} of ${PARTS.length}. ${caption || HOOK.bold.join(' ')}`}</p>
      </div>
    </div>
  )
}
