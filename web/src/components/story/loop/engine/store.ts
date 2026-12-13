// The loop's stage, its state and its two clocks (B14 ENGINE; docs/briefs/B14-loop-round-2.md, "The page", "Stepping",
// "The living hold" and "The contracts"). `at`: 0 the arrival, 1 to 6 the beats, 7 the closing page. `step`: the step
// inside a beat. A step plays at its `rate` (loop.json) from the last step's end to its own `end` and holds there until the
// next press, unless loop.json says "hold": false (then it plays on into the next step, or the next beat).
//
// Two clocks. `t` is the story's: the beat's own ms, stopped at each step's end. `life` never stops while chapter 6 is on
// screen: breath, flicker, motes, the loop's light. Under reduced motion life is 0 and each press shows an end frame.
//
// The state lives here, at module level, so the presenter's keys, StoryPage's "Do it for me", the loop's stops and the dev
// page all step the same stage.
//
// Capture (`?capture`): requestAnimationFrame never drives either clock. window.__start() plays the step on screen from its
// start, window.__tick(ms) adds wall ms to life and (times the step's rate) to t, window.__seek(ms, life?) puts the beat at
// its own ms (and life at `life`, default ms). window.__scene = { beat, step, steps, duration, rate, time() };
// window.__loop = { next, prev, go, snap }.
import { useSyncExternalStore, createContext, useContext } from 'react'
import { flushSync } from 'react-dom'
import { fill, words } from '../figs'
import { BEATS } from '../scenes'
import { CAPTURE, fontsReady } from './clock'
import type { SceneModule, Step, RingReact } from './types'

export type LoopState = 'idle' | 'playing' | 'held'
/** `far`: the furthest screen (`at`) shown since the arrival. `again`: the screen on now was shown before (he stepped
 *  back onto it): the closing page shows built, at once. */
export interface LoopSnap { at: number; step: number; state: LoopState; t: number; far: number; again: boolean }

/** The closing page's place in `at`. */
export const CLOSING = 7
/** Round 1's name for it. */
export const FUTURE = CLOSING
/** A press with more than this many ms of the step left (wall ms) lands on its end. */
const LAND_MS = 500
/** "Do it for me": how long each end frame stays up. B18: 43 short blocks where round 4 had 11 long steps; held a little
 *  longer each so the chapter plays in about round 4's time (docs/polish/LOG.md has the measured figure). */
const HOLD_MS = 1600
const MAX_STEP = 64
/** The ring's move between the thumbnail and the large loop, when a step does not say. */
export const RING_MS = 900

// ---- words: loop.json's beats[].steps[] (FIGS), read defensively ---------------------------------------------------------

interface StepWords { id?: string; title?: string; line?: string; rate?: number; hold?: boolean; screen?: string; name?: string }
interface BeatWords { title?: string; line?: string; rate?: number; steps?: StepWords[] }
const W = words as unknown as { beats?: BeatWords[]; pace?: number; footer?: string }
/** B18 (C99): where the model's footer line shows: 'history' (that screen only, the default), 'all' or 'none'. */
export const FOOTER: 'history' | 'all' | 'none' = W.footer === 'all' || W.footer === 'none' ? W.footer : 'history'
/** B16: loop.json's `pace`, one number that multiplies every step's rate on stage (0.85 plays the chapter 15% slower). */
export const PACE = (() => { const p = Number(W.pace ?? 1); return p > 0 ? p : 1 })()

/** The beat module for `at` (1 to 6). */
export const beatOf = (at: number): SceneModule | undefined => (at >= 1 && at <= 6 ? BEATS[at - 1] : undefined)
const stepsOf = (at: number): Step[] => beatOf(at)?.steps ?? []
const stepWords = (at: number, step: number): StepWords => W.beats?.[at - 1]?.steps?.[step] ?? {}
/** A step's rate (loop.json) times the chapter's `pace`: on stage it lasts its length / rate. Falls back to the beat's
 *  rate, then 1. */
