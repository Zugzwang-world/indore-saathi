// Plate: the closing (MODEL-SPEC.md, section 10, item 8). The same design suits any Indian city: Saathi's agents mapped
// onto the national municipal grievance taxonomy, IS 18006 (Part 5/Sec 1):2025 (BIS, Aug 2025; its nine grievance
// functions, clause 5.1.10, read by the lead's scout on 30 Nov 2026; docs/story/LOG.md, decision 6). Only the top-level
// functions are used. The mapping is ours, and the page says "designed for", never "deployed".
import type { CSSProperties } from 'react'
import type { AgentId } from '../../../../shared/types'
import { AGENT_BY_ID } from '../../../lib/ops'
import { Plate } from './Plate'

const FUNCTIONS: { name: string; agents: AgentId[] }[] = [
  { name: 'Civic services', agents: ['sanitation', 'roads', 'water'] },
  { name: 'License and permits', agents: [] },
  { name: 'Certificates', agents: [] },
  { name: 'Taxation', agents: [] },
  { name: 'Right to information', agents: [] },
  { name: 'Abatement of nuisance', agents: ['event_ops'] },
  { name: 'Public convenience and utility services', agents: ['streetlights'] },
  { name: 'Maintenance of stadium, grounds and public buildings', agents: [] },
  { name: 'Municipal office and administration', agents: [] },
]
const HANDED_ON: AgentId[] = ['women_safety', 'traffic', 'emergency']

function Chip({ id, i }: { id: AgentId; i: number }) {
  const a = AGENT_BY_ID.get(id)
  return <span className="ln-chip" style={{ '--c': a?.color ?? 'var(--accent)', '--d': `${0.2 + i * 0.09}s` } as CSSProperties}><i aria-hidden="true" />{a?.name_en ?? id}</span>
}

export function ClosingPlate({ room }: { room: string }) {
  let n = 0
  return (
    <Plate id="close" title="Designed for any Indian city" sim={false}>
      <div className="ln-close">
        <div className="ln-say">
          <p className="ln-say-1">You say it in your words.</p>
          <p className="ln-say-2">Saathi maps it to the city’s own functions.</p>
          <p className="ln-std">The national municipal grievance taxonomy, <b>IS 18006 (Part 5/Sec 1):2025</b> (BIS, 2025), says the same: its functions are the official’s mapping, not the citizen’s menu.</p>
        </div>
        <ol className="ln-funcs" aria-label="The standard's nine grievance functions, and Saathi's agents on them">
          {FUNCTIONS.map((f) => (
            <li key={f.name} className={f.agents.length ? 'lit' : ''}>
              <span className="ln-fn">{f.name}</span>
              {f.agents.length > 0 && <span className="ln-fa">{f.agents.map((a) => <Chip key={a} id={a} i={n++} />)}</span>}
            </li>
          ))}
          <li className="lit beyond">
            <span className="ln-fn">Handed on: police and 112</span>
            <span className="ln-fa">{HANDED_ON.map((a) => <Chip key={a} id={a} i={n++} />)}</span>
          </li>
        </ol>
      </div>
      <div className="ln-end">
        <p className="ln-end-1">Built for The Rise of New India.</p>
        <p className="ln-end-2">A working prototype: designed for any Indian city, not yet deployed in one.</p>
        <p className="ln-end-links">
          <a className="link" href={`/map${room === 'demo' ? '?room=demo' : ''}`}>The live city map</a>
          <a className="link" href="/memory?view=model">The model view</a>
          <a className="link" href="https://github.com/Zugzwang-world/indore-saathi" target="_blank" rel="noopener">The code</a>
        </p>
        <p className="ln-src">Mapping: ours, to the standard’s nine top-level functions (clause 5.1.10). IS 18006 (Part 5/Sec 1):2025, Bureau of Indian Standards, Aug 2025, read 30 Nov 2026.</p>
      </div>
    </Plate>
  )
}
