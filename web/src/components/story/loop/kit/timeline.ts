// B14 KIT: the timeline bridge. A GSAP timeline, built once, kept paused, and put at the clock's time on every frame:
// the clock owns time, so stepping back, filming and critique stay exact (C37). Remotion drives GSAP the same way
// (remotion.dev/docs/gsap/use-gsap-timeline). Only use it once loop/kit/README.md says the proof passed.
//
// The rules: no play(), no callbacks (onComplete, onUpdate...), no delayedCall, no gsap.to() outside `build`. No
// "random(...)", no stagger from "random", no repeatRefresh: anything random comes from seeded() (engine/motion.ts).
// React never sets a property the timeline animates (give React the element, give GSAP its attributes).
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { useLayoutEffect, useRef, type RefObject } from 'react'

gsap.registerPlugin(useGSAP, CustomEase, DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin)

export { CustomEase }

/**
 * A GSAP timeline as a picture of t. `build` adds tweens to `tl` (paused, positions in seconds) for elements under
 * `root` (the <g> the returned ref is put on); it runs once, and again only when `deps` change. On every render the
 * timeline is put at t (ms). Returns the ref for the <g>.
 */
export function useTimeline(
  build: (tl: gsap.core.Timeline, root: SVGGElement) => void,
  t: number,
  deps: unknown[] = [],
): RefObject<SVGGElement> {
  const ref = useRef<SVGGElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const now = useRef(t)
  const last = useRef(0)
  now.current = t

  useGSAP(
    () => {
      const root = ref.current
      if (!root) return
      const line = gsap.timeline({ paused: true, defaults: { lazy: false } })
      build(line, root)
      // Record every tween's start values now, in order, then go to the clock's time from 0.
      line.totalTime(line.totalDuration(), true).totalTime(0, true)
      last.current = Math.max(0, now.current) / 1000
      line.totalTime(last.current, true)
      tl.current = line
      return () => {
        line.kill()
        if (tl.current === line) tl.current = null
      }
    },
    { dependencies: deps, scope: ref, revertOnUpdate: true },
  )

  useLayoutEffect(() => {
    const line = tl.current
    if (!line) return
    const s = Math.max(0, t) / 1000
    if (s === last.current) return
    // Every frame is the timeline played forwards to t. Going back, it starts again from 0: in a gap between two tweens
    // of one property, the one that ended is the one that drew last, whatever order the frames are asked in.
    if (s < last.current) line.totalTime(0, true)
    line.totalTime(s, true)
    last.current = s
  })

  return ref as RefObject<SVGGElement>
}