export const rateOf = (at: number, step = 0): number => {
  const r = Number(stepWords(at, step).rate ?? W.beats?.[at - 1]?.rate ?? 1)
  return (r > 0 ? r : 1) * PACE
}
/** Whether a step holds at its end (loop.json `hold`, default true). */
export const holdsAt = (at: number, step: number): boolean => stepWords(at, step).hold !== false
const filled = (s: string) => {
  try { return fill(s) } catch { return s.replace(/\{\{(\w+)\}\}/g, '') }
}
/** B18: the screen a step (one block, one press) belongs to: loop.json's `screen`, else the step's own id. */
export const screenOf = (at: number, step: number): string => stepWords(at, step).screen ?? stepsOf(at)[step]?.id ?? `${at}.${step}`
/** B18: the steps (blocks) of the screen that step `step` of beat `at` is on, in order. */
export function screenSteps(at: number, step: number): number[] {
  const n = stepsOf(at).length
  if (!n) return []
  const me = screenOf(at, step)
  return Array.from({ length: n }, (_, i) => i).filter((i) => screenOf(at, i) === me)
}
/** B18: the screens of beat `at`, each as its steps in order. */
export function screensOf(at: number): number[][] {
  const out: number[][] = []
  const n = stepsOf(at).length
  for (let i = 0; i < n; i++) {
    const last = out[out.length - 1]
    if (last && screenOf(at, last[0]) === screenOf(at, i)) last.push(i)
    else out.push([i])
  }
  return out
}
/** A field of the step, else of the first step of its screen that has it (B18: a screen's blocks share its title and line). */
function screenWord(at: number, step: number, key: 'title' | 'line'): string | undefined {
  const own = stepWords(at, step)[key]
  if (own !== undefined) return own
  for (const i of screenSteps(at, step)) { const w = stepWords(at, i)[key]; if (w !== undefined) return w }
  return undefined
}
/** The band's title: the step's own `title` (B16), else its screen's, over the beat's. */
export const titleOf = (at: number, step = 0) => filled(screenWord(at, step, 'title') ?? W.beats?.[at - 1]?.title ?? '')
/** The step's line, else its screen's; a beat with no steps in loop.json yet shows its own line. */
export const lineOf = (at: number, step = 0) => filled(screenWord(at, step, 'line') ?? (step === 0 ? W.beats?.[at - 1]?.line ?? '' : ''))
/** Where step `step` of beat `at` starts and ends, in the beat's ms. */
export function spanOf(at: number, step: number): [number, number] {
  const s = stepsOf(at)
  if (!s.length) return [0, 0]
  const i = Math.max(0, Math.min(s.length - 1, step))
  return [i > 0 ? s[i - 1].end : 0, s[i].end]
}
/** The beat's length: its last step's end. */
export const lengthOf = (at: number) => { const s = stepsOf(at); return s.length ? s[s.length - 1].end : 0 }
/** The step whose span holds beat ms `ms` (a step's end belongs to that step). */
export function stepAt(at: number, ms: number): number {
  const s = stepsOf(at)
  for (let i = 0; i < s.length; i++) if (ms <= s[i].end) return i
  return Math.max(0, s.length - 1)
}

// ---- the store -------------------------------------------------------------------------------------------------------

let snap: LoopSnap = { at: 0, step: 0, state: 'idle', t: 0, far: 0, again: false }
let pos: { at: number; step: number; state: LoopState } = { at: 0, step: 0, state: 'idle' }
/** The ring's k when the screen last changed, and life then: the arrival and the closing page tween k on the life clock. */
let ringFrom = { k: 1, life: 0 }
/** The screen shown before the one on now (the hand-off between beats reads it). */
let came: { at: number; step: number } = { at: 0, step: 0 }
export const cameFrom = () => came
const subs = new Set<() => void>()
const sub = (f: () => void) => {
  subs.add(f)
  return () => { subs.delete(f) }
}
function set(p: Partial<LoopSnap>) {
  const was = snap
  const kWas = ringK(was, life.t)
  snap = { ...snap, ...p }
  if (snap.at !== was.at) snap.again = snap.at > 0 && snap.at <= was.far
  if (snap.at > snap.far) snap.far = snap.at
  if (snap.at !== was.at || snap.step !== was.step) {
    ringFrom = { k: kWas, life: life.t }
    came = { at: was.at, step: was.step }
  }
  if (snap.at !== pos.at || snap.step !== pos.step || snap.state !== pos.state) pos = { at: snap.at, step: snap.step, state: snap.state }
  probe()
  subs.forEach((f) => f())
}

