// B9 OPS: one of chapter 5's flows, run through the real ops engine in the room (contract/README.md, "Chapter 5's
// flows"; POST /api/ops/flow). A report (stored in code from the fixture, or your own pin when the room has it), the
// routing (route.ts), the task (the arrival's urgent card, the verified-report card, or a new proposal), the official's
// approve and the dispatch (tasks.ts, the tap path), the simulated crew's lines and Done photos (the crew turn, with the
// AI photo check on the sample photos through the ledger), and the honest close (FlowClose):
//   photo      the crew's checked photo closes the pin (Sanitation: after one photo is turned down);
//   visit_log  the patrol's logged visit (never a photo of people), then the lit lamp's checked photo closes it;
//   ack        the marshal's (or volunteers') acknowledgement: no photo check, the task ends acknowledged;
//   tracked    the fixed 112 reply, then the Emergency agent tracks it with the control room: never "fixed" by us.
// Each act streams as an OpsEvent `step` (step 'flow') whose detail names who acted, where the data went, the checklist
// item it ticks (flowPlan.ts) and a short caption, so the browser's tree, phone and checklist move in step. The
// messages, tasks and audio stream as on /api/ops/turn. Paced, so a judge can watch it happen.
import type { AgentId, FlowFixture, FlowId, Lang, OpsEvent, OpsMessage, Pin, Proposal, Task, TraceStep } from '../../shared/types.js'
import { runCrewTurn } from '../crew/turn.js'
import { CHECK_EFFORT, CHECK_MODEL } from '../crew/check.js'
import { getMany, getState, deleteKeys, insertIfAbsent, casModify } from '../sharedState.js'
import { readSpendCached, SpendLedger, ZERO_SPEND } from '../spend.js'
import { emergencyReply } from '../text.js'
import { errText } from '../util.js'
import { routeArrival } from './arrive.js'
import { FLOW_BY_ID } from './flowFixtures.js'
import { flowChecks, STORY_CREW, type FlowCheckId } from './flowPlan.js'
import { flowUser, ownPin, roomPinList, storeFlowReport } from './flowReport.js'
import { finalPhoto, flowPhoto } from './flowSamples.js'
import { route } from './route.js'
import {
  agentLine, agentOf, chatKey, listProposals, listTasks, modifyTask, opsId, opsMessage, postMessages, putProposal, putTask,
} from './store.js'
import { approve, bilingual, dispatch, edit, taskForPin } from './tasks.js'
import { speakLine } from './voice.js'
import { kindName, pinPlace, summaryWithoutPlace, unitFor } from './words.js'

export interface FlowInput {
  room: string
  flow: FlowId
  /** The official's language for the agents' lines ('hi' or English). */
  lang?: Lang
  /** Speak the official's approve in the story's own flow ("Approve, but send 3"). */
  voice?: boolean
  t0?: number
}

/** The pause after each act, so the tree, the phone and the checklist can be watched (the photo checks add their own
 *  few seconds). */
const PACE_MS = 900
/** One run of a flow at a time per room; a run that died is taken over after this long. */
const LOCK_MS = 120_000
const lockKey = (flow: FlowId) => `flow:run:${flow}`

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const clip = (s: string, n = 72) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)
const OPEN_TASK: Task['status'][] = ['proposed', 'approved', 'dispatched', 'acknowledged', 'done']

type Detail = Record<string, string | number | boolean | null>
type Actor = 'citizen' | 'saathi' | 'model' | 'chief' | AgentId | `crew:${AgentId}:${1 | 2 | 3}`
const crewOf = (a: AgentId, n: number = 1): Actor => `crew:${a}:${(n >= 1 && n <= 3 ? n : 1) as 1 | 2 | 3}`
const crewNameOf = (a: AgentId, n = 1) => (agentOf(a).crew[n - 1]?.name ?? agentOf(a).crew[0]?.name ?? 'Crew').replace(/\s*\(simulated\)\s*$/i, '')

/** The flow's task on this pin: its agent's latest task made for the pin (never an event plan's or a model decision's
 *  task, which belong to their own proposals), still open, else the latest one at all (a closed one ends the flow). */
async function findTask(room: string, pin: Pin, f: FlowFixture): Promise<Task | undefined> {
  const mine = (await listTasks(room)).filter((t) => t.pin_id === pin.id && t.agent === f.agent && t.source !== 'plan' && t.source !== 'model')
  mine.sort((a, b) => b.created_at.localeCompare(a.created_at))
  return mine.find((t) => OPEN_TASK.includes(t.status)) ?? mine[0]
}

