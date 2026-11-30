// Plate: each agent's scorecard (cards.json): its top-k hotspot hits at every checkpoint (the bars), against its best
// baseline at the last one (B10: both numbers are labelled, the day-90 model against its best baseline, not day 1 against day 90), its error against that baseline (skill), its time-to-fix error, and what its trees lean on
// most (gain). Tap a row for its playbook at day
// 1, 30, 60 and 90 (decisions.json, written once from that checkpoint's card).
import { useState, type CSSProperties } from 'react'
import type { AgentId, ModelCard, WrittenDecision } from '../../../../shared/types'
import { AGENT_BY_ID } from '../../../lib/ops'
import { CARDS, DECISIONS, fix1, lastPoint } from '../../model/files'
import { NumbersTable, Plate } from './Plate'

const FEAT_WORD: Record<string, string> = {
  c1: 'yesterday here', c7: 'last 7 days', c14: 'last 14 days', c28: 'last 28 days', c7_place: 'this place, all day', neigh_c7: 'neighbours',
  hour: 'hour', dow: 'weekday', weekend: 'weekend', festival: 'festival', event: 'events', crowd: 'crowd size', monsoon: 'monsoon', lights_out: 'lights out nearby',
  rain_1d: 'rain yesterday', rain_7d: 'rain this week', backlog: 'open issues', verified_28d: 'verified share',
}

function Bars({ card }: { card: ModelCard }) {
  const vals = card.curve.map((p) => p.model.hits)
  const hi = Math.max(1, ...vals, ...card.curve.map((p) => Math.max(...Object.values(p.baselines).map((b) => b.hits))))
  const lo = 0
  const w = 108
  const h = 34
  const bw = 12
  const gap = (w - bw * vals.length) / (vals.length - 1)
  const y0 = (hi / (hi - lo)) * h
  return (
    <svg className="ln-bars" viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      <line className="ln-zero" x1={0} x2={w} y1={y0} y2={y0} />
      {vals.map((v, i) => {
        const y = v >= 0 ? y0 - (v / (hi - lo)) * h : y0
        const bh = Math.max(1, (Math.abs(v) / (hi - lo)) * h)
        return <rect key={i} className={i === vals.length - 1 ? 'last' : ''} x={i * (bw + gap)} y={y} width={bw} height={bh} rx={2} style={{ '--d': `${0.1 + i * 0.08}s` } as CSSProperties}><title>{`Day ${card.curve[i].checkpoint}: ${v} of ${card.curve[i].model.of}`}</title></rect>
      })}
    </svg>
  )
}

function Playbook({ agent }: { agent: AgentId }) {
  const books = DECISIONS.playbooks.filter((p) => p.agent === agent).sort((a, b) => a.checkpoint - b.checkpoint)
  const [at, setAt] = useState<WrittenDecision | undefined>(books[books.length - 1])
  if (!books.length || !at) return null
  return (
    <div className="ln-book">
      <div className="ln-book-tabs" role="tablist" aria-label="Playbook by days of history">
        {books.map((b) => (
          <button key={b.id} type="button" role="tab" aria-selected={b.id === at.id} className={b.id === at.id ? 'on' : ''} onClick={() => setAt(b)}>Day {b.checkpoint}</button>
        ))}
      </div>
      <p>{at.text_en}</p>
    </div>
  )
}

export function ScorecardsPlate() {
  const [open, setOpen] = useState<AgentId | null>(null)
  if (!CARDS.length) return null
  const first = CARDS[0].curve[0]?.checkpoint
  const last = lastPoint(CARDS[0].curve)?.checkpoint
  const TOPK = lastPoint(CARDS[0].curve)?.model.top_k
  return (
    <Plate id="cards" title="Every agent, its own scorecard">
      <div className="ln-sc" role="table" aria-label="Each agent's model card">
        <div className="ln-sc-row ln-sc-head" role="row">
          <span role="columnheader">Agent</span>
          <span role="columnheader">Top-{TOPK} hits, day {first} to {last}</span>
          <span role="columnheader">Deviance vs baseline</span>
          <span role="columnheader">Fix-time error</span>
          <span role="columnheader">Learned most from</span>
        </div>
        {CARDS.map((c) => {
          const a = AGENT_BY_ID.get(c.agent)
          const p = lastPoint(c.curve)
          const bh = Math.max(...Object.values(p.baselines).map((b) => b.hits))
          const isOpen = open === c.agent
          return (
            <div key={c.agent} className={`ln-sc-item${isOpen ? ' open' : ''}`} style={{ '--c': a?.color ?? 'var(--accent)' } as CSSProperties}>
              <button type="button" className="ln-sc-row" role="row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : c.agent)}>
                <span role="cell" className="ln-sc-agent"><i aria-hidden="true" />{a?.name_en ?? c.agent}</span>
                <span role="cell" className="ln-sc-skill">
                  <Bars card={c} />
                  <span className="ln-sc-n"><b>{p.model.hits}</b><small>day-{p.checkpoint} model</small></span>
                  <span className="ln-sc-vs" aria-hidden="true">vs</span>
                  <span className="ln-sc-n base"><b>{bh}</b><small>best baseline</small></span>
                </span>
                <span role="cell" className="ln-sc-hits"><b>{p.model.poisson_dev.toFixed(3)}</b><span> vs {Math.min(...Object.values(p.baselines).map((b) => b.poisson_dev)).toFixed(3)}</span></span>
                <span role="cell" className="ln-sc-ttf"><b>{fix1(p.ttf_mae_h)} h</b><span> vs {fix1(p.ttf_baseline_mae_h)} h</span></span>
                <span role="cell" className="ln-sc-feat">{c.importance.slice(0, 3).map((f) => <em key={f.feature} title={`${f.feature}: ${fix1(f.gain_pct)}% of the gain`}>{FEAT_WORD[f.feature] ?? f.feature}</em>)}</span>
              </button>
              {isOpen && <Playbook agent={c.agent} />}
            </div>
          )
        })}
      </div>
      <p className="ln-foot">Bars: of each test day’s top {TOPK} cells it predicted, how many had a report, at day {first} to {last}. The two numbers: the day-{last} model’s hits, against its best baseline’s hits on the same days. Deviance: its forecast error, lower is better, against its best baseline’s. Tap an agent for its playbook.</p>
      <NumbersTable caption="Each agent's model card at its last checkpoint" head={['Agent', `Top ${TOPK} hits by checkpoint`, 'Best baseline hits', 'Deviance', 'Best baseline deviance', 'Fix-time error (h)', 'Baseline (h)', 'Top feature']}
        rows={CARDS.map((c) => { const p = lastPoint(c.curve); return [AGENT_BY_ID.get(c.agent)?.name_en ?? c.agent, c.curve.map((q) => q.model.hits).join(', ') + ` of ${p.model.of}`, `${Math.max(...Object.values(p.baselines).map((b) => b.hits))}`, p.model.poisson_dev.toFixed(3), Math.min(...Object.values(p.baselines).map((b) => b.poisson_dev)).toFixed(3), fix1(p.ttf_mae_h), fix1(p.ttf_baseline_mae_h), c.importance[0]?.feature ?? ''] })} />
    </Plate>
  )
}