/** window.__scene for the capture: the beat and step on screen, the beat's steps, its length and the step's rate. */
function probe() {
  if (typeof window === 'undefined') return
  const b = beatOf(snap.at)
  window.__scene = {
    beat: snap.at, step: snap.step, steps: b ? b.steps.map((s) => ({ ...s, keys: [...s.keys] })) : [],
    duration: lengthOf(snap.at), rate: rateOf(snap.at, snap.step), keys: b ? b.steps.flatMap((s) => s.keys) : [], time: () => snap.t,
  }
}

/** The stage now. Re-renders every frame while a step plays. */
export function useLoop(): LoopSnap {
  return useSyncExternalStore(sub, () => snap, () => snap)
}
/** Where the stage is, without the beat's time: re-renders only on a step. */
export function useLoopAt(): { at: number; step: number; state: LoopState } {
  return useSyncExternalStore(sub, () => pos, () => pos)
}
export const loopSnap = () => snap
/** One fact about the stage, re-rendering only when it changes. */
export function useLoopFact<T extends boolean | number | string>(of: (s: LoopSnap) => T): T {
  return useSyncExternalStore(sub, () => of(snap), () => of(snap))
}

const reducedNow = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// ---- the life clock --------------------------------------------------------------------------------------------------

const life = { t: 0, users: 0, visible: true, subs: new Set<() => void>() }
let lifeRaf = 0
let lifeLast = -1
function lifeFrame(now: number) {
  lifeRaf = 0
  if (life.users <= 0 || !life.visible || CAPTURE || reducedNow()) { lifeLast = -1; return }
  if (lifeLast >= 0) {
    life.t += Math.min(MAX_STEP, Math.max(0, now - lifeLast))
    life.subs.forEach((f) => f())
  }
  lifeLast = now
  lifeRaf = requestAnimationFrame(lifeFrame)
}
function lifeStart() {
  if (CAPTURE || typeof requestAnimationFrame === 'undefined' || lifeRaf) return
  lifeLast = -1
  lifeRaf = requestAnimationFrame(lifeFrame)
}
/** Chapter 6 is on screen (true) or not: life runs while any caller holds it on. */
export function holdLife(on: boolean) {
  life.users += on ? 1 : -1
  if (life.users > 0) lifeStart()
}
/** Whether the chapter is in view (the stage's IntersectionObserver): life pauses off screen. */
export function lifeVisible(v: boolean) {
  life.visible = v
  if (v) lifeStart()
}
/** The life clock's ms: 0 under reduced motion. Re-renders on every frame while it runs. */
const lifeSub = (f: () => void) => { life.subs.add(f); return () => { life.subs.delete(f) } }
const lifeGet = () => life.t
const noSub = () => () => {}
/** A subtree mounted ahead, hidden (the closing page from 6.3's hold): useLife there gives this life and subscribes to
 *  nothing, so it runs no clock until the value is null again. */
export const LifeHold = createContext<number | null>(null)
export function useLife(): number {
  const hold = useContext(LifeHold)
  const t = useSyncExternalStore(hold === null ? lifeSub : noSub, hold === null ? lifeGet : () => hold, hold === null ? lifeGet : () => hold)
  return reducedNow() ? 0 : t
}
/** The life clock only while `on` (the closing page's pre-mount waits PRE_AFTER_MS of it into 6.3's hold). */
export function useLifeWhile(on: boolean): number {
  return useSyncExternalStore(on ? lifeSub : noSub, lifeGet, lifeGet)
}
export const lifeNow = () => (reducedNow() ? 0 : life.t)

// ---- the ring's k: 0 the thumbnail, 1 the large loop ---------------------------------------------------------------

const ease = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c) }
/** Whether the screen wants the large loop: the arrival, the closing page, and a step with ring.large. */
function ringTarget(at: number, step: number): number {
  if (at <= 0 || at >= CLOSING) return 1
  return stepsOf(at)[step]?.ring?.large ? 1 : 0
}
/** The screen before (at, step) in the presenter's order, and its ring target. */
function ringBefore(at: number, step: number): number {
  if (at <= 0) return 1
  if (at >= CLOSING) return ringTarget(6, Math.max(0, stepsOf(6).length - 1))
  if (step > 0) return ringTarget(at, step - 1)
  if (at === 1) return 1
  return ringTarget(at - 1, Math.max(0, stepsOf(at - 1).length - 1))
}
/**
 * The ring's k for a stage and a life time. Inside a beat it is a picture of `t`: a step whose target differs from the
 * screen before it moves k over its first RING_MS (or ring.at and ring.dur); its end frame is always at its target, so ←,
 * stills and the capture need no history. The arrival and the closing page have no `t`: k eases from where it was to 1 on
 * the life clock (under reduced motion, at once).
 */
