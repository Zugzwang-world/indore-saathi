// B7 City Ops: the browser's client for /api/ops/* and /api/crew/* (contract/README.md, City Ops). Owned by the B7
// lead. Like lib/api.ts, every call falls back to a small local simulation of the fixtures when the route is missing
// (plain `vite`, or a preview without the API lanes yet) or the page carries ?mock=1, so the UI lanes can build first.
import type {
  AgentConfig, AgentId, AgentsFile, CrewTurnResponse, Lang, OpsActRequest, OpsActResponse, OpsEvent, OpsMessage,
  OpsStateResponse, Task,
} from '../../shared/types'
import { fixtureOpsState } from '../../shared/opsFixtures'
import agentsJson from '../../content/agents.json'
import { fetchJSON, forceMock, Missing, readNdjson, withFallback, type Source } from './api'

export const AGENTS_FILE = agentsJson as unknown as AgentsFile
export const AGENTS: AgentConfig[] = AGENTS_FILE.agents
export const AGENT_BY_ID = new Map<AgentId, AgentConfig>(AGENTS.map((a) => [a.id, a]))
export const CHIEF = AGENTS_FILE.chief
export const agentName = (id: AgentId, lang: Lang = 'en') => {
  const a = AGENT_BY_ID.get(id)
  return a ? (lang === 'hi' ? a.name_hi : a.name_en) : id
}
/** The crew's two sample photos (Data lane, fal; each labelled "sample photo" where shown). */
export const SAMPLE_PHOTOS = { cleared: '/samples/crew-cleared.jpg', overflowing: '/samples/crew-overflowing.jpg' } as const
export type Sample = keyof typeof SAMPLE_PHOTOS

const q = encodeURIComponent
const live: Record<string, boolean> = {}

// ---- A tiny local simulation of the server, for fixture mode only ----

let sim: OpsStateResponse | null = null
/** Fixture mode only: forget the simulated City Ops (the tour's Start over calls it). */
export function resetOpsSim() { sim = null }
const simState = (room: string): OpsStateResponse => (sim ??= structuredClone({ ...fixtureOpsState, room }))
let seq = 0
const simId = (p: string) => `${p}_sim${(seq++).toString(36).padStart(5, '0')}`
const simMsg = (m: Omit<OpsMessage, 'id' | 'at'>): OpsMessage => ({ id: simId('m'), at: new Date().toISOString(), ...m })
function simPost(s: OpsStateResponse, m: OpsMessage) {
  if (m.channel === 'group') s.group.push(m)
  else (s.chats[m.channel] ??= []).push(m)
  s.updated_at = m.at
}
function simAct(req: OpsActRequest): OpsActResponse {
  const s = simState(req.room)
  const out: OpsMessage[] = []
  const post = (m: Omit<OpsMessage, 'id' | 'at'>) => { const x = simMsg(m); simPost(s, x); out.push(x) }
  const prop = s.proposals.find((p) => p.id === req.proposal_id) ?? s.proposals[0]
  const tasks = s.tasks.filter((t) => prop?.task_ids.includes(t.id))
  if (req.action === 'edit') {
    const t = s.tasks.find((x) => x.id === req.task_id)
    if (t && req.crew_size) {
      t.notes.push({ at: new Date().toISOString(), text: `Crew size ${t.crew_size} → ${req.crew_size} by the official` })
      t.crew_size = req.crew_size
      t.edited_by_official = req.crew_size !== t.counted_size
      t.what_en = t.what_en.replace(/^\d+/, String(req.crew_size))
    }
  } else if (req.action === 'reorder' && req.order) {
    req.order.forEach((id, i) => { const t = s.tasks.find((x) => x.id === id); if (t) t.order = i + 1 })
  } else if (prop) {
    const now = new Date().toISOString()
    prop.status = req.action === 'approve' ? 'approved' : 'dispatched'
    for (const t of [...tasks].sort((a, b) => a.order - b.order)) {
      if (t.status !== 'proposed' && t.status !== 'approved') continue
      t.status = req.action === 'approve' ? 'approved' : 'dispatched'
      t.approved_at ??= now
      if (req.action === 'dispatch') {
        t.dispatched_at = now
        const a = AGENT_BY_ID.get(t.agent)
        post({ channel: 'group', from: t.agent, type: 'system', text: `${a?.name_en}: on it. ${t.crew_size} ${t.unit_en} to ${t.place_name}${t.from_time ? ` from ${t.from_time}` : ''}.`, task_id: t.id })
        post({ channel: t.agent, from: t.agent, type: 'task', text: `New task: ${t.what_en}.`, task_id: t.id, pin_id: t.pin_id })
      }
    }
  }
  return { messages: out, tasks: s.tasks, proposals: s.proposals }
}
function simCrew(i: CrewInput): CrewTurnResponse {
  const s = simState(i.room)
  const t = s.tasks.find((x) => x.id === i.task_id) ?? s.tasks.find((x) => x.agent === i.agent && ['dispatched', 'acknowledged'].includes(x.status))
  const out: OpsMessage[] = []
  const post = (m: Omit<OpsMessage, 'id' | 'at'>) => { const x = simMsg(m); simPost(s, x); out.push(x) }
  const a = AGENT_BY_ID.get(i.agent)
  const crew = a?.crew[0]?.name ?? 'Crew'
  if (i.text) post({ channel: i.agent, from: 'crew', type: 'text', text: i.text, crew_name: crew })
  if (t && t.status === 'dispatched' && i.action !== 'done') {
    t.status = 'acknowledged'; t.ack_at = new Date().toISOString()
    post({ channel: 'group', from: i.agent, type: 'system', text: `${a?.name_en}: ${crew} acknowledged, on the way to ${t.place_name}.`, task_id: t.id })
  }
  if (t && i.action === 'done') {
    const fixed = i.sample !== 'overflowing'
    const photo_url = i.sample ? SAMPLE_PHOTOS[i.sample] : undefined
    const verdict = fixed
      ? { result: 'fixed' as const, reason: 'The area is clear and the bins are empty.' }
      : { result: 'not_fixed' as const, reason: 'The bins are still overflowing onto the ground.' }
    post({ channel: i.agent, from: 'crew', type: 'photo', text: 'Done', crew_name: crew, photo_url, verdict, task_id: t.id })
    t.verify = { ...verdict, at: new Date().toISOString() }
    if (fixed) {
      t.status = 'closed'; t.done_at = t.closed_at = new Date().toISOString()
      post({ channel: 'group', from: i.agent, type: 'system', text: `${a?.name_en}: done and verified at ${t.place_name}. Citizens are told it is fixed.`, task_id: t.id })
    } else {
      t.status = 'dispatched'
      post({ channel: i.agent, from: i.agent, type: 'text', text: `The photo does not show it fixed: ${verdict.reason} Please finish the job and send a new photo.`, task_id: t.id })
      post({ channel: 'group', from: 'chief', type: 'text', part: 'flag', text: `${a?.name_en}'s photo at ${t.place_name} was not accepted: ${verdict.reason} It is back with the crew.`, task_id: t.id })
    }
  }
  return { messages: out, ...(t ? { task: t } : {}) }
}

