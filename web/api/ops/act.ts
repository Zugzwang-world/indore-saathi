// POST /api/ops/act (OpsActRequest → OpsActResponse; B7): the tap path, code only, no AI. approve, edit (crew size),
// dispatch (in dispatch order; each agent confirms in the group and its crew chat gets the task card; a task with a
// pin runs the existing assign action), reorder. Then the auto crew, in waitUntil. Writes on room `city` need
// x-reset-key.
import { waitUntil } from '@vercel/functions'
import type { OpsActRequest, OpsActResponse } from '../../shared/types.js'
import { runAutoCrew } from '../../server/crew/auto.js'
import { asLang } from '../../server/ops/http.js'
import { listProposals, listTasks, postMessages } from '../../server/ops/store.js'
import { approve, dispatch, edit, reorder, type ActOut } from '../../server/ops/tasks.js'
import { CITY_READ_ONLY, mayWrite } from '../../server/officials/guard.js'
import { bad, errText, json, preflight, validRoom } from '../../server/util.js'

const ACTIONS = ['approve', 'edit', 'dispatch', 'reorder'] as const
const PROPOSAL_RE = /^pr_[a-z0-9]{4,16}$/
const TASK_RE = /^t_[a-z0-9]{4,16}$/

function parse(b: Record<string, unknown>): { ok: true; req: OpsActRequest } | { ok: false; error: string } {
  if (!ACTIONS.includes(b.action as (typeof ACTIONS)[number])) return { ok: false, error: `action: one of ${ACTIONS.join(', ')}` }
  const req: OpsActRequest = { room: String(b.room ?? ''), action: b.action as OpsActRequest['action'] }
  if (b.proposal_id !== undefined && b.proposal_id !== null && b.proposal_id !== '') {
    if (typeof b.proposal_id !== 'string' || !PROPOSAL_RE.test(b.proposal_id)) return { ok: false, error: 'proposal_id: pr_ followed by letters or digits' }
    req.proposal_id = b.proposal_id
  }
  if (b.task_id !== undefined && b.task_id !== null && b.task_id !== '') {
    if (typeof b.task_id !== 'string' || !TASK_RE.test(b.task_id)) return { ok: false, error: 't_ followed by letters or digits' }
    req.task_id = b.task_id
  }
  if (b.crew_size !== undefined && b.crew_size !== null) {
    if (!Number.isInteger(b.crew_size) || (b.crew_size as number) < 0 || (b.crew_size as number) > 99) return { ok: false, error: 'crew_size: a whole number from 0 to 99' }
    req.crew_size = b.crew_size as number
  }
  if (b.order !== undefined && b.order !== null) {
    if (!Array.isArray(b.order) || b.order.length > 20 || !b.order.every((x) => typeof x === 'string' && x.length <= 20)) return { ok: false, error: 'order: at most 20 task ids' }
    req.order = b.order as string[]
  }
  const lang = asLang(b.lang)
  if (lang) req.lang = lang
  if (req.action === 'edit' && (!req.task_id || req.crew_size === undefined)) return { ok: false, error: 'edit needs task_id and crew_size' }
  if (req.action === 'reorder' && !req.order?.length) return { ok: false, error: 'reorder needs order' }
  return { ok: true, req }
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'POST') return bad('method not allowed: POST a JSON OpsActRequest', 405)
    const raw = await request.text()
    if (raw.length > 4000) return bad('body too large', 413)
    let body: Record<string, unknown>
    try {
      body = JSON.parse(raw)
    } catch {
      return bad('body must be JSON: { room, action, proposal_id?, task_id?, crew_size?, order?, lang? }')
    }
    const p = parse(body ?? {})
    if (!p.ok) return bad(p.error)
    const req = p.req
    if (!validRoom(req.room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!mayWrite(req.room, request)) return bad(CITY_READ_ONLY, 403)
    try {
      let out: ActOut
      if (req.action === 'approve') out = await approve(req.room, req.proposal_id, req.lang)
      else if (req.action === 'edit') out = await edit(req.room, req.task_id, req.crew_size!, req.lang)
      else if (req.action === 'reorder') out = await reorder(req.room, req.proposal_id, req.order!, req.lang)
      else out = await dispatch(req.room, { proposal_id: req.proposal_id, task_id: req.task_id, order: req.order }, req.lang)
      if (!out.ok) return bad(out.error ?? 'could not do that', /no such|no proposal/.test(out.error ?? '') ? 404 : 409)
      if (out.messages.length) await postMessages(req.room, out.messages)
      if (out.dispatched.length) waitUntil(runAutoCrew(req.room, out.dispatched).catch((e) => console.error(`[ops act] auto crew: ${errText(e)}`)))
      const [tasks, proposals] = await Promise.all([listTasks(req.room), listProposals(req.room)])
      const res: OpsActResponse = { messages: out.messages, tasks, proposals }
      return json(res)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