export async function runFlow(i: FlowInput, emit: (e: OpsEvent) => void): Promise<void> {
  const t0 = i.t0 ?? performance.now()
  const trace: TraceStep[] = []
  const since = () => Math.round(performance.now() - t0)
  const done = () => emit({ type: 'done', trace, total_ms: since() })
  const { room } = i
  const f = FLOW_BY_ID.get(i.flow)
  if (!f) {
    emit({ type: 'error', message: `No flow called ${i.flow}.` })
    return done()
  }
  const lang: Lang = i.lang === 'hi' ? 'hi' : 'en'
  const L = lang === 'hi' ? 'hi' : 'en'
  const checks = new Set(flowChecks(f).map((c) => c.id))

  // One run of this flow at a time in a room.
  const now = Date.now()
  if (!(await insertIfAbsent(room, lockKey(f.id), { at: new Date(now).toISOString() }))) {
    const took = await casModify<{ at: string }>(room, lockKey(f.id), (cur) => (now - Date.parse(cur?.at ?? '') > LOCK_MS ? { at: new Date(now).toISOString() } : null))
    if (!took) {
      emit({ type: 'error', message: 'This flow is already running in this room. Watch it finish, then run it again.' })
      return done()
    }
  }

  const emitted = new Set<string>()
  const show = (msgs: OpsMessage[]) => {
    for (const m of msgs) {
      if (emitted.has(m.id)) continue
      emitted.add(m.id)
      emit({ type: 'message', message: m })
    }
  }
  const say = async (msgs: OpsMessage[]) => {
    if (!msgs.length) return
    await postMessages(room, msgs)
    show(msgs)
  }
  /** Messages the engine posted itself (the arrival's card): read back and streamed. */
  const showPosted = async (channels: ('group' | AgentId)[], pinId: string) => {
    const rows = await getMany(room, channels.map((c) => chatKey(c)))
    for (const v of rows.values()) if (Array.isArray(v)) show((v as OpsMessage[]).filter((m) => m.pin_id === pinId && !emitted.has(m.id)))
  }
  const pushTasks = async () => {
    const [tasks, proposals] = await Promise.all([listTasks(room), listProposals(room)])
    emit({ type: 'tasks', tasks, proposals })
  }
  /** One act: who acted, where the data went, the checklist item it ticks, a short caption. Then the pause. */
  const act = async (verb: string, actor: Actor, to: Actor[], label: string, extra: Detail & { check?: FlowCheckId } = {}, pause = PACE_MS) => {
    const { check, ...rest } = extra
    const detail: Detail = { flow: f.id, verb, actor, to: to.join(','), label, ...rest }
    if (check && checks.has(check)) detail.check = check
    const step: TraceStep = { step: 'flow', ms: since(), ok: true, detail }
    trace.push(step)
    emit({ type: 'step', step })
    if (pause) await sleep(pause)
  }
  const crewTurn = async (input: Parameters<typeof runCrewTurn>[0]) => {
    const r = await runCrewTurn(input)
    if (!r.ok) throw new Error(r.error)
    trace.push(...r.body.trace.filter((s) => s.step === 'photo_check' || s.step === 'transcribe'))
    show(r.body.messages)
    return r.body
  }

  const ledger = new SpendLedger(await readSpendCached().catch(() => ZERO_SPEND()))
  const A = (a: AgentId) => (L === 'hi' ? agentOf(a).name_hi : agentOf(a).name_en)
  const withs = (f.with ?? []).filter((w) => w !== f.agent)

  try {
    // ---- 1. the report: your own pin when the room has it, else the fixture's sample report ----
    const pins = await roomPinList(room)
    let pin: Pin | undefined = ownPin(pins, f)
    const own = Boolean(pin)
    if (pin) {
      await act('report', 'citizen', ['saathi'], `Your report: ${clip(summaryWithoutPlace(pin.summary, pin))}`, { check: 'report', pin_id: pin.id, own: true })
    } else {
      const r = await storeFlowReport(room, f, pins)
      pin = r.pin
      await act('report', 'citizen', ['saathi'], `“${clip(f.report.text, 64)}” (sample report)`, { check: 'report', pin_id: pin.id, merged: r.merged, count: pin.count })
    }
    const p = pin

    // ---- the fixed 112 reply, before anything else, with no AI ----
    if (f.close === 'tracked') {
      const reply = emergencyReply(f.report.lang)
      await act('track', 'saathi', ['citizen'], reply, { check: 'reply112', text: reply, tel: 'tel:112', pin_id: p.id })
    }

    // ---- 2. understood (the fixture's kind plus code's keyword signals) and routed (code) ----
    const signals = p.signals ?? []
    const r = route(p.kind, signals)
    await act('understand', 'saathi', ['chief'], `Sorted: ${kindName(p.kind, 'en')}${signals.length ? ` · ${signals.join(', ').replace(/_/g, ' ')}` : ''}`, { pin_id: p.id })
    await act('route', 'chief', [r.primary, ...r.secondary], `Routed: ${[r.primary, ...r.secondary].map((a) => agentOf(a).name_en).join(' + ')}`, { check: 'route', pin_id: p.id })

    // ---- 3. the task: the room's own card for this pin, the arrival's urgent card, or a new proposal ----
    let task = await findTask(room, p, f)
    if (!task && (p.kind === 'emergency' || f.agent === 'women_safety')) {
      await routeArrival(room, p, Promise.resolve(p.summary_hi ?? ''))
      task = await findTask(room, p, f)
      await showPosted(['group'], p.id)
    }
    if (!task) task = await propose(room, p, f, say)
    if (task.status === 'closed' || task.status === 'verified') {
      await act('close', f.agent, ['chief'], `${agentOf(f.agent).name_en}: already done here`, { task_id: task.id })
      await pushTasks()
      return done()
    }
    await pushTasks()

    if (f.close === 'tracked') {
      await act('track', f.agent, ['chief'], `${agentOf(f.agent).name_en}: tracking, the citizen was told to call 112`, { task_id: task.id, pin_id: p.id })
    } else {
      await act('propose', f.agent, ['chief'], `${agentOf(f.agent).name_en} proposes: ${clip(task.what_en, 56)}`, { check: 'propose', task_id: task.id })
    }

    // ---- 4. the official's approve (with the story's one edit) and the dispatch: the tap path, code only ----
    if (task.status === 'proposed' || task.status === 'approved') {
      if (f.id === 'sanitation' && task.crew_size !== STORY_CREW) {
        const e = await edit(room, task.id, STORY_CREW, lang)
        await say(e.messages)
      }
      let approveMsg: OpsMessage | undefined
      if (task.proposal_id) {
        const a = await approve(room, task.proposal_id, lang)
        await say(a.messages)
        approveMsg = a.messages[0]
      }
      const fresh = (await listTasks(room)).find((t) => t.id === task!.id) ?? task
      if (f.close !== 'tracked') {
        const label = f.id === 'sanitation' ? `Approved, but send ${fresh.crew_size}` : 'Approved'
        await act('approve', 'chief', [f.agent], label, { check: 'approve', task_id: task.id }, 0)
        // The story's one-tap "Approve, but send 3" speaks its confirmation (the TTS ledger; never at the cap).
        if (f.id === 'sanitation' && i.voice) {
          const unit = unitFor(fresh.unit_en, fresh.crew_size)
          const line = L === 'hi'
            ? `मंज़ूर। ${A(f.agent)} ${pinPlace(p, 'hi')} पर अभी ${fresh.crew_size} ${fresh.unit_hi ?? unit} भेज रहा है।`
            : `Approved. ${A(f.agent)} is sending ${fresh.crew_size} ${unit} to ${pinPlace(p, 'en')} now.`
          const v = await speakLine(line, ledger)
          trace.push(v.step)
          if (v.audio_url) emit({ type: 'audio', message_id: approveMsg?.id ?? opsId('m'), audio_url: v.audio_url, ms: since() })
        }
        await sleep(PACE_MS)
      }
      const d = await dispatch(room, { task_id: task.id }, lang)
      await say(d.messages)
      // The agents that join the task get its card in their own crew chat too (Streetlights on the dark lane).
      if (withs.length && d.dispatched.length) {
        const t = d.dispatched[0]
        await say(withs.map((w) => opsMessage({
          channel: w, from: w, type: 'task', task_id: t.id, pin_id: p.id,
          ...bilingual(lang, (l) => agentLine(w, 'crew_task', l, { what: l === 'hi' ? (t.what_hi ?? t.what_en) : t.what_en, from: '' })),
        })))
      }
      const unit = unitFor(fresh.unit_en, fresh.crew_size)
      await act('dispatch', f.agent, [crewOf(f.agent, 1), ...withs.map((w) => crewOf(w, 1))],
        f.close === 'tracked' ? `${agentOf(f.agent).name_en} → control room` : `${agentOf(f.agent).name_en} → crew: ${fresh.crew_size} ${unit}`, { task_id: task.id })
      await pushTasks()
    }

    // ---- 5. the crew's lines (simulated), in order; the Done photos come with the close ----
    let acked = false
    for (const line of f.crew_lines) {
      if (line.step === 'done') continue
      const n = line.crew ?? 1
      const body = await crewTurn({ room, agent: f.agent, action: 'say', task_id: task.id, text: line.text, lang, crew: n as 1 | 2 | 3 })
      if (body.task) task = body.task
      if (line.step === 'visit') {
        const at = new Date().toISOString()
        const logged = await modifyTask(room, task.id, (t) => ({ ...t, notes: [...t.notes, { at, text: `Patrol visit logged by ${crewNameOf(f.agent, n)} (simulated): ${line.text} No photo of people.` }] }))
        if (logged) task = logged
        await act('visit', crewOf(f.agent, n), [f.agent, 'chief'], `${crewNameOf(f.agent, n)}: visit logged, no photo of people`, { check: 'visit', task_id: task.id })
      } else {
        await act('ack', crewOf(f.agent, n), [f.agent], `${crewNameOf(f.agent, n)}: ${clip(line.text, 52)}`, { ...(acked ? {} : { check: 'ack' }), task_id: task.id })
        acked = true
      }
    }
    await pushTasks()

    // ---- 6. the honest close ----
    if (f.close === 'ack' || f.close === 'tracked') {
      const at = new Date().toISOString()
      const closed = await modifyTask(room, task.id, (t) => ({ ...t, notes: [...t.notes, { at, text: f.close_note_en }] }))
      if (closed) task = closed
      const t = task
      await say([opsMessage({
        channel: 'group', from: f.agent, type: 'system', task_id: t.id, pin_id: p.id,
        ...bilingual(lang, (l) => `${l === 'hi' ? agentOf(f.agent).name_hi : agentOf(f.agent).name_en}: ${l === 'hi' ? (f.close_note_hi ?? f.close_note_en) : f.close_note_en}`),
      })])
      if (f.close === 'ack') await act('close', f.agent, ['chief'], f.agent === 'traffic' ? 'Closed on the marshal’s word' : 'Closed on the crew’s word', { check: 'closed_ack', task_id: t.id }, 0)
      else await act('track', f.agent, ['chief'], 'Tracked with the control room: never “fixed” by us', { check: 'tracked', task_id: t.id }, 0)
      await pushTasks()
      return done()
    }

    // photo and visit_log: Done with the sample photos, each through the AI photo check.
    const doneLines = f.crew_lines.filter((l) => l.step === 'done')
    const finisher: AgentId = f.close === 'visit_log' ? withs[0] ?? f.agent : f.agent
    const sendPhoto = async (photo: string, line: FlowFixture['crew_lines'][number] | undefined) => {
      const n = (line?.crew ?? 1) as 1 | 2 | 3
      await act('photo', crewOf(finisher, n), [finisher], `${crewNameOf(finisher, n)}: Done, with a photo (sample)`, { task_id: task!.id }, 300)
      const body = await crewTurn({
        room, agent: finisher, action: 'done', task_id: task!.id, photo, photo_sample: true, lang, crew: n,
        text: `${line?.text ?? 'Done.'} (sample photo)`,
      })
      if (body.task) task = body.task
      return { n, verify: body.task?.verify }
    }

    const rejectedPhoto = f.close === 'photo' ? flowPhoto(f, 'rejected') : null
    const triedBefore = (task.attempts ?? 0) > 0 && task.verify && task.verify.result !== 'fixed'
    if (rejectedPhoto && !triedBefore) {
      const s = await sendPhoto(rejectedPhoto, doneLines[0])
      if (s.verify && s.verify.result !== 'fixed') {
        await act('reject', finisher, [crewOf(finisher, s.n), 'chief'], `Turned down: ${clip(s.verify.reason, 64)}`, { check: 'reject', model: CHECK_MODEL, effort: CHECK_EFFORT, task_id: task.id })
      } else if (s.verify?.result === 'fixed') {
        // The check passed the first photo after all: say so, and close on it (nothing is hidden).
        await act('verify', finisher, ['chief'], `Verified: ${clip(s.verify.reason, 64)}`, { check: 'verify', model: CHECK_MODEL, effort: CHECK_EFFORT, task_id: task.id })
      }
    }
    if (task.status !== 'closed' && task.status !== 'verified') {
      const photo = finalPhoto(f)
      if (!photo) throw new Error('the flow has no sample photo to finish with')
      const s = await sendPhoto(photo, doneLines[rejectedPhoto ? 1 : 0] ?? doneLines.at(-1))
      if (s.verify?.result === 'fixed') {
        await act('verify', finisher, ['chief'], `Verified: ${clip(s.verify.reason, 64)}`, { check: 'verify', model: CHECK_MODEL, effort: CHECK_EFFORT, task_id: task.id })
      } else {
        await act('reject', finisher, [crewOf(finisher, s.n), 'chief'], `Not accepted: ${clip(s.verify?.reason ?? 'the check could not tell', 64)}`, { model: CHECK_MODEL, effort: CHECK_EFFORT, task_id: task.id }, 0)
        emit({ type: 'error', message: `The photo check did not accept the photo${s.verify?.reason ? `: ${s.verify.reason}` : ''}. Run the flow again to send it again.` })
        await pushTasks()
        return done()
      }
    }

    // ---- 7. fixed: the reporter's own chat got the real close notice with the photo ----
    const notice = await lastNotice(room, p, own ? undefined : flowUser(f))
    await act('fixed', 'saathi', ['citizen'], own ? 'Fixed, in your chat' : 'Fixed, in the reporter’s chat', {
      check: 'fixed', pin_id: p.id, own, ...(notice ? { text: notice.text, image: notice.image_url ?? null } : {}),
    }, 0)
    await pushTasks()
    return done()
  } catch (e) {
    console.error(`[flow ${f.id}] ${errText(e)}`)
    emit({ type: 'error', message: `The flow stopped: ${errText(e)}` })
    await pushTasks().catch(() => {})
    return done()
  } finally {
    await deleteKeys(room, [lockKey(f.id)]).catch(() => {})
    await ledger.flush().catch((e) => console.error(`[flow] spend write: ${errText(e)}`))
  }
}