// ---- The routes ----

/** GET /api/ops/state: poll every 2 seconds. */
export function getOpsState(room: string): Promise<{ data: OpsStateResponse; source: Source }> {
  return withFallback('ops-state', () => fetchJSON<OpsStateResponse>('ops-state', `/api/ops/state?room=${q(room)}`), () => structuredClone(simState(room)))
}

async function streamOps(route: string, init: RequestInit, onEvent: (e: OpsEvent, source: Source) => void, fixture: () => OpsEvent[]): Promise<Source> {
  if (!forceMock()) {
    try {
      const r = await fetch(route, init)
      const ct = r.headers.get('content-type') ?? ''
      if (r.ok && ct.includes('json')) {
        live[route] = true
        await readNdjson<OpsEvent>(r, (e) => onEvent(e, 'live'))
        return 'live'
      }
      const missing = !ct.includes('json') && (r.ok || r.status === 404 || r.status === 405)
      if (!missing || live[route]) {
        let message = `City Ops answered ${r.status}.`
        if (ct.includes('json')) { try { message = ((await r.json()) as { error?: string }).error ?? message } catch { /* default */ } }
        onEvent({ type: 'error', message }, 'live')
        return 'live'
      }
    } catch (e) {
      if (!(e instanceof Missing) && live[route]) { onEvent({ type: 'error', message: 'City Ops could not be reached.' }, 'live'); return 'live' }
    }
  }
  for (const e of fixture()) onEvent(e, 'fixture')
  return 'fixture'
}

/** POST /api/ops/open: the chief's unasked brief, plan card and lessons (once per room since its reset). */
export function openOps(room: string, lang: Lang, voice: boolean, onEvent: (e: OpsEvent, source: Source) => void): Promise<Source> {
  return streamOps('/api/ops/open', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room, lang, voice }) }, onEvent, () => {
    const s = simState(room)
    return [...s.group.map((message) => ({ type: 'message' as const, message })), { type: 'done' as const, trace: [], total_ms: 0 }]
  })
}

