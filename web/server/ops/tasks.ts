// B7 tasks and proposals (contract/README.md, City Ops, Records): the event plan as a proposal with one task per item,
// a task linked in code to the pin it acts on, and the four actions of the tap path (approve, edit, dispatch, reorder),
// code only. The chief's tools call the same functions. Every action returns the messages it makes; the caller posts
// them (the tap path at once, the chief after its own reply) and then starts the auto crew.
import type { AgentId, Kind, Lang, OpsMessage, Pin, Plan, PlanItem, Proposal, Task } from '../../shared/types.js'
import { AGENT_IDS } from '../../shared/types.js'
import { PLACE_BY_ID } from '../content.js'
import { haversineM, MERGE_RULES } from '../merge.js'
import { runAction } from '../officials/actions.js'
import { casModify, listPrefix } from '../sharedState.js'
import { errText } from '../util.js'
import { routePlanItem } from './route.js'
import {
  agentLine, agentOf, chiefLine, getProposal, getTask, lineLang, listProposals, listTasks, modifyProposal, modifyTask, opsId,
  opsMessage, putProposal, putTask,
} from './store.js'
import { fixOne, fromWords, placeName, placePrep, unitFor, unitHi } from './words.js'

const ACTIVE = (p: Pin) => p.status === 'open' || p.status === 'assigned'
const OPEN_TASK = (t: Task) => t.status === 'proposed' || t.status === 'approved'

/** The room's open or assigned pin of this kind within the kind's merge distance of a spot: a citizen's live pin before
 *  a simulated one, then the most reports, then the nearest. */
export function linkPin(pins: Pin[], kind: Kind, lat: number, lon: number): Pin | undefined {
  const rule = MERGE_RULES[kind]
  if (!rule) return undefined
  return pins
    .filter((p) => p.kind === kind && ACTIVE(p))
    .map((p) => ({ p, d: haversineM(lat, lon, p.lat, p.lon) }))
    .filter((x) => x.d <= rule.distance_m)
    .sort((a, b) => Number(a.p.simulated) - Number(b.p.simulated) || b.p.count - a.p.count || a.d - b.d)[0]?.p
}

export async function roomPins(room: string): Promise<Pin[]> {
  return (await listPrefix(room, 'pin:')).map((r) => r.value as Pin)
}

/** The line in one language, and in the other for the UI's switch: { text, text_hi, lang }. */
export function bilingual(lang: Lang | undefined, line: (l: 'en' | 'hi') => string): Pick<OpsMessage, 'text' | 'text_hi' | 'lang'> {
  const l = lineLang(lang)
  const text = l === 'hi' ? line('hi') : fixOne(line('en'))
  return l === 'hi' ? { text, lang: 'hi' } : { text, text_hi: line('hi'), lang: 'en' }
}

// ---- the event plan as a proposal ----

const FROM_SUFFIX = /\s+from\s+\d{1,2}:\d{2}\s*$/

/** A plan item's task wording, in Hindi (English is the item's own text without " from 22:00"). */
function planWhatHi(item: PlanItem, n: number, placeHi: string): string {
  const unit = unitHi(item.unit)
  if (item.kind === 'garbage') return `${placeHi} पर ${n} अतिरिक्त ${unit}`
  if (item.kind === 'safety') return `${placeHi} पर लाइटों की जाँच, और ${n} ${unit}`
  return `${placeHi} पर ${n} ${unit}`
}

/** One task per plan item: the agent by routing, unit and wording from the item, counted_size the item's number, and
 *  the pin linked in code when one is open near the item's place. */
export function tasksFromPlan(room: string, plan: Plan, pins: Pin[], proposalId: string, now: string): Task[] {
  return plan.items.flatMap((item, i): Task[] => {
    const kind = item.kind
    if (!kind) return []
    const place = item.place_id ? PLACE_BY_ID.get(item.place_id) : undefined
    if (!place) return []
    const r = routePlanItem(kind)
    const pin = linkPin(pins, kind, place.lat, place.lon)
    const n = item.official_number ?? item.number
    const what_en = (item.text ?? `${item.number} ${item.unit} ${placePrep(place.id)} ${place.name_en}`).replace(FROM_SUFFIX, '')
    const t: Task = {
      id: opsId('t'),
      room,
      agent: r.primary,
      kind,
      place_id: place.id,
      place_name: place.name_en,
      lat: pin?.lat ?? place.lat,
      lon: pin?.lon ?? place.lon,
      what_en,
      what_hi: planWhatHi(item, n, place.name_hi || place.name_en),
      crew_size: n,
      counted_size: item.number,
      unit_en: item.unit,
      unit_hi: unitHi(item.unit),
      from_time: item.from,
      source: 'plan',
      plan_id: plan.id,
      plan_item: i,
      proposal_id: proposalId,
      order: i + 1,
      status: 'proposed',
      notes: [],
      created_at: now,
    }
    if (r.secondary.length) t.with = r.secondary
    if (pin) t.pin_id = pin.id
    if (item.edited_by_official) t.edited_by_official = true
    return [t]
  })
}