export function ringK(s: LoopSnap, lifeMs: number): number {
  const m = ringMove(s, lifeMs)
  return m.from + (m.to - m.from) * ease(m.p)
}
/** The ring's move on screen now: from k, to k, and how far through it (p, linear 0 to 1; 1 when it rests). `inBeat` is a
 *  move inside a beat (a picture of t); otherwise it is the arrival's or the closing page's (on the life clock). `place`:
 *  a move inside a beat that does not come from another screen's ring (every one but 1.1's, which takes the arrival's
 *  loop to the thumbnail): it happens in place, never across the scene. The stage's path (flight.ts) reads this; k itself
 *  is `from + (to - from) * ease(p)`. */
export interface RingMove { from: number; to: number; p: number; inBeat: boolean; place: boolean }
export function ringMove(s: LoopSnap, lifeMs: number): RingMove {
  const to = ringTarget(s.at, s.step)
  if (s.at >= 1 && s.at <= 6) {
    const from = ringBefore(s.at, s.step)
    const place = !(s.at === 1 && s.step === 0)
    if (from === to) return { from, to, p: 1, inBeat: true, place }
    const r = stepsOf(s.at)[s.step]?.ring
    const [start] = spanOf(s.at, s.step)
    return { from, to, p: clamp01((s.t - start - (r?.at ?? 0)) / (r?.dur ?? RING_MS)), inBeat: true, place }
  }
  if (reducedNow() || ringFrom.k === to) return { from: to, to, p: 1, inBeat: false, place: false }
  // Into the closing page the ring is already on its way on the page's first frame (FLIGHT_LEAD of the move), so no frame
  // shows it parked small in the corner where the thumbnail was.
  const lead = s.at >= CLOSING && ringFrom.k < to ? FLIGHT_LEAD : 0
  return { from: ringFrom.k, to, p: clamp01(lead + (lifeMs - ringFrom.life) / RING_MS), inBeat: false, place: false }
}
const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
/** The share of the flight into the closing page already flown on its first frame: 0.1 of the move puts the ring about
 *  a third of the way along its eased arc (flight.ts's settle), off the corner and twice the thumbnail's size. */
export const FLIGHT_LEAD = 0.1
/** The hand-off between two beats played in a row: how far (0 to 1) beat `at`'s first step is through the 300 ms in
 *  which the last beat's end frame fades over it, or null when there is none (a jump, a step back, reduced motion). */
export const HANDOFF_MS = 300
/** On a hand-off the outgoing screen's words leave first: gone this many ms in, before the pictures cross (HANDOFF_MS). */
export const WORDS_OUT_MS = 120
/** How much of the floating Ring's own words (its stop names and year marks) show (0 to 1), a picture of t: on 1.1's first
 *  step the large loop it brings from the arrival lets its words go over the first WORDS_OUT_MS while it shrinks, so the
 *  arrival's names never read over beat 1's first scene. 1 everywhere else (the thumbnail shows none). */
export function ringWords(s: LoopSnap): number {
  if (s.at !== 1 || s.step !== 0) return 1
  const m = ringMove(s, 0)
  if (m.from <= m.to || m.p >= 1) return 1
  return 1 - ease(s.t / WORDS_OUT_MS)
}
/** The beat to mount ahead of time, hidden (LoopPanel's pre slot): n + 1 once beat n's last step holds, for beats 1 to 5,
 *  and beat 1 once the arrival has built (life ARRIVAL_BUILT_MS); null otherwise, and under reduced motion. LoopPanel
 *  mounts it PRE_AFTER_MS of life later, so the mount never lands on the frame the hold lands. */
