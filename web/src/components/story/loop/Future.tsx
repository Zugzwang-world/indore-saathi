// The closing page (B14 LOOP; docs/briefs/B14-loop-round-2.md, "The closing page", R60, R52; LOOP lists 3 and 4): chapter
// 6's last screen. One press brings him here; it builds by itself in order, in at most 7.5 s, then holds, alive.
//   Sunrise: the sky grows up from the horizon, indigo to peach; the sun's disc rises behind the loop; its light rakes
//   across the ring, rims every stop and figure and throws long shadows; the night windows go out. The three year marks
//   lift off under the loop and fly on arcs to become the steps' years. Each step's drawing grows out of the loop and the
//   loop multiplies (one ring over a ward; one big ring round BCC; a dozen rings over the city), its year lighting, its
//   head cutting in, one line. The hook, a pause, then only "listen" warm. Then the loop's light leaves the ring, lands in
//   "Indore Saathi" across the bottom, and runs through the name; the name settles; the tagline.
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
import { Citizen, POSE, alive, phoneSpot } from './cast'
import { Glow } from './kit'
import { LAMP } from './art'
import { Skyline } from './ring/skyline'
import './future.css'

/** The build's length: everything has landed by then (M8: at most 7.5 s). */
export const FUTURE_BUILD_MS = 7000

/** When each part arrives, in ms from the press. The loop flies in from the thumbnail over the first 900 ms (ENGINE). */
const AT = {
  title: 150,
  sky: 0,
  step: (i: number) => [1400, 2600, 3500][i],
  /** when each step's picture is complete: its year and words warm in after it, in place, in its light */
  land: (i: number) => [2300, 3700, 4800][i],
  /** the loop's light flying to 2026's lamp */
  spark0: 1400,
  /** the citizen from the arrival, in the loop's corner with her phone */
  citizen: 900,
  hook: [5000, 5250],
  /** the one light's later legs: the lamp to the hall, the hall to the wards */
  legs: [2150, 2950],
  /** the years step back so the name and the hook carry the last frame */
  dim: 5700,
  fly: 5600,
  name: 6150,
  tagline: 6400,
} as const

const w7 = (key: string, d = '') => {
  try { return say(7, key) || d } catch { return d }
}