export interface OpsTurnInput { room: string; text?: string; audio?: Blob; audioName?: string; lang?: Lang; voice: boolean }
/** POST /api/ops/turn: the official says or types something to the chief. */
export function opsTurn(i: OpsTurnInput, onEvent: (e: OpsEvent, source: Source) => void): Promise<Source> {
  const fd = new FormData()
  fd.set('room', i.room)
  if (i.text) fd.set('text', i.text)
  if (i.audio) fd.set('audio', i.audio, i.audioName ?? 'voice.webm')
  if (i.lang) fd.set('lang', i.lang)
  if (i.voice) fd.set('voice', '1')
  return streamOps('/api/ops/turn', { method: 'POST', body: fd }, onEvent, () => {
    const s = simState(i.room)
    const said = i.text ?? '(voice note)'
    const events: OpsEvent[] = [{ type: 'message', message: simMsg({ channel: 'group', from: 'official', type: i.audio ? 'voice' : 'text', text: said }) }]
    const m = /(\d+)\s*(sweeper|safai)/i.exec(said)
    const t = s.tasks.find((x) => x.agent === 'sanitation')
    if (m && t) simAct({ room: i.room, action: 'edit', task_id: t.id, crew_size: Number(m[1]) })
    if (/approve|manzoor|मंज़ूर|haan|bhejo/i.test(said)) { simAct({ room: i.room, action: 'approve' }); simAct({ room: i.room, action: 'dispatch' }) }
    events.push({ type: 'message', message: simMsg({ channel: 'group', from: 'chief', type: 'text', text: 'Done. (Fixture mode: the chief answers for real once /api/ops/turn is live.)' }) })
    events.push({ type: 'tasks', tasks: s.tasks, proposals: s.proposals }, { type: 'done', trace: [], total_ms: 0 })
    for (const e of events) if (e.type === 'message') simPost(s, e.message)
    return events
  })
}

/** POST /api/ops/act: Approve, Edit, Dispatch or Reorder by tap (code only). */
export async function opsAct(req: OpsActRequest): Promise<{ data: OpsActResponse; source: Source }> {
  return withFallback('ops-act', () => fetchJSON<OpsActResponse>('ops-act', '/api/ops/act', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req) }), () => simAct(req))
}

export interface CrewInput {
  room: string
  agent: AgentId
  action: 'say' | 'ack' | 'done'
  task_id?: string
  text?: string
  audio?: Blob
  audioName?: string
  /** An uploaded photo (resize to 1280 px first), or one of the two samples. */
  photo?: Blob
  sample?: Sample
  lang?: Lang
}
/** POST /api/crew/turn: the crew replies, acknowledges, or sends Done with a photo (the AI photo check runs on it). */
export async function crewTurn(i: CrewInput): Promise<{ data: CrewTurnResponse; source: Source }> {
  const fd = new FormData()
  fd.set('room', i.room)
  fd.set('agent', i.agent)
  fd.set('action', i.action)
  if (i.task_id) fd.set('task_id', i.task_id)
  if (i.text) fd.set('text', i.text)
  if (i.audio) fd.set('audio', i.audio, i.audioName ?? 'voice.webm')
  if (i.photo) fd.set('photo', i.photo, 'photo.jpg')
  if (i.sample) fd.set('sample', i.sample)
  if (i.lang) fd.set('lang', i.lang)
  return withFallback('crew-turn', () => fetchJSON<CrewTurnResponse>('crew-turn', '/api/crew/turn', { method: 'POST', body: fd }), () => simCrew(i))
}

/** POST /api/crew/auto: the /presenter toggle (labelled simulated). */
export async function setAutoCrew(on: boolean): Promise<Source> {
  const { source } = await withFallback('crew-auto', () => fetchJSON<{ auto_crew: boolean }>('crew-auto', '/api/crew/auto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ on }) }), () => {
    simState('demo').auto_crew = on
    return { auto_crew: on }
  })
  return source
}

/** A task's status colour on the map and on cards. */
export const TASK_TONE: Record<Task['status'], string> = {
  proposed: 'var(--muted)', approved: 'var(--accent2)', dispatched: 'var(--accent)', acknowledged: 'var(--kind-water)',
  done: 'var(--kind-crowd)', verified: 'var(--ok)', closed: 'var(--ok)',
}
export const TASK_WORD: Record<Task['status'], string> = {
  proposed: 'Proposed', approved: 'Approved', dispatched: 'Dispatched', acknowledged: 'Acknowledged', done: 'Done, checking photo', verified: 'Verified', closed: 'Verified and closed',
}
