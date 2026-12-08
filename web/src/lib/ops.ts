// B7 City Ops: the browser's client for /api/ops/* and /api/crew/* (contract/README.md, City Ops). Owned by the B7
// lead. Like lib/api.ts, every call falls back to a small local simulation of the fixtures when the route is missing
// (plain `vite`, or a preview without the API lanes yet) or the page carries ?mock=1, so the UI lanes can build first.
import type {
  ActivityDetail, ActivityVerb, ActorId, AgentConfig, AgentId, AgentsFile, CrewTurnResponse, FlowId, Kind, Lang, OpsActRequest,
  OpsActResponse, OpsEvent, OpsMessage, OpsStateResponse, Proposal, Task, TraceStep,
} from '../../shared/types'
import { OPS_FILLER_ID } from '../../shared/types'
import { fixtureOpsState } from '../../shared/opsFixtures'
import agentsJson from '../../content/agents.json'
import { FLOW_BY_ID } from '../../server/ops/flowFixtures'
import type { FlowCheckId } from '../../server/ops/flowPlan'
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
const simState = (room: string): OpsStateResponse => (sim ??= story && story.room === room
  ? { room, group: [], chats: {}, tasks: [], proposals: [], auto_crew: false, opened: false, updated_at: new Date().toISOString() }
  : structuredClone({ ...fixtureOpsState, room }))

// ---- B12 CITY: the story's chapter 5 on sample data: a bare room (C2) whose brief and cards are his own cases ----

/** One of the presenter's own reports, as the chief's sample brief and its agents' cards need it. */
export interface StoryCase { pin_id: string; agent: AgentId; with?: AgentId[]; kind: Kind; place_name: string; summary: string; count: number; lat: number; lon: number }
let story: { room: string; cases: () => StoryCase[] } | null = null
/** The story page (CityPanel) only: on sample data its room starts bare, like the live story room, and the chief's
 *  brief (posted when he arrives at chapter 5) is about his own cases, read at that moment. /ops never calls it. */
export function setStorySim(room: string, cases: () => StoryCase[]) {
  if (story?.room !== room) sim = null
  story = { room, cases }
}
/** The agents that propose by themselves on a live turn (the Sanitation card for a verified garbage pin, Women
 *  safety's urgent patrol): on sample data their cards wait the same way. */
