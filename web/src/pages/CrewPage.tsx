// /crew?team=<agent id>&room= : a field crew's chat with its department agent (B7). On a desktop the phone frame with a
// short note beside it; on a phone the chat fills the screen. Without ?room= it opens the demo room (the city room is
// read-only for writes, so a crew there could not answer). On fixtures (plain vite, or ?mock=1) the sample plan is
// approved and dispatched first, so the task card arrives as it would from City Ops.
import { useEffect, useState, type CSSProperties } from 'react'
import './chat.css'
import './crew.css'
import { AGENT_IDS, type AgentId } from '../../shared/types'
import { AGENT_BY_ID, agentName, getOpsState, opsAct } from '../lib/ops'
import { Link, useLocation, useRoom, withRoom } from '../lib/router'
import { CrewChat } from '../components/crew/CrewChat'
import { Avatar } from '../components/ops/bits'
import { Mark } from '../components/bits'

/** Once per room and crew per page load (StrictMode runs effects twice in development). */
const prepared = new Map<string, Promise<void>>()
async function prepareFixture(room: string, team: AgentId) {
  const { data, source } = await getOpsState(room)
  const has = data.tasks.some((x) => x.agent === team && x.status !== 'proposed' && x.status !== 'approved')
  const prop = data.proposals.find((p) => p.status !== 'dispatched' && data.tasks.some((x) => p.task_ids.includes(x.id) && x.agent === team))
  if (source !== 'fixture' || has || !prop) return
  await opsAct({ room, action: 'approve', proposal_id: prop.id })
  await opsAct({ room, action: 'dispatch', proposal_id: prop.id })
}

export default function CrewPage() {
  const { search } = useLocation()
  const asked = useRoom()
  const room = search.has('room') ? asked : 'demo'
  const t = search.get('team') ?? 'sanitation'
  const team: AgentId = (AGENT_IDS as string[]).includes(t) ? (t as AgentId) : 'sanitation'
  const [ready, setReady] = useState(false)

  // Fixtures only: dispatch the sample plan once, so this crew has its task card.
  useEffect(() => {
    let live = true
    setReady(false)
    const key = `${room}:${team}`
    if (!prepared.has(key)) prepared.set(key, prepareFixture(room, team).catch(() => { /* the chat polls on its own */ }))
    void prepared.get(key)!.then(() => { if (live) setReady(true) })
    return () => { live = false }
  }, [room, team])

  return (
    <div className="chat-page crew-page">
      <aside className="chat-aside crew-aside">
        <Mark size={52} />
        <h1>The crew’s phone</h1>
        <p className="ca-hi" lang="hi">{agentName(team, 'hi')} क्रू</p>
        <p>
          {agentName(team)}’s field crew talks to its department agent here. A task from the chief arrives with its place and a
          map pin. The crew replies by voice or text, and sends Done with a photo.
        </p>
        <p>An AI checks the photo before the pin closes. If it passes, the citizens who reported it are told it is fixed, with that photo.</p>
        <p className="crew-sim">Crew names are simulated.</p>
        <nav className="aside-links" aria-label="Other pages">
          <Link className="link" href={withRoom('/ops', room)}>Open the chief’s chat</Link>
          <Link className="link" href={withRoom('/official', room)}>The officials’ dashboard</Link>
        </nav>
      </aside>
      <div className="phone">
        <div className="phone-screen">
          {ready ? <CrewChat key={`${room}:${team}`} room={room} agent={team} teams={<CrewTeams room={room} team={team} />} /> : <div className="crew-wait"><span className="wait">Opening the crew chat</span></div>}
        </div>
      </div>
    </div>
  )
}

/** B9: every agent's crew, big, in a row that scrolls sideways (as City Ops' agents do); one tap opens that crew's phone. */
function CrewTeams({ room, team }: { room: string; team: AgentId }) {
  return (
    <nav className="oc-agents crew-row" aria-label="Crews" onWheel={(e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY
    }}>
      {AGENT_IDS.map((a) => (
        <Link key={a} href={withRoom('/crew', room, { team: a })} className={`oc-ag${a === team ? ' on' : ''}${AGENT_BY_ID.get(a)?.featured ? '' : ' minor'}`}
          aria-current={a === team ? 'page' : undefined} style={{ '--a': AGENT_BY_ID.get(a)?.color } as CSSProperties}>
          <span className="oc-ag-av"><Avatar who={a} size={52} /></span>
          <span>{agentName(a)}</span>
        </Link>
      ))}
    </nav>
  )
}
