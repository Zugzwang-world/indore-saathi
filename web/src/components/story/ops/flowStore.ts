// B9 OPS: chapter 5's flow runs, one small store the tree (left), the flow buttons, the phone and the checklist (right)
// all read, so they move together. Running a flow streams POST /api/ops/flow; each act goes onto the activity bus
// (the tree blinks and moves the data), ticks its checklist item, and the messages and tasks are pushed to every open
// City Ops phone at once. The store lives in the browser only, per page load.
import { useSyncExternalStore } from 'react'
import type { AgentId, FlowId, Lang, OpsStateResponse, Task } from '../../../../shared/types'
import { emitActivity } from '../../../lib/activity'
import { enqueue, stopAll, unlockAudio } from '../../../lib/audio'
import { activityOfStep, FLOW_BY_ID, flowChecks, pushOps, runFlowStream, type FlowCheckId } from '../../../lib/ops'
import type { OwnReport } from '../../../lib/story'

export interface FlowRun {
  id: FlowId
  status: 'idle' | 'running' | 'done' | 'error'
  ticks: FlowCheckId[]
  /** The latest act's caption. */
  last?: string
  error?: string
  /** The reporter's chat after the close: the real notice and its photo ("Fixed, in your chat"). */
  fixed?: { text?: string; image?: string; own?: boolean }
  /** Emergency: the fixed reply the citizen got. */
  reply112?: string
  /** The task the run acted on. */
  task_id?: string
  pin_id?: string
}
export interface FlowsState {
  selected: FlowId
  running: FlowId | null
  runs: Partial<Record<FlowId, FlowRun>>
  /** Where the phone should look: the City Ops group, or one agent's chat (with a counter so the same view re-applies). */
  focus: { view: 'group' | AgentId; n: number }
  /** Your own pin in the room (CityPanel sets it), so the steps on the tree follow your report's task. */
  ourPinId?: string
  /** B12: the presenter's own reports (StoryState.mine), so the flows are named for them. */
  mine?: OwnReport[]
  /** B12 (R33): the chat open on the phone: the steps follow that agent's case, else the chosen flow. */
  view: 'group' | AgentId
}

let state: FlowsState = { selected: 'sanitation', running: null, runs: {}, focus: { view: 'group', n: 0 }, view: 'group' }
const subs = new Set<() => void>()
const set = (f: (s: FlowsState) => FlowsState) => { state = f(state); subs.forEach((s) => s()) }
const patchRun = (id: FlowId, p: Partial<FlowRun>) => set((s) => {
  const cur = s.runs[id] ?? { id, status: 'idle' as const, ticks: [] }
  return { ...s, runs: { ...s.runs, [id]: { ...cur, ...p } } }
})
const tick = (id: FlowId, c: FlowCheckId) => set((s) => {
  const cur = s.runs[id] ?? { id, status: 'running' as const, ticks: [] }
  return cur.ticks.includes(c) ? s : { ...s, runs: { ...s.runs, [id]: { ...cur, ticks: [...cur.ticks, c] } } }
})
const focus = (view: 'group' | AgentId) => set((s) => ({ ...s, focus: { view, n: s.focus.n + 1 } }))

export function useFlows(): FlowsState {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb) } }, () => state, () => state)
}
export const flowsNow = () => state
export function setOurPin(id?: string) { set((s) => (s.ourPinId === id ? s : { ...s, ourPinId: id })) }
export function setMine(mine?: OwnReport[]) { set((s) => (s.mine === mine ? s : { ...s, mine })) }
export function setView(view: 'group' | AgentId) { set((s) => (s.view === view ? s : { ...s, view })) }
export function selectFlow(id: FlowId) { set((s) => (s.selected === id ? s : { ...s, selected: id })) }
/** Start over: every run forgotten (the room was reset). */
export function resetFlows() { set((s) => ({ ...s, running: null, runs: {}, selected: 'sanitation' })) }

/** Message ids a flow stream already carried: the ops poll's diff does not show them twice. */
export const flowSeen = new Set<string>()