/** A new proposal for the flow's agent on this pin: one crew to the place, now, with the agents that join it. The agent
 *  posts the card in City Ops, as the verified-report card does. */
async function propose(room: string, pin: Pin, f: FlowFixture, say: (m: OpsMessage[]) => Promise<void>): Promise<Task> {
  const proposalId = opsId('pr')
  const withs = (f.with ?? []).filter((w) => w !== f.agent)
  const crew = f.agent === 'traffic' ? 2 : 1
  const t = taskForPin(room, pin, f.agent, { crew_size: crew, source: 'pin', proposal_id: proposalId, now: true, ...(withs.length ? { with: withs } : {}) })
  const a = agentOf(f.agent)
  const proposal: Proposal = {
    id: proposalId, room, source: 'auto', title_en: `${a.name_en}: ${t.what_en}`, title_hi: `${a.name_hi}: ${t.what_hi}`,
    task_ids: [t.id], status: 'proposed', created_at: t.created_at,
  }
  // The verified-report card for this pin must not come again later (sanitation.ts posts it once per pin).
  if (pin.kind === 'garbage') await insertIfAbsent(room, `ops:verified:${pin.id}`, { at: t.created_at, by: 'flow' }).catch(() => false)
  await putTask(room, t)
  await putProposal(room, proposal)
  const summary = summaryWithoutPlace(pin.summary, pin).replace(/[.]+$/, '')
  await say([opsMessage({
    channel: 'group', from: f.agent, type: 'proposal', proposal_id: proposalId, task_id: t.id, pin_id: pin.id,
    ...bilingual('en', (l) => (l === 'hi'
      ? `${a.name_hi}: ${pinPlace(pin, 'hi')} पर रिपोर्ट। प्रस्ताव: ${t.what_hi}।`
      : `${a.name_en}: a report at ${pinPlace(pin, 'en')}: ${summary}. Proposed: ${t.what_en}.`)),
  })])
  return t
}

/** The close notice a reporter of this pin got (the flow's own simulated reporter, else the pin's first live reporter). */
async function lastNotice(room: string, pin: Pin, user?: string): Promise<{ text: string; image_url?: string } | undefined> {
  try {
    let who = user
    if (!who) {
      const reps = await getMany(room, pin.report_ids.map((id) => `report:${id}`))
      const live = [...reps.values()].map((r) => r as { user?: string; simulated?: boolean; at?: string }).filter((r) => r.user && !r.simulated)
      live.sort((a, b) => (a.at ?? '').localeCompare(b.at ?? ''))
      who = live[0]?.user
    }
    if (!who) return undefined
    const thread = (await getState(room, `thread:${who}`)) as { from?: string; kind?: string; text: string; image_url?: string; pin_id?: string }[] | undefined
    const m = [...(Array.isArray(thread) ? thread : [])].reverse().find((x) => x.from === 'official' && x.pin_id === pin.id && x.image_url)
    return m ? { text: m.text, image_url: m.image_url } : undefined
  } catch {
    return undefined
  }
}
