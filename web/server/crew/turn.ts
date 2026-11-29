// B7: the crew's turn (POST /api/crew/turn; contract/README.md, City Ops). A department agent's field crew replies in
// its chat with the agent (`ops:<agent id>`), by text or voice (Scribe), and sends "Done" with a photo (an upload or one
// of the two sample photos). Any reply on a `dispatched` task acknowledges it. "Done" stores the photo as
// `photo:task:<task id>:<attempt>`, posts it, sets the task `done` and runs the AI photo check:
//   fixed      → verified; the pin closes through the officials' existing close action (every reporter gets "Fixed"
//                with this photo); closed; the agent posts `verified` in City Ops and in its crew chat.
//   not fixed  → back to `dispatched` with the reason; the crew chat gets `rejected` (or `unsure`); the chief flags it.
// The auto crew (./auto.ts) runs through these same functions. Every write is compare-and-set (store.ts).
import type { AgentConfig, AgentId, AgentTemplateId, CrewTurnResponse, Lang, OpsChannel, OpsMessage, Task, TraceStep } from '../../shared/types.js'
import { PLACE_BY_ID } from '../content.js'
import { ElevenCapError, STT_MODEL, stt } from '../eleven.js'
import { CREW_VERIFIED_NOTE, runAction } from '../officials/actions.js'
import { agentLine, agentOf, chatKey, chiefLine, fill, getTask, lineLang, listTasks, modifyTask, opsMessage, postMessages } from '../ops/store.js'
import { casModify, getState, setState } from '../sharedState.js'
import { readSpendCached, scribeCost, SpendLedger, ZERO_SPEND } from '../spend.js'
import { errText } from '../util.js'
import { checkPhoto, reasonClause, type CheckResult } from './check.js'
import { samplePhoto, SAMPLES_NOT_READY, type Sample } from './samples.js'

export type CrewAction = 'say' | 'ack' | 'done'

export interface CrewInput {
  room: string
  agent: AgentId
  action: CrewAction
  task_id?: string
  text?: string
  audio?: { bytes: Blob; mime: string }
  /** An uploaded photo as an image data URL (JPEG, PNG or WebP, at most 1.5 MB). */
  photo?: string
  sample?: Sample
  /** The language for the agents' and the chief's lines (Hindi when 'hi'). Defaults to the crew's own words. */
  lang?: Lang
  /** Set by the auto crew (the /presenter toggle, simulated): marked in the task's notes. */
  auto?: boolean
  /** B9 (chapter 5's flows): which of the agent's three simulated crew members speaks (1 is the crew lead, the default). */
  crew?: 1 | 2 | 3
  /** B9: the uploaded `photo` is one of the flows' sample photos: labelled "sample photo" like a `sample`. */
  photo_sample?: boolean
}

export type CrewOutcome =
  | { ok: true; body: CrewTurnResponse & { trace: TraceStep[] } }
  | { ok: false; status: number; error: string }

/** The tasks a crew can still act on. */
const OPEN: Task['status'][] = ['dispatched', 'acknowledged']
/** Every note the auto crew writes starts with this (one auto attempt per task). */
export const AUTO_MARK = 'Auto crew (simulated)'

const DEVANAGARI = /[ऀ-ॿ]/
/** The crew's words' language: Devanagari is Hindi; Scribe's Hindi in Latin letters is Hinglish; else English. */
function wordsLang(text: string, sttLanguage?: string | null): Lang {
  if (DEVANAGARI.test(text)) return 'hi'
  if (sttLanguage && /^hi/i.test(sttLanguage)) return 'hinglish'
  return 'en'
}

const crewName = (a: AgentConfig, n?: number) => a.crew[(n ?? 1) - 1]?.name ?? a.crew[0]?.name ?? 'Crew'
const agentName = (a: AgentConfig, l: 'en' | 'hi') => (l === 'hi' ? a.name_hi : a.name_en)
/** The task's place in the line's language (our places list has the Hindi name). */
function placeName(t: Task, l: 'en' | 'hi'): string {
  if (l === 'hi' && t.place_id) return PLACE_BY_ID.get(t.place_id)?.name_hi ?? t.place_name
  return t.place_name
}
const note = (text: string) => ({ at: new Date().toISOString(), text })