/** The plan's proposal: the one already made for this plan, or a new one with its tasks. */
export async function proposePlan(room: string, plan: Plan, title: { en: string; hi: string }, pins?: Pin[]): Promise<{ proposal: Proposal; tasks: Task[]; created: boolean }> {
  const existing = (await listProposals(room)).find((p) => p.source === 'plan' && p.plan_id === plan.id)
  if (existing) {
    const all = await listTasks(room)
    return { proposal: existing, tasks: all.filter((t) => existing.task_ids.includes(t.id)), created: false }
  }
  const now = new Date().toISOString()
  const id = opsId('pr')
  const tasks = tasksFromPlan(room, plan, pins ?? (await roomPins(room)), id, now)
  const proposal: Proposal = { id, room, source: 'plan', title_en: title.en, title_hi: title.hi, plan_id: plan.id, task_ids: tasks.map((t) => t.id), status: 'proposed', created_at: now }
  await Promise.all(tasks.map((t) => putTask(room, t)))
  await putProposal(room, proposal)
  return { proposal, tasks, created: true }
}

/** A task from a pin (the women's-safety arrival, or the chief's own proposal): `crew_size` of the agent's unit to the
 *  pin's place. */
export function taskForPin(room: string, pin: Pin, agent: AgentId, o: { crew_size: number; with?: AgentId[]; urgent?: boolean; source: Task['source']; proposal_id?: string; order?: number; now?: boolean }): Task {
  const a = agentOf(agent)
  const n = o.crew_size
  const placeEn = placeName(pin.place_id, pin.place_name, 'en')
  const placeHi = placeName(pin.place_id, pin.place_name, 'hi')
  const unit = unitFor(a.unit_en, n)
  const t: Task = {
    id: opsId('t'),
    room,
    pin_id: pin.id,
    agent,
    kind: pin.kind,
    place_name: pin.place_name,
    lat: pin.lat,
    lon: pin.lon,
    what_en: `${n} ${unit} to ${placeEn}${o.now ? ' now' : ''}`,
    what_hi: `${placeHi} पर ${n} ${a.unit_hi}${o.now ? ', अभी' : ''}`,
    crew_size: n,
    counted_size: n,
    unit_en: unit,
    unit_hi: a.unit_hi,
    source: o.source,
    order: o.order ?? 1,
    status: 'proposed',
    notes: [],
    created_at: new Date().toISOString(),
  }
  if (pin.place_id) t.place_id = pin.place_id
  if (o.with?.length) t.with = o.with
  if (o.urgent) t.urgent = true
  if (o.proposal_id) t.proposal_id = o.proposal_id
  return t
}

// ---- the actions (the tap path; the chief's tools call these too) ----

export interface ActOut {
  ok: boolean
  error?: string
  /** Messages to post (group and crew chats), in order. */
  messages: OpsMessage[]
  /** Tasks this action changed, as written. */
  tasks: Task[]
  proposal?: Proposal
  /** Tasks newly dispatched (the auto crew starts on these). */
  dispatched: Task[]
  /** One plain line of what happened, for the chief's tool result and its plain template. */
  summary: string
}
const fail = (error: string): ActOut => ({ ok: false, error, messages: [], tasks: [], dispatched: [], summary: error })

/** The proposal an action means: the one named, else the latest not yet dispatched, else the latest. */
export async function resolveProposal(room: string, id?: string | null): Promise<Proposal | undefined> {
  if (id) return getProposal(room, id)
  const all = await listProposals(room)
  const sorted = [...all].sort((a, b) => b.created_at.localeCompare(a.created_at))
  return sorted.find((p) => p.status !== 'dispatched') ?? sorted[0]
}

/** A proposal's title inside a line: without the heading's closing colon. */
const trimTitle = (t: string) => t.trim().replace(/[:：.।]+$/, '')

