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
  sky: 300,
  step: (i: number) => [1400, 2300, 3200][i],
  /** when each step's picture is complete: its year and words warm in after it, in place, in its light */
  land: (i: number) => [2300, 3400, 4500][i],
  /** the loop's light flying to 2026's lamp */
  spark0: 1400,
  /** the citizen from the arrival, in the loop's corner with her phone */
  citizen: 900,
  hook: [4800, 5050],
  /** the years step back so the name and the hook carry the last frame */
  dim: 5600,
  fly: 5450,
  name: 6000,
  tagline: 6300,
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
  return (
    <div className="lp-f-stage">
      <Skyline tone="dawn" span={[-1500, -560]} sky={[-1500, 4200]} hall={false} sun={false} at={build ? AT.sky : undefined} />
      <div className="lp-f-ring" data-loop-ring="">
        <Ring k={1} at={6} state="idle" life={life} years={3} yearRow={false} dawn={dawn} sun={build ? { at: AT.sky + 700 } : {}} />
      </div>
    </div>
  )
}

/** The woman from the arrival, standing in the loop's corner with her phone lit (CAST-P's figure and small life). */
function Her({ born }: { born: number | null }) {
  const life = useLife()
  const t = born === null ? 1e9 : life - born
  const raise = smooth((t - 4700) / 600), look = smooth((t - 6100) / 700), watch = smooth((t - AT.fly) / 300) * (1 - look)
  const pose = alive({ ...POSE.phoneInDark, phone: 0.6 + 0.4 * raise, glow: 0.7 + 0.5 * raise, armF: 6 + 110 * raise, elbowF: 8 + 14 * raise,
    tilt: 8 - 22 * look - 6 * watch, eyesY: 0.7 - 1.6 * look - 0.6 * watch, eyes: 0.9 - 0.6 * look + 0.4 * watch, turn: 0.5 * watch, brow: 0.9 - 0.5 * look, mouth: -0.3 + 0.5 * look }, life, 7)
  const ph = phoneSpot({ x: 0, y: 0, s: 1, pose })
  return (
    <svg viewBox="-90 -236 190 250" preserveAspectRatio="xMidYMax meet">
      <ellipse cx={0} cy={2} rx={46} ry={7} fill="#0B0818" opacity={0.5} />
      <Glow x={ph.x} y={ph.y} r={70 + 70 * raise} color={LAMP.amber} k={0.55 + 0.3 * raise} />
      <Citizen who="foodcourt" x={0} y={0} s={1} pose={pose} life={life} seed={7} />
      <circle data-her-phone="" cx={ph.x} cy={ph.y} r={2} opacity={0} />
    </svg>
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
  const [fly, setFly] = useState<{ spark: CSSProperties; spark0: CSSProperties; ring: CSSProperties }>({ spark: {}, spark0: {}, ring: {} })
  useLayoutEffect(() => {
    const s = sec.current
    if (!s) return
    const measure = () => {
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
      const VB = [[72, 0, 156, 150], [0, 0, 300, 150]]
      const ART_RING = [[150, 30, 4], [150, 106, 124]]
      const inArt = (i: number) => {
        const A = arts[i], [vx, vy, vw, vh] = VB[i], [cx, cy, r] = ART_RING[i]
        const k = Math.min(A.width / vw, A.height / vh)
        const ox = A.left + (A.width - vw * k) / 2 - S.left, oy = A.top + (A.height - vh * k) - S.top
        return { x: ox + (cx - vx) * k, y: oy + (cy - vy) * k, w: 2 * r * k }
      }
      let ring: CSSProperties = {}
      let spark0: CSSProperties = {}
      if (arts.length >= 2) {
        const from0 = { x: R.left + R.width / 2 - S.left, y: R.top + R.height * 0.522 - S.top, w: R.width * 0.82 }
        const lamp = inArt(0), to1 = inArt(1)
        const fly1 = (a: typeof from0, z: typeof from0, lift: number): CSSProperties => ({
          ...arc([a.x, a.y], [z.x, z.y], lift), width: px(a.w), height: px(a.w * 0.4), ['--k' as string]: (z.w / a.w).toFixed(4),
          ['--km' as string]: ((1 + z.w / a.w) / 2).toFixed(4),
        })
        ring = fly1(from0, to1, S.height * 0.12)
        spark0 = arc(ringAt(0, 262), [lamp.x, lamp.y], S.height * 0.08)
      }
      setFly({ spark, spark0, ring })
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
        <div className="lp-f-citizen lp-f-fade" style={at(AT.citizen)} aria-hidden="true"><Her born={build ? born : null} /></div>
        <div className="lp-f-right">
          <h2 id="lp-f-title" className="lp-f-title lp-f-cut" style={at(AT.title)}>{w7('title')}</h2>

          <ol className="lp-f-steps">
            {steps.map((s, i) => {
              const ms = AT.step(i)
              return (
                <li key={i} className="lp-f-step">
                  {i === 2 && <div className="lp-f-sun" style={at(AT.sky + 300)} aria-hidden="true" />}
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
      {build && <div className="lp-f-spark" style={{ ...fly.spark, ...at(AT.fly) }} aria-hidden="true" />}
    </section>
  )
}
