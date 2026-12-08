// Plate: the chief's replay (MODEL-SPEC.md, section 5). The test days' simulated issues replayed twice with the same
// crews: sent on the chief's ranking from each checkpoint's models, and first come, first served. Average time to fix
// and hotspots missed, at every checkpoint (eval.json's replay).
import { dayMonth, EVAL, fix1 } from '../../model/files'
import { Dumbbell } from './charts'
import { NumbersTable, Plate } from './Plate'

export function ReplayPlate({ bare = false }: { bare?: boolean } = {}) {
  const rp = EVAL.replay
  if (!rp.length) return null
  const last = rp[rp.length - 1]
  const first = rp[0]
  return (
    <Plate id="replay" beat="c6-chief" title="The chief sends crews before the complaints" bare={bare}>
      <div className="ln-replay">
        {!bare && <figure className="ln-hero">
          <p className="ln-hero-n">{fix1(last.chief.avg_ttf_h)} h</p>
          <figcaption>to fix, on average, with the chief at day {last.checkpoint}, against {fix1(last.fcfs.avg_ttf_h)} h first come, first served; {last.chief.hotspots_missed} hotspots missed, against {last.fcfs.hotspots_missed}</figcaption>
        </figure>}
        <div className="ln-two">
          <figure>
            <figcaption className="ln-fig-t">Average time to fix</figcaption>
            <Dumbbell unit="hours" fmt={fix1} label={`Average time to fix, first come first served against the chief, by days of history. At day ${last.checkpoint}: ${fix1(last.fcfs.avg_ttf_h)} hours against ${fix1(last.chief.avg_ttf_h)}.`}
              rows={rp.map((r) => ({ key: String(r.checkpoint), label: `Day ${r.checkpoint}`, a: r.fcfs.avg_ttf_h, b: r.chief.avg_ttf_h }))} />
          </figure>
          <figure>
            <figcaption className="ln-fig-t">Hotspots missed, of {last.chief.hotspots}</figcaption>
            <Dumbbell unit="missed" fmt={(v) => String(Math.round(v))} label={`Hotspots missed, first come first served against the chief. At day ${last.checkpoint}: ${last.fcfs.hotspots_missed} against ${last.chief.hotspots_missed}, of ${last.chief.hotspots}.`}
              rows={rp.map((r) => ({ key: String(r.checkpoint), label: `Day ${r.checkpoint}`, a: r.fcfs.hotspots_missed, b: r.chief.hotspots_missed }))} />
          </figure>
        </div>
        <p className="ln-legend"><span><i className="ln-key a" />First come, first served</span><span><i className="ln-key b" />The chief, on its agents’ forecasts</span></p>
        {!bare && <><p className="ln-foot">Same {last.chief.crews} crews, same simulated issues, {last.test.days} test days from {dayMonth(last.test.from)}. Placing crews ahead already gives {fix1(first.chief.avg_ttf_h)} h with the day-{first.checkpoint} models; what they learned by day {last.checkpoint} takes it to {fix1(last.chief.avg_ttf_h)} h.</p>
        <NumbersTable caption="The chief's replay" head={['Days of history', 'Chief: hours to fix', 'First come: hours', 'Chief: missed', 'First come: missed', 'Hotspots']}
          rows={rp.map((r) => [r.checkpoint, fix1(r.chief.avg_ttf_h), fix1(r.fcfs.avg_ttf_h), r.chief.hotspots_missed, r.fcfs.hotspots_missed, r.chief.hotspots])} /></>}
      </div>
    </Plate>
  )
}
