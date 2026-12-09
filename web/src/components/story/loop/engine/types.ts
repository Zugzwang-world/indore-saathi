// What a beat module gives the stage, and what the stage gives a beat (B14 contract, docs/briefs/B14-loop-round-2.md,
// "The contracts"). A beat is cut into steps (R54): the clock plays a step to its `end` and holds there until the next press.
import type { ReactElement } from 'react'
import type { Summit } from '../data'
import { SAFE_H, SAFE_W, type View } from './kit'

export interface SceneArgs {
  /** ms since the beat began, on the story's clock. It stops at the end of each step. */
  t: number
  /** ms on a clock that never stops while the chapter is on screen: only for motion that says nothing new (breath, flicker,
   *  motes, the loop's light). 0 under reduced motion; driven by __tick in capture, so a filmed frame is the same every time. */
  life: number
  /** The step on screen, from 0. */
  step: number
  view: View
  /** A figure as the screen writes it. In dev a missing key throws; in production its element is not drawn. */
  fig: (key: string) => string
  /** A label from loop.json for this beat. */
  say: (key: string) => string
  /** The fixed story (loop/data.ts). */
  summit: Summit
  /** A prefix for SVG ids. */
  uid: string
}

export interface Step {
  /** loop.json's id for the step. */
  id: string
  /** ms on the beat's clock: where this step lands and holds. The last step's end is the beat's length. */
  end: number
  /** Two to four moments inside the step (beat ms): its storyboard, and its contact sheet's anchors. */
  keys: number[]
  /** When the step's figure has landed (beat ms): at least 2000 ms before `end`. */
  figureAt?: number
  /** The loop grows from the thumbnail into the large loop at the stage's centre (RING_STAGE) during this step, starting
   *  `at` ms after the step's start (default 0) and taking `dur` ms (default 900). The next step without it shrinks it back
   *  the same way. Beat 6 step 1 uses it. `year`: ms from the step's start at which the next year mark lights (2027 in beat 6
   *  step 1); before it, and on every screen before this step, the count stays as it was. `quiet`: the Ring steps back
   *  (LOOP's `quiet`, 0 to 1: its stop names, year marks and stations' glow dim) so the scene's own thing is the brightest;
   *  it eases in from `at` ms after the step's start over `dur` ms (default 600) to `k`, large or thumbnail alike, and eases
   *  back out over the next step's first 400 ms. A picture of t, so stepping back shows it right. `scale`: the large
   *  loop's size on this step, times RING_STAGE's (default 1, unchanged): a number eases in with the ring's own move (from
   *  `at` over `dur`), or `{ at, dur?, k }` on its own clock; the next step without it eases back to 1 over its first
   *  900 ms. `years: false`: the year row (2026, 2027, 2036 under the loop) fades out over the step's first 400 ms and
   *  stays off; the next step without it fades it back. */
  // yearsLit: how many year marks are lit (LOOP's Ring `yearsLit`, fractional; 1 is 2026, 2 is 2026 and 2027): a number
  // from the step's start, or { at, dur?, to } rising to `to` from `at` ms over `dur` (600). Kept by every step after it.
  ring?: {
    large: boolean; at?: number; dur?: number; year?: number; quiet?: { at: number; dur?: number; k: number }
    scale?: number | { at: number; dur?: number; k: number }; years?: boolean
    yearsLit?: number | { at: number; dur?: number; to: number }
    react?: boolean | RingReact
  }
}

export interface Anchor { x: number; y: number; s: number }

export interface SceneModule {
  steps: Step[]
  Scene: (a: SceneArgs) => ReactElement
  /** Where the thing carried in from the last beat sits on the first frame. */
  handIn?: Anchor
  /** Where the thing carried to the next beat sits on the last frame. */
  handOut?: Anchor
}

/**
 * The large loop's place on the stage, in safe-area units: its centre (x, y) and `r`, half the side of the square box the
 * Ring fills (the ring itself is drawn inside that box). A scene that shares the frame with the large loop (beat 6 step 1)
 * draws round this circle. The stage puts the Ring there in px through the scene's own view, so the two always agree.
 */
export const RING_STAGE = { x: SAFE_W / 2, y: SAFE_H * 0.47, r: SAFE_H * 0.36 }

/** Where the scene's safe area sits in its box: the view (viewBox) and px per unit. */
export interface StageView { view: View; s: number }

/** A step's `ring.react` as an object: the stops pop when the scene's own light reaches them (LOOP's Ring `react`, timed
 *  by ENGINE through the Ring's `hits`), not by the Ring's own lap. `at`: ms into the step the light leaves `from`
 *  (default 'history'); `dur`: one turn (default 2100); the five stops 72 degrees apart are reached at even fifths of it,
 *  in the light's direction (Report, Signals, History, Models, Forecast), `from` last, when the light comes home. Or
 *  `pops`: each stop's own ms into the step, by stop (0 Report, 1 Signals, 2 History, 3 Models, 4 Forecast; null for
 *  none), which wins over at/dur/from. */
export interface RingReact {
  at?: number
  dur?: number
  from?: 'report' | 'signals' | 'history' | 'models' | 'forecast'
  pops?: (number | null)[]
}
