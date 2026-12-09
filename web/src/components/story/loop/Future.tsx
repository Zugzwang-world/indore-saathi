// The closing page (B14 LOOP; docs/briefs/B14-loop-round-2.md, "The closing page", R60, R52): chapter 6's last screen.
// One press brings him here; it builds by itself in order, in at most 8 s, with no steps inside it; then it holds, alive.
//   The title, "Our plan for Indore". The loop, large and turning, with the three year marks; 2036 lights now. Three steps
//   on the years (2026, 2027, 2036), each a small drawing from the cast above a head and one short line. The hook on two
//   lines. The name, the largest words on the page, and under it the tagline. Gone (R60): the source line, "Built for",
//   the links.
// `arrived`: he has just stepped onto it, so it builds. `still` (or reduced motion, or coming back to it): built at once.
// The build is CSS animation (future.css, .is-build), so the capture pauses it and sets it to each frame's time; the loop
// and the drawings' small life run on the life clock. Every word comes through say(7, key) from loop.json's "future".
// The colour script ends here: sunrise. Fits one screen at 1280x720 with no scroll; nothing under 18 px.
import { useState, type CSSProperties } from 'react'
import { TIME } from './art'
import { lifeNow, useLife } from './engine/store'
import { useReduced } from './engine/clock'
import { say } from './figs'
import { ARTS } from './future-art'
import { Ring } from './ring'
import './future.css'

/** The build's length: everything has landed by then (the brief: at most 8 s). */
export const FUTURE_BUILD_MS = 7600

/** The colour script's last screen (ART: TIME.sunrise), as CSS variables: the sun low behind the loop, the sky's top the
 *  site's own ground. */
const SUN = TIME.sunrise.sky
const SKY = {
  '--sun-1': SUN[5][1], '--sun-2': SUN[4][1], '--sun-3': SUN[3][1], '--sun-4': SUN[2][1], '--sun-5': SUN[1][1],
} as CSSProperties

/** When each part arrives, in ms from the press. The loop flies in from the thumbnail over the first 900 ms (ENGINE). */
const AT = {
  title: 150,
  sky: 500,
  year: 1500,
  step: (i: number) => 2400 + i * 950,
  hook: [5300, 5750],
  name: 6450,
  tagline: 6950,
} as const

const w7 = (key: string, d = '') => {
  try { return say(7, key) || d } catch { return d }
}

/** A part that rises in at `ms` (only while the page builds). */
const at = (ms: number, dy = 14): CSSProperties => ({ animationDelay: `${ms}ms`, ['--dy' as string]: `${dy}px` })

/** The loop on the closing page: large, turning (the light travels and each stop lights as it passes), 2036 lighting. */
function FutureRing({ build }: { build: boolean }) {
  const life = useLife()
  return (
    <div className="lp-f-ring" data-loop-ring="">
      <Ring k={1} at={6} state="idle" life={life} years={3} lightNow={build ? AT.year : undefined} sun={build ? { at: AT.sky + 600 } : {}} labels={42} />
    </div>
  )
}

/** A drawing: its arrival is a picture of the ms since it arrived (on the life clock, from the press), its hold of `life`. */
function Art({ i, ms, born }: { i: number; ms: number; born: number | null }) {
  const life = useLife()
  const A = ARTS[i]
  const u = born === null ? 1e9 : life - born - ms
  return <A life={life} u={u} id={`lp-f-art${i}`} />
}

export default function Future(p: { arrived: boolean; still?: boolean }) {
  const reduced = useReduced()
  const build = p.arrived && !p.still && !reduced
  // the life clock's time when he arrived: the drawings' arrivals count from it (null: show them built)
  const [born] = useState(() => lifeNow())
  const steps = [0, 1, 2].map((i) => ({ year: w7(`steps.${i}.year`), head: w7(`steps.${i}.head`), line: w7(`steps.${i}.line`) }))

  return (
    <section className={`lp-future${build ? ' is-build' : ''}`} style={SKY} aria-labelledby="lp-f-title">
      <div className="lp-f-sky lp-f-dawn" style={at(AT.sky, 0)} aria-hidden="true" />
      <div className="lp-f-in">
        <div className="lp-f-left">
          <div className="lp-f-sun" style={at(AT.sky, 0)} aria-hidden="true" />
          <FutureRing build={build} />
        </div>
        <div className="lp-f-right">
          <h2 id="lp-f-title" className="lp-f-title lp-f-a" style={at(AT.title, 18)}>{w7('title')}</h2>

          <ol className="lp-f-steps">
            {steps.map((s, i) => {
              const ms = AT.step(i)
              return (
                <li key={i} className="lp-f-step">
                  <div className="lp-f-art lp-f-a" style={at(ms, 10)} aria-hidden="true">
                    <Art i={i} ms={ms} born={build ? born : null} />
                  </div>
                  <h3 className="lp-f-head lp-f-a" style={at(ms + 160)}>
                    <span className="lp-f-year">{s.year}</span>
                    <span className="lp-f-headw">{s.head}</span>
                  </h3>
                  <p className="lp-f-line lp-f-a" style={at(ms + 320)}>{s.line}</p>
                </li>
              )
            })}
          </ol>

          <p className="lp-f-hook">
            <span className="lp-f-a" style={at(AT.hook[0], 16)}>{w7('hook.0')}</span>
            <span className="lp-f-hook2 lp-f-a" style={at(AT.hook[1], 16)}>{w7('hook.1')}</span>
          </p>

          <div className="lp-f-name">
            <p className="lp-f-brand lp-f-a" style={at(AT.name, 22)}>{w7('name')}</p>
            <p className="lp-f-tag lp-f-a" style={at(AT.tagline, 12)}>{w7('tagline')}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
