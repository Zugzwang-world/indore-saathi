// Frame 6 (B12 LEARN): crews go out first. eval.json's replay as a race: the same crews and the same simulated issues,
// sent first come, first served and sent by the chief. Two bars run to their average hours to fix while a clock runs;
// the hotspots each one missed show as dots. One short line keeps the honest split: placing crews ahead gives most of
// the gain from day 1 (a mark on the chief's bar), and the learning adds the rest.
import { EVAL, fix1 } from '../../model/files'
import { CountUp, Frame, useBuild } from './Frame'

export function RaceFrame() {
  const rp = EVAL.replay
  if (!rp.length) return null
  const first = rp[0]
  return (
    <Frame id="race" title="Crews go out first" sim
      line={`Placing crews ahead does most of it from day ${first.checkpoint}; the learning adds the rest.`}>
      <RaceBody />
    </Frame>
  )
}

function RaceBody() {
  const rp = EVAL.replay
  const first = rp[0]
  const last = rp[rp.length - 1]
  const top = last.fcfs.avg_ttf_h * 1.08
  const k = useBuild(2400, { delay: 200, ease: false })
  const clock = k * last.fcfs.avg_ttf_h
  const pct = (h: number) => `${(Math.min(h, clock) / top) * 100}%`
  const lanes = [
    { id: 'fcfs', name: 'First come, first served', h: last.fcfs.avg_ttf_h, missed: last.fcfs.hotspots_missed },
    { id: 'chief', name: 'Sent by the chief', h: last.chief.avg_ttf_h, missed: last.chief.hotspots_missed },
  ]
  return (
    <div className="lf6">
      {/* The large number is the chief's own (the lead, 14:27): first come's hours are its comparison. */}
      <div className="lf6-clock">
        <p><b>{fix1(Math.min(clock, last.chief.avg_ttf_h))}</b><span>hours to fix, with the chief</span></p>
        <p className="lf6-vs">first come, first served: {fix1(Math.min(clock, last.fcfs.avg_ttf_h))} h</p>
      </div>
      {lanes.map((l) => (
        <div key={l.id} className={`lf6-lane ${l.id}`}>
          <p className="lf6-name">{l.name}</p>
          <div className="lf6-track">
            <i className="lf6-bar" style={{ width: pct(l.h) }} />
            {l.id === 'chief' && clock >= first.chief.avg_ttf_h && (
              <span className="lf6-mark" style={{ left: `${(first.chief.avg_ttf_h / top) * 100}%` }}><em>day {first.checkpoint}: {fix1(first.chief.avg_ttf_h)} h</em></span>
            )}
            <b className="lf6-end" style={{ left: pct(l.h), opacity: clock >= l.h ? 1 : 0 }}>{fix1(l.h)} h</b>
            {l.id === 'fcfs' && (
              <span className="lf6-gap" style={{ left: `${(last.chief.avg_ttf_h / top) * 100}%`, width: `${((l.h - last.chief.avg_ttf_h) / top) * 100}%`, opacity: k >= 1 ? 1 : 0 }}>
                <em>the chief: {fix1(l.h - last.chief.avg_ttf_h)} h sooner</em>
              </span>
            )}
          </div>
          <div className="lf6-missed" aria-label={`${l.missed} hotspots missed of ${last.chief.hotspots}`}>
            {Array.from({ length: l.missed }, (_, i) => <i key={i} className={i < Math.round(k * l.missed) ? 'on' : ''} />)}
            <span><CountUp to={l.missed} ms={2400} delay={200} /> hotspots missed</span>
          </div>
        </div>
      ))}
      <p className="lf6-foot">Average hours to fix with the day-{last.checkpoint} models; the same {last.chief.crews} crews, {last.chief.hotspots} hotspots, {last.test.days} test days</p>
    </div>
  )
}
