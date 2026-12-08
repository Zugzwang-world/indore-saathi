// Frame 2 (B12 LEARN): six months of a city, simulated. The reports pour in as dots while a day counter runs from the
// history's first day to its last, then its four counts settle. Every count is eval.json's history; the dots are a
// picture of it (one dot for many reports, said on the frame), not its real places.
import { EVAL, dayMonth, int } from '../../model/files'
import { CountUp, Frame, useBuild } from './Frame'

const N = 420
/** A fixed scatter (seeded, so every visit draws the same city), denser in the old city at the centre, each dot with
 *  the moment it arrives (0 to 1) along the run. */
const DOTS = (() => {
  let s = 11
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const k = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
  return Array.from({ length: N }, (_, i) => {
    const a = r() * Math.PI * 2
    const d = Math.pow(r(), 0.8) * 48
    return { x: k(100 + Math.cos(a) * d * 1.9, 4, 196), y: k(50 + Math.sin(a) * d * 0.95, 4, 96), t: (i + r() * 0.9) / N }
  }).sort((a, b) => a.t - b.t)
})()

const RUN = 5200

export function HistoryFrame() {
  const h = EVAL.history
  const per = Math.max(1, Math.round(h.reports / N))
  return (
    <Frame id="history" title="Six months of a city, simulated" sim>
      <HistoryBody per={per} />
    </Frame>
  )
}

function HistoryBody({ per }: { per: number }) {
  const h = EVAL.history
  const k = useBuild(RUN, { ease: false, delay: 300 })
  const day = Math.max(1, Math.round(k * h.days))
  const date = new Date(`${h.from}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + day - 1)
  const shown = Math.round(k * N)
  const settled = k >= 1
  return (
    <div className="lf2">
      <div className="lf2-map">
        <svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${int(h.reports)} simulated reports over ${h.days} days at ${h.places} places, drawn as dots.`}>
          <ellipse className="lf2-ring" cx={100} cy={50} rx={92} ry={46} />
          <ellipse className="lf2-ring" cx={100} cy={50} rx={42} ry={21} />
          {DOTS.slice(0, shown).map((p, i) => <circle key={i} className={`lf2-dot${i > shown - 14 && !settled ? ' new' : ''}`} cx={p.x} cy={p.y} r={0.95} />)}
        </svg>
        <p className="lf2-per">One dot, about {per} reports</p>
      </div>
      <div className="lf2-side">
        <p className="lf2-day" aria-live="off"><span>Day</span><b>{day}</b><small>{dayMonth(date.toISOString().slice(0, 10))}</small></p>
        <dl className={`lf2-n${settled ? ' on' : ''}`}>
          <div><dt>simulated days</dt><dd><CountUp to={h.days} ms={900} delay={RUN + 400} /></dd></div>
          <div><dt>reports</dt><dd><CountUp to={h.reports} ms={1300} delay={RUN + 600} /></dd></div>
          <div><dt>places in Indore</dt><dd><CountUp to={h.places} ms={900} delay={RUN + 800} /></dd></div>
          <div><dt>agents learning</dt><dd><CountUp to={h.agents} ms={700} delay={RUN + 1000} /></dd></div>
        </dl>
      </div>
    </div>
  )
}
