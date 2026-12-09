// The loop's stage (B13 ENGINE; docs/briefs/B13-the-loop.md, "The page" and "The contracts"): one stage, stepped by hand.
// `at`: 0 the arrival, 1 to 6 the beats, 7 the future page. A beat plays once at its `rate` (loop.json, C26), then holds
// its last frame, its poster, until the next press. Nothing plays by itself.
//
// The state lives here, at module level (as B12's learn/Frame.tsx did), so the presenter's keys, StoryPage's "Do it for
// me", the dial and the dev page all step the same stage.
//
// Capture (`?capture`, as in the reference clock): requestAnimationFrame never drives a beat. window.__start() starts the
// beat on screen at 0, window.__tick(ms) adds wall ms (times the beat's rate), window.__seek(ms) puts the beat at its own
// ms, window.__scene = { beat, duration, rate, time() }, and window.__loop steps the stage (next, prev, go, snap).
import { Component, useLayoutEffect, useRef, useState, useSyncExternalStore, type ErrorInfo, type ReactNode } from 'react'
import type { ForecastResponse } from '../../../../../shared/types'
import type { Source } from '../../../../lib/api'
import type { Thread } from '../data'
import { fig, say, words } from '../figs'
import { BEATS } from '../scenes'
import { CAPTURE, fontsReady } from './clock'
import { C, viewFor, type View } from './kit'
import type { SceneArgs, SceneModule } from './types'

export type LoopState = 'idle' | 'playing' | 'held'
export interface LoopSnap { at: number; state: LoopState; t: number }

/** The future page's place in `at`. */
export const FUTURE = 7
/** A press with more than this many ms of the beat left lands on its poster. */
const LAND_MS = 500
/** "Do it for me": how long each poster stays up. */
const HOLD_MS = 1200
const MAX_STEP = 64

interface BeatWords { title: string; line: string; rate?: number }
const W = words as unknown as { beats: BeatWords[]; stops: string[] }

/** The beat module for `at` (1 to 6). */
export const beatOf = (at: number): SceneModule | undefined => (at >= 1 && at <= 6 ? BEATS[at - 1] : undefined)
/** The clock's rate for a beat (loop.json): on stage a beat lasts duration / rate. */
export const rateOf = (at: number): number => {
  const r = Number(W.beats[at - 1]?.rate ?? 1)
  return r > 0 ? r : 1
}
/** {{KEY}} in a title or line, written by fig(); a figure that is missing leaves the words out rather than break. */
const filled = (s: string) => {
  try {
    return s.replace(/\{\{(\w+)\}\}/g, (_, k: string) => fig(k))
  } catch {
    return s.replace(/\{\{(\w+)\}\}/g, '')
  }
}
export const titleOf = (at: number) => filled(W.beats[at - 1]?.title ?? '')
export const lineOf = (at: number) => filled(W.beats[at - 1]?.line ?? '')

// ---- the store -------------------------------------------------------------------------------------------------------

let snap: LoopSnap = { at: 0, state: 'idle', t: 0 }
let pos: { at: number; state: LoopState } = { at: 0, state: 'idle' }
const subs = new Set<() => void>()
const sub = (f: () => void) => {
  subs.add(f)
  return () => { subs.delete(f) }
}
function set(p: Partial<LoopSnap>) {
  const was = snap.at
  snap = { ...snap, ...p }
  if (snap.at !== pos.at || snap.state !== pos.state) pos = { at: snap.at, state: snap.state }
  if (snap.at !== was || !probed) probe()
  subs.forEach((f) => f())
}

let probed = false
/** window.__scene for the capture: the beat on screen, its length, its rate and its five key moments. */
function probe() {
  if (typeof window === 'undefined') return
  probed = true
  const b = beatOf(snap.at)
  const sc = { beat: snap.at, duration: b?.duration ?? 0, rate: rateOf(snap.at), keys: b ? [...b.keys] : [], time: () => snap.t }
  window.__scene = sc
}

/** The stage now: where it is, whether a beat plays, and the beat's own ms. Re-renders every frame while a beat plays. */
export function useLoop(): LoopSnap {
  return useSyncExternalStore(sub, () => snap, () => snap)
}
/** Where the stage is, without the beat's time: re-renders only on a step. */
export function useLoopAt(): { at: number; state: LoopState } {
  return useSyncExternalStore(sub, () => pos, () => pos)
}
export const loopSnap = () => snap