const AUTO_PROPOSERS: AgentId[] = ['sanitation', 'women_safety']
function storyOpen(s: OpsStateResponse): OpsMessage[] {
  const cases = story?.cases() ?? []
  const T = AGENTS_FILE.chief.templates as unknown as Record<string, { en: string; hi: string }>
  const fill = (k: string, l: 'en' | 'hi', v: Record<string, string | number>) => Object.entries(v).reduce((t, [a, b]) => t.replaceAll(`{${a}}`, String(b)), T[k]?.[l] ?? '')
  // A case as the brief lists it: his words without their closing stop; in English, when they already name the place,
  // the place is not said twice.
  const item = (c: StoryCase, i: number, l: 'en' | 'hi') => {
    const summary = c.summary.trim().replace(/[\s.!?\u0964]+$/u, '')
    if (l === 'en' && summary.toLowerCase().includes(c.place_name.toLowerCase())) return `${i}. ${summary} (reports: ${c.count}).`
    return fill('brief_item', l, { i, summary, place: c.place_name, count: c.count })
  }
  const brief = (l: 'en' | 'hi') => (cases.length
    ? [fill('brief_head', l, { n: cases.length }), ...cases.map((c, i) => item(c, i + 1, l))].join('\n')
    : fill('brief_none', l, {}))
  const out: OpsMessage[] = [simMsg({ channel: 'group', from: 'chief', type: 'text', part: 'brief', text: brief('en'), text_hi: brief('hi') })]
  for (const c of cases) {
    if (!AUTO_PROPOSERS.includes(c.agent) || s.tasks.some((t) => t.pin_id === c.pin_id && t.agent === c.agent)) continue
    const a = AGENT_BY_ID.get(c.agent)
    const n = c.agent === 'sanitation' ? 3 : 1
    const now = new Date().toISOString()
    const pid = simId('p')
    const t: Task = {
      id: simId('t'), room: s.room, pin_id: c.pin_id, agent: c.agent, ...(c.with?.length ? { with: c.with } : {}), kind: c.kind, place_name: c.place_name,
      lat: c.lat, lon: c.lon, what_en: `${n} ${a?.unit_en ?? 'crew'} to ${c.place_name}`, crew_size: n, unit_en: a?.unit_en ?? 'crew', source: 'auto',
      proposal_id: pid, urgent: c.agent === 'women_safety', order: 1, status: 'proposed', notes: [], created_at: now,
    }
    s.tasks.push(t)
    s.proposals.push({ id: pid, room: s.room, source: 'auto', title_en: `${a?.name_en ?? c.agent}: ${t.what_en}`, task_ids: [t.id], status: 'proposed', urgent: t.urgent, created_at: now })
    out.push(simMsg({ channel: 'group', from: c.agent, type: 'proposal', proposal_id: pid, task_id: t.id, pin_id: c.pin_id, text: `${a?.name_en}: proposed ${t.what_en}.` }))
  }
  s.opened = true
  return out
}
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
    if (story?.room === room) {
      const fresh = s.opened ? [] : storyOpen(s)
      for (const m of fresh) simPost(s, m)
      return [...fresh.map((message) => ({ type: 'message' as const, message })), { type: 'tasks' as const, tasks: s.tasks, proposals: s.proposals }, { type: 'done' as const, trace: [], total_ms: 0 }]
    }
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
  // B10: the server answers a spoken turn with the chief's filler at once; fetch it beside the turn so it plays at once.
  if (i.voice && !forceMock()) void fetch(fillerUrl(i.lang, i.text)).catch(() => {})
  // B10: the chief's reply can come as two clips (the first sentence, then `<id>#2`, the rest). Callers play each audio
  // event at once (the story stops anything playing first), so the second is handed on only when the first has about
  // finished: its length is read from the MP3's size (64 kbps, web/content/voice.json).
  let firstEnds = 0
  // B10 (the API review): a newer turn makes this one's late second clip stale, so it can't cut into the newer audio.
  const gen = ++opsTurnGen
  // B10: when the warm-up has said the voice is available, the filler starts at the tap, and the server's copy is dropped.
  const localFiller = Boolean(i.voice && !forceMock() && Date.now() - voiceOkAt < VOICE_OK_MS)
  if (localFiller) onEvent({ type: 'audio', message_id: OPS_FILLER_ID, audio_url: fillerUrl(i.lang, i.text), ms: 0 }, 'live')
  const relay = (e: OpsEvent, source: Source) => {
    if (localFiller && e.type === 'audio' && e.message_id === OPS_FILLER_ID) return
    if (e.type === 'audio' && e.message_id.endsWith('#2')) {
      setTimeout(() => { if (gen === opsTurnGen) onEvent(e, source) }, Math.max(0, firstEnds - Date.now()))
      return
    }
    if (e.type === 'audio' && e.message_id !== OPS_FILLER_ID && e.audio_url.startsWith('data:')) {
      const bytes = ((e.audio_url.length - e.audio_url.indexOf(',') - 1) * 3) / 4
      firstEnds = Date.now() + (bytes * 8) / 64 + 700 // a phone can start playback late; a short pause beats a cut word
    }
    onEvent(e, source)
  }
  return streamOps('/api/ops/turn', { method: 'POST', body: fd }, relay, () => {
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

/** B10: warm City Ops before the official's first tap (the story calls it as chapter 5 nears): GET /api/ops/turn and
 *  GET /api/ops/flow wake the functions and their spend cache (no paid call, no write), and the chief's English filler
 *  lands in the browser's cache so it plays at once. Fire and forget; never on fixtures. */
let warmed = 0
/** When the warm-up last said the chief's voice is available (not at the ElevenLabs cap): the filler can then start at
 *  the tap itself, before the turn reaches the server. Trusted for two minutes (the API review: a long-stale "yes" could
 *  play the filler after the voice reached its cap); after that the server sends the filler itself, at about 1.4 s. */
let voiceOkAt = 0
const VOICE_OK_MS = 120_000
let opsTurnGen = 0
export function warmOps(): void {
  if (forceMock() || Date.now() - warmed < 60_000) return
  warmed = Date.now()
  void fetch('/api/ops/turn').then((r) => r.json()).then((j: { voice?: unknown }) => { voiceOkAt = j?.voice === true ? Date.now() : 0 }).catch(() => {})
  for (const u of ['/api/ops/flow', '/audio/fillers/chief-en.mp3']) void fetch(u).catch(() => {})
}
const fillerUrl = (lang?: Lang, text?: string) =>
  `/audio/fillers/chief-${text ? (/[ऀ-ॿ]/.test(text) ? 'hi' : 'en') : lang === 'hi' || lang === 'hinglish' ? lang : 'en'}.mp3`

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

// ---- B9 OPS: chapter 5's flows (POST /api/ops/flow), the activity they make, and the push to every open phone ----

export { FLOWS, FLOW_BY_ID, flowTitle } from '../../server/ops/flowFixtures'
export { flowChecks, STORY_CREW, type FlowCheck, type FlowCheckId } from '../../server/ops/flowPlan'

/** POST /api/ops/flow: run one flow in the room. NDJSON OpsEvents; each act is a `step` with step 'flow'. Sample data
 *  (plain vite, ?mock=1) runs a small local version of the same acts. */
export async function runFlowStream(i: { room: string; flow: FlowId; lang?: Lang; voice?: boolean }, onEvent: (e: OpsEvent, source: Source) => void): Promise<Source> {
  const source = await streamOps('/api/ops/flow', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(i) }, onEvent, () => [])
  if (source === 'fixture') await simFlow(i.room, i.flow, (e) => onEvent(e, 'fixture'))
  return source
}

/** One act as the activity bus carries it, plus the flow's own extras (the checklist item, the reply's words, a photo). */
export type FlowAct = Omit<ActivityDetail, 'id' | 'at'> & { check?: FlowCheckId; text?: string; image?: string; own?: boolean }
/** A flow `step`'s detail as an act (null for any other step). */
export function activityOfStep(step: TraceStep): FlowAct | null {
  const d = step.detail
  if (step.step !== 'flow' || !d || typeof d.actor !== 'string' || typeof d.verb !== 'string') return null
  const to = typeof d.to === 'string' && d.to ? (d.to.split(',') as ActorId[]) : undefined
  const actor = d.actor
  const agent = AGENT_BY_ID.has(actor as AgentId) ? (actor as AgentId) : actor.startsWith('crew:') ? (actor.split(':')[1] as AgentId) : undefined
  return {
    actor: actor as ActorId, verb: d.verb as ActivityVerb, label: String(d.label ?? ''), ...(to ? { to } : {}),
    ...(agent ? { agent } : {}), ...(typeof d.flow === 'string' ? { flow: d.flow as FlowId } : {}),
    ...(typeof d.task_id === 'string' ? { task_id: d.task_id } : {}), ...(typeof d.pin_id === 'string' ? { pin_id: d.pin_id } : {}),
    ...(typeof d.check === 'string' ? { check: d.check as FlowCheckId } : {}),
    ...(typeof d.text === 'string' ? { text: d.text } : {}), ...(typeof d.image === 'string' ? { image: d.image } : {}),
    ...(d.own === true ? { own: true } : {}),
  }
}

const plainCrew = (n?: string) => (n ?? '').replace(/\s*\(simulated\)\s*$/i, '').trim()
const crewNo = (agent: AgentId, name?: string): 1 | 2 | 3 => {
  const i = (AGENT_BY_ID.get(agent)?.crew ?? []).findIndex((c) => plainCrew(c.name) === plainCrew(name))
  return (i >= 0 && i < 3 ? i + 1 : 1) as 1 | 2 | 3
}
/** What a City Ops message shows happening, for the tree (the ops poll's diff: changes no flow stream carried). */
export function activityOfMessage(m: OpsMessage, tasks: Task[] = []): Omit<ActivityDetail, 'id' | 'at'> | null {
  const task = m.task_id ? tasks.find((t) => t.id === m.task_id) : undefined
  const ofTask: ActorId[] = task ? [task.agent, ...(task.with ?? [])] : []
  const base = { ...(m.task_id ? { task_id: m.task_id } : {}), ...(m.pin_id ? { pin_id: m.pin_id } : {}) }
  const text = (m.text ?? '').slice(0, 90)
  if (m.channel === 'group') {
    if (m.from === 'official') return null
    if (m.from === 'system') return { actor: 'chief', ...(ofTask.length ? { to: ofTask } : {}), verb: 'approve', label: text, ...base }
    if (m.from === 'chief') {
      if (m.part === 'risk') return { actor: 'model', to: ['chief'], verb: 'forecast', label: 'The model: tonight’s risk', ...base }
      if (m.part === 'lessons') return { actor: 'chief', verb: 'learn', label: 'Lessons from stored reports', ...base }
      if (m.part === 'brief') return { actor: 'chief', verb: 'propose', label: 'The chief’s brief: the most urgent pins', ...base }
      if (m.part === 'flag') return { actor: 'chief', ...(ofTask.length ? { to: ofTask } : {}), verb: 'reject', label: text, ...base }
      return { actor: 'chief', ...(ofTask.length ? { to: ofTask } : {}), verb: 'propose', label: text, ...base }
    }
    if (AGENT_BY_ID.has(m.from as AgentId)) {
      const a = m.from as AgentId
      const verb: ActivityVerb = m.type === 'proposal' ? 'propose' : a === 'emergency' && m.type === 'task' ? 'track'
        : /acknowledged/i.test(text) ? 'ack' : /verified|handled/i.test(text) ? 'verify' : /on it|coordinating/i.test(text) ? 'dispatch' : 'propose'
      return { actor: a, to: verb === 'dispatch' ? [`crew:${a}:1`] : ['chief'], verb, label: text, agent: a, ...base }
    }
    return null
  }
  const a = m.channel
  if (m.from === 'crew') {
    const verb: ActivityVerb = m.type === 'photo' ? (m.verdict?.result === 'fixed' ? 'verify' : m.verdict ? 'reject' : 'photo') : 'ack'
    return { actor: `crew:${a}:${crewNo(a, m.crew_name)}`, to: [a], verb, label: `${plainCrew(m.crew_name) || 'Crew'}: ${text}`, agent: a, ...base }
  }
  if (m.from === a) {
    const verb: ActivityVerb = m.type === 'task' ? 'dispatch' : /verified|handled/i.test(text) ? 'verify' : 'reject'
    return { actor: a, to: [`crew:${a}:1`], verb, label: text, agent: a, ...base }
  }
  return null
}

/** Messages and tasks a flow streamed: every open City Ops phone in the page shows them at once (before its poll). */
export const OPS_PUSH_EVENT = 'saathi:ops-push'
export interface OpsPush { room: string; messages?: OpsMessage[]; tasks?: Task[]; proposals?: Proposal[] }
export function pushOps(p: OpsPush) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent<OpsPush>(OPS_PUSH_EVENT, { detail: p }))
}
export function onOpsPush(fn: (p: OpsPush) => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const h = (e: Event) => fn((e as CustomEvent<OpsPush>).detail)
  window.addEventListener(OPS_PUSH_EVENT, h)
  return () => window.removeEventListener(OPS_PUSH_EVENT, h)
}

