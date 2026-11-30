// Plate: the architecture, left to right (top to bottom on a phone): the channels, one assistant core (AI steps beside
// code steps, each named with its model and effort), the store, the agents and the model, and the model's way back to
// the chief. The model ids are the ones the code calls (web/server/*); offline steps are marked so.
import type { CSSProperties } from 'react'
import { AGENTS } from '../../../lib/ops'
import { DECISIONS, EVAL } from '../../model/files'
import { G } from '../glyphs'
import { Plate } from './Plate'

/** Who wrote the stored playbooks, read from decisions.json (never typed): Opus 5.5 once it has run, else the template. */
const WRITER = (() => {
  const all = [...DECISIONS.playbooks, DECISIONS.chief.day1, DECISIONS.chief.day90]
  const opus = all.filter((d) => d.model.startsWith('claude-opus-5-5'))
  const efforts = [...new Set(opus.map((d) => d.effort))].join(' and ')
  if (opus.length === all.length) return `Opus 5.5 (effort ${efforts}) wrote the playbooks once`
  if (opus.length === 0) return 'the playbooks are templates from its numbers'
  return `Opus 5.5 wrote ${opus.length} of ${all.length} playbooks once, templates the rest`
})()

const AI = [
  { step: 'Transcribe', model: 'scribe_v3' },
  { step: 'Understand and sort', model: 'claude-sonnet-5-5', effort: 'medium' },
  { step: 'Check the photo', model: 'claude-sonnet-5-5', effort: 'medium' },
  { step: 'Word the reply', model: 'claude-sonnet-5-5', effort: 'low' },
  { step: 'Speak it', model: 'eleven_v4_turbo' },
]
const CODE = ['Scrub personal details', 'Place on the map', 'Merge into one pin', 'Route to agents', 'The parameter card', 'Check every number']

function Link({ i }: { i: number }) {
  return <span className="ln-link" aria-hidden="true" style={{ '--d': `${i * 0.6}s` } as CSSProperties}><i /></span>
}

export function StackPlate() {
  return (
    <Plate id="stack" title="How it is built" sim={false}>
      <div className="ln-stack">
        <div className="ln-col ln-chan">
          <h4>Channels</h4>
          <div className="ln-box"><G name="mic" size={18} /><b>Saathi chat</b><span>voice or text, any phone</span></div>
          <div className="ln-box off"><G name="channels" size={18} /><b>Messaging channels (next)</b><span>thin adapters on the same core; not live yet</span></div>
        </div>
        <Link i={0} />
        <div className="ln-col ln-core">
          <h4>One assistant core</h4>
          <div className="ln-core-split">
            <ul className="ln-ai" aria-label="AI steps">
              {AI.map((s) => <li key={s.step}><b>{s.step}</b><code>{s.model}</code>{s.effort && <em>{s.effort}</em>}</li>)}
            </ul>
            <ul className="ln-code" aria-label="Code steps">
              {CODE.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
          <p className="ln-core-key"><span className="ai" />AI step<span className="code" />code step</p>
        </div>
        <Link i={1} />
        <div className="ln-col ln-store">
          <h4>The store</h4>
          <div className="ln-box"><G name="store" size={18} /><b>Reports and pins</b><span>anonymous; one shared table</span></div>
        </div>
        <Link i={2} />
        <div className="ln-col ln-agents">
          <h4>The agents</h4>
          <div className="ln-box ln-tree">
            <span className="ln-chief"><G name="chief" size={16} />The chief</span>
            <span className="ln-eight">{AGENTS.map((a) => <i key={a.id} title={a.name_en} style={{ '--c': a.color } as CSSProperties} />)}</span>
            <span className="ln-crews">{AGENTS.length} agents, {AGENTS.length * 3} simulated crews</span>
          </div>
        </div>
        <Link i={3} />
        <div className="ln-col ln-mod">
          <h4>The model</h4>
          <div className="ln-box"><G name="chart" size={18} /><b>Gradient-boosted trees</b><span>demand and time to fix for each agent, run live on every request</span></div>
          <div className="ln-box off"><G name="history" size={18} /><b>Trained offline</b><span>LightGBM on {EVAL.history.days} simulated days; {WRITER}</span></div>
        </div>
        <p className="ln-back"><span aria-hidden="true" />Forecasts go back to the chief, who ranks tomorrow’s crews</p>
      </div>
    </Plate>
  )
}