export const ARRIVAL_BUILT_MS = 4400
export const PRE_AFTER_MS = 600
/** The closing page is due to mount ahead (LoopPanel's ClosingBox): beat 6's last step holds, not under reduced motion. */
export function closingDue(s: LoopSnap): boolean {
  return s.at === 6 && s.state === 'held' && s.step === stepsOf(6).length - 1 && !reducedNow()
}
export function preOf(s: LoopSnap, lifeMs: number): number | null {
  if (reducedNow()) return null
  if (s.at === 0) return lifeMs >= ARRIVAL_BUILT_MS ? 1 : null
  if (s.at < 1 || s.at > 5 || s.state !== 'held') return null
  return s.step === stepsOf(s.at).length - 1 ? s.at + 1 : null
}
export function handoffOf(s: LoopSnap): number | null {
  if (s.at < 2 || s.at > 6 || s.step !== 0 || s.t >= HANDOFF_MS || reducedNow()) return null
  const prev = stepsOf(s.at - 1)
  if (came.at !== s.at - 1 || came.step !== prev.length - 1) return null
  return Math.max(0, s.t / HANDOFF_MS)
}

/** The thumbnail's light between stops (STUDY.md move 13): on beat n's first step, played on from beat n-1, the light
 *  slides from stop n-1 to stop n over 600 ms, starting 120 ms in (the thumbnail answers the arrival 120 ms later).
 *  Fractional: 1.4 is 40% of the way from stop 1 to stop 2. Beat 1 and beat 6 take their stop at once (beat 1 arrives with
 *  the ring's shrink; 6 is the whole loop turning). The arrival is 0, the closing page 6. */
export const LIGHT_DELAY = 120
export const LIGHT_MS = 600
export function ringStop(s: LoopSnap): number {
  if (s.at <= 0) return 0
  if (s.at >= 6) return 6
  if (s.at === 1 || s.step !== 0 || reducedNow() || came.at !== s.at - 1) return s.at
  return s.at - 1 + ease((s.t - LIGHT_DELAY) / LIGHT_MS)
}

/** How many year marks are lit (2026, 2027, 2036): 1 on the arrival; one more for each step with `ring.year` that has
 *  passed, its own step from `year` ms after its start (a picture of t, so stepping back un-lights it); 3 on the closing
 *  page. */
/** How quiet the Ring is (LOOP's `quiet`, 0 to 1) on screen now, a picture of t: the step's ring.quiet eased in from its
 *  `at` over its `dur` to its `k`; the screen before's last quiet eased back out over this step's first QUIET_OUT ms. 0 on
 *  the arrival and the closing page. */
export const QUIET_OUT = 400
export function ringQuiet(s: LoopSnap): number {
  if (s.at < 1 || s.at > 6) return 0
  const [start] = spanOf(s.at, s.step)
  const q = stepsOf(s.at)[s.step]?.ring?.quiet
  const own = q ? q.k * ease((s.t - start - q.at) / (q.dur ?? 600)) : 0
  const before = s.step > 0 ? stepsOf(s.at)[s.step - 1] : s.at > 1 ? stepsOf(s.at - 1)[stepsOf(s.at - 1).length - 1] : undefined
  const was = before?.ring?.quiet?.k ?? 0
  // B18: a screen's later blocks repeat its quiet; the same k as the block before holds still (no re-ease each press).
  if (q && was === q.k) return q.k
  const out = was * (1 - ease((s.t - start) / QUIET_OUT))
  return Math.max(own, out)
}

/** The screen before (at, step) inside the beats, in the presenter's order; null before beat 1. */
function stepBefore(at: number, step: number): { at: number; step: number } | null {
  if (step > 0) return { at, step: step - 1 }
  if (at > 1) return { at: at - 1, step: Math.max(0, stepsOf(at - 1).length - 1) }
  return null
}
/** A step's ring.scale as { k, at, dur } (a number rides the ring's own move), or null when it sets none. */
function scaleOf(at: number, step: number): { k: number; at: number; dur: number } | null {
  const r = stepsOf(at)[step]?.ring
  if (!r || r.scale === undefined) return null
  return typeof r.scale === 'number' ? { k: r.scale, at: r.at ?? 0, dur: r.dur ?? RING_MS } : { k: r.scale.k, at: r.scale.at, dur: r.scale.dur ?? RING_MS }
}
/** The large loop's size on screen now, times RING_STAGE's (1 by default; only inside the beats), a picture of t: the
 *  step's ring.scale eased in from the screen before's, or back to 1 over RING_MS where the step sets none. */