// Sample data only: the same acts, paced, on the local simulation (no photo check: the samples' verdicts are fixed).
async function simFlow(room: string, flow: FlowId, emit: (e: OpsEvent) => void) {
  const f = FLOW_BY_ID.get(flow)
  if (!f) return
  const s = simState(room)
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
  const withs = f.with ?? []
  const crewOf = (a: AgentId, n = 1) => AGENT_BY_ID.get(a)?.crew[n - 1]?.name ?? 'Crew'
  const step = async (verb: string, actor: string, to: string[], label: string, check?: FlowCheckId, extra: Record<string, string | boolean> = {}) => {
    emit({ type: 'step', step: { step: 'flow', ms: 0, ok: true, detail: { flow, verb, actor, to: to.join(','), label, ...(check ? { check } : {}), ...extra } } })
    await wait(800)
  }
  const post = (m: Omit<OpsMessage, 'id' | 'at'>) => { const x = simMsg(m); simPost(s, x); emit({ type: 'message', message: x }) }
  const name = (a: AgentId) => agentName(a)
  await step('report', 'citizen', ['saathi'], `“${f.report.text}” (sample report)`, 'report')
  if (f.close === 'tracked') await step('track', 'saathi', ['citizen'], 'Please call 112 now.', 'reply112', { text: 'Please call 112 now.' })
  await step('understand', 'saathi', ['chief'], `Sorted: ${f.report.kind}`)
  await step('route', 'chief', [f.agent, ...withs], `Routed: ${[f.agent, ...withs].map(name).join(' + ')}`, 'route')
  const a = AGENT_BY_ID.get(f.agent)
  // B12 CITY: in the story's sample room the flow acts on his own case's waiting card (as the live flow acts on his pin).
  const own = story?.room === room ? s.tasks.find((x) => x.agent === f.agent && x.source === 'auto' && x.status === 'proposed') : undefined
  const t: Task = own ?? {
    id: simId('t'), room, agent: f.agent, ...(withs.length ? { with: withs } : {}), kind: f.report.kind, place_id: f.place_id, place_name: f.title_en,
    lat: 22.718, lon: 75.855, what_en: `${f.id === 'sanitation' ? 3 : 1} ${a?.unit_en ?? 'crew'} to ${f.title_en}`, crew_size: f.id === 'sanitation' ? 3 : 1,
    unit_en: a?.unit_en ?? 'crew', source: 'pin', order: 1, status: 'proposed', notes: [], created_at: new Date().toISOString(),
  }
  if (!own) s.tasks.push(t)
  emit({ type: 'tasks', tasks: s.tasks, proposals: s.proposals })
  if (f.close !== 'tracked') {
    if (!own) post({ channel: 'group', from: f.agent, type: 'proposal', text: `${name(f.agent)}: proposed ${t.what_en}.`, task_id: t.id })
    await step('propose', f.agent, ['chief'], `${name(f.agent)} proposes: ${t.what_en}`, 'propose')
    await step('approve', 'chief', [f.agent], f.id === 'sanitation' ? 'Approved, but send 3' : 'Approved', 'approve')
  }
  t.status = 'dispatched'; t.dispatched_at = new Date().toISOString()
  const ownProp = own?.proposal_id ? s.proposals.find((p) => p.id === own.proposal_id) : undefined
  if (ownProp) { ownProp.status = 'dispatched'; ownProp.dispatched_at = t.dispatched_at }
  post({ channel: 'group', from: f.agent, type: 'system', text: `${name(f.agent)}: on it. ${t.what_en}.`, task_id: t.id })
  post({ channel: f.agent, from: f.agent, type: 'task', text: `New task: ${t.what_en}.`, task_id: t.id })
  await step('dispatch', f.agent, [`crew:${f.agent}:1`, ...withs.map((w) => `crew:${w}:1`)], `${name(f.agent)} → crew`)
  emit({ type: 'tasks', tasks: s.tasks, proposals: s.proposals })
  let first = true
  for (const l of f.crew_lines) {
    const who = l.agent ?? f.agent
    const n = l.crew ?? 1
    const pk = l.step === 'done' ? l.photo : undefined
    if (pk) {
      const ph = pk === 'rejected' ? f.photos?.rejected : f.photos?.verified ?? f.photos?.after
      await step('photo', `crew:${who}:${n}`, [who], `${plainCrew(crewOf(who, n))}: Done, with a photo (sample)`)
      const verdict = pk === 'rejected' ? { result: 'not_fixed' as const, reason: 'It is not fixed yet in this photo.' } : { result: 'fixed' as const, reason: 'It looks fixed.' }
      post({ channel: who, from: 'crew', type: 'photo', text: `${l.text} (sample photo)`, crew_name: crewOf(who, n), photo_url: ph, verdict, task_id: t.id })
      if (pk === 'rejected') await step('reject', who, [`crew:${who}:${n}`, 'chief'], `Turned down: ${verdict.reason}`, 'reject')
      else {
        t.status = 'closed'; t.closed_at = new Date().toISOString(); t.verify = { ...verdict, at: t.closed_at }
        await step('verify', who, ['chief'], `Verified: ${verdict.reason}`, 'verify')
      }
      emit({ type: 'tasks', tasks: s.tasks, proposals: s.proposals })
      continue
    }
    post({ channel: who, from: 'crew', type: 'text', text: l.text, crew_name: crewOf(who, n), task_id: t.id })
    if (t.status === 'dispatched') t.status = 'acknowledged'
    await step(l.step === 'visit' ? 'visit' : 'ack', `crew:${who}:${n}`, [who], `${plainCrew(crewOf(who, n))}: ${l.text}`, l.step === 'visit' ? 'visit' : first ? 'ack' : undefined)
    if (l.step !== 'visit') first = false
  }
  emit({ type: 'tasks', tasks: s.tasks, proposals: s.proposals })
  if (f.close === 'ack' || f.close === 'tracked') {
    post({ channel: 'group', from: f.agent, type: 'system', text: `${name(f.agent)}: ${f.close_note_en}`, task_id: t.id })
    await step(f.close === 'ack' ? 'close' : 'track', f.agent, ['chief'], f.close === 'ack' ? 'Closed on the crew’s word' : 'Tracked, never “fixed” by us', f.close === 'ack' ? 'closed_ack' : 'tracked')
    emit({ type: 'done', trace: [], total_ms: 0 })
    return
  }
  const ph = f.photos?.verified ?? f.photos?.after
  await step('fixed', 'saathi', ['citizen'], f.id === 'sanitation' ? 'Fixed, in your chat' : 'Fixed, in the reporter’s chat', 'fixed', { text: 'Fixed: verified by photo check', ...(ph ? { image: ph } : {}) })
  emit({ type: 'done', trace: [], total_ms: 0 })
}
