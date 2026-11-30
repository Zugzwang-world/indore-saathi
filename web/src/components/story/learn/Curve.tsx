// Plate: the learning curve (MODEL-SPEC.md, section 4). The same models retrained with 1, 7, 30, 60 and 90 days of
// history, each scored on the same 28 test days, against the three baselines: how many of each day's top 20 predicted
// hotspots really had a report, the mean Poisson deviance (the proper score for counts this sparse, MODEL's notes; MAE
// stays in the table, where a forecast of zero already scores well), and the time-to-fix error. All from eval.json's
// pooled curve. The hero is the hit count, the measure a crew is sent on.
import { BASELINE_NAME, BASELINES, bestBaseline, dayMonth, EVAL, fix1, lastPoint, pct0 } from '../../model/files'
import { LineChart, type Series } from './charts'
import { Hood, NumbersTable, Plate } from './Plate'

/** Baselines in greys (the emphasis form: the model is the one coloured line). Checked with the dataviz validator on
 *  the page's ground: CVD and normal-vision separation pass against the model's violet. */
export const GREYS = ['#67626F', '#94909D', '#DCD9E1']
/** The learning model's colour across the story (story.css --s-model). */
export const MODEL_COLOR = '#B89CFF'

const fix3 = (x: number) => (x < 0.1 ? x.toFixed(3) : x.toFixed(2))
const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${fix1(Math.abs(v))}%`

export function CurvePlate() {
  const curve = EVAL.curve
  if (!curve.length) return null
  const x = curve.map((p) => p.checkpoint)
  const last = lastPoint(curve)
  const first = curve[0]
  const bestHits = BASELINES.map((b) => last.baselines[b]).sort((a, b) => b.hits - a.hits)[0]
  const test = last.test
  const grey = (b: (typeof BASELINES)[number], i: number, pick: (p: (typeof curve)[number]) => number): Series => ({ id: b, name: BASELINE_NAME[b], values: curve.map(pick), color: GREYS[i] })
  const hits: Series[] = [
    { id: 'model', name: 'Model', values: curve.map((p) => p.model.hit_rate_top), color: MODEL_COLOR, strong: true },
    ...BASELINES.map((b, i) => grey(b, i, (p) => p.baselines[b].hit_rate_top)),
  ]
  const dev: Series[] = [
    { id: 'model', name: 'Model', values: curve.map((p) => p.model.poisson_dev), color: MODEL_COLOR, strong: true },
    ...BASELINES.map((b, i) => grey(b, i, (p) => p.baselines[b].poisson_dev)),
  ]
  const bestDev = Math.min(...BASELINES.map((b) => last.baselines[b].poisson_dev))
  const sd = (EVAL as { notes?: { skill_dev?: Record<string, number> } }).notes?.skill_dev
  const ttf: Series[] = [
    { id: 'model', name: 'Model', values: curve.map((p) => p.ttf_mae_h), color: MODEL_COLOR, strong: true },
    { id: 'average', name: BASELINE_NAME.average, values: curve.map((p) => p.ttf_baseline_mae_h), color: GREYS[2] },
  ]
  return (
    <Plate id="curve" beat="c6-curve" title="It gets better with every day">
      <div className="ln-curve">
        <figure className="ln-hero">
          <p className="ln-hero-n">{last.model.hits}<span> of {last.model.of}</span></p>
          <figcaption>of the {last.model.top_k} busiest spots a day, called right after {last.train.days} days of reports; {first.model.hits} after {first.train.days}. The best simple rule: {bestHits.hits}.</figcaption>
        </figure>
        <figure className="ln-curve-main">
          <figcaption className="ln-fig-t">Of the {last.model.top_k} spots it called busiest each day, the share that really had a report <span>higher is better</span></figcaption>
          <LineChart x={x} xLabel="days of history" series={hits} fmt={pct0} zero label={`Share of each day's top ${last.model.top_k} predicted hotspots that had a report, by days of history: the model rises from ${pct0(first.model.hit_rate_top)} to ${pct0(last.model.hit_rate_top)}.`} />
        </figure>
        <p className="ln-foot">Every model scored on the same {test.days} days, {dayMonth(test.from)} to {dayMonth(test.to)} {test.to.slice(0, 4)}, which none of them trained on.</p>
        <Hood>
        <div className="ln-two">
          <figure>
            <figcaption className="ln-fig-t">Forecast error (Poisson deviance) <span>lower is better</span></figcaption>
            <LineChart x={x} xLabel="days of history" series={dev} fmt={fix3} zero label={`Mean Poisson deviance by days of history: the model ${fix3(first.model.poisson_dev)} at day ${first.checkpoint}, ${fix3(last.model.poisson_dev)} at day ${last.checkpoint}; the best baseline ${fix3(bestDev)}.`} />
            {sd && sd[String(first.checkpoint)] !== undefined && sd[String(last.checkpoint)] !== undefined && (
              <p className="ln-fig-n">Skill against the best baseline: {signed(sd[String(first.checkpoint)])} at day {first.checkpoint}, {signed(sd[String(last.checkpoint)])} at day {last.checkpoint}</p>
            )}
          </figure>
          <figure>
            <figcaption className="ln-fig-t">Time-to-fix error, hours <span>lower is better</span></figcaption>
            <LineChart x={x} xLabel="days of history" series={ttf} fmt={fix1} zero label={`Time-to-fix error by days of history: the model ${fix1(first.ttf_mae_h)} hours at day ${first.checkpoint}, ${fix1(last.ttf_mae_h)} at day ${last.checkpoint}, against ${fix1(last.ttf_baseline_mae_h)} for the average.`} />
          </figure>
        </div>
        <NumbersTable caption="The learning curve, pooled over the agents" head={['Days of history', 'Top hits', ...BASELINES.map((b) => `${BASELINE_NAME[b]} hits`), 'Model deviance', 'Best baseline deviance', 'Model MAE', 'Best baseline MAE', 'Fix-time error (h)', 'Average (h)']}
          rows={curve.map((p) => [p.checkpoint, `${p.model.hits} of ${p.model.of}`, ...BASELINES.map((b) => String(p.baselines[b].hits)), fix3(p.model.poisson_dev), fix3(Math.min(...BASELINES.map((b) => p.baselines[b].poisson_dev))), fix3(p.model.mae), fix3(bestBaseline(p).m.mae), fix1(p.ttf_mae_h), fix1(p.ttf_baseline_mae_h)])} />
        </Hood>
      </div>
    </Plate>
  )
}