export function ringScale(s: LoopSnap): number {
  if (s.at < 1 || s.at > 6) return 1
  const b = stepBefore(s.at, s.step)
  const was = b ? scaleOf(b.at, b.step)?.k ?? 1 : 1
  const own = scaleOf(s.at, s.step) ?? { k: 1, at: 0, dur: RING_MS }
  if (own.k === was) return was
  const [start] = spanOf(s.at, s.step)
  return was + (own.k - was) * ease((s.t - start - own.at) / own.dur)
}
/** How much of the year row shows (0 to 1), a picture of t: a step with ring.years false fades it out over its first
 *  YEARS_FADE ms; the next without fades it back. 1 on the arrival and the closing page (the flight there turns it off). */
export const YEARS_FADE = 400
export function ringYears(s: LoopSnap): number {
  if (s.at < 1 || s.at > 6) return 1
  const b = stepBefore(s.at, s.step)
  const was = b && stepsOf(b.at)[b.step]?.ring?.years === false ? 0 : 1
  const own = stepsOf(s.at)[s.step]?.ring?.years === false ? 0 : 1
  if (own === was) return own
  const [start] = spanOf(s.at, s.step)
  return was + (own - was) * ease((s.t - start) / YEARS_FADE)
}

/** How many year marks are lit (LOOP's Ring `yearsLit`, fractional), a picture of t: 1 (2026) on the arrival and until a
 *  step's `ring.yearsLit` says otherwise, which every later step keeps (6.1 rising to 2 keeps 2027 lit on 6.2 and 6.3's
 *  thumbnail); a number holds from its step's start, { at, dur?, to } rises to `to` over `dur` (YEARS_LIT_MS) from `at`
 *  ms into its step. A step with only `ring.year` (the older switch) adds one mark at `year`. 3 on the closing page. */
/** The stops' pops on screen now (LOOP's Ring `react` and `hits`), a picture of t: with a step's `ring.react` true, the
 *  Ring's own light times them (react, no hits); as an object (types.ts RingReact), `hits` gives each stop's ms since
 *  the scene's light reached it in this step (1e9 before it does). Off outside beats and when the step says nothing. */
export const REACT_TURN_MS = 2100
const REACT_FROM: Record<string, number> = { report: 0, signals: 1, history: 2, models: 3, forecast: 4 }
export function popsOf(r: RingReact): (number | null)[] {
  if (r.pops) return [0, 1, 2, 3, 4].map((i) => r.pops?.[i] ?? null)
  const from = REACT_FROM[r.from ?? 'history'] ?? 2
  const at = r.at ?? 0, dur = r.dur ?? REACT_TURN_MS
  const out: (number | null)[] = [null, null, null, null, null]
  for (let k = 1; k <= 5; k++) out[(from + k) % 5] = at + (k * dur) / 5
  return out
}
export function ringReact(s: LoopSnap): { react: boolean; hits?: number[] } {
  if (s.at < 1 || s.at > 6) return { react: false }
  const r = stepsOf(s.at)[s.step]?.ring?.react
  if (!r) return { react: false }
  if (r === true) return { react: true }
  const t = s.t - spanOf(s.at, s.step)[0]
  return { react: true, hits: popsOf(r).map((p) => (p === null || t < p ? 1e9 : t - p)) }
}

export const YEARS_LIT_MS = 600
export function ringYearsLit(s: LoopSnap): number {
  if (s.at >= CLOSING) return 3
  let lit = 1
  for (let a = 1; a <= Math.min(6, s.at); a++) {
    const steps = stepsOf(a)
    for (let i = 0; i < steps.length; i++) {
      if (a === s.at && i > s.step) break
      const r = steps[i].ring
      const now = a === s.at && i === s.step
      const start = spanOf(a, i)[0]
      const v = r?.yearsLit
      if (v === undefined) {
        if (r?.year !== undefined && (!now || s.t >= start + r.year)) lit = Math.min(3, Math.floor(lit) + 1)
      } else if (typeof v === 'number') lit = v
      else lit = now ? lit + (v.to - lit) * ease((s.t - start - v.at) / (v.dur ?? YEARS_LIT_MS)) : v.to
    }
  }
  return lit
}

export function yearsOf(s: LoopSnap): 1 | 2 | 3 {
  if (s.at >= CLOSING) return 3
  let n = 1
  for (let a = 1; a <= Math.min(6, s.at); a++) {
    const steps = stepsOf(a)
    for (let i = 0; i < steps.length; i++) {
      const y = steps[i].ring?.year
      if (y === undefined) continue
      if (a < s.at || i < s.step) n++
      else if (i === s.step && s.t >= spanOf(a, i)[0] + y) n++
    }
  }
  return Math.min(3, n) as 1 | 2 | 3
}

