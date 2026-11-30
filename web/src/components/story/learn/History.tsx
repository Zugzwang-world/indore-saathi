// Chapter 6's opening scene (B11 R14): the simulated history pours in as reports on a city, then its four counts. Every
// count is eval.json's history; the dots are a picture of it (one dot for many reports), not its real places.
import type { CSSProperties } from 'react'
import { EVAL, int } from '../../model/files'
import { AGENT_BY_ID } from '../../../lib/ops'
import type { AgentId } from '../../../../shared/types'
import { Plate } from './Plate'

const AGENTS: AgentId[] = ['sanitation', 'roads', 'water', 'streetlights', 'traffic', 'event_ops', 'women_safety', 'emergency']

/** A fixed scatter (seeded, so every visit draws the same city), denser in the old city at the centre. */
const DOTS = (() => {
  let s = 7
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  return Array.from({ length: 150 }, (_, i) => {
    const a = r() * Math.PI * 2
    const d = Math.pow(r(), 0.75) * 46
    const k = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
    return { x: k(75 + Math.cos(a) * d * 1.5, 3, 147), y: k(50 + Math.sin(a) * d * 0.95, 3, 97), agent: AGENTS[i % AGENTS.length], t: r() }
  })
})()

export function HistoryPlate() {
  const h = EVAL.history
  return (
    <Plate id="data" beat="c6-data" title="Six months of a city, simulated">
      <div className="ln-hist">
        <svg className="ln-hist-map" viewBox="0 0 150 100" role="img" aria-label={`${int(h.reports)} simulated reports over ${h.days} days at ${h.places} places, drawn as dots.`}>
          {DOTS.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={1.25} className="ln-hist-dot"
              style={{ '--c': AGENT_BY_ID.get(p.agent)?.color ?? 'var(--m)', '--d': `${(p.t * 2.4).toFixed(2)}s` } as CSSProperties} />
          ))}
        </svg>
        <dl className="ln-hist-n">
          <div><dt>simulated days</dt><dd>{h.days}</dd></div>
          <div><dt>reports</dt><dd>{int(h.reports)}</dd></div>
          <div><dt>places in Indore</dt><dd>{h.places}</dd></div>
          <div><dt>agents learning from them</dt><dd>{h.agents}</dd></div>
        </dl>
      </div>
    </Plate>
  )
}
