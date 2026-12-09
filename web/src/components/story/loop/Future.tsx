// The closing page (B14 LOOP; docs/briefs/B14-loop-round-2.md, "The closing page", R60, R52; LOOP list 3): chapter 6's last
// screen. One press brings him here; it builds by itself in order, in at most 8 s, then holds, alive.
//   Sunrise: the sky goes from indigo to peach, top down; the sun's rim breaks above Indore's skyline behind the loop; the
//   night windows go out and every stop and figure catches a warm rim. The title. Three steps, each a drawing that grows
//   out of the loop (one ring over one ward; the ring round BCC with its crowd; many rings across the city), its year
//   lighting, its head cutting in, one line. The hook, with a pause before its second line and only "listen" warm. Then
//   the loop's light leaves the ring and lands as the light in the name, which settles; then the tagline.
// `arrived`: he has just stepped onto it, so it builds. `still` (or reduced motion, or coming back to it): built at once.
// The build is CSS animation (future.css and ring.css), so the capture pauses it and sets it to each frame's time; the
// loop, the night going out and the drawings run on the life clock. Every word comes through say(7, key).
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { lifeNow, useLife } from './engine/store'
import { useReduced } from './engine/clock'
import { say } from './figs'
import { ARTS } from './future-art'
import { Ring } from './ring'
import { smooth } from './ring/geom'
import { Skyline } from './ring/skyline'
import './future.css'

/** The build's length: everything has landed by then (the brief: at most 8 s). */
export const FUTURE_BUILD_MS = 7250

/** When each part arrives, in ms from the press. The loop flies in from the thumbnail over the first 900 ms (ENGINE). */
const AT = {
  title: 150,
  sky: 300,
  step: (i: number) => 1900 + i * 700,
  hook: [4500, 5500],
  fly: 5880,
  name: 6440,
  tagline: 6650,
} as const

const w7 = (key: string, d = '') => {
  try { return say(7, key) || d } catch { return d }
}

const at = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` })

/** The loop on the closing page, at sunrise: large, turning, its stops and figures rimmed warm; the night going out. */
function FutureRing({ build, born }: { build: boolean; born: number }) {
  const life = useLife()
  const dawn = build ? smooth((life - born - AT.sky - 1300) / 1000) : 1
  return (
    <div className="lp-f-stage">
      <Skyline tone="dawn" span={[-1700, 860]} sky={[-1700, 3600]} at={build ? AT.sky : undefined} />
      <div className="lp-f-ring" data-loop-ring="">
        <Ring k={1} at={6} state="idle" life={life} years={3} yearRow={false} dawn={dawn} sun={build ? { at: AT.sky + 700 } : {}} />
      </div>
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

/** The hook's second line, with only "listen" warm. */
function Listen({ text }: { text: string }) {
  const i = text.lastIndexOf('listen')
  if (i < 0) return <>{text}</>
  return <>{text.slice(0, i)}<span className="lp-f-listen">listen</span>{text.slice(i + 6)}</>
}

export default function Future(p: { arrived: boolean; still?: boolean }) {
  const reduced = useReduced()
  const build = p.arrived && !p.still && !reduced
  // the life clock's time when he arrived: the drawings' arrivals count from it (null: show them built)
  const [born] = useState(() => lifeNow())
  const steps = [0, 1, 2].map((i) => ({ year: w7(`steps.${i}.year`), head: w7(`steps.${i}.head`), line: w7(`steps.${i}.line`) }))
  // the light's flight from the loop to the name: measured once laid out, as CSS variables in px from the section
  const sec = useRef<HTMLElement | null>(null)
  const [fly, setFly] = useState<CSSProperties>({})
  useLayoutEffect(() => {
    const s = sec.current
    if (!s) return
    const measure = () => {
      const S = s.getBoundingClientRect()
      const R = s.querySelector('.lp-f-ring')?.getBoundingClientRect()
      const N = s.querySelector('.lp-f-brand')?.getBoundingClientRect()
      if (!R || !N) return
      const sx = R.left + R.width * 0.5 - S.left, sy = R.top + R.height * 0.28 - S.top
      const ex = N.left + N.width * 0.5 - S.left, ey = N.top + N.height * 0.5 - S.top
      setFly({ ['--sx' as string]: `${sx}px`, ['--sy' as string]: `${sy}px`, ['--ex' as string]: `${ex}px`, ['--ey' as string]: `${ey}px`,
        ['--mx' as string]: `${(sx + ex) / 2}px`, ['--my' as string]: `${Math.min(sy, ey) - S.height * 0.12}px` })
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(s)
    return () => ro.disconnect()
  }, [])

  return (
    <section ref={sec} className={`lp-future${build ? ' is-build' : ''}`} aria-labelledby="lp-f-title">
      <div className="lp-f-in">
        <div className="lp-f-left">
          <FutureRing build={build} born={born} />
        </div>
        <div className="lp-f-right">
          <h2 id="lp-f-title" className="lp-f-title lp-f-cut" style={at(AT.title)}>{w7('title')}</h2>

          <ol className="lp-f-steps">
            {steps.map((s, i) => {
              const ms = AT.step(i)
              return (
                <li key={i} className="lp-f-step">
                  <div className="lp-f-art lp-f-grow" style={at(ms)} aria-hidden="true">
                    <Art i={i} ms={ms} born={build ? born : null} />
                  </div>
                  <h3 className="lp-f-head">
                    <span className="lp-f-year lp-f-light" style={at(ms + 300)}>{s.year}</span>
                    <span className="lp-f-headw lp-f-cut" style={at(ms + 420)}>{s.head}</span>
                  </h3>
                  <p className="lp-f-line lp-f-fade" style={at(ms + 600)}>{s.line}</p>
                </li>
              )
            })}
          </ol>

          <p className="lp-f-hook">
            <span className="lp-f-cut" style={at(AT.hook[0])}>{w7('hook.0')}</span>
            <span className="lp-f-hook2 lp-f-cut" style={at(AT.hook[1])}><Listen text={w7('hook.1')} /></span>
          </p>

          <div className="lp-f-name">
            <p className="lp-f-brand lp-f-land" style={at(AT.name)}>{w7('name')}</p>
            <p className="lp-f-tag lp-f-fade" style={at(AT.tagline)}>{w7('tagline')}</p>
          </div>
        </div>
      </div>
      {build && <div className="lp-f-spark" style={{ ...fly, ...at(AT.fly) }} aria-hidden="true" />}
    </section>
  )
}
