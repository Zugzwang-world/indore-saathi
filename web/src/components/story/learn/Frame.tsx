// Chapter 6 as frames (B12 LEARN; docs/briefs/B12-stage-round-1.md, "The contracts" and "LEARN: chapter 6 as
// frames"). A frame fills one screen. It builds when it comes on screen and builds again when he comes back to it.
// Next: finish the build that is running, else the frame's next step, else the next frame. Every frame registers
// itself here in document order, so the chapter's keys and playFrames() can walk them.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import { reducedMotion } from './reveal'
import './frames.css'

interface Ctx { active: boolean; step: number; done: boolean; build: number; busy: (on: boolean, end?: number) => void }
const FrameCtx = createContext<Ctx>({ active: true, step: 0, done: true, build: 0, busy: () => {} })

/** The frame this component stands in: whether it is on screen, its step, and whether the step's build has ended. */
export function useFrame(): { active: boolean; step: number; done: boolean; build: number } {
  const { active, step, done, build } = useContext(FrameCtx)
  return { active, step, done, build }
}

interface Ctl {
  id: string
  el: HTMLElement
  /** true: it did something (finished a build or stepped); false: nothing left in this frame. */
  next: () => boolean
  prev: () => boolean
  /** Runs the frame's steps to their ends, at their own pace. */
  play: (stop: () => boolean) => Promise<void>
  running: () => boolean
  isActive: () => boolean
  /** Lands on the frame at once with its build at the end (a key pressed while the page was still scrolling to it). */
  arrive: () => void
}
const frames: Ctl[] = []
const ordered = () => frames.slice().sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** Animations inside the frame that are still running (CSS and the Web Animations API) with more than `left` ms to go;
 *  endless ones never count. */
function runningAnims(el: HTMLElement, left = 0): Animation[] {
  if (typeof el.getAnimations !== 'function') return []
  return el.getAnimations({ subtree: true }).filter((a) => {
    if (a.playState !== 'running') return false
    const t = a.effect?.getComputedTiming()
    if (t && t.iterations === Infinity) return false
    if (left > 0 && t && typeof t.endTime === 'number' && typeof t.localTime === 'number') return t.endTime - t.localTime > left
    return true
  })
}
/** A key pressed this close to a build's end steps on instead: finishing it would show nothing (the lead's walk, 14:30). */
const TAIL = 450

/** The frame most on screen, if one is (the chapter's keys act on it). */
function current(): Ctl | null {
  const vh = window.innerHeight || 1
  let best: Ctl | null = null
  let bestSeen = 0
  for (const f of frames) {
    const r = f.el.getBoundingClientRect()
    const seen = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.min(vh, Math.max(1, r.height))
    if (seen > bestSeen) { best = f; bestSeen = seen }
  }
  return bestSeen >= 0.5 ? best : null
}

/** The frame the keys last scrolled to: while the page is still scrolling there, the keys act on it. */
let target: { f: Ctl; at: number } | null = null
function show(f: Ctl) {
  target = { f, at: performance.now() }
  f.el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
}
function focus(): Ctl | null {
  if (target && frames.includes(target.f) && performance.now() - target.at < 1400) return target.f
  return current()
}

/** Chapter 6's next key. Returns false when the last frame has nothing left: the page moves on. */
export function framesNext(): boolean {
  const f = focus()
  const list = ordered()
  // Still scrolling to it and its build has not begun: land there at once, built.
  if (f && !f.isActive()) { target = null; f.arrive(); return true }
  if (!f) { if (list[0] && list[0].el.getBoundingClientRect().top > 0) { show(list[0]); return true } return false }
  if (f.next()) return true
  const i = list.indexOf(f)
  if (i < list.length - 1) { show(list[i + 1]); return true }
  return false
}

/** Chapter 6's previous key. Returns false on the first frame's first step: the page moves back. */
export function framesPrev(): boolean {
  const f = focus()
  if (!f) return false
  if (f.prev()) return true
  const list = ordered()
  const i = list.indexOf(f)
  if (i > 0) { show(list[i - 1]); return true }
  return false
}

