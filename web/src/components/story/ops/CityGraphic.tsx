// B9 OPS, B11 CITY: chapter 5's left side: the family tree in motion and, on it, the chosen flow's steps (R13: the
// right-hand checklist is gone). The flow buttons are one row above the City Ops phone (FlowButtons, in CityPanel: R11),
// the chapter's only hands-on controls. One tap runs that agent's flow in the room; the tree, its steps and the phone
// follow it. Loaded with chapter 5 (it brings City Ops' agents file), never with chapter 1.
import type { CSSProperties } from 'react'
import type { FlowId, OpsStateResponse } from '../../../../shared/types'
import { AGENT_BY_ID, FLOWS, flowChecks, flowTitle } from '../../../lib/ops'
import OpsTree from './OpsTree'
import { FlowSteps } from './FlowSide'
import { selectFlow, startFlow, useFlows } from './flowStore'
import './city.css'

export default function CityGraphic({ ops }: { room: string; ops: OpsStateResponse | null; onRun?: (id: FlowId) => void }) {
  return (
    <div className="cg">
      <OpsTree ops={ops} steps={<FlowSteps ops={ops} />} />
    </div>
  )
}

export function FlowButtons({ room, onRun }: { room: string; onRun?: (id: FlowId) => void }) {
  const s = useFlows()
  const run = (id: FlowId) => {
    selectFlow(id)
    if (s.running) return
    if (onRun) onRun(id)
    else void startFlow(room, id, { voice: id === 'sanitation' })
  }
  const full = FLOWS.filter((f) => f.full)
  const short = FLOWS.filter((f) => !f.full)
  const tile = (id: FlowId, big: boolean) => {
    const f = FLOWS.find((x) => x.id === id)!
    const a = AGENT_BY_ID.get(f.agent)
    // A short flow of an agent that already has a full one (Sanitation's second) shows its own title, not the name twice.
    const twin = !big && full.some((x) => x.agent === f.agent)
    const r = s.runs[id]
    const total = flowChecks(f).length
    const n = r?.ticks.length ?? 0
    const state = s.running === id ? 'running' : r?.status === 'done' ? 'done' : r?.status === 'error' ? 'error' : 'idle'
    return (
      <button key={id} type="button" className={`cg-flow ${big ? 'big' : 'small'} ${state}${s.selected === id ? ' sel' : ''}`}
        style={{ '--a': a?.color ?? 'var(--ring)', '--p': `${Math.round((n / total) * 100)}%` } as CSSProperties}
        onClick={() => run(id)}
        aria-pressed={s.selected === id} aria-label={`${a?.name_en ?? f.agent}: ${flowTitle(f)}${state === 'running' ? ', running' : state === 'done' ? ', done' : ''}`}>
        <span className="cg-av" aria-hidden="true">
          <svg viewBox="0 0 16 16" width={big ? 20 : 16} height={big ? 20 : 16} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d={a?.icon ?? ''} /></svg>
          {f.with?.map((w) => (
            <span key={w} className="cg-with" style={{ '--a': AGENT_BY_ID.get(w)?.color } as CSSProperties}>
              <svg viewBox="0 0 16 16" width={11} height={11} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d={AGENT_BY_ID.get(w)?.icon ?? ''} /></svg>
            </span>
          ))}
        </span>
        <span className="cg-words" title={flowTitle(f)}>
          <b>{twin ? flowTitle(f) : !big && f.agent === 'event_ops' ? 'Event ops' : a?.name_en}</b>
          {big && <span>{flowTitle(f)}</span>}
        </span>
        <span className="cg-state" aria-hidden="true">
          {state === 'done' ? <svg viewBox="0 0 16 16" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.5l3.2 3L13 4.5" /></svg>
            : state === 'running' ? <i className="cg-spin" />
              : <svg viewBox="0 0 16 16" width={12} height={12} fill="currentColor"><path d="M4.5 2.8v10.4L13 8z" /></svg>}
        </span>
        <i className="cg-bar" aria-hidden="true" />
      </button>
    )
  }
  return (
    <div className="cg-flows row" role="group" aria-label="Run an agent's flow">
      <p className="cg-flows-h">Run a flow</p>
      <div className="cg-full">{full.map((f) => tile(f.id, true))}</div>
      <div className="cg-short">{short.map((f) => tile(f.id, false))}</div>
    </div>
  )
}
