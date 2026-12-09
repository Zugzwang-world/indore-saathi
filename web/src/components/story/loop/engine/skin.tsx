// The stage's skin (B14 ENGINE, list 3; docs/loop2/ART.md): ART's grain and edge, laid once by the stage, outside every
// Camera, so no scene lays its own.
//   The grain (list 4, the lead's call: the frame budget wins over the overlay blend): ART's tile with its mid-grey taken
//   out, light and dark specks on transparency (grain-specks.png, made by grain-specks.py from web/public/loop/grain.png),
//   on one HTML box over the whole stage, blended normally at GRAIN_O on its own layer. Fitted to the texture of ART's 0.08
//   overlay on the night frame (1.1) and the gold dawn frame (6.3): its strength within about a fifth on both. It lies on
//   the stills (the board, the phone's posters) and on the arrival and the closing page; not on the moving steps, where
//   even this cost 1.1 about twice the frames over 33 ms on the GPU (6.1 nothing).
//   The edge: ART's <Edge />, a light vignette to the page's colour, over the scene box on every step; <Edge k={1} /> over
//   the arrival's and the closing page's boxes, so their border is exactly the page's #17112A and they meet it with no
//   flash. Beat 1's first step eases from 1 to the light vignette over its first EDGE_IN_MS (a picture of t), so the
//   frame after the arrival does not flash at its border either.
import type { CSSProperties } from 'react'
import { EDGE, Edge } from '../art'
import specks from './grain-specks.png'
import type { LoopSnap } from './store'
import { CLOSING } from './store'

export const EDGE_IN_MS = 600

const ease = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u) }

/** The edge's k on a screen: 1 on the arrival and the closing page, EDGE.o on a step; beat 1's first step eases 1 to
 *  EDGE.o over its first EDGE_IN_MS. */
export function edgeOf(s: Pick<LoopSnap, 'at' | 'step' | 't'>): number {
  if (s.at <= 0 || s.at >= CLOSING) return 1
  if (s.at === 1 && s.step === 0) return 1 + (EDGE.o - 1) * ease(s.t / EDGE_IN_MS)
  return EDGE.o
}

/** How far in from each side the border feather runs, as a share of the box's width or height. */
const FEATHER = 0.06

/**
 * ART's edge over a box: fills it (the vignette's oval follows the box's shape). ART's oval reaches the page's colour
 * only in the corners (its radius is 0.71 of the box), so above the light vignette a feather on all four sides takes the
 * border the rest of the way: at k = 1 every border pixel is the page's colour; at EDGE.o the feather is gone.
 */
export function EdgeBox({ k, className = 'lp-edge' }: { k: number; className?: string }) {
  if (k <= 0) return null
  const rim = Math.min(1, Math.max(0, (k - EDGE.o) / (1 - EDGE.o)))
  const c = EDGE.color
  const f = `${FEATHER * 100}%`
  return (
    <>
      <svg className={className} viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <Edge vx={0} vy={0} vw={1600} vh={900} k={k} />
      </svg>
      {rim > 0 && (
        <div className={`${className} lp-edge-rim`} aria-hidden="true" style={{
          opacity: rim,
          background: ['right', 'left', 'bottom', 'top'].map((d) => `linear-gradient(to ${d}, ${c} 0, transparent ${f})`).join(', '),
        }} />
      )}
    </>
  )
}

/** The grain's opacity (normal blend) and its tile's size in px (ART's GRAIN.tile). */
export const GRAIN_O = 0.0383
const GRAIN_TILE = 200

/** The grain over a box, once: specks, normal blend, its own layer. */
export function GrainBox({ className = 'lp-grain', style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={className} aria-hidden="true" style={{
      backgroundImage: `url(${specks})`, backgroundSize: `${GRAIN_TILE}px ${GRAIN_TILE}px`, opacity: GRAIN_O, pointerEvents: 'none', ...style,
    }} />
  )
}