/** Run one flow in the room, to its end. Resolves with the run as it ended. */
export async function startFlow(room: string, id: FlowId, o: { lang?: Lang; voice?: boolean } = {}): Promise<FlowRun> {
  if (state.running) return state.runs[state.running] ?? { id, status: 'running', ticks: [] }
  const f = FLOW_BY_ID.get(id)
  if (!f) return { id, status: 'error', ticks: [], error: 'No such flow.' }
  unlockAudio()
  set((s) => ({ ...s, selected: id, running: id, runs: { ...s.runs, [id]: { id, status: 'running', ticks: [] } } }))
  focus('group')
  const finisher: AgentId = f.close === 'visit_log' ? f.with?.[0] ?? f.agent : f.agent
  let failed: string | undefined
  try {
    await runFlowStream({ room, flow: id, lang: o.lang, voice: o.voice }, (e) => {
      switch (e.type) {
        case 'step': {
          const a = activityOfStep(e.step)
          if (!a) break
          const { check, text, image, own, ...act } = a
          emitActivity({ ...act, flow: id })
          patchRun(id, { last: a.label, ...(a.task_id ? { task_id: a.task_id } : {}), ...(a.pin_id ? { pin_id: a.pin_id } : {}) })
          if (check) tick(id, check)
          if (check === 'reply112' && text) patchRun(id, { reply112: text })
          if (check === 'fixed') patchRun(id, { fixed: { text, image, own } })
          if (a.verb === 'dispatch') focus(f.agent)
          if (a.verb === 'photo') focus(finisher)
          break
        }
        case 'message':
          flowSeen.add(e.message.id)
          pushOps({ room, messages: [e.message] })
          break
        case 'tasks':
          pushOps({ room, tasks: e.tasks, proposals: e.proposals })
          break
        case 'audio':
          // The official's approve speaks now, over anything still playing.
          stopAll()
          enqueue(e.audio_url)
          break
        case 'error':
          failed = e.message
          break
      }
    })
  } catch (e) {
    failed = e instanceof Error ? e.message : 'The flow could not be reached.'
  }
  set((s) => {
    const cur = s.runs[id] ?? { id, status: 'idle' as const, ticks: [] }
    const ended: FlowRun = { ...cur, status: failed ? 'error' : 'done', ...(failed ? { error: failed } : {}) }
    return { ...s, running: null, runs: { ...s.runs, [id]: ended } }
  })
  return state.runs[id]!
}

// ---- The checklist from the room's state too (a reload, or a step done by hand), not only from this page's runs ----

const AFTER_DISPATCH: Task['status'][] = ['dispatched', 'acknowledged', 'done', 'verified', 'closed']
const AFTER_ACK: Task['status'][] = ['acknowledged', 'done', 'verified', 'closed']

/** The flow's task in the room: your pin's (sanitation), else its agent's latest task at its place made for a pin. */
export function flowTask(id: FlowId, ops: OpsStateResponse | null, ourPinId?: string, runTask?: string): Task | undefined {
  const f = FLOW_BY_ID.get(id)
  if (!f || !ops) return undefined
  if (runTask) { const t = ops.tasks.find((x) => x.id === runTask); if (t) return t }
  const mine = ops.tasks.filter((t) => t.agent === f.agent && t.source !== 'plan' && t.source !== 'model')
  const here = id === 'sanitation' && ourPinId ? mine.filter((t) => t.pin_id === ourPinId) : mine.filter((t) => t.place_id === f.place_id)
  return here.sort((a, b) => b.created_at.localeCompare(a.created_at))[0]
}

export function derivedTicks(id: FlowId, t: Task | undefined): FlowCheckId[] {
  const f = FLOW_BY_ID.get(id)
  if (!f || !t) return []
  const out: FlowCheckId[] = ['report', 'route', 'propose']
  if (f.close === 'tracked') out.push('reply112')
  if (AFTER_DISPATCH.includes(t.status)) out.push('approve')
  if (AFTER_ACK.includes(t.status) || t.ack_at) out.push('ack')
  const notes = t.notes.map((n) => n.text).join('\n')
  if (/Photo rejected|Photo check unsure/.test(notes)) out.push('reject')
  if (/Patrol visit logged/.test(notes)) out.push('visit')
  if (t.status === 'verified' || t.status === 'closed') out.push('verify')
  if (t.status === 'closed') out.push('fixed')
  if (notes.includes(f.close_note_en)) out.push(f.close === 'ack' ? 'closed_ack' : 'tracked')
  const valid = new Set(flowChecks(f).map((c) => c.id))
  return out.filter((c) => valid.has(c))
}
