// Frame 4 (B12 LEARN, R37): it gets better with every day. The learning curve draws from left to right while the day
// counter runs: the three simple rules first, in grey, then the model's line in violet, which starts below them (day 1,
// shown honestly) and crosses them. Step two: the hits as a picture, every test pick a dot, the best simple rule's hits
// lit in grey, then the model's in violet. All from eval.json's pooled curve.
import { BASELINE_NAME, BASELINES, EVAL, lastPoint, pct0 } from '../../model/files'
import { CountUp, Frame, useBuild, useFrame } from './Frame'
import { useWidth } from './reveal'

const GREYS = ['#67626F', '#94909D', '#DCD9E1']

export function CurveFrame() {
  if (!EVAL.curve.length) return null
  return (
    <Frame id="curve" title="It gets better with every day" sim steps={2}>
      <CurveBody />
    </Frame>
  )
}

function CurveBody() {
  const { step } = useFrame()
  return step === 0 ? <Lines /> : <Picks />
}

function Lines() {
  const curve = EVAL.curve
  const last = lastPoint(curve)
  const [box, W0] = useWidth<HTMLDivElement>(1100)
  const W = Math.max(520, W0)
  const H = Math.round(Math.max(300, Math.min(W * 0.45, (typeof window === 'undefined' ? 900 : window.innerHeight) * 0.54)))
  const P = { l: 76, r: 250, t: 24, b: 60 }
  const days = curve.map((p) => p.checkpoint)
  const maxD = days[days.length - 1]
  const all = curve.flatMap((p) => [p.model.hit_rate_top, ...BASELINES.map((b) => p.baselines[b].hit_rate_top)])
  const hi = Math.ceil(Math.max(...all) * 10) / 10
  const px = (d: number) => P.l + (d / maxD) * (W - P.l - P.r)
  const py = (v: number) => P.t + (1 - v / hi) * (H - P.t - P.b)
  const greys = useBuild(1600, { ease: false, delay: 200 })
  const model = useBuild(2600, { ease: false, delay: 2000 })
  const dayNow = Math.max(1, Math.round(model * maxD))
  // A series drawn up to day `upTo`: the points it has reached, plus the point between.
  const upto = (vals: number[], k: number) => {
    const d = k * maxD
    const pts: [number, number][] = []
    for (let i = 0; i < days.length; i++) {
      if (days[i] <= d) pts.push([px(days[i]), py(vals[i])])
      else {
        if (i > 0 && d > days[i - 1]) { const f = (d - days[i - 1]) / (days[i] - days[i - 1]); pts.push([px(d), py(vals[i - 1] + (vals[i] - vals[i - 1]) * f)]) }
        break
      }
    }
    return pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ')
  }
  const mv = curve.map((p) => p.model.hit_rate_top)
  // The rules' end labels, spread so none overlaps another.
  const ends = BASELINES.map((b) => ({ b, y: py(last.baselines[b].hit_rate_top) })).sort((a, z) => a.y - z.y)
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 26) ends[i].y = ends[i - 1].y + 26
  const labelY = Object.fromEntries(ends.map((e) => [e.b, e.y])) as Record<string, number>
  const ticks = Array.from({ length: Math.round(hi * 10) + 1 }, (_, i) => i / 10).filter((_, i, a) => i % (a.length > 6 ? 2 : 1) === 0)
  return (
    <div className="lf4" ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Share of each day's top ${last.model.top_k} predicted spots that had a report, by days of history. The model: ${curve.map((p) => `day ${p.checkpoint} ${pct0(p.model.hit_rate_top)}`).join(', ')}. Best simple rule at day ${last.checkpoint}: ${pct0(Math.max(...BASELINES.map((b) => last.baselines[b].hit_rate_top)))}.`}>
        {ticks.map((t) => <g key={t}><line className="lf4-grid" x1={P.l} x2={W - P.r} y1={py(t)} y2={py(t)} /><text className="lf4-tick" x={P.l - 12} y={py(t) + 6} textAnchor="end">{pct0(t)}</text></g>)}
        {days.map((d) => <text key={d} className="lf4-tick" x={px(d)} y={H - P.b + 30} textAnchor="middle">{d}</text>)}
        <text className="lf4-dayn" x={W - P.r - 8} y={py(0) - 52} textAnchor="end">{model > 0 ? dayNow : 1}</text>
        <text className="lf4-dayl" x={W - P.r - 8} y={py(0) - 18} textAnchor="end">days of history</text>
        <text className="lf4-axis" x={(P.l + W - P.r) / 2} y={H - 6} textAnchor="middle">days of history</text>
        {BASELINES.map((b, i) => {
          const vals = curve.map((p) => p.baselines[b].hit_rate_top)
          return (
            <g key={b} className="lf4-base" style={{ stroke: GREYS[i] }}>
              <path d={upto(vals, greys)} />
              {greys >= 1 && <text x={W - P.r + 14} y={labelY[b] + 7} style={{ fill: GREYS[i] }}>{BASELINE_NAME[b]}</text>}
            </g>
          )
        })}
        {model > 0 && (
          <g className="lf4-model">
            <path d={upto(mv, model)} />
            {curve.filter((p) => p.checkpoint <= model * maxD).map((p) => <circle key={p.checkpoint} cx={px(p.checkpoint)} cy={py(p.model.hit_rate_top)} r={7} />)}
            {model >= 1 && <text x={W - P.r + 14} y={py(mv[mv.length - 1]) - 14}>The model {pct0(mv[mv.length - 1])}</text>}
          </g>
        )}
      </svg>
      <p className="lf4-key"><span className="g">Simple rules</span><span className="m">The model</span><span>Share of each day’s top {last.model.top_k} spots that really had a report</span></p>
    </div>
  )
}

function Picks() {
  const last = lastPoint(EVAL.curve)
  const best = BASELINES.map((b) => ({ b, hits: last.baselines[b].hits })).sort((a, z) => z.hits - a.hits)[0]
  const of = last.model.of
  const grey = useBuild(1400, { at: 1, ease: false, delay: 200 })
  const vio = useBuild(1800, { at: 1, ease: false, delay: 1900 })
  const g = Math.round(grey * best.hits)
  const m = Math.round(vio * last.model.hits)
  const cols = last.test.days
  return (
    <div className="lf4p">
      <div className="lf4p-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} role="img"
        aria-label={`${of} test picks: the best simple rule (${BASELINE_NAME[best.b]}) hit ${best.hits}, the model ${last.model.hits}.`}>
        {Array.from({ length: of }, (_, i) => <i key={i} className={`${i < m ? 'm' : ''}${i < g ? ' g' : ''}`.trim()} />)}
      </div>
      <div className="lf4p-n">
        <p className="g"><b><CountUp to={best.hits} ms={1400} delay={200} at={1} /></b><span>{BASELINE_NAME[best.b]}, the best simple rule</span></p>
        <p className="m"><b><CountUp to={last.model.hits} ms={1800} delay={1900} at={1} /></b><span>the model, after {last.train.days} days</span></p>
        <p className="lf4p-of">of {of} picks: the top {last.model.top_k} each day, {last.test.days} days none of them trained on</p>
      </div>
    </div>
  )
}