const reducedNow = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// ---- the clock: one requestAnimationFrame loop while a beat plays (never in capture) --------------------------------

let raf = 0
let last = -1
let fontsOk = false
void fontsReady(2500).then(() => {
  fontsOk = true
  if (snap.state === 'playing') startTicker()
})

function advance(wallMs: number) {
  const b = beatOf(snap.at)
  if (!b || snap.state !== 'playing') return
  const t = Math.min(b.duration, snap.t + wallMs * rateOf(snap.at))
  if (t >= b.duration) set({ t: b.duration, state: 'held' })
  else set({ t })
}

function frame(now: number) {
  raf = 0
  if (snap.state !== 'playing') return
  if (last >= 0) advance(Math.min(MAX_STEP, Math.max(0, now - last)))
  last = now
  if (snap.state === 'playing') raf = requestAnimationFrame(frame)
}

function startTicker() {
  if (CAPTURE || typeof requestAnimationFrame === 'undefined' || !fontsOk) return
  if (!raf) {
    last = -1
    raf = requestAnimationFrame(frame)
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    last = -1
    if (document.visibilityState === 'visible' && snap.state === 'playing') startTicker()
  })
}

/** Play beat `at` from its start, or (reduced motion) put up its poster. */
function play(at: number) {
  const b = beatOf(at)
  if (!b) {
    set({ at, state: at === 0 ? 'idle' : 'held', t: 0 })
    return
  }
  if (reducedNow()) {
    set({ at, state: 'held', t: b.duration })
    return
  }
  set({ at, state: 'playing', t: 0 })
  startTicker()
}

/** Show screen `at` as its poster (the arrival, a beat's last frame, the future page built). */
function poster(at: number) {
  const b = beatOf(at)
  set({ at, state: at === 0 ? 'idle' : 'held', t: b ? b.duration : 0 })
}

// ---- the steps ---------------------------------------------------------------------------------------------------------

/** Playing with more than 500 ms left: land on the poster. Else play the next. On the future page: false. */
export function loopNext(): boolean {
  const { at, state, t } = snap
  const b = beatOf(at)
  if (b && state === 'playing' && (b.duration - t) / rateOf(at) > LAND_MS) {
    poster(at)
    return true
  }
  if (at >= FUTURE) return false
  play(at + 1)
  return true
}

/** The previous screen's poster, with no replay. On the arrival: false. */
export function loopPrev(): boolean {
  if (snap.at <= 0) return false
  poster(snap.at - 1)
  return true
}

/** Straight to a screen: the dial's stops and the dev page. `play` false shows its poster. */
export function loopGo(at: number, playIt = true): void {
  const a = Math.max(0, Math.min(FUTURE, Math.round(at)))
  if (playIt) play(a)
  else poster(a)
}

/** The dev page's scrub bar: the beat on screen at its own ms, paused there. */
export function loopSeek(ms: number): void {
  const b = beatOf(snap.at)
  if (!b) return
  set({ t: Math.max(0, Math.min(b.duration, ms)), state: 'held' })
}

let runId = 0
/** "Do it for me": every beat in order with 1.2 s on each poster, then the future page. */
export async function playLoop(): Promise<void> {
  const id = ++runId
  const alive = () => id === runId
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
  for (let at = 1; at <= 6; at++) {
    if (!alive()) return
    play(at)
    // The beat plays to its poster (or the presenter's keys moved it on, which stops the run).
    while (alive() && snap.at === at && snap.state === 'playing') await wait(100)
    if (!alive() || snap.at !== at) return
    await wait(HOLD_MS)
  }
  if (alive()) play(FUTURE)
}

/** Stops a playLoop() run (the presenter took the keys, or the page's Stop). The stage stays where it is. */
export function stopLoop(): void {
  runId++
}

/** The stage back at the arrival (a fresh room). */
export function resetLoop(): void {
  runId++
  set({ at: 0, state: 'idle', t: 0 })
}

// ---- capture -----------------------------------------------------------------------------------------------------------

declare global {
  interface Window {
    __seek?: (ms: number) => void
    __loop?: { next: () => boolean; prev: () => boolean; go: (at: number, play?: boolean) => void; snap: () => LoopSnap }
  }
}

