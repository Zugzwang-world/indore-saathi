// A beat's time (copied from Fanproof's scenes/clock.ts at 011b2de for B13; ENGINE ports it further): a pure function the
// beat draws from. Live, it adds up requestAnimationFrame deltas, each capped, so a hidden tab pauses and a slow frame
// never skips a beat; it waits for the fonts. It plays at the beat's `rate` (loop.json, C26) and holds the last frame.
// In capture mode (`?capture`) it never uses requestAnimationFrame: window.__start() and window.__tick(ms) drive it.
import { useEffect, useReducer, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

declare global {
  interface Window {
    __start?: () => void
    __tick?: (ms: number) => void
    __ready?: Promise<unknown>
    __scene?: { beat: number; step?: number; steps?: { id: string; end: number; keys: number[]; figureAt?: number }[]; duration: number; time: () => number; rate?: number; keys?: number[] }
  }
}

const query = typeof location === 'undefined' ? new URLSearchParams() : new URLSearchParams(location.search)
export const CAPTURE = query.has('capture')
export const URL_STILL = query.has('still')

const cap = { t: 0, running: false, subs: new Set<() => void>() }

if (CAPTURE && typeof window !== 'undefined') {
  const prevStart = window.__start
  const prevTick = window.__tick
  window.__start = () => {
    prevStart?.()
    cap.t = 0
    cap.running = true
    flushSync(() => cap.subs.forEach((f) => f()))
  }
  window.__tick = (ms: number) => {
    prevTick?.(ms)
    cap.t += ms
    flushSync(() => cap.subs.forEach((f) => f()))
  }
  window.__ready = Promise.all([window.__ready, fontsReady(4000)])
}

/** The look's faces (Nunito, Noto Sans Devanagari), loaded (or a short wait passed): words never flash in a fallback face. */
export function fontsReady(timeout = 1500): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return Promise.resolve()
  const f = document.fonts
  const loads = Promise.all([
    f.load("800 48px 'Nunito'"),
    f.load("700 32px 'Nunito'"),
    f.load("600 16px 'Nunito'"),
  ]).then(() => f.ready)
  return Promise.race([loads.then(() => undefined, () => undefined), new Promise<void>((r) => window.setTimeout(r, timeout))])
}

const MAX_STEP = 64

/**
 * ms of the beat's own time, 0..duration, advancing at `rate` (a beat lasts duration / rate on stage). `run` false holds
 * it; `still` puts it at `stillAt`. It holds on the last frame; `onEnd` fires once when it gets there.
 */
export function useSceneTime(duration: number, run: boolean, still: boolean, stillAt: number, onEnd: () => void, rate = 1): number {
  const [, force] = useReducer((x: number) => x + 1, 0)
  const tRef = useRef(0)
  const ended = useRef(false)
  const endRef = useRef(onEnd)
  endRef.current = onEnd
  const capStart = useRef(cap.running ? cap.t : 0)

  useEffect(() => {
    if (still || !run) return
    if (CAPTURE) {
      const f = () => force()
      cap.subs.add(f)
      return () => {
        cap.subs.delete(f)
      }
    }
    let raf = 0
    let last = -1
    const frame = (now: number) => {
      if (last >= 0) tRef.current = Math.min(duration, tRef.current + Math.min(MAX_STEP, Math.max(0, now - last)) * rate)
      last = now
      force()
      if (tRef.current < duration) raf = requestAnimationFrame(frame)
    }
    const onVis = () => {
      last = -1
      if (document.visibilityState === 'visible' && !raf && tRef.current < duration) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf)
      raf = 0
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [still, run, duration, rate])

  let t: number
  if (still) t = stillAt
  else if (CAPTURE) t = cap.running ? (cap.t - capStart.current) * rate : 0
  else t = tRef.current
  t = Math.max(0, Math.min(duration, t))

  const done = !still && t >= duration
  useEffect(() => {
    if (done && !ended.current) {
      ended.current = true
      endRef.current()
    }
  }, [done])
  return t
}

/** True while the visitor asks for reduced motion. */
export function useReduced(): boolean {
  const q = '(prefers-reduced-motion: reduce)'
  const [r, set] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(q).matches)
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return
    const m = matchMedia(q)
    const on = () => set(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return r
}