const at = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` })
const px = (v: number) => `${v.toFixed(1)}px`
/** Each step's words land with its drawing, each its own way: 2026 wipes in as its ring settles, 2027 steps up as the
 *  crowd walks in, 2036 drops in as the last rings land. */
const LAND_MOVE = ['lp-f-warm', 'lp-f-warm', 'lp-f-warm']

/** The loop on the closing page, at sunrise: large, turning, its stops and figures rimmed warm; the night going out. */
function FutureRing({ build, born }: { build: boolean; born: number }) {
  const life = useLife()
  const dawn = build ? smooth((life - born - AT.sky - 1300) / 1000) : 1
  // the loop's own year marks under it: 2026 and 2027 lit, 2036 lighting as its step lands
  const lit = build ? 2 + smooth((life - born - AT.land(2)) / 700) : 3
  return (
    <div className="lp-f-stage">
      <Skyline tone="dawn" span={[-1500, -560]} sky={[-1500, 4200]} hall={false} sun={false} at={build ? AT.sky : undefined} />
      <div className="lp-f-ring" data-loop-ring="">
        <Ring k={1} at={6} state="idle" life={life} years={3} yearsLit={lit} dawn={dawn} sun={build ? { at: AT.sky + 700 } : {}} />
      </div>
      {/* the horizon drawn out of the ring's rim: from its far side up onto the horizon and out to the right, where the one
          light walks it to the lamp, the hall and the city (in the ring's own units; the sky's horizon is at -262) */}
      <svg className="lp-f-hz" viewBox="-500 -500 1000 1000" aria-hidden="true">
        <defs>
          <linearGradient id="lp-f-hzg" gradientUnits="userSpaceOnUse" x1={200} y1={0} x2={3400} y2={0}>
            <stop offset={0} stopColor="#FFE6B0" stopOpacity={0.95} />
            <stop offset={1} stopColor="#FFC27A" stopOpacity={0.2} />
          </linearGradient>
        </defs>
        <path className="lp-f-hdraw" pathLength={1} d="M205 -186 C 240 -232, 272 -262, 336 -262 L 4200 -262" fill="none" stroke="url(#lp-f-hzg)"
          strokeWidth={2} vectorEffect="non-scaling-stroke" style={build ? at(1000) : undefined} />
      </svg>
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
  // the flights (the years off the loop to the steps; the loop's light into the name), measured once laid out, as CSS
  // variables in px from the section
  const sec = useRef<HTMLElement | null>(null)
  const [fly, setFly] = useState<{ spark: CSSProperties; spark0: CSSProperties; ring: CSSProperties; legs: CSSProperties[] }>({ spark: {}, spark0: {}, ring: {}, legs: [] })
  useLayoutEffect(() => {
    const s = sec.current
    if (!s) return
    const measure = () => {
      const L = s.querySelector('.lp-f-left')?.getBoundingClientRect()
      const a0 = s.querySelector('.lp-f-art')?.getBoundingClientRect()
      if (L && a0) {
        const k0 = Math.min(a0.width / 156, a0.height / 150)
        s.style.setProperty('--lp-f-hz', px(a0.bottom - (150 - 140) * k0 - L.top))
      }
      const S = s.getBoundingClientRect()
      const R = s.querySelector('.lp-f-ring')?.getBoundingClientRect()
      const N = s.querySelector('.lp-f-brand')?.getBoundingClientRect()
      if (!R || !N) return
      const ringAt = (x: number, y: number) => [R.left + ((x + 500) / 1000) * R.width - S.left, R.top + ((y + 500) / 1000) * R.height - S.top]
      const arc = (a: number[], b: number[], lift: number): CSSProperties => ({
        ['--sx' as string]: px(a[0]), ['--sy' as string]: px(a[1]), ['--ex' as string]: px(b[0]), ['--ey' as string]: px(b[1]),
        ['--mx' as string]: px((a[0] + b[0]) / 2), ['--my' as string]: px(Math.min(a[1], b[1]) - lift),
      })
      // the loop's last light leaves the ring's near side and lands in the middle of the name, which grows out of it
      const P = s.querySelector('[data-her-phone]')?.getBoundingClientRect()
      const from = P ? [P.left + P.width / 2 - S.left, P.top + P.height / 2 - S.top] : ringAt(0, 262)
      const spark = arc(from, [N.left + N.width / 2 - S.left, N.top + N.height * 0.55 - S.top], S.height * 0.16)
      // the ring's flights: the loop's own ring to 2026's place over its ward, then 2026's ring widening round BCC (each
      // drawing's ring in its own viewBox, placed by xMidYMax meet)
      const arts = [...s.querySelectorAll('.lp-f-art')].map((e) => e.getBoundingClientRect())
      const VB = [[72, 0, 156, 150], [0, 0, 300, 150], [-4, 0, 178, 150]]
      const ART_RING = [[150, 30, 4], [150, 112, 124], [85, 96, 0]]
      const inArt = (i: number) => {
        const A = arts[i], [vx, vy, vw, vh] = VB[i], [cx, cy, r] = ART_RING[i]
        const k = Math.min(A.width / vw, A.height / vh)
        const ox = A.left + (A.width - vw * k) / 2 - S.left, oy = A.top + (A.height - vh * k) - S.top
        return { x: ox + (cx - vx) * k, y: oy + (cy - vy) * k, w: 2 * r * k }
      }
      let ring: CSSProperties = {}
      let spark0: CSSProperties = {}
      let legs: CSSProperties[] = []
      if (arts.length >= 3) {
        const from0 = { x: R.left + R.width / 2 - S.left, y: R.top + R.height * 0.522 - S.top, w: R.width * 0.82 }
        const lamp = inArt(0), to1 = inArt(1)
        const fly1 = (a: typeof from0, z: typeof from0, lift: number): CSSProperties => ({
          ...arc([a.x, a.y], [z.x, z.y], lift), width: px(a.w), height: px(a.w * 0.4), ['--k' as string]: (z.w / a.w).toFixed(4),
          ['--km' as string]: ((1 + z.w / a.w) / 2).toFixed(4),
        })
        ring = fly1(from0, to1, S.height * 0.12)
        // one light: it leaves the loop's Report stop and runs along the horizon, to the lamp, the hall, then the wards
        spark0 = arc(ringAt(0, -250), [lamp.x, lamp.y], S.height * 0.05)
        const hall = inArt(1), wards = inArt(2)
        legs = [arc([lamp.x, lamp.y], [hall.x, hall.y], S.height * 0.03), arc([hall.x, hall.y], [wards.x, wards.y], S.height * 0.03)]
      }
      setFly({ spark, spark0, ring, legs })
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
                  {i === 2 && <div className="lp-f-sunbox" aria-hidden="true"><div className="lp-f-sun" style={at(AT.sky + 200)} /></div>}
                  <div className="lp-f-art" aria-hidden="true">
                    <Art i={i} ms={ms} born={build ? born : null} />
                  </div>
                  <h3 className="lp-f-head">
                    <span className="lp-f-year lp-f-light" style={at(AT.land(i) - 80)}>{s.year}</span>
                    <span className={`lp-f-headw ${LAND_MOVE[i]}`} style={at(AT.land(i))}>{s.head}</span>
                  </h3>
                  <p className="lp-f-line lp-f-warmdim" style={{ animationDelay: `${AT.land(i) + 140}ms, ${AT.dim}ms` }}>{s.line}</p>
                </li>
              )
            })}
          </ol>
        </div>

        <div className="lp-f-bottom">
          <p className="lp-f-hook">
            <span className="lp-f-hookl lp-f-warm" style={at(AT.hook[0])}>{w7('hook.0')}</span>
            <span className="lp-f-hook2 lp-f-hookl lp-f-warm" style={at(AT.hook[1])}><Listen text={w7('hook.1')} /></span>
          </p>
          <div className="lp-f-name">
            <p className="lp-f-brand lp-f-land" style={at(AT.name)}>
              {w7('name')}
            </p>
            <p className="lp-f-tag lp-f-spread" style={at(AT.tagline)}>{w7('tagline')}</p>
          </div>
        </div>
      </div>
      {build && <div className="lp-f-spark lp-f-spark0" style={{ ...fly.spark0, ...at(AT.spark0) }} aria-hidden="true" />}
      {build && fly.legs.map((l, i) => <div key={`l${i}`} className="lp-f-spark lp-f-spark0" style={{ ...l, ...at(AT.legs[i]) }} aria-hidden="true" />)}
      {build && [0, 1, 2, 3, 4].map((k) => (
        <div key={`e${k}`} className={`lp-f-spark lp-f-ember${k ? ' lp-f-trail' : ''}`} style={{ ...fly.spark, ...at(AT.fly + 45 * k), ['--tk' as string]: (1 - 0.17 * k).toFixed(2) }} aria-hidden="true" />
      ))}
    </section>
  )
}