export async function approve(room: string, proposalId: string | null | undefined, lang: Lang | undefined): Promise<ActOut> {
  const prop = await resolveProposal(room, proposalId)
  if (!prop) return fail('no proposal to approve in this room')
  const now = new Date().toISOString()
  const p = await modifyProposal(room, prop.id, (cur) => (cur.status === 'proposed' ? { ...cur, status: 'approved', approved_at: now } : null))
  if (!p) return { ok: true, messages: [], tasks: [], proposal: prop, dispatched: [], summary: `"${prop.title_en}" is already ${prop.status}` }
  const changed = (
    await Promise.all(p.task_ids.map((id) => modifyTask(room, id, (t) => (t.status === 'proposed' ? { ...t, status: 'approved', approved_at: now } : null))))
  ).filter((t): t is Task => !!t)
  const msg = opsMessage({
    channel: 'group',
    from: 'system',
    type: 'system',
    proposal_id: p.id,
    ...bilingual(lang, (l) => (l === 'hi' ? `अधिकारी ने स्वीकृति दी: ${trimTitle(p.title_hi ?? p.title_en)}` : `Approved by the official: ${trimTitle(p.title_en)}.`)),
  })
  return { ok: true, messages: [msg], tasks: changed, proposal: p, dispatched: [], summary: `approved "${p.title_en}" (${changed.length} tasks)` }
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** "4 extra sweepers" → "5 extra sweepers": the old count (with its unit when it follows) becomes the new one. */
function recount(s: string, oldN: number, newN: number, unitOld?: string, unitNew?: string): string {
  if (unitOld && unitNew) {
    const re = new RegExp(`(^|\\D)${oldN}(\\s+(?:extra\\s+)?)${esc(unitOld)}\\b`)
    if (re.test(s)) return s.replace(re, `$1${newN}$2${unitNew}`)
  }
  return s.replace(new RegExp(`(^|\\D)${oldN}(?=\\D|$)`), `$1${newN}`)
}

/** The official sets a task's crew size. `counted_size` stays; the plan item gets `edited_by_official`,
 *  `official_number` and `edited_at` (its `number` stays the counted value). */
export async function edit(room: string, taskId: string | null | undefined, crewSize: number, lang: Lang | undefined): Promise<ActOut> {
  if (!taskId) return fail('edit needs task_id')
  if (!Number.isInteger(crewSize) || crewSize < 0 || crewSize > 99) return fail('crew_size: a whole number from 0 to 99')
  const now = new Date().toISOString()
  let before: Task | null = null
  const t = await modifyTask(room, taskId, (cur) => {
    if (cur.status === 'done' || cur.status === 'verified' || cur.status === 'closed') return null
    before = cur
    if (cur.crew_size === crewSize) return null
    const unitNew = unitFor(cur.unit_en, crewSize)
    return {
      ...cur,
      crew_size: crewSize,
      counted_size: cur.counted_size ?? cur.crew_size,
      edited_by_official: crewSize !== (cur.counted_size ?? cur.crew_size),
      unit_en: unitNew,
      what_en: recount(cur.what_en, cur.crew_size, crewSize, cur.unit_en, unitNew),
      ...(cur.what_hi ? { what_hi: recount(cur.what_hi, cur.crew_size, crewSize) } : {}),
      notes: [...cur.notes, { at: now, text: `Crew size ${cur.crew_size} → ${crewSize} by the official` }],
    }
  })
  const b = before as Task | null
  if (!t) {
    if (!b) {
      const exists = await getTask(room, taskId)
      return fail(exists ? `that task is already ${exists.status}` : 'no such task in this room')
    }
    return { ok: true, messages: [], tasks: [], dispatched: [], summary: `${b.what_en} already has crew size ${crewSize}` }
  }
  // B9: a proposal titled after its one task ("Sanitation: 1 sweeper to ...") follows the edit, so its approve line
  // ("Approved by the official: ...") says the number the official chose.
  if (t.proposal_id && b && (b.what_en !== t.what_en || b.what_hi !== t.what_hi)) {
    await modifyProposal(room, t.proposal_id, (p) => {
      const en = b.what_en && p.title_en.includes(b.what_en) ? p.title_en.replace(b.what_en, t.what_en) : p.title_en
      const hi = p.title_hi && b.what_hi && t.what_hi && p.title_hi.includes(b.what_hi) ? p.title_hi.replace(b.what_hi, t.what_hi) : p.title_hi
      return en === p.title_en && hi === p.title_hi ? null : { ...p, title_en: en, ...(hi ? { title_hi: hi } : {}) }
    }).catch((e) => console.error(`[ops] proposal title: ${errText(e)}`))
  }
  // Mirror onto the plan item (only the edited item is written back; `number` stays counted).
  if (t.plan_id && t.plan_item !== undefined) {
    const idx = t.plan_item
    await casModify<Plan>(room, `plan:${t.plan_id}`, (cur) => {
      const it = cur.items?.[idx]
      if (!it) return null
      const items = [...cur.items]
      if (crewSize === it.number) {
        const { edited_by_official: _e, official_number: _o, edited_at: _a, ...rest } = it
        items[idx] = rest
      } else items[idx] = { ...it, edited_by_official: true, official_number: crewSize, edited_at: now }
      return { ...cur, items }
    }).catch((e) => console.error(`[ops] plan mirror: ${errText(e)}`))
  }
  const counted = t.counted_size ?? b?.crew_size
  const msg = opsMessage({
    channel: 'group',
    from: 'system',
    type: 'system',
    task_id: t.id,
    ...(t.pin_id ? { pin_id: t.pin_id } : {}),
    ...bilingual(lang, (l) =>
      l === 'hi'
        ? `अधिकारी ने बदला: ${t.what_hi ?? t.what_en}${t.edited_by_official ? ` (गिनती ${counted})` : ''}`
        : `Edited by the official: ${t.what_en}${t.edited_by_official ? ` (counted ${counted})` : ''}`,
    ),
  })
  return { ok: true, messages: [msg], tasks: [t], dispatched: [], summary: `${t.what_en}: crew size ${b?.crew_size} → ${crewSize}${t.edited_by_official ? `, counted ${counted}` : ''}` }
}

/** Task ids or agent ids (in that order of preference) to task ids of this set. */
function orderIds(tokens: string[], tasks: Task[]): string[] {
  const out: string[] = []
  for (const tok of tokens) {
    const byId = tasks.find((t) => t.id === tok)
    const hits = byId ? [byId] : AGENT_IDS.includes(tok as AgentId) ? tasks.filter((t) => t.agent === tok || t.with?.includes(tok as AgentId)) : []
    for (const h of hits) if (!out.includes(h.id)) out.push(h.id)
  }
  return out
}

/** New dispatch order for a proposal's tasks: the named ones first, in the order given, then the rest as they were. */
export async function reorder(room: string, proposalId: string | null | undefined, tokens: string[], lang: Lang | undefined): Promise<ActOut> {
  const prop = await resolveProposal(room, proposalId)
  if (!prop) return fail('no proposal to reorder in this room')
  const all = (await listTasks(room)).filter((t) => prop.task_ids.includes(t.id)).sort((a, b) => a.order - b.order)
  const first = orderIds(tokens, all)
  if (!first.length) return fail('order: task ids or agent ids of this proposal')
  const ids = [...first, ...all.map((t) => t.id).filter((id) => !first.includes(id))]
  const changed = (
    await Promise.all(ids.map((id, i) => modifyTask(room, id, (t) => (t.order === i + 1 ? null : { ...t, order: i + 1 }))))
  ).filter((t): t is Task => !!t)
  const names = (l: 'en' | 'hi') => ids.map((id) => all.find((t) => t.id === id)!).map((t) => (l === 'hi' ? agentOf(t.agent).name_hi : agentOf(t.agent).name_en)).join(', ')
  const msg = opsMessage({
    channel: 'group',
    from: 'system',
    type: 'system',
    proposal_id: prop.id,
    ...bilingual(lang, (l) => (l === 'hi' ? `भेजने का क्रम: ${names('hi')}` : `Dispatch order: ${names('en')}`)),
  })
  return { ok: true, messages: [msg], tasks: changed, proposal: prop, dispatched: [], summary: `dispatch order: ${names('en')}` }
}

/** Dispatch a proposal's open tasks (or one task) in order. Each agent posts `dispatched` in the group and the task
 *  card in its crew chat; a task with a pin runs the existing assign action with the agent's team, so the reporters
 *  get the existing notice (not when the pin is already assigned or closed, and never for an Emergency task: that
 *  agent only tracks and coordinates). */
export async function dispatch(
  room: string,
  o: { proposal_id?: string | null; task_id?: string | null; order?: string[] | null },
  lang: Lang | undefined,
): Promise<ActOut> {
  const messages: OpsMessage[] = []
  let prop: Proposal | undefined
  let pool: Task[]
  if (o.task_id) {
    const t = await getTask(room, o.task_id)
    if (!t) return fail('no such task in this room')
    pool = [t]
    if (t.proposal_id) prop = await getProposal(room, t.proposal_id)
  } else {
    prop = await resolveProposal(room, o.proposal_id)
    if (!prop) return fail('no proposal to dispatch in this room')
    if (o.order?.length) {
      const r = await reorder(room, prop.id, o.order, lang)
      if (r.ok) messages.push(...r.messages)
    }
    pool = (await listTasks(room)).filter((t) => prop!.task_ids.includes(t.id))
  }
  const todo = pool.filter(OPEN_TASK).sort((a, b) => a.order - b.order)
  if (!todo.length) {
    const st = pool.map((t) => t.status).join(', ')
    return { ok: true, messages, tasks: [], proposal: prop, dispatched: [], summary: `nothing left to dispatch (tasks are ${st || 'none'})` }
  }

  const now = new Date().toISOString()
  const pins = todo.some((t) => !t.pin_id) ? await roomPins(room) : []
  const dispatched: Task[] = []
  for (const t of todo) {
    const link = t.pin_id ? undefined : linkPin(pins, t.kind, t.lat, t.lon)
    const d = await modifyTask(room, t.id, (cur) =>
      OPEN_TASK(cur)
        ? { ...cur, status: 'dispatched', approved_at: cur.approved_at ?? now, dispatched_at: now, ...(link && !cur.pin_id ? { pin_id: link.id, lat: link.lat, lon: link.lon } : {}) }
        : null,
    )
    if (d) dispatched.push(d)
  }
  for (const t of dispatched) {
    const a = agentOf(t.agent)
    const vars = (l: 'en' | 'hi') => ({
      crew_size: t.crew_size,
      unit: l === 'hi' ? (t.unit_hi ?? unitHi(t.unit_en)) : unitFor(t.unit_en, t.crew_size),
      place: placeName(t.place_id, t.place_name, l),
      from: fromWords(t.from_time, l),
      what: l === 'hi' ? (t.what_hi ?? t.what_en) : t.what_en,
    })
    const pinRef = t.pin_id ? { pin_id: t.pin_id } : {}
    messages.push(opsMessage({ channel: 'group', from: t.agent, type: 'system', task_id: t.id, ...pinRef, ...bilingual(lang, (l) => agentLine(a.id, 'dispatched', l, vars(l))) }))
    messages.push(opsMessage({ channel: t.agent, from: t.agent, type: 'task', task_id: t.id, ...pinRef, ...bilingual(lang, (l) => agentLine(a.id, 'crew_task', l, vars(l))) }))
  }
  messages.push(opsMessage({ channel: 'group', from: 'chief', type: 'text', ...bilingual(lang, (l) => chiefLine('dispatched_all', l, { n: dispatched.length })) }))

  if (prop) {
    const all = (await listTasks(room)).filter((t) => prop!.task_ids.includes(t.id))
    const allOut = all.every((t) => !OPEN_TASK(t))
    prop = (await modifyProposal(room, prop.id, (cur) => ({ ...cur, status: allOut ? 'dispatched' : cur.status === 'proposed' ? 'approved' : cur.status, approved_at: cur.approved_at ?? now, ...(allOut ? { dispatched_at: now } : {}) }))) ?? prop
  }

  // The existing assign action (reporters get the existing notice), for pins still open.
  const livePins = new Map((await roomPins(room)).map((p) => [p.id, p]))
  await Promise.all(
    dispatched
      .filter((t) => t.pin_id && t.agent !== 'emergency' && livePins.get(t.pin_id)?.status === 'open')
      .map((t) =>
        runAction({ room, pin_id: t.pin_id!, action: 'assign', team: agentOf(t.agent).team }).then(
          (r) => (r.ok ? undefined : console.error(`[ops] assign ${t.pin_id}: ${r.error}`)),
          (e) => console.error(`[ops] assign ${t.pin_id}: ${errText(e)}`),
        ),
      ),
  )
  const names = dispatched.map((t) => agentOf(t.agent).name_en).join(', ')
  return { ok: true, messages, tasks: dispatched, proposal: prop, dispatched, summary: `dispatched ${dispatched.length} tasks, in this order: ${names}` }
}
