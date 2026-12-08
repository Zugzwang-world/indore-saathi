// B9 OPS, B11 CITY: the chosen flow's steps and its close. The steps (routed, crew proposed, approved, on the way, photo
// turned down, verified, Fixed) now sit on the tree (FlowSteps, under it in CityGraphic), read from the same store as
// the tree's motion, so they can't fall out of step; each step carries its data-beat for the spotlight (spot.tsx).
// The close, as the reporter sees it ("Fixed, in your chat" with the crew's checked photo, or an emergency's fixed 112
// reply), sits beside the City Ops phone (FlowClose, in CityPanel).
import type { ChatMessage, OpsStateResponse } from '../../../../shared/types'
import type { FlowId } from '../../../../shared/types'
import { AGENT_BY_ID, FLOW_BY_ID, FLOWS, flowChecks, flowTitle, type FlowCheckId } from '../../../lib/ops'
import { derivedTicks, flowTask, useFlows } from './flowStore'
import { G } from '../glyphs'

/** The spotlight's beat for each step (B11 contract: c5-*). */
const BEAT: Partial<Record<FlowCheckId, string>> = {
  route: 'c5-routed', propose: 'c5-proposed', approve: 'c5-approved', ack: 'c5-onway', reject: 'c5-rejected', verify: 'c5-verified', fixed: 'c5-fixed',
}

/** The selected flow's steps and which are done, from this page's runs and from the room's state (a reload, a step by hand). */
export function useFlowSteps(ops: OpsStateResponse | null) {
  const s = useFlows()
  // B12 (R33): the steps follow the case in view: the agent's chat open on the phone, else the chosen flow.
  const v = s.view
  const viewFlow: FlowId | undefined = v === 'group' ? undefined
    : s.running && FLOW_BY_ID.get(s.running)?.agent === v ? s.running
      : (FLOWS.find((x) => x.full && x.agent === v) ?? FLOWS.find((x) => x.agent === v) ?? FLOWS.find((x) => x.full && x.with?.includes(v)))?.id
  const id = viewFlow ?? s.selected
  const f = FLOW_BY_ID.get(id)
  if (!f) return null
  const run = s.runs[id]
  const running = s.running === id
  const task = flowTask(id, ops, s.ourPinId, run?.task_id)
  const ticks = new Set([...(run?.ticks ?? []), ...(running && !run?.task_id ? [] : derivedTicks(id, task))])
  // The story's own flow speaks of your report only when the room has your pin (else it makes a sample report).
  const mine = id === 'sanitation' && Boolean(s.ourPinId || run?.fixed?.own)
  const items = flowChecks(f).map((c) => (id !== 'sanitation' || mine ? c
    : c.id === 'report' ? { ...c, en: 'A report comes in' } : c.id === 'fixed' ? { ...c, en: 'Fixed, in the reporter’s chat' } : c))
  const now = running ? items.find((c) => !ticks.has(c.id))?.id : undefined
  return { id, f, run, running, ticks, items, now, mine, agents: [f.agent, ...(f.with ?? [])] }
}

/** The steps on the tree: one pill per step, ticking as the flow runs. */
export function FlowSteps({ ops }: { ops: OpsStateResponse | null }) {
  const st = useFlowSteps(ops)
  if (!st) return null
  const { f, run, running, ticks, items, now, agents } = st
  // B12 (rule 5): the steps as a row of ticks; the step that is happening (else the last done, else the first) says
  // its words at stage size. Every step keeps its words for a screen reader and its data-beat for the spotlight.
  const lastDone = [...items].reverse().find((c) => ticks.has(c.id))?.id
  const cur = now ?? lastDone ?? items[0]?.id
  return (
    <section className={`fst${running ? ' running' : ''}`} aria-label={`${flowTitle(f)}: the steps`}>
      <p className="fst-head">
        <b>{flowTitle(f)}</b>
        {agents.map((a) => (
          <span key={a} className="tag fst-tag">
            <svg viewBox="0 0 16 16" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={AGENT_BY_ID.get(a)?.icon ?? ''} /></svg>
            {AGENT_BY_ID.get(a)?.name_en}
          </span>
        ))}
        {running && <span className="fs-running" role="status"><i aria-hidden="true" />Running</span>}
      </p>
      <ol className="fst-items">
        {items.map((c) => {
          const done = ticks.has(c.id)
          return (
            <li key={c.id} data-beat={BEAT[c.id]} title={c.en} className={`${done ? 'done' : c.id === now ? 'now' : ''}${c.id === cur ? ' cur' : ''}`}>
              <span className="fs-tick" aria-hidden="true">{done && <svg viewBox="0 0 16 16" width={11} height={11} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.5l3.2 3L13 4.5" /></svg>}</span>
              <span className="fst-word">{c.en}</span>
            </li>
          )
        })}
      </ol>
      {run?.status === 'error' && run.error && <p className="s-note error" role="alert">{run.error}</p>}
    </section>
  )
}

/** The close as the reporter sees it, beside the phone; the honest label always in view. */
export function FlowClose({ ops, fixedMsg }: { ops: OpsStateResponse | null; fixedMsg?: ChatMessage }) {
  const st = useFlowSteps(ops)
  if (!st) return null
  const { f, run, mine } = st
  const fixed = mine && fixedMsg ? { text: fixedMsg.text, image: fixedMsg.image_url, own: true } : run?.fixed
  return (
    <div className="fs">
      {f.close === 'tracked' && run?.reply112 && (
        <figure className="fs-chat urgent">
          <p className="fs-chat-head"><G name="phone" size={18} /><b>In the reporter’s chat</b><span>simulated</span></p>
          <div className="fs-bubble">
            <p>{run.reply112}</p>
            <span className="fs-call" aria-hidden="true">Call 112</span>
          </div>
          <figcaption>Fixed text, no AI. The city tracks it; it never says it is fixed.</figcaption>
        </figure>
      )}
      {fixed && (
        <figure className="fs-chat ok">
          <p className="fs-chat-head"><G name="fixed" size={18} /><b>{fixed.own ? 'Fixed, in your chat' : 'Fixed, in the reporter’s chat'}</b>{!fixed.own && <span>simulated</span>}</p>
          <div className="fs-bubble">
            {fixed.image && <img src={fixed.image} alt="The crew's checked photo (a sample photo)" loading="lazy" />}
            <p>{fixed.text ?? 'Fixed: verified by photo check'}</p>
          </div>
        </figure>
      )}
      <p className="honest-tag">Simulated crews and reports; sample photos</p>
    </div>
  )
}