let playing = 0
/** Every frame to its end, in order: chapter 6's "Do it for me". A newer call, or the presenter's own key, stops it. */
export async function playFrames(): Promise<void> {
  const my = ++playing
  const stop = () => my !== playing
  for (const f of ordered()) {
    if (stop()) return
    show(f)
    await sleep(reducedMotion() ? 200 : 900)
    await f.play(stop)
  }
}
/** Stops a playFrames() run (the presenter took the keys). */
export function stopFrames() { playing++ }

export function Frame(p: { id: string; title: string; line?: string; sim?: boolean; steps?: number; children: ReactNode; /** Steps on by itself this long after each step's build ends. */ auto?: number; className?: string }): JSX.Element {
  const steps = Math.max(1, p.steps ?? 1)
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(false)
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [build, setBuild] = useState(0)
  const jsBusy = useRef(0)
  const endAt = useRef(0)
  const arriving = useRef(false)
  const t0 = useRef(0)
  const st = useRef({ active, step, done })
  st.current = { active, step, done }

  const busy = useCallback((on: boolean, end?: number) => {
    jsBusy.current = Math.max(0, jsBusy.current + (on ? 1 : -1))
    if (on && end) endAt.current = Math.max(endAt.current, end)
  }, [])
  /** Anything still moving in this step's build. */
  const running = useCallback(() => {
    const el = ref.current
    if (!el || st.current.done) return false
    return jsBusy.current > 0 || runningAnims(el).length > 0 || performance.now() - t0.current < 350
  }, [])
  /** Enough of the build left that finishing it shows: the next key's first job. */
  const worthFinishing = useCallback(() => {
    const el = ref.current
    if (!el || st.current.done) return false
    const now = performance.now()
    return now - t0.current < 350 || (jsBusy.current > 0 && endAt.current - now > TAIL) || runningAnims(el, TAIL).length > 0
  }, [])
  const restart = () => { t0.current = performance.now(); endAt.current = 0 }

  // A build starts each time the frame comes on screen (and at each step).
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver !== 'function') { setActive(true); setDone(true); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && e.intersectionRatio >= 0.45) {
        if (!st.current.active) { restart(); setStep(0); setDone(reducedMotion() || arriving.current); arriving.current = false; setBuild((b) => b + 1); setActive(true) }
      } else if (!e.isIntersecting || e.intersectionRatio < 0.15) {
        if (st.current.active) setActive(false)
      }
    }, { threshold: [0, 0.15, 0.45, 0.7] })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // The build has ended when nothing in the frame moves any more.
  useEffect(() => {
    if (!active || done) return
    const id = window.setInterval(() => { if (!running()) setDone(true) }, 250)
    return () => window.clearInterval(id)
  }, [active, done, step, build, running])

  // Steps on by itself (the ring), unless the presenter's key already did.
  useEffect(() => {
    if (!p.auto || !active || !done || step >= steps - 1) return
    const id = window.setTimeout(() => { restart(); setDone(reducedMotion()); setStep((s) => Math.min(steps - 1, s + 1)) }, p.auto)
    return () => window.clearTimeout(id)
  }, [p.auto, active, done, step, steps])

  const finish = useCallback(() => {
    const el = ref.current
    if (el) for (const a of runningAnims(el)) { try { a.finish() } catch { /* an animation with no end */ } }
    jsBusy.current = 0
    setDone(true)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ctl: Ctl = {
      id: p.id,
      el,
      running,
      isActive: () => st.current.active,
      arrive: () => {
        arriving.current = true
        el.scrollIntoView({ behavior: 'auto', block: 'start' })
      },
      next: () => {
        // First: finish the build that is running, so it visibly jumps to its end.
        if (worthFinishing()) { finish(); return true }
        // Its last moments (under TAIL ms) are not worth a press: they end at once and the key steps on.
        if (running()) finish()
        if (st.current.step < steps - 1) { restart(); setDone(reducedMotion()); setStep((s) => s + 1); return true }
        return false
      },
      prev: () => {
        if (st.current.step > 0) { setStep((s) => s - 1); setDone(true); return true }
        return false
      },
      play: async (stop) => {
        for (let s = 0; s < steps; s++) {
          if (stop()) return
          if (s > 0) { restart(); setDone(false); setStep(s) }
          await sleep(400)
          const until = performance.now() + 25000
          while (running() && performance.now() < until) { if (stop()) return; await sleep(200) }
          await sleep(reducedMotion() ? 300 : 1400)
        }
      },
    }
    frames.push(ctl)
    return () => { const i = frames.indexOf(ctl); if (i >= 0) frames.splice(i, 1) }
  }, [p.id, steps, running, worthFinishing, finish])

  const ctx = useMemo<Ctx>(() => ({ active, step, done, build, busy }), [active, step, done, build, busy])
  return (
    <section ref={ref} className={`lf${active ? ' is-on' : ''}${done ? ' is-done' : ''}${p.className ? ` ${p.className}` : ''}`} id={`lf-${p.id}`} data-frame={p.id} data-beat={`c6-${p.id}`} data-step={step}
      aria-labelledby={`lf-${p.id}-h`}>
      <header className="lf-head">
        <h3 id={`lf-${p.id}-h`}>{p.title}</h3>
        {p.line && <p className="lf-line">{p.line}</p>}
        {p.sim && <p className="lf-sim">Simulated history</p>}
      </header>
      <div className="lf-body" key={build}>
        <FrameCtx.Provider value={ctx}>{p.children}</FrameCtx.Provider>
      </div>
      {steps > 1 && (
        <ol className="lf-steps" aria-label={`Step ${step + 1} of ${steps}`}>
          {Array.from({ length: steps }, (_, i) => <li key={i} className={i <= step ? 'on' : ''} />)}
        </ol>
      )}
    </section>
  )
}

