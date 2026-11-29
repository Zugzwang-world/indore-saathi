// Plate: the learning curve (MODEL-SPEC.md, section 4). The same models retrained with 1, 7, 30, 60 and 90 days of
// history, each scored on the same 28 test days, against the three baselines: the error per place-slot-day, and how
// many of each day's top 20 predicted hotspots really had a report. All from eval.json's pooled curve.
import { BASELINE_NAME, BASELINES, bestBaseline, dayMonth, EVAL, fix1, fix2, lastPoint, pct0 } from '../../model/files'
import { LineChart, type Series } from './charts'
import { NumbersTable, Plate } from './Plate'

/** Baselines in greys (the emphasis form: the model is the one coloured line). Checked with the dataviz validator on
 *  the page's ground: CVD and normal-vision separation pass against the model's violet. */
export const GREYS = ['#67626F', '#94909D', '#DCD9E1']
/** The learning model's colour across the story (story.css --s-model). */
export const MODEL_COLOR = '#B89CFF'

export function CurvePlate() {
  const curve = EVAL.curve
  if (!curve.length) return null
  const x = curve.map((p) => p.checkpoint)
  const last = lastPoint(curve)
  const first = curve[0]
  const best = bestBaseline(last)
  const test = last.test
  const mae: Series[] = [
    { id: 'model', name: 'Model', values: curve.map((p) => p.model.mae), color: MODEL_COLOR, strong: true },
    ...BASELINES.map((b, i) => ({ id: b, name: BASELINE_NAME[b], values: curve.map((p) => p.baselines[b].mae), color: GREYS[i] })),
  ]
  const hits: Series[] = [
    { id: 'model', name: 'Model', values: curve.map((p) => p.model.hit_rate_top), color: MODEL_COLOR, strong: true },
    ...BASELINES.map((b, i) => ({ id: b, name: BASELINE_NAME[b], values: curve.map((p) => p.baselines[b].hit_rate_top), color: GREYS[i] })),
  ]
  return (
    <Plate id="curve" title="It gets better with every day">
      <div className="ln-curve">
        <figure className="ln-hero">
          <p className="ln-hero-n">{fix1(last.skill_pct)}%</p>
          <figcaption>lower error than the best baseline ({BASELINE_NAME[best.id].toLowerCase()}) after {last.train.days} days; {fix1(first.skill_pct)}% after {first.train.days}</figcaption>
        </figure>
        <div className="ln-two">
          <figure>
            <figcaption className="ln-fig-t">Error per place, slot and day <span>lower is better</span></figcaption>
            <LineChart x={x} xLabel="days of history" series={mae} fmt={fix2} label={`Mean absolute error by days of history: the model falls from ${fix2(first.model.mae)} to ${fix2(last.model.mae)}; the best baseline ends at ${fix2(best.m.mae)}.`} />
          </figure>
          <figure>
            <figcaption className="ln-fig-t">Top {last.model.top_k} hotspots a day that had a report <span>higher is better</span></figcaption>
            <LineChart x={x} xLabel="days of history" series={hits} fmt={pct0} label={`Top ${last.model.top_k} hit rate by days of history: the model rises from ${pct0(first.model.hit_rate_top)} to ${pct0(last.model.hit_rate_top)}.`} />
          </figure>
        </div>
        <p className="ln-foot">Each model scored on the same {test.days} days, {dayMonth(test.from)} to {dayMonth(test.to)} {test.to.slice(0, 4)}, never trained on. {last.model.hits} of {last.model.of} top hotspots hit at day {last.train.days}, against {best.m.hits} for the best baseline.</p>
        <NumbersTable caption="The learning curve (pooled over the agents)" head={['Days of history', 'Model error', ...BASELINES.map((b) => `${BASELINE_NAME[b]} error`), 'Model top hits', 'Skill']}
          rows={curve.map((p) => [p.checkpoint, fix2(p.model.mae), ...BASELINES.map((b) => fix2(p.baselines[b].mae)), `${p.model.hits} of ${p.model.of}`, `${fix1(p.skill_pct)}%`])} />
      </div>
    </Plate>
  )
}