type Vars = (l: 'en' | 'hi') => Record<string, string | number | undefined>
/** A department agent's line as a message, in the request's language, with the Hindi line alongside an English one. */
function agentText(channel: OpsChannel, agent: AgentId, lang: Lang | undefined, textFor: (l: 'en' | 'hi') => string, extra: Partial<OpsMessage> = {}): OpsMessage {
  const l = lineLang(lang)
  return opsMessage({
    channel,
    from: agent,
    type: channel === 'group' ? 'system' : 'text',
    text: textFor(l),
    ...(l === 'en' ? { text_hi: textFor('hi') } : {}),
    lang: l,
    ...extra,
  })
}
/** A department agent's fixed line (its template) as a message. */
function agentMsg(channel: OpsChannel, agent: AgentId, t: AgentTemplateId, lang: Lang | undefined, vars: Vars, extra: Partial<OpsMessage> = {}): OpsMessage {
  return agentText(channel, agent, lang, (l) => agentLine(agent, t, l, vars(l)), extra)
}
/** Only the template's first sentence (up to and including the first '.' in English, '।' in Hindi), cut before the
 *  place is filled in, so a place name with a full stop in it ("M.G. Road") cannot cut it short. The `verified` line
 *  uses it when the citizens were not told just now (no pin, or the close failed), so it never claims they were. */
function firstSentenceLine(agent: AgentId, t: AgentTemplateId, l: 'en' | 'hi', vars: Record<string, string | number | undefined>): string {
  const a = agentOf(agent)
  const tpl = a.templates[t][l]
  const stop = tpl.indexOf(l === 'hi' ? '।' : '.')
  return fill(stop >= 0 ? tpl.slice(0, stop + 1) : tpl, { agent: agentName(a, l), ...vars })
}

/** The task this turn acts on: `task_id`, else the agent's latest dispatched or acknowledged task. */
async function findTask(room: string, agent: AgentId, taskId?: string): Promise<{ task?: Task; error?: { status: number; error: string } }> {
  if (taskId) {
    if (!/^t_[a-z0-9]{8}$/.test(taskId)) return { error: { status: 400, error: 'task_id: t_ followed by 8 letters or digits' } }
    const task = await getTask(room, taskId)
    if (!task) return { error: { status: 404, error: 'no such task in this room' } }
    if (task.agent !== agent && !task.with?.includes(agent)) return { error: { status: 400, error: `task ${taskId} belongs to ${task.agent}, not ${agent}` } }
    return { task }
  }
  const mine = (await listTasks(room)).filter((t) => (t.agent === agent || t.with?.includes(agent)) && OPEN.includes(t.status))
  mine.sort((a, b) => (b.dispatched_at ?? b.created_at).localeCompare(a.dispatched_at ?? a.created_at))
  return { task: mine[0] }
}

/** A `dispatched` task becomes `acknowledged`; the agent says so in City Ops. Null when it was not `dispatched`. */
async function acknowledge(room: string, task: Task, a: AgentConfig, lang: Lang | undefined, auto: boolean, n?: number): Promise<{ task: Task; message: OpsMessage } | null> {
  const now = new Date().toISOString()
  const updated = await modifyTask(room, task.id, (t) =>
    t.status !== 'dispatched'
      ? null
      : { ...t, status: 'acknowledged', ack_at: now, notes: [...t.notes, note(`${auto ? `${AUTO_MARK}: ` : ''}${crewName(a, n)} acknowledged`)] },
  )
  if (!updated) return null
  const message = agentMsg('group', a.id, 'acknowledged', lang, (l) => ({ crew: crewName(a, n), place: placeName(updated, l) }), { task_id: updated.id, ...(updated.pin_id ? { pin_id: updated.pin_id } : {}) })
  return { task: updated, message }
}