/** The ring's k now, re-rendering as it moves. */
export function useRingK(): number {
  const l = useLife()
  const s = useLoop()
  return ringK(s, l)
}
export function useRingMove(): RingMove {
  const l = useLife()
  const s = useLoop()
  return ringMove(s, l)
}

// ---- the story clock: one requestAnimationFrame loop while a step plays (never in capture) -------------------------

let raf = 0
let last = -1
let fontsOk = false
void fontsReady(2500).then(() => {
  fontsOk = true
  if (snap.state === 'playing') startTicker()
})

/** Wall ms on the story clock: the step plays at its rate to its end, then holds (or plays on into the next). */
function advance(wallMs: number) {
  let left = wallMs
  // A step with "hold": false hands what is left of the frame to the next step.
  for (let guard = 0; guard < 8 && left > 0 && snap.state === 'playing'; guard++) {
    const b = beatOf(snap.at)
    if (!b) return
    const [, end] = spanOf(snap.at, snap.step)
    const rate = rateOf(snap.at, snap.step)
    const t = snap.t + left * rate
    if (t < end) { set({ t }); return }
    left = (t - end) / rate
    if (holdsAt(snap.at, snap.step)) { set({ t: end, state: 'held' }); return }
    // Plays on: the next step, or the next beat's first, or the closing page.
    if (snap.step + 1 < b.steps.length) set({ step: snap.step + 1, t: end })
    else if (snap.at < 6) set({ at: snap.at + 1, step: 0, t: 0 })
    else { set({ at: CLOSING, step: 0, t: 0, state: 'held' }); return }
  }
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
    lifeLast = -1
    life.visible = document.visibilityState === 'visible'
    if (document.visibilityState === 'visible') {
      if (snap.state === 'playing') startTicker()
      lifeStart()
    }
  })
}

/** Play step `step` of screen `at` from its start (reduced motion: its end frame). The arrival and the closing page hold. */
function play(at: number, step = 0) {
  const b = beatOf(at)
  if (!b) {
    set({ at, step: 0, state: at === 0 ? 'idle' : 'held', t: 0 })
    return
  }
  const i = Math.max(0, Math.min(b.steps.length - 1, step))
  const [start, end] = spanOf(at, i)
  if (reducedNow()) {
    // A step that plays on ("hold": false) has no hold of its own, so a press shows where it plays on to (B16: 1.1 into
    // 1.2), and reduced motion takes the same 11 presses as motion (the B16 reviewer's note 4).
    let j = i
    while (j < b.steps.length - 1 && !holdsAt(at, j)) j++
    set({ at, step: j, state: 'held', t: spanOf(at, j)[1] })
    return
  }
  set({ at, step: i, state: 'playing', t: start })
  startTicker()
}

/** Show a step's end frame, held (the arrival and the closing page as they are). */
function endFrame(at: number, step = 0) {
  const b = beatOf(at)
  if (!b) {
    set({ at, step: 0, state: at === 0 ? 'idle' : 'held', t: 0 })
    return
  }
  const i = Math.max(0, Math.min(b.steps.length - 1, step))
  set({ at, step: i, state: 'held', t: spanOf(at, i)[1] })
}

/** The screen after (at, step) in the presenter's order. */
function after(at: number, step: number): [number, number] {
  if (at <= 0) return [1, 0]
  if (at >= CLOSING) return [CLOSING, 0]
  if (step + 1 < stepsOf(at).length) return [at, step + 1]
  return at < 6 ? [at + 1, 0] : [CLOSING, 0]
}

// ---- the steps ---------------------------------------------------------------------------------------------------------

/** Playing with more than 500 ms of the step left: land on its end. Held: play the next step, or the next beat's first, or
 *  go to the closing page. On the closing page: false. */
export function loopNext(): boolean {
  const { at, step, state, t } = snap
  if (at >= CLOSING) return false
  const b = beatOf(at)
  if (b && state === 'playing') {
    const [, end] = spanOf(at, step)
    if ((end - t) / rateOf(at, step) > LAND_MS) {
      endFrame(at, step)
      return true
    }
  }
  const [na, ns] = after(at, step)
  play(na, ns)
  return true
}

