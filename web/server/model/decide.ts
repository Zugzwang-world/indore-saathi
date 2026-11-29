// B8 MODEL: POST /api/model/decide (DecideRequest → DecideResponse). Approve on a decision card creates its tasks in
// City Ops through the existing ops functions (approve, then dispatch), so the agents post their usual lines, the crew
// chats get the task cards, a task near an open pin of its kind runs the existing assign action, and the auto crew
// (demo and bench rooms only) takes it from there.
//   - B9: every card is a risk card from the model's ranking: a new proposal (`source: 'model'`) with one task
//     (`source: 'model'`, `decision_id`). B8's event card from similar simulated nights is gone with B8's model; the
//     memory's counted plan still comes to City Ops as the chief's plan card.
// Once per decision and room: a second tap answers with what the first made.
import type { DecideResponse, Decision, Lang, OpsMessage, Proposal, Task } from '../../shared/types.js'
import { PLACE_BY_ID } from '../content.js'
import { loadRoom } from '../officials/data.js'
import { listProposals, listTasks, opsId, opsMessage, postMessages, putProposal, putTask } from '../ops/store.js'
import { approve, bilingual, dispatch } from '../ops/tasks.js'
import { insertIfAbsent, deleteKeys } from '../sharedState.js'
import { computeForecast } from './forecast.js'

export type DecideResult = { ok: true; body: DecideResponse; dispatched: Task[] } | { ok: false; status: number; error: string }

const lockKey = (id: string) => `model:decide:${id}`

function taskFrom(room: string, d: Decision, proposalId: string, now: string): Task {
  const listed = PLACE_BY_ID.has(d.place_id)
  const t: Task = {
    id: opsId('t'),
    room,
    agent: d.agent,
    kind: d.kind,
    place_name: d.place_name,
    lat: d.lat,
    lon: d.lon,
    what_en: d.what_en,
    crew_size: d.crew_size,
    counted_size: d.crew_size,
    unit_en: d.unit_en,
    from_time: d.from_time,
    source: 'model',
    decision_id: d.id,
    proposal_id: proposalId,
    order: 1,
    status: 'proposed',
    notes: [{ at: now, text: `From the model (simulated history): ${d.because_en}` }],
    created_at: now,
  }
  if (listed) t.place_id = d.place_id
  if (d.with?.length) t.with = d.with
  if (d.what_hi) t.what_hi = d.what_hi
  if (d.unit_hi) t.unit_hi = d.unit_hi
  return t
}

async function current(room: string, d: Decision, messages: OpsMessage[]): Promise<DecideResponse> {
  const [tasks, proposals] = await Promise.all([listTasks(room), listProposals(room)])
  const mine = tasks.filter((t) => t.decision_id === d.id)
  const decision: Decision = mine.length ? { ...d, status: 'approved', proposal_id: mine[0].proposal_id, task_ids: mine.map((t) => t.id) } : d
  return { decision, tasks, proposals, messages }
}

export async function decide(room: string, decisionId: string, lang: Lang | undefined): Promise<DecideResult> {
  const [d, tasks0] = await Promise.all([loadRoom(room), listTasks(room)])
  const input = { ...d, tasks: tasks0 }
  const f = computeForecast(room, input)
  const dec = f.decisions.find((x) => x.id === decisionId)
  if (!dec) return { ok: false, status: 404, error: "no such decision in this room tonight (read /api/model/forecast first)" }
  if (dec.status === 'approved') return { ok: true, body: await current(room, dec, []), dispatched: [] }
  if (!(await insertIfAbsent(room, lockKey(dec.id), { at: new Date().toISOString() }))) {
    return { ok: true, body: await current(room, dec, []), dispatched: [] }
  }

  try {
    const now = new Date().toISOString()
    const messages: OpsMessage[] = []
    const proposalIds: string[] = []

    {
      const id = opsId('pr')
      const task = taskFrom(room, dec, id, now)
      const prop: Proposal = {
        id, room, source: 'model', title_en: `Tonight's risk: ${dec.what_en}`, title_hi: `आज रात का जोखिम: ${dec.what_hi ?? dec.what_en}`, task_ids: [task.id], status: 'proposed', created_at: now,
      }
      await putTask(room, task)
      await putProposal(room, prop)
      messages.push(opsMessage({
        channel: 'group', from: 'chief', type: 'proposal', part: 'risk', proposal_id: id, decision_ids: [dec.id],
        ...bilingual(lang, (l) => (l === 'hi' ? `${prop.title_hi}\n${dec.because_hi ?? dec.because_en}` : `${prop.title_en}\n${dec.because_en}`)),
      }))
      proposalIds.push(id)
    }

    const dispatched: Task[] = []
    for (const id of proposalIds) {
      const a = await approve(room, id, lang)
      const s = await dispatch(room, { proposal_id: id }, lang)
      messages.push(...a.messages, ...s.messages)
      dispatched.push(...s.dispatched)
    }
    await postMessages(room, messages)
    return { ok: true, body: await current(room, dec, messages), dispatched }
  } catch (e) {
    // Nothing was made, or it failed half way: let the next tap try again.
    await deleteKeys(room, [lockKey(dec.id)]).catch(() => {})
    throw e
  }
}
