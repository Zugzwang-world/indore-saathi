// Chapter 5's live panel: City Ops (the chief and the department agents, B7's OpsChat) and the Sanitation crew's chat
// in the sandbox, switched by tabs, with the steps beside them (the tour's checklist) and, at the end, your own chat's
// "Fixed" with the crew's photo and the stall's offer. Loaded only when chapter 5 comes near.
import '../tour/tour.css'
import type { ChatMessage, OpsMessage, OpsStateResponse, Task } from '../../../shared/types'
import { AGENT_BY_ID, TASK_WORD } from '../../lib/ops'
import type { Sample } from '../../lib/ops'
import { OpsChat } from '../ops/OpsChat'
import { CrewChat } from '../crew/CrewChat'
import { OpsSteps, type Step4 } from '../tour/Ops'
import { StallCard } from './Stall'
import { G } from './glyphs'

export type CityView = 'ops' | 'crew'

export default function CityPanel({ room, gen, view, onView, onState, steps, fixed, points, suggest, sheet, open, onClose, task, ops, closed }: {
  room: string
  /** Your pin's Sanitation task, and City Ops' state: once the pin has closed, the crew's phone stays on this task
   *  (a later task, such as the one a chapter 6 decision sends, does not take it over). */
  task?: Task
  ops: OpsStateResponse | null
  closed: boolean
  gen: number
  view: CityView
  onView: (v: CityView) => void
  onState: (s: OpsStateResponse) => void
  steps: Step4[]
  fixed?: ChatMessage
  points?: number
  suggest?: Sample
  /** Phone: City Ops opens as a full-screen sheet; the steps stay on the page. */
  sheet: boolean
  open: boolean
  onClose: () => void
}) {
  const phoneFrame = (
    <div className="s-ops">
      <div className="ops-tabs s-tabs" role="tablist" aria-label="Whose phone">
        <button type="button" role="tab" aria-selected={view === 'ops'} onClick={() => onView('ops')}>City Ops</button>
        <button type="button" role="tab" aria-selected={view === 'crew'} onClick={() => onView('crew')}>Sanitation crew</button>
        {sheet && <button type="button" className="s-tab-close" onClick={onClose} aria-label="Close City Ops and go back to the story">Story</button>}
      </div>
      <div className="phone"><div className="phone-screen">
        <div className="ops-pane" hidden={view !== 'ops'}>
          <OpsChat key={`ops-${gen}`} room={room} lang="en" onState={onState} onOpenCrew={() => onView('crew')} className="tour-opschat" />
        </div>
        <div className="ops-pane" hidden={view !== 'crew'}>
          {closed && task
            ? <CrewSnapshot task={task} ops={ops} />
            : <CrewChat key={`crew-${gen}`} room={room} agent="sanitation" onState={onState} suggest={suggest} />}
        </div>
      </div></div>
    </div>
  )
  return (
    <div className="s-city">
      {sheet ? <div className="s-sheet ops" hidden={!open} role="dialog" aria-modal={open} aria-label="City Ops">{phoneFrame}</div> : phoneFrame}
      <div className="s-city-side">
        <OpsSteps steps={steps} />
        {fixed && <FixedCard m={fixed} />}
        {fixed && <StallCard points={points} compact />}
      </div>
    </div>
  )
}

/** Your own chat's last line from officials: "Fixed", with the crew's photo. */
function FixedCard({ m }: { m: ChatMessage }) {
  return (
    <figure className="s-fixed">
      <p className="s-fixed-head"><G name="fixed" size={20} /><b>In your chat</b></p>
      <div className="s-fixed-bubble">
        {m.image_url && <img src={m.image_url} alt="The crew's photo of the cleared bins" loading="lazy" />}
        <p>{m.text}</p>
      </div>
      <figcaption className="honest-tag">Simulated crew; its photos here are samples</figcaption>
    </figure>
  )
}

/** The Sanitation crew's chat for your pin's task, as it ended: the task, the crew's replies and photos with the
 *  photo check's verdicts. Read-only, built from City Ops' state. */
function CrewSnapshot({ task, ops }: { task: Task; ops: OpsStateResponse | null }) {
  const from = task.dispatched_at ?? task.created_at
  const to = task.closed_at ?? new Date().toISOString()
  const lines: OpsMessage[] = (ops?.chats.sanitation ?? [])
    .filter((m) => m.task_id === task.id || (!m.task_id && m.at >= from && m.at <= to))
    .sort((a, b) => a.at.localeCompare(b.at))
  const agent = AGENT_BY_ID.get('sanitation')
  const crew = (agent?.crew[0]?.name ?? 'Crew').replace(/\s*\(simulated\)\s*$/i, '')
  return (
    <section className="s-snap" aria-label="The Sanitation crew's chat for your pin">
      <header>
        <b>{agent?.name_en ?? 'Sanitation'}</b>
        <span>Crew: {crew}, simulated</span>
      </header>
      <p className="s-snap-task"><span>{task.what_en}</span><span className="s-snap-status">{TASK_WORD[task.status]}</span></p>
      <ol>
        {lines.map((m) => (
          <li key={m.id} className={m.from === 'crew' ? 'crew' : 'agent'}>
            <span className="s-snap-who">{m.from === 'crew' ? `${m.crew_name ?? crew}, simulated` : agent?.name_en ?? 'Sanitation'}</span>
            {m.photo_url && <img src={m.photo_url} alt={m.verdict?.result === 'fixed' ? 'The cleared bins' : 'The bins'} loading="lazy" />}
            {m.text && <p>{m.text}</p>}
            {m.verdict && <p className={`s-snap-verdict ${m.verdict.result === 'fixed' ? 'ok' : 'bad'}`}><G name={m.verdict.result === 'fixed' ? 'check' : 'lock'} size={14} />{m.verdict.result === 'fixed' ? 'Fixed' : 'Not accepted'}: {m.verdict.reason}</p>}
          </li>
        ))}
      </ol>
      <p className="honest-tag">Simulated crew; sample photos</p>
    </section>
  )
}