/** The previous step's end frame, held, with no replay (from the closing page, beat 6's last). On the arrival: false. */
export function loopPrev(): boolean {
  const { at, step } = snap
  if (at <= 0) return false
  if (at >= CLOSING) { endFrame(6, stepsOf(6).length - 1); return true }
  if (step > 0) { endFrame(at, step - 1); return true }
  if (at === 1) { endFrame(0); return true }
  endFrame(at - 1, stepsOf(at - 1).length - 1)
  return true
}

/** Straight to a screen: a stop's click, the dev page. `play` (default true) plays the step; false shows its end frame. */
export function loopGo(at: number, step = 0, playIt = true): void {
  const a = Math.max(0, Math.min(CLOSING, Math.round(at)))
  if (playIt) play(a, step)
  else endFrame(a, step)
}

/** The dev page's scrub bar: the beat on screen at its own ms, paused there (its step follows the ms). */
export function loopSeek(ms: number): void {
  const b = beatOf(snap.at)
  if (!b) return
  const t = Math.max(0, Math.min(lengthOf(snap.at), ms))
  set({ t, step: stepAt(snap.at, t), state: 'held' })
}

let runId = 0
/** "Do it for me": every step in order with 1.2 s on each end frame, then the closing page. A press of the keys stops it. */
export async function playLoop(): Promise<void> {
  const id = ++runId
  const alive = () => id === runId
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
  let [at, step] = [1, 0]
  play(at, step)
  for (let guard = 0; guard < 64 && alive(); guard++) {
    while (alive() && snap.state === 'playing') await wait(80)
    if (!alive()) return
    // A step with "hold": false may have carried the stage on: go on from where it stands.
    if (snap.at >= CLOSING) return
    at = snap.at
    step = snap.step
    await wait(HOLD_MS)
    if (!alive() || snap.at !== at || snap.step !== step) return
    const [na, ns] = after(at, step)
    play(na, ns)
    if (na >= CLOSING) return
    ;[at, step] = [na, ns]
  }
}

/** Stops a playLoop() run (the presenter took the keys, or the page's Stop). The stage stays where it is. */
export function stopLoop(): void {
  runId++
}

/** The stage back at the arrival (a fresh room). */
export function resetLoop(): void {
  runId++
  set({ at: 0, step: 0, state: 'idle', t: 0, far: 0, again: false })
}

// ---- capture -----------------------------------------------------------------------------------------------------------

declare global {
  interface Window {
    __seek?: (ms: number, life?: number, step?: number) => void
    __life?: () => number
    __loop?: {
      next: () => boolean; prev: () => boolean; go: (at: number, step?: number | boolean, play?: boolean) => void; snap: () => LoopSnap
      seek: (ms: number) => void; play: () => Promise<void>
    }
  }
}

if (typeof window !== 'undefined') {
  // go(at, step, play) has three declared parameters (go.length is 3, which FIGS's check reads); round 1's go(at, play)
  // still works: a boolean second argument is `play`.
  const go = (at: number, step?: number | boolean, play?: boolean) =>
    typeof step === 'boolean' ? loopGo(at, 0, step) : loopGo(at, step ?? 0, play ?? true)
  window.__loop = { next: loopNext, prev: loopPrev, go, snap: () => snap, seek: loopSeek, play: playLoop }
  window.__life = () => life.t
  probe()
  if (CAPTURE) {
    const prevStart = window.__start
    const prevTick = window.__tick
    // Each call renders the frame before it returns (flushSync), so the capture's perf pass can time a frame's work.
    window.__start = () => {
      prevStart?.()
      flushSync(() => { if (beatOf(snap.at)) set({ state: 'playing', t: spanOf(snap.at, snap.step)[0] }) })
    }
    window.__tick = (ms: number) => {
      prevTick?.(ms)
      flushSync(() => {
        life.t += ms
        life.subs.forEach((f) => f())
        advance(ms)
      })
    }
    window.__seek = (ms: number, lifeMs?: number, stepIx?: number) => {
      flushSync(() => {
        life.t = lifeMs ?? ms
        life.subs.forEach((f) => f())
        if (!beatOf(snap.at)) return
        const t = Math.max(0, Math.min(lengthOf(snap.at), ms))
        const step = stepIx ?? stepAt(snap.at, t)
        set({ t, step, state: t >= spanOf(snap.at, step)[1] ? 'held' : 'playing' })
      })
    }
  }
}