/** The build's progress, 0 to 1, for a picture that draws itself: it runs once the frame is on screen and its step
 * is `at` (default 0), after `delay` ms, over `ms`; it is 1 at once when the build is finished early, for a step already
 * passed, and under reduced motion; 0 off screen. `ease: false` runs it linearly (a day counter). */
export function useBuild(ms: number, o: { delay?: number; at?: number; ease?: boolean } = {}): number {
  const { active, step, done, build, busy } = useContext(FrameCtx)
  const at = o.at ?? 0
  const delay = o.delay ?? 0
  const ease = o.ease ?? true
  const end = done || reducedMotion() || step > at
  const [k, setK] = useState(end && active ? 1 : 0)
  useEffect(() => {
    if (!active || step < at) { setK(0); return }
    if (end) { setK(1); return }
    const t0 = performance.now() + delay
    busy(true, t0 + ms)
    let raf = 0
    let live = true
    setK(0)
    const tick = (t: number) => {
      const x = Math.max(0, Math.min(1, (t - t0) / ms))
      setK(ease ? 1 - (1 - x) ** 3 : x)
      if (x < 1) raf = requestAnimationFrame(tick)
      else if (live) { live = false; busy(false) }
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); if (live) { live = false; busy(false) } }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, step, end, build, at, ms, delay, ease])
  return k
}

/** A number that counts from `from` to `to` as the frame builds; it lands at once when the build is finished early,
 * and under reduced motion. `delay` and `at` (the step it runs on) as useBuild. */
export function CountUp(p: { to: number; from?: number; ms?: number; fmt?: (n: number) => string; delay?: number; at?: number }): JSX.Element {
  const from = p.from ?? 0
  const k = useBuild(p.ms ?? 1400, { delay: p.delay, at: p.at })
  const fmt = p.fmt ?? ((n: number) => Math.round(n).toLocaleString('en-IN'))
  return <span className="lf-count">{fmt(from + (p.to - from) * k)}</span>
}