if (typeof window !== 'undefined') {
  window.__loop = { next: loopNext, prev: loopPrev, go: loopGo, snap: () => snap }
  if (CAPTURE) {
    const prevStart = window.__start
    const prevTick = window.__tick
    window.__start = () => {
      prevStart?.()
      if (beatOf(snap.at)) set({ state: 'playing', t: 0 })
    }
    window.__tick = (ms: number) => {
      prevTick?.(ms)
      advance(ms)
    }
    window.__seek = (ms: number) => {
      const b = beatOf(snap.at)
      if (!b) return
      const t = Math.max(0, Math.min(b.duration, ms))
      set({ t, state: t >= b.duration ? 'held' : 'playing' })
    }
  }
}

// ---- the drawing -------------------------------------------------------------------------------------------------------

/** A beat that throws draws nothing (dev: its error, in words) and the stage goes on. */
class BeatBoundary extends Component<{ at: number; children: ReactNode }, { error?: string }> {
  state: { error?: string } = {}
  static getDerivedStateFromError(e: unknown) { return { error: String((e as Error)?.message ?? e) } }
  componentDidCatch(e: unknown, info: ErrorInfo) { if (import.meta.env.DEV) console.error('loop beat', this.props.at, e, info.componentStack) }
  componentDidUpdate(prev: { at: number }) { if (prev.at !== this.props.at && this.state.error) this.setState({ error: undefined }) }
  render() {
    if (this.state.error) {
      return import.meta.env.DEV ? (
        <text x={600} y={450} textAnchor="middle" fontSize={28} fill={C.kind.safety}>Beat {this.props.at}: {this.state.error.slice(0, 90)}</text>
      ) : null
    }
    return this.props.children
  }
}

/** The px size of an element, kept current. */
export function useBox<T extends Element>(): [React.RefObject<T | null>, [number, number]] {
  const ref = useRef<T | null>(null)
  const [size, setSize] = useState<[number, number]>([0, 0])
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => {
      const r = el.getBoundingClientRect()
      setSize((s) => (Math.round(r.width) === s[0] && Math.round(r.height) === s[1] ? s : [Math.round(r.width), Math.round(r.height)]))
    }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size]
}

/** One beat drawn at its own ms `t` into a box: the SVG whose viewBox always shows the beat's 1200 x 900 safe area. */
export function BeatDrawing(p: { at: number; t: number; thread: Thread; view: View; uid: string; className?: string }) {
  const b = beatOf(p.at)
  const v = p.view
  const args: SceneArgs | null = b
    ? { t: p.t, view: v, uid: p.uid, thread: p.thread, fig, say: (key: string) => say(p.at, key) }
    : null
  return (
    <svg className={p.className ?? 'lp-svg'} viewBox={`${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`} aria-hidden="true">
      {b && args && (
        <BeatBoundary at={p.at}>
          <b.Scene {...args} />
        </BeatBoundary>
      )}
    </svg>
  )
}

/** The scene box: the beat on screen, drawn at the stage's time, with its hairline. */
export function SceneBox(p: { thread: Thread; at: number; t: number; state: LoopState; uid?: string }) {
  const [ref, [w, h]] = useBox<HTMLDivElement>()
  const view = viewFor(w, h)
  const b = beatOf(p.at)
  const left = b ? 1 - p.t / b.duration : 0
  return (
    <div ref={ref} className="lp-scene" data-beat={p.at} data-state={p.state}>
      {w > 0 && b && <BeatDrawing at={p.at} t={p.t} thread={p.thread} view={view} uid={p.uid ?? `lp${p.at}`} />}
      <div className="lp-hair" aria-hidden="true"><i style={{ transform: `scaleX(${left.toFixed(4)})` }} /></div>
    </div>
  )
}

export interface LoopStageProps { thread: Thread; forecast?: ForecastResponse; source?: Source }

/**
 * The stage itself, as drawn by the stage's chrome (LoopPanel.tsx: the dial, the head, the words, the future page).
 * This plain version is the dev page's player and the fallback: the beat on screen and its words.
 */
export function LoopStage(p: LoopStageProps & { children?: ReactNode }) {
  const s = useLoop()
  return (
    <div className="lp-stage lp-plain" data-at={s.at} data-state={s.state}>
      {beatOf(s.at) && (
        <div className="lp-words">
          <h3 className="lp-title">{titleOf(s.at)}</h3>
          <p className="lp-line">{lineOf(s.at)}</p>
        </div>
      )}
      <SceneBox thread={p.thread} at={s.at} t={s.t} state={s.state} />
      {p.children}
    </div>
  )
}