export async function runCrewTurn(i: CrewInput): Promise<CrewOutcome> {
  const t0 = performance.now()
  const trace: TraceStep[] = []
  const a = agentOf(i.agent)
  const ledger = new SpendLedger(await readSpendCached().catch(() => ZERO_SPEND()))
  const out: OpsMessage[] = []
  let heard: string | undefined

  try {
    // ---- the crew's words: typed, or spoken and transcribed ----
    let words = (i.text ?? '').trim()
    let sttLanguage: string | null = null
    if (i.audio && i.action !== 'done') {
      const est = scribeCost(i.audio.bytes.size / 16_000)
      if (ledger.blocked('elevenlabs', est)) return { ok: false, status: 429, error: "Voice is paused: Saathi has used its demo budget. Type the reply instead." }
      const ts = performance.now()
      try {
        const h = await stt(i.audio.bytes, i.audio.mime)
        ledger.add('elevenlabs', scribeCost(h.seconds))
        trace.push({ step: 'transcribe', model: STT_MODEL, ms: Math.round(performance.now() - ts), ok: true, detail: { language: h.language, seconds: Math.round(h.seconds * 10) / 10 } })
        words = h.text
        sttLanguage = h.language
        heard = h.text
      } catch (e) {
        trace.push({ step: 'transcribe', model: STT_MODEL, ms: Math.round(performance.now() - ts), ok: false, detail: { error: errText(e).slice(0, 120) } })
        if (e instanceof ElevenCapError) return { ok: false, status: 429, error: "Voice is paused: Saathi has used its demo budget. Type the reply instead." }
        return { ok: false, status: 502, error: 'Could not transcribe the voice note: try again, or type the reply.' }
      }
      if (!words) return { ok: false, status: 422, error: 'Nothing was heard in the voice note: try again, or type the reply.' }
    }
    const crewLang = words ? wordsLang(words, sttLanguage) : undefined
    const lang: Lang = i.lang ?? crewLang ?? 'en'
    const l = lineLang(lang)

    // ---- the task ----
    const found = await findTask(i.room, i.agent, i.task_id)
    if (found.error) return { ok: false, ...found.error }
    let task = found.task

    if (i.action === 'say' || i.action === 'ack') {
      if (i.action === 'say' && !words) return { ok: false, status: 400, error: "say: send text or audio (the crew's reply)" }
      if (i.action === 'ack' && !task) return { ok: false, status: 404, error: `no dispatched task for ${i.agent} in this room` }
      const said = words || (l === 'hi' ? 'रास्ते में हैं।' : 'On the way.')
      const crewMsg = opsMessage({
        channel: i.agent,
        from: 'crew',
        type: i.audio ? 'voice' : 'text',
        text: said,
        lang: crewLang ?? l,
        crew_name: crewName(a, i.crew),
        ...(task ? { task_id: task.id, ...(task.pin_id ? { pin_id: task.pin_id } : {}) } : {}),
      })
      await postMessages(i.room, [crewMsg])
      out.push(crewMsg)
      if (task?.status === 'dispatched') {
        const acked = await acknowledge(i.room, task, a, lang, Boolean(i.auto), i.crew)
        if (acked) {
          task = acked.task
          await postMessages(i.room, [acked.message])
          out.push(acked.message)
        }
      }
      return { ok: true, body: { messages: out, ...(task ? { task } : {}), ...(heard !== undefined ? { heard } : {}), trace } }
    }

    // ---- done: a photo, the check, and verify → close → notify, or back to the crew ----
    let dataUrl = i.photo
    if (!dataUrl && i.sample) {
      // B8: the task's place has its own pair when the Data lane made one (the story's Rajwada stalls).
      dataUrl = samplePhoto(i.sample, task?.place_id) ?? undefined
      if (!dataUrl) return { ok: false, status: 503, error: SAMPLES_NOT_READY }
    }
    if (!dataUrl) return { ok: false, status: 400, error: "done: send a photo (image file) or sample ('cleared' or 'overflowing')" }
    if (!task) return { ok: false, status: 404, error: `no dispatched or acknowledged task for ${i.agent} in this room` }
    if (task.status === 'done') return { ok: false, status: 409, error: 'a photo for this task is being checked now' }
    if (task.status === 'verified' || task.status === 'closed') return { ok: false, status: 409, error: 'this task is already verified and closed' }
    if (!OPEN.includes(task.status)) return { ok: false, status: 409, error: `this task is ${task.status}, not dispatched yet` }

    // "Done" straight from dispatched still acknowledges first, so the timeline stays whole (a resend after a
    // rejection goes straight to done: it was acknowledged before).
    if (task.status === 'dispatched' && !task.ack_at) {
      const acked = await acknowledge(i.room, task, a, lang, Boolean(i.auto), i.crew)
      if (acked) {
        task = acked.task
        await postMessages(i.room, [acked.message])
        out.push(acked.message)
      }
    }

    // Claim the task first (dispatched or acknowledged → done, with this attempt's photo key) and store the photo only
    // after the claim, so two Dones at once cannot overwrite each other's photo: the second gets 409 and stores nothing.
    const attempt = (task.attempts ?? 0) + 1
    const photoKey = `photo:task:${task.id}:${attempt}`
    const now = new Date().toISOString()
    const label = i.sample || i.photo_sample ? ' (sample photo)' : ''
    const doneTask = await modifyTask(i.room, task.id, (t) =>
      !OPEN.includes(t.status) || (t.attempts ?? 0) + 1 !== attempt
        ? null
        : {
            ...t,
            status: 'done',
            done_at: now,
            photo_key: photoKey,
            attempts: attempt,
            notes: [...t.notes, note(`${i.auto ? `${AUTO_MARK}: ` : ''}Done photo ${attempt}${label} from ${crewName(a, i.crew)}`)],
          },
    )
    if (!doneTask) return { ok: false, status: 409, error: 'this task changed meanwhile: reload and try again' }
    task = doneTask

    // From here the task is `done`. Whatever fails below, it must not stay there: the catch sends it back to the crew.
    try {
      await setState(i.room, photoKey, { data_url: dataUrl, at: now })
      const photoMsg = opsMessage({
        channel: i.agent,
        from: 'crew',
        type: 'photo',
        text: words || (i.sample ? (l === 'hi' ? 'काम पूरा (नमूना फ़ोटो)' : 'Done (sample photo)') : l === 'hi' ? 'काम पूरा' : 'Done'),
        lang: crewLang ?? l,
        crew_name: crewName(a, i.crew),
        photo_url: `/api/crew/photo?room=${encodeURIComponent(i.room)}&key=${encodeURIComponent(photoKey)}`,
        task_id: task.id,
        ...(task.pin_id ? { pin_id: task.pin_id } : {}),
      })
      await postMessages(i.room, [photoMsg])
      out.push(photoMsg)

      // B9: what was reported (the pin's summary) tells the check which spot near the named place it is looking at.
      const reported = task.pin_id ? ((await getState(i.room, `pin:${task.pin_id}`).catch(() => undefined)) as { summary?: string } | undefined)?.summary : undefined
      const check: CheckResult = await checkPhoto(task, dataUrl, ledger, reported)
      trace.push(check.step)
      const v = check.verdict
      const reasonFor = (x: 'en' | 'hi') => (x === 'hi' ? v.reason_hi : v.reason_en)
      const verdict = { result: v.result, reason: reasonFor(l) }
      photoMsg.verdict = verdict
      // The photo was posted before the check, so the crew sees it at once; its verdict joins it here.
      await casModify<OpsMessage[]>(i.room, chatKey(i.agent), (cur) => {
        const list = Array.isArray(cur) ? cur : []
        const at = list.findIndex((m) => m.id === photoMsg.id)
        if (at < 0) return null
        const next = list.slice()
        next[at] = { ...next[at], verdict }
        return next
      }).catch((e) => console.error(`[crew] verdict on the photo message: ${errText(e)}`))

      const verify = { result: v.result, reason: v.reason_en, reason_hi: v.reason_hi, at: new Date().toISOString(), ...(check.model ? { model: check.model } : {}) }
      const ref = { task_id: task.id, ...(task.pin_id ? { pin_id: task.pin_id } : {}) }

      if (v.result === 'fixed') {
        const verified = await modifyTask(i.room, task.id, (t) =>
          t.status !== 'done' || t.photo_key !== photoKey ? null : { ...t, status: 'verified', verify, notes: [...t.notes, note(`Photo check: fixed. ${v.reason_en}`)] },
        )
        if (!verified) return { ok: false, status: 409, error: 'this task changed while its photo was checked' }
        task = verified
        const notes: { at: string; text: string }[] = []
        // Only a close that notified someone just now lets the agent say the citizens were told.
        let told = false
        let closeFailed = false
        if (task.pin_id) {
          const ts = performance.now()
          const r = await runAction({ room: i.room, pin_id: task.pin_id, action: 'close', photo: dataUrl, note: CREW_VERIFIED_NOTE }).catch(
            (e) => ({ ok: false as const, status: 502, error: errText(e) }),
          )
          if (r.ok) {
            told = r.body.notified > 0
            notes.push(note(`Pin ${task.pin_id} closed with this photo; ${r.body.notified} reporter${r.body.notified === 1 ? '' : 's'} told it is fixed`))
            trace.push(...r.body.trace)
          } else if (r.status === 409) {
            // Closed by someone else first (an official from /official, who told the reporters then): the job is done.
            notes.push(note(`Pin ${task.pin_id} was already closed`))
          } else {
            closeFailed = true
            notes.push(note(`Pin ${task.pin_id} could not be closed: ${r.error}. The task stays verified; close the pin from /official.`))
          }
          trace.push({ step: 'store', ms: Math.round(performance.now() - ts), ok: r.ok || r.status === 409, detail: { close_pin: task.pin_id, outcome: r.ok ? 'closed' : r.status === 409 ? 'already_closed' : 'failed' } })
        } else {
          notes.push(note('No pin linked to this task, so no citizen was notified'))
        }
        if (closeFailed) {
          const kept = await modifyTask(i.room, task.id, (t) => (t.status !== 'verified' ? null : { ...t, notes: [...t.notes, ...notes] }))
          if (kept) task = kept
        } else {
          const closedAt = new Date().toISOString()
          const closed = await modifyTask(i.room, task.id, (t) => (t.status !== 'verified' ? null : { ...t, status: 'closed', closed_at: closedAt, notes: [...t.notes, ...notes] }))
          if (closed) task = closed
        }
        const vars: Vars = (x) => ({ place: placeName(task!, x) })
        const line = (x: 'en' | 'hi') => (told ? agentLine(i.agent, 'verified', x, vars(x)) : firstSentenceLine(i.agent, 'verified', x, vars(x)))
        const lines = [agentText('group', i.agent, lang, line, ref), agentText(i.agent, i.agent, lang, line, ref)]
        await postMessages(i.room, lines)
        out.push(...lines)
      } else {
        const back = await modifyTask(i.room, task.id, (t) =>
          t.status !== 'done' || t.photo_key !== photoKey
            ? null
            : {
                ...t,
                status: 'dispatched',
                verify,
                notes: [...t.notes, note(`${v.result === 'unsure' ? 'Photo check unsure' : 'Photo rejected'}: ${v.reason_en} Back with the crew.`)],
              },
        )
        if (!back) return { ok: false, status: 409, error: 'this task changed while its photo was checked' }
        task = back
        const crewLine = agentMsg(i.agent, i.agent, v.result === 'unsure' ? 'unsure' : 'rejected', lang, (x) => ({ reason: reasonClause(reasonFor(x)) }), ref)
        const flagText = (x: 'en' | 'hi') => chiefLine('flag_rejected', x, { agent: agentName(a, x), place: placeName(task!, x), reason: reasonClause(reasonFor(x)) })
        const flag = opsMessage({
          channel: 'group',
          from: 'chief',
          type: 'text',
          part: 'flag',
          text: flagText(l),
          ...(l === 'en' ? { text_hi: flagText('hi') } : {}),
          lang: l,
          verdict,
          ...ref,
        })
        await postMessages(i.room, [crewLine, flag])
        out.push(crewLine, flag)
      }
      trace.push({ step: 'store', ms: Math.round(performance.now() - t0), ok: true, detail: { task: task.id, status: task.status, attempt } })
      return { ok: true, body: { messages: out, task, ...(heard !== undefined ? { heard } : {}), trace } }
    } catch (e) {
      // Never leave the task stuck in `done`: if it still holds this photo, it goes back to the crew with the reason.
      const err = errText(e)
      console.error(`[crew] ${task.id} after Done: ${err}`)
      const back = await modifyTask(i.room, task.id, (t) =>
        t.status !== 'done' || t.photo_key !== photoKey
          ? null
          : { ...t, status: 'dispatched', notes: [...t.notes, note(`The photo could not be checked (${err.slice(0, 160)}). Back with the crew: send the photo again.`)] },
      ).catch(() => null)
      return { ok: false, status: 502, error: `The photo could not be checked: ${err}.${back ? ' The task is back with the crew: send the photo again.' : ''}` }
    }
  } finally {
    await ledger.flush().catch((e) => console.error(`[crew] spend write: ${errText(e)}`))
  }
}
