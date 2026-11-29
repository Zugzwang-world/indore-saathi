// B9 OPS: chapter 5's right side: the chosen flow's live checklist, ticking in step with the tree (both follow the same
// acts), and its close as the reporter sees it: "Fixed, in your chat" with the crew's checked photo, or, for an
// emergency, the fixed 112 reply. The story's own flow keeps its one-tap "Approve, but send 3", which the chief answers
// out loud.
import type { CSSProperties } from 'react'
import type { ChatMessage, OpsStateResponse } from '../../../../shared/types'
import { AGENT_BY_ID, FLOW_BY_ID, flowChecks, flowTitle } from '../../../lib/ops'
import { derivedTicks, flowTask, startFlow, useFlows } from './flowStore'
import { G } from '../glyphs'

export function FlowSide({ room, ops, ourPinId, fixedMsg, onSayApprove, sayBusy, canSay }: {
  room: string
  ops: OpsStateResponse | null
  ourPinId?: string
  /** Your own chat's "Fixed" (the story polls your thread). */
  fixedMsg?: ChatMessage
  onSayApprove: () => void
  sayBusy: boolean
  /** Your pin's Sanitation card is waiting for the official. */
  canSay: boolean
}) {
  const s = useFlows()
  const id = s.selected
  const f = FLOW_BY_ID.get(id)
  if (!f) return null
  const run = s.runs[id]
  const running = s.running === id
  const task = flowTask(id, ops, ourPinId, run?.task_id)
  // Ticks from this page's runs, and from the room's state (a reload, or a step done by hand).
  const ticks = new Set([...(run?.ticks ?? []), ...(running && !run?.task_id ? [] : derivedTicks(id, task))])
  // The story's own flow speaks of your report only when the room has your pin (else it makes a sample report).
  const mine = id === 'sanitation' && Boolean(ourPinId || run?.fixed?.own)
  const items = flowChecks(f).map((c) => (id !== 'sanitation' || mine ? c
    : c.id === 'report' ? { ...c, en: 'A report comes in' } : c.id === 'fixed' ? { ...c, en: 'Fixed, in the reporter’s chat' } : c))
  const now = running ? items.find((c) => !ticks.has(c.id))?.id : undefined
  const agents = [f.agent, ...(f.with ?? [])]
  const own = id === 'sanitation'
  const fixed = mine && fixedMsg ? { text: fixedMsg.text, image: fixedMsg.image_url, own: true } : run?.fixed
  const doneAll = items.every((c) => ticks.has(c.id))

  return (
    <div className="fs">
      <section className={`fs-list${running ? ' running' : ''}`} aria-label={`${flowTitle(f)}: the steps`} style={{ '--a': AGENT_BY_ID.get(f.agent)?.color } as CSSProperties}>
        <header className="fs-head">
          <span className="fs-agents" aria-hidden="true">
            {agents.map((a) => (
              <span key={a} className="fs-ag" style={{ '--a': AGENT_BY_ID.get(a)?.color } as CSSProperties}>
                <svg viewBox="0 0 16 16" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d={AGENT_BY_ID.get(a)?.icon ?? ''} /></svg>
              </span>
            ))}
          </span>
          <span className="fs-title">
            <b>{flowTitle(f)}</b>
            <span>{agents.map((a) => AGENT_BY_ID.get(a)?.name_en).join(' + ')}{f.full ? '' : ' · short flow'}</span>
          </span>
          {running ? <span className="fs-running" role="status"><i aria-hidden="true" />Running</span> : (
            <button type="button" className={`btn ${doneAll ? 'ghost' : 'primary'} fs-run`} disabled={Boolean(s.running) || (own && sayBusy)} onClick={() => void startFlow(room, id, { voice: own })}>
              <G name={doneAll ? 'loop' : 'spark'} size={16} />{doneAll ? 'Again' : 'Run'}
            </button>
          )}
        </header>
        <ol className="fs-items">
          {items.map((c) => {
            const done = ticks.has(c.id)
            return (
              <li key={c.id} className={done ? 'done' : c.id === now ? 'now' : undefined}>
                <span className="fs-tick" aria-hidden="true">{done && <svg viewBox="0 0 16 16" width={12} height={12} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.5l3.2 3L13 4.5" /></svg>}</span>
                <span className="fs-word">{c.en}</span>
                {c.id === 'approve' && own && !done && canSay && !running && (
                  <button type="button" className="btn primary fs-say" onClick={onSayApprove} disabled={sayBusy}>
                    <G name="mic" size={15} />{sayBusy ? 'Asking the chief…' : '“Approve, but send 3”'}
                  </button>
                )}
              </li>
            )
          })}
        </ol>
        {run?.last && running && <p className="fs-last" aria-live="polite">{run.last}</p>}
        {run?.status === 'error' && run.error && <p className="s-note error" role="alert">{run.error}</p>}
        <p className="honest-tag">Simulated crews and reports; sample photos</p>
      </section>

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
          <figcaption className="honest-tag">Simulated crew; its photo is a sample</figcaption>
        </figure>
      )}
    </div>
  )
}
