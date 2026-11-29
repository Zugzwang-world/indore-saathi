// B8 MODEL: POST /api/model/decide (DecideRequest → DecideResponse). Approve on a decision card creates its tasks in
// City Ops through the existing ops functions (approve, then dispatch), so the agents post their usual lines, the crew
// chats get the task cards, a task near an open pin of its kind runs the existing assign action, and the auto crew
// (demo and bench rooms only) takes it from there.
//   - A risk card: a new proposal (`source: 'model'`) with one task (`source: 'model'`, `decision_id`).
//   - The event card: the room's existing plan proposal (the memory's counted plan, as /ops posts it) when there is
//     one, else that same proposal made now, never a second one; its tasks get the `decision_id`; the item similar events
//     add joins it as a model task (or its own model proposal once the plan is already out).
// Once per decision and room: a second tap answers with what the first made.
import type { DecideResponse, Decision, Lang, OpsMessage, Plan, Proposal, Task } from '../../shared/types.js'
import { PLACE_BY_ID } from '../content.js'
import { loadRoom } from '../officials/data.js'
import { routePlanItem } from '../ops/route.js'
import { chiefLine, listProposals, listTasks, modifyProposal, modifyTask, opsId, opsMessage, postMessages, putProposal, putTask } from '../ops/store.js'
import { approve, bilingual, dispatch, proposePlan } from '../ops/tasks.js'
import { fromWords, unitHi } from '../ops/words.js'
import { getState, insertIfAbsent, deleteKeys } from '../sharedState.js'
import { computeForecast, eventPlan } from './forecast.js'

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

    if (dec.source === 'risk') {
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
    } else {
      const ev = eventPlan(room, input, f.tonight.date)
      if (!ev) return { ok: false, status: 409, error: 'this room has no event plan to act on' }
      const { past, next } = ev.plan
      const stored = (await getState(room, `plan:${ev.plan.id}`)) as Plan | undefined
      const plan: Plan = stored ?? { id: ev.plan.id, room, past_event_id: past.id, next_event_id: next.id, counts: [], items: ev.plan.items, wording: '', computed_at: now }
      const title = { en: chiefLine('plan_head', 'en', { event: next.name, past: past.name }), hi: chiefLine('plan_head', 'hi', { event: next.name, past: past.name }) }
      const made = await proposePlan(room, plan, title, d.pins)
      if (made.created && made.tasks.length) {
        // The same plan card /ops posts, so the group shows what is being approved.
        const lines = (l: 'en' | 'hi') => [l === 'hi' ? title.hi : title.en, ...made.tasks.map((t) => `• ${l === 'hi' ? (t.what_hi ?? t.what_en) : t.what_en}${fromWords(t.from_time, l)}`)].join('\n')
        messages.push(opsMessage({ channel: 'group', from: 'chief', type: 'proposal', part: 'plan', proposal_id: made.proposal.id, ...bilingual(lang, lines) }))
      }
      await Promise.all(made.tasks.map((t) => modifyTask(room, t.id, (cur) => (cur.decision_id ? null : { ...cur, decision_id: dec.id }))))
      proposalIds.push(made.proposal.id)

      if (ev.extension) {
        const x = ev.extension
        const place = PLACE_BY_ID.get(x.item.place_id!)!
        const out = made.proposal.status === 'dispatched'
        const propId = out ? opsId('pr') : made.proposal.id
        const r = routePlanItem(x.item.kind!)
        const t: Task = {
          id: opsId('t'), room, agent: x.agent, kind: x.item.kind!, place_id: place.id, place_name: place.name_en, lat: place.lat, lon: place.lon,
          what_en: x.item.text.replace(/\s+from\s+\d{1,2}:\d{2}\s*$/, ''), what_hi: `${place.name_hi || place.name_en} पर ${x.item.number} ${unitHi(x.item.unit)}`,
          crew_size: x.item.number, counted_size: x.item.number, unit_en: x.item.unit, unit_hi: unitHi(x.item.unit), from_time: x.item.from,
          source: 'model', decision_id: dec.id, proposal_id: propId, order: made.tasks.length + 1, status: 'proposed',
          notes: [{ at: now, text: `From similar event nights (simulated history): ${x.item.basis}` }], created_at: now,
        }
        if (x.agent !== r.primary || r.secondary.length) {
          const w = r.secondary.filter((a) => a !== x.agent)
          if (w.length) t.with = w
        }
        await putTask(room, t)
        if (out) {
          await putProposal(room, { id: propId, room, source: 'model', title_en: `From similar events: ${t.what_en}`, title_hi: `मिलते-जुलते आयोजनों से: ${t.what_hi}`, task_ids: [t.id], status: 'proposed', created_at: now })
          proposalIds.push(propId)
        } else {
          await modifyProposal(room, propId, (cur) => (cur.task_ids.includes(t.id) ? null : { ...cur, task_ids: [...cur.task_ids, t.id] }))
        }
        messages.push(opsMessage({
          channel: 'group', from: 'chief', type: 'text', part: 'risk', decision_ids: [dec.id],
          ...bilingual(lang, (l) => (l === 'hi' ? `मिलते-जुलते आयोजनों से जोड़ा गया: ${t.what_hi}${fromWords(t.from_time, 'hi')}` : `Added from similar events: ${t.what_en}${fromWords(t.from_time, 'en')}. ${dec.because_en}`)),
        }))
      }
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
