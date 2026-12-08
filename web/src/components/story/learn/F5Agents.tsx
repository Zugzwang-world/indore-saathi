// Frame 5 (B12 LEARN): eight agents, eight models. Small multiples from cards.json: each agent's busiest spots called
// right grow from day 1 to its last checkpoint, and a grey tick marks its best simple rule at that checkpoint. Where an
// agent ends under its tick, the drawing shows it (and its two numbers say so). Each panel has its own scale.
import type { CSSProperties } from 'react'
import { AGENT_BY_ID } from '../../../lib/ops'
import { CARDS, lastPoint } from '../../model/files'
import { Frame, useBuild } from './Frame'

export function AgentsFrame() {
  if (!CARDS.length) return null
  return (
    <Frame id="agents" title="Eight agents, eight models" line="Each learns its own job; the grey tick is its best simple rule." sim>
      <AgentsBody />
    </Frame>
  )
}

function AgentsBody() {
  const k = useBuild(2400, { delay: 200, ease: false })
  return (
    <div className="lf5">
      {CARDS.map((c, n) => {
        const a = AGENT_BY_ID.get(c.agent)
        const last = lastPoint(c.curve)
        const rule = Math.max(...Object.values(last.baselines).map((b) => b.hits))
        const hi = Math.max(1, rule, ...c.curve.map((p) => p.model.hits)) * 1.12
        const under = last.model.hits < rule
        // Each panel's bars grow one after the other, panels staggered a little.
        const kk = Math.max(0, Math.min(1, (k * 1.35) - n * 0.05))
        return (
          <figure key={c.agent} className={`lf5-p${under ? ' under' : ''}`} style={{ '--c': a?.color } as CSSProperties}
            aria-label={`${a?.name_en ?? c.agent}: ${c.curve.map((p) => `day ${p.checkpoint} ${p.model.hits}`).join(', ')}; best simple rule ${rule}.`}>
            <figcaption>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d={a?.icon ?? ''} /></svg>
              <span>{a?.name_en ?? c.agent}</span>
            </figcaption>
            <div className="lf5-bars">
              {c.curve.map((p, i) => {
                const f = Math.max(0, Math.min(1, kk * c.curve.length - i))
                return <i key={p.checkpoint} className={i === c.curve.length - 1 ? 'last' : ''} style={{ height: `${(p.model.hits / hi) * 100 * f}%` }} title={`Day ${p.checkpoint}: ${p.model.hits}`} />
              })}
              <b className="lf5-tick" style={{ bottom: `${(rule / hi) * 100}%`, opacity: kk >= 1 ? 1 : 0 }} />
            </div>
            <p className="lf5-n" style={{ opacity: kk >= 1 ? 1 : 0 }}><b>{last.model.hits}</b><span>rule {rule}</span></p>
          </figure>
        )
      })}
      <p className="lf5-x">Bars: day {CARDS[0].curve[0].checkpoint} to day {lastPoint(CARDS[0].curve).checkpoint}, busiest spots called right of {lastPoint(CARDS[0].curve).model.of}, each panel to its own scale</p>
    </div>
  )
}
