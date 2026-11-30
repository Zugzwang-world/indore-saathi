// B7: the chief agent (POST /api/ops/turn; contract/README.md, City Ops, The chief agent). claude-sonnet-5-5 with
// strict tools, tool_choice auto, server-side refusal fallbacks, stop_reason checked; effort `medium` for
// conversation and `high` when the turn edits the plan or asks a question (code picks). The tools run in code: the
// officials' list_pins, count_reports and get_pin, plus get_tasks, lessons, propose_tasks, edit_item, approve and
// dispatch (the same functions as the tap path). Every number the chief says must be in a tool result, the tasks
// given to it, or the official's own words this turn (the memory's check); a fail is retried once, then the plain
// template from the tool results. Department agents' lines are templates (no AI) and post after the chief's reply.
import type Anthropic from '@anthropic-ai/sdk'
import { waitUntil } from '@vercel/functions'
import { AGENT_IDS, OPS_FILLER_ID, TASK_FLOW, type AgentId, type Lang, type OpsEvent, type OpsMessage, type Proposal, type Task, type TraceStep } from '../../shared/types.js'
import { PLACES, PLACE_BY_ID } from '../content.js'
import { runAutoCrew } from '../crew/auto.js'
import { ElevenCapError, STT_MODEL, stt } from '../eleven.js'
import { allowedRuns, checkNumbers, describeFail } from '../memory/check.js'
import { claudeHigh, HIGH_BETAS, HIGH_MODEL, TimeBudget } from '../memory/claudeHigh.js'
import { istDateLabel, istTime } from '../memory/time.js'
import { loadRoom, type RoomData } from '../officials/data.js'
import { runTool, TOOLS as OFFICIAL_TOOLS } from '../officials/tools.js'
import { claudeCost, readSpendCached, scribeCost, SpendLedger, ZERO_SPEND } from '../spend.js'
import { guessLang, scrub } from '../text.js'
import { errText } from '../util.js'
import { computeLessons, lessonLines } from './lessons.js'
import { routePin } from './route.js'
import { getState } from '../sharedState.js'
import { agentOf, AGENTS_FILE, listProposals, listTasks, OPENED_KEY, opsId, opsMessage, postMessages, putProposal, putTask } from './store.js'
import { isVerifiedReportProposal } from './sanitation.js'
import { approve, dispatch, edit, taskForPin, type ActOut } from './tasks.js'
import { computeForecast } from '../model/forecast.js'
import { FOCI, forecastSummary, forecastView } from '../model/tool.js'
import { chiefFiller, speakLine, spokenParts } from './voice.js'

export interface ChiefInput {
  room: string
  text?: string
  audio?: { bytes: Blob; mime: string }
  /** The language the official chose in the UI; the agents' lines follow it ('hi' Hindi, else English). */
  lang?: Lang
  voice: boolean
  t0?: number
}

const MAX_ROUNDS = 5
const ROUND_ESTIMATE_USD = 0.04
/** Code picks the effort: a number, approve, edit, "pehle", "kitne", "how many" or a question mark → high. */
const HIGH_RX = /\d|[०-९]|\?|approve|edit|change|make it|instead|pehle|pahle|first|kitne|kitna|how many|how much|badal|badlo|manzoor|मंज़ूर|मंजूर|स्वीकार|बदल|पहले|कितने|कितना|क्या/i

type Msg = Anthropic.Beta.BetaMessageParam

// The officials' tools already use 11 nullable (union-typed) parameters, near strict mode's limit on union types across
// all tools, so these use sentinel values ("latest", "all", "both", "auto", 0, an empty list) instead of null.
const OPS_TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: 'get_tasks',
    description: 'The City Ops proposals and tasks in this room, fresh from the store: ids, agent, what, crew size, the counted size, unit, start time, status and dispatch order.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: { status: { type: 'string', enum: [...TASK_FLOW, 'all'], description: 'Only tasks with this status, or all.' } },
      required: ['status'],
      additionalProperties: false,
    },
  },
  {
    name: 'lessons',
    description: "Two lessons counted in code from this room's stored reports: a repeat hotspot (distinct days with reports in the last 7 days) and a peak hour (the past event's largest safety group).",
    strict: true,
    input_schema: {
      type: 'object',
      properties: { which: { type: 'string', enum: ['both', 'hotspot', 'peak'], description: 'One lesson, or both.' } },
      required: ['which'],
      additionalProperties: false,
    },
  },
  {
    name: 'edit_item',
    description: "Set one task's crew size (the official's number). The counted size stays recorded beside it. Use before approve when the official approves with a change.",
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        task_id: { type: 'string', description: 'The task id, t_ followed by 8 letters or digits.' },
        crew_size: { type: 'integer', description: 'The new crew size, as the official said it.' },
      },
      required: ['task_id', 'crew_size'],
      additionalProperties: false,
    },
  },
  {
    name: 'approve',
    description: 'Approve a proposal (all its tasks). Approving does not send anything; call dispatch to send the tasks to their agents.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: { proposal_id: { type: 'string', description: 'The proposal id, pr_ followed by 8 letters or digits, or "latest" for the latest proposal not yet dispatched.' } },
      required: ['proposal_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'dispatch',
    description:
      "Send a proposal's open tasks (or one task) to their department agents, in dispatch order. Each agent confirms in the group and passes the task to its crew. With order, those tasks go first, in that order, and the rest follow.",
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        proposal_id: { type: 'string', description: 'The proposal id, or "latest" for the latest proposal not yet dispatched (ignored when task_id names a task).' },
        task_id: { type: 'string', description: 'Dispatch only this task id, or "all" for the whole proposal.' },
        order: { type: 'array', items: { type: 'string' }, description: `Task ids or agent ids (${AGENT_IDS.join(', ')}) to send first, in order; an empty list keeps the current order.` },
      },
      required: ['proposal_id', 'task_id', 'order'],
      additionalProperties: false,
    },
  },
  {
    name: 'propose_tasks',
    description: 'Make a new proposal from pins: one task per pin, for the agent code routes it to (or the agent given). The official then approves and dispatches it.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              pin_id: { type: 'string', description: 'A pin id from list_pins or get_pin.' },
              crew_size: { type: 'integer', description: 'Crew size; 0 for 1.' },
              agent: { type: 'string', enum: [...AGENT_IDS, 'auto'], description: 'The agent, or auto to route in code by the pin.' },
            },
            required: ['pin_id', 'crew_size', 'agent'],
            additionalProperties: false,
          },
        },
      },
      required: ['items'],
      additionalProperties: false,
    },
  },
]
// B8 MODEL: tonight's risk from the learning model (code over simulated history plus this room's reports).
OPS_TOOLS.push({
  name: 'forecast',
  description:
    "Tonight's risk in central Indore from the learning model (code over SIMULATED history plus this room's own reports and closes): the top risk slots with expected reports and the chance of a report or more in percent, the decision cards for tonight's actions (what, when, because, approved or not), what this room's reports changed, time to fix by area (median and 80th percentile hours, slow areas flagged) and the backtest. Use it for tonight, risk, what to prepare, or time to fix.",
  strict: true,
  input_schema: {
    type: 'object',
    properties: { focus: { type: 'string', enum: [...FOCI], description: 'One part of the forecast, or all.' } },
    required: ['focus'],
    additionalProperties: false,
  },
})
const TOOLS = [...OFFICIAL_TOOLS, ...OPS_TOOLS]

function systemPrompt(room: string, d: RoomData): string {
  const agents = AGENTS_FILE.agents
    .map((a) => `- ${a.id}: ${a.name_en} (${a.name_hi}); handles ${a.handles.map((h) => `${h.kinds.join('/')}${h.signals.length ? ` with ${h.signals.join('/')}` : ''}${h.as === 'secondary' ? ' (joins)' : ''}`).join('; ')}; team ${a.team}; counts its crew in ${a.unit_en}`)
    .join('\n')
  const events = d.events.map((e) => `- ${e.id}: "${e.name}" at ${PLACE_BY_ID.get(e.place_id)?.name_en ?? e.place_id}, ${istDateLabel(e.starts_at)} ${istTime(e.starts_at)} IST, ${e.status}`).join('\n')
  const places = PLACES.map((p) => `${p.id}: ${p.name_en}`).join('; ')
  return `You are the chief agent of City Ops in Indore Saathi (room "${room}"), a chat that works like a group. The city official talks to you by voice or text, in Hindi, English or Hinglish. You coordinate the department agents, one per government team; each passes its tasks to its field crew (the crews are simulated). Citizens' reports reach a shared map, and code merges reports of the same problem into one pin.

Department agents (id: name; what code routes to them):
${agents}
"Police" or "patrol" means women_safety. "Sweepers" or "safai" means sanitation. "Marshals", "volunteers" or "traffic" means traffic.

You act only through tools, which run in code:
- To read: get_tasks, list_pins, count_reports, get_pin, lessons.
- To act: edit_item (a task's crew size), approve (a proposal), dispatch (send a proposal's tasks to their agents, optionally in a new order), propose_tasks (a new proposal from pins).
- "Approve the plan, but make it 5 sweepers": edit_item on the sanitation task with crew_size 5, then approve the plan's proposal, then dispatch it. Approving in words means the plan goes out now, so approve and dispatch in the same turn.
- "Pehle police bhejo" (send police first): dispatch the proposal with order starting with women_safety; the rest follow as they were.
- A proposal marked "for_verified_report": true is Sanitation's crew for one citizen's verified report. When the official approves or edits without naming the plan, an event, a place or an agent ("Approve, but send 3", "haan, 2 bhejo"), it means the newest such proposal still proposed: edit_item on its task, approve it, dispatch it. Never apply that to an urgent card (a women-safety arrival) or to the plan; only "the plan" (or the event's name) means the event plan.
- A question ("kitne", "how many", "what is open"): answer from the tools.
- Tonight, risk, what to prepare, or time to fix: forecast. Say it is from simulated history (it proves the method, not the city's numbers); never say it predicts crime or was trained on citizens' data. The official approves a card by tapping Approve on it.
- Use ids from the tasks you are given or from tool results; never invent one. When the ids are already in the tasks you are given, make all the action calls together in one step, in the order they must run (edit_item, then approve, then dispatch); code runs them in that order.

Your reply is spoken aloud and shown in the chat:
- 1 or 2 short sentences of plain text: no lists, markdown or ids. Say what was done; the agents post their own confirmations, so do not list every task.
- Answer in the official's language and script: Hindi in Devanagari, Hinglish in Roman letters, English otherwise. Use neutral forms in Hindi (हमने ... कर दिया है, भेज दिया गया है).
- Every number must be copied in digits from a tool result, the tasks you are given, or the official's own words in this turn. Never add, total or work out a number. Never write a number as a word, in any language: none of one, two, three ... twenty, none of एक, दो, तीन ... बीस.
- When the official changed a counted number, say both, for example "5 sweepers, counted 4".
- For an emergency, never say help was sent: it is being tracked, and the citizen was told to call 112.

Events in this room:
${events || '- none'}

Places (id: name): ${places}`
}

/** The room's proposals and tasks, compact, for the chief's context and the get_tasks tool. */
function tasksView(tasks: Task[], proposals: Proposal[], status?: string | null) {
  const shown = status ? tasks.filter((t) => t.status === status) : tasks
  const line = (t: Task) => ({
    id: t.id,
    agent: t.agent,
    ...(t.with?.length ? { with: t.with } : {}),
    what: t.what_en,
    crew_size: t.crew_size,
    ...(t.counted_size !== undefined && t.counted_size !== t.crew_size ? { counted_size: t.counted_size } : {}),
    unit: t.unit_en,
    ...(t.from_time ? { from: t.from_time } : {}),
    place: t.place_name,
    status: t.status,
    order: t.order,
    ...(t.urgent ? { urgent: true } : {}),
    ...(t.pin_id ? { pin_id: t.pin_id } : {}),
  })
  return {
    proposals: proposals.map((p) => ({
      id: p.id,
      title: p.title_en,
      source: p.source,
      status: p.status,
      ...(p.urgent ? { urgent: true } : {}),
      // B8 REPORT: Sanitation's proposal for a verified citizen report (ops/sanitation.ts).
      ...(isVerifiedReportProposal(p, tasks) ? { for_verified_report: true } : {}),
      tasks: shown.filter((t) => p.task_ids.includes(t.id)).sort((a, b) => a.order - b.order).map(line),
    })),
    other_tasks: shown.filter((t) => !t.proposal_id || !proposals.some((p) => p.id === t.proposal_id)).map(line),
  }
}

interface Call {
  name: string
  input: Record<string, unknown>
  result: Record<string, unknown>
  summary: string
}

/** Commands an official gives in Hinglish ("Pehle police bhejo", "5 sweepers kar do") carry few of the chat's Hinglish
 *  words, so the chief's guess also knows these. */
const HINGLISH_CMD = /\b(pehle|pahle|bhejo|bhej|bhejiye|karo|kar do|kardo|kijiye|banao|badhao|hatao|dekho|batao|bataiye|kitne|kitna|abhi|turant|wala|wali|aur|sab|theek|thik|haan|nahi|mat)\b/i
function officialLang(text: string, sttLang: string | null): Lang {
  const g = guessLang(text, sttLang)
  return g === 'en' && HINGLISH_CMD.test(text) ? 'hinglish' : g
}
const LANG_NAME: Record<Lang, string> = { hi: 'Hindi, in Devanagari', hinglish: 'Hinglish, Hindi in Roman letters', en: 'English' }

const textOf = (content: Anthropic.Beta.BetaContentBlock[]) =>
  content
    .map((b) => (b.type === 'text' ? b.text : ''))
    .join('')
    .replace(/[*_#`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

/** The plain answer when the wording cannot be trusted (a failed check twice, an error, the cap): what the action
 *  tools did, else what the read tools counted. Numbers come from the tool results only. */
function plainAnswer(acts: ActOut[], calls: Call[], hi: boolean): string {
  const edits = acts.filter((a) => a.ok && a.tasks.length && a.summary.includes('crew size'))
  const approved = acts.some((a) => a.ok && a.summary.startsWith('approved'))
  const sent = acts.flatMap((a) => a.dispatched)
  if (edits.length || approved || sent.length) {
    const parts: string[] = []
    for (const e of edits) {
      const t = e.tasks[0]
      parts.push(hi ? `${t.what_hi ?? t.what_en}${t.edited_by_official ? ` (गिनती ${t.counted_size})` : ''}` : `${t.what_en}${t.edited_by_official ? ` (counted ${t.counted_size})` : ''}`)
    }
    if (approved) parts.push(hi ? 'योजना स्वीकृत' : 'plan approved')
    if (sent.length) {
      const first = agentOf(sent[0].agent)
      parts.push(hi ? `${sent.length} काम भेजे गए, पहले ${first.name_hi}` : `${sent.length} tasks dispatched, ${first.name_en} first`)
    }
    return hi ? `हो गया: ${parts.join('; ')}।` : `Done: ${parts.join('; ')}.`
  }
  const failed = acts.find((a) => !a.ok)
  if (failed) return hi ? `यह नहीं हो सका: ${failed.error}.` : `That could not be done: ${failed.error}.`
  const reads = calls.filter((c) => !['edit_item', 'approve', 'dispatch', 'propose_tasks'].includes(c.name))
  if (reads.length) return (hi ? 'टूल्स ने यह गिना: ' : 'Here is what the tools counted: ') + reads.map((c) => `${c.name}: ${c.summary}`).join('; ') + '.'
  return hi ? 'यह समझ नहीं आया। कार्ड पर Approve और Edit से काम करें, या फिर से कहें।' : 'I could not work that out. Use Approve and Edit on the card, or say it again.'
}

/** At the cap: no AI. The chief answers from get_tasks with the plain template; the tap path still works. */
function capAnswer(tasks: Task[], hi: boolean): string {
  const proposed = tasks.filter((t) => t.status === 'proposed' || t.status === 'approved').length
  const out = tasks.filter((t) => !['proposed', 'approved'].includes(t.status)).length
  return hi
    ? `आज का डेमो बजट पूरा हो गया है, इसलिए मुख्य सहायक गिनती से जवाब दे रहा है: ${proposed} काम स्वीकृति के लिए, ${out} भेजे जा चुके। Approve और Edit बटन काम करते हैं।`
    : `Saathi has used its demo budget, so the chief answers from the counts: ${proposed} tasks waiting for approval, ${out} already dispatched. The Approve and Edit buttons still work.`
}

/** A turn that lands while City Ops is still opening (the plan card is posted about half a second after the open mark)
 *  waits for the plan, up to about 4 s, so "approve the plan" never finds none (seen live in the tour, B7 LOG O-33). */
async function waitForOpening(room: string): Promise<void> {
  const mark = (await getState(room, OPENED_KEY).catch(() => undefined)) as { at?: string } | undefined
  if (!mark?.at || Date.now() - Date.parse(mark.at) > 15_000) return
  for (let k = 0; k < 13; k++) {
    if ((await listProposals(room).catch(() => [])).some((p) => p.source === 'plan')) return
    await new Promise((r) => setTimeout(r, 300))
  }
}

export async function runChief(i: ChiefInput, emit: (e: OpsEvent) => void): Promise<void> {
  const t0 = i.t0 ?? performance.now()
  const since = () => Math.round(performance.now() - t0)
  const trace: TraceStep[] = []
  const step = (s: TraceStep) => {
    trace.push(s)
    emit({ type: 'step', step: s })
  }
  const { room } = i
  const budget = new TimeBudget(t0)
  const opening = waitForOpening(room)
  const [spend, roomP] = [readSpendCached().catch(() => ZERO_SPEND()), loadRoom(room)]
  roomP.catch(() => {})
  const ledger = new SpendLedger(await spend)

  // B10: a spoken turn hears the chief's neutral filler at once (never "approved"; none when the voice is off or at the
  // cap); the chief's own reply follows as before. A typed line's language picks it, else the UI's choice.
  if (i.voice) {
    const typed = (i.text ?? '').trim()
    const filler = chiefFiller(typed ? officialLang(typed, null) : i.lang, ledger)
    if (filler) emit({ type: 'audio', message_id: OPS_FILLER_ID, audio_url: filler, ms: since() })
  }

  try {
    // ---- transcribe (audio) → heard ----
    let text = (i.text ?? '').trim()
    let sttLang: string | null = null
    const isAudio = !text && !!i.audio && i.audio.bytes.size > 0
    if (isAudio) {
      const est = scribeCost(i.audio!.bytes.size / 16_000)
      if (ledger.blocked('elevenlabs', est)) {
        step({ step: 'transcribe', model: STT_MODEL, ms: 0, ok: false, detail: { reason: 'cap' } })
      } else {
        const t = performance.now()
        try {
          const h = await stt(i.audio!.bytes, i.audio!.mime)
          ledger.add('elevenlabs', scribeCost(h.seconds))
          text = h.text
          sttLang = h.language
          step({ step: 'transcribe', model: STT_MODEL, ms: Math.round(performance.now() - t), ok: true, detail: { lang: h.language, seconds: Math.round(h.seconds * 10) / 10 } })
          emit({ type: 'heard', text, lang: guessLang(text, sttLang), ms: since() })
        } catch (e) {
          step({ step: 'transcribe', model: STT_MODEL, ms: Math.round(performance.now() - t), ok: false, detail: { error: errText(e).slice(0, 120), ...(e instanceof ElevenCapError ? { cap: true } : {}) } })
        }
      }
      if (!text) {
        const msg = opsMessage({ channel: 'group', from: 'chief', type: 'text', text: 'हम ठीक से सुन नहीं पाए। कृपया फिर से बोलिए, या लिखकर भेजिए। I could not hear that clearly; please say it again or type it.' })
        await postMessages(room, [msg])
        emit({ type: 'message', message: msg })
        await ledger.flush().catch(() => {})
        emit({ type: 'done', trace, total_ms: since() })
        return
      }
    }
    text = scrub(text).text
    const saidLang: Lang = officialLang(text, sttLang)
    // The official's own language for the reply; the agents' lines follow the UI's choice (Hindi when he spoke Hindi).
    const linesLang: Lang = i.lang === 'hi' || saidLang === 'hi' ? 'hi' : 'en'
    const hi = saidLang === 'hi'

    // ---- the official's message, at once ----
    const official = opsMessage({ channel: 'group', from: 'official', type: isAudio ? 'voice' : 'text', text, lang: saidLang })
    await postMessages(room, [official])
    emit({ type: 'message', message: official })

    const d = await roomP
    await opening
    const [tasks0, proposals0] = await Promise.all([listTasks(room), listProposals(room)])
    const context = tasksView(tasks0, proposals0)

    const acts: ActOut[] = []
    const calls: Call[] = []
    const deferred: OpsMessage[] = []
    const dispatched: Task[] = []
    const runOps = async (name: string, input: Record<string, unknown>): Promise<{ result: Record<string, unknown>; summary: string; is_error?: boolean }> => {
      const s = (v: unknown) => (typeof v === 'string' && v.trim() && !['latest', 'all', 'both', 'auto', 'null', 'none'].includes(v.trim().toLowerCase()) ? v.trim() : null)
      if (name === 'get_tasks') {
        const [t, p] = await Promise.all([listTasks(room), listProposals(room)])
        const v = tasksView(t, p, s(input.status))
        return { result: v, summary: `${v.proposals.length} proposals, ${t.length} tasks` }
      }
      if (name === 'forecast') {
        const t = performance.now()
        const f = computeForecast(room, { ...d, tasks: await listTasks(room) })
        step({ step: 'forecast', ms: Math.round(performance.now() - t), ok: true, detail: { day_type: f.tonight.day_type, decisions: f.decisions.length, slots: f.slots.length, source: 'code' } })
        return { result: forecastView(f, s(input.focus)), summary: forecastSummary(f) }
      }
      if (name === 'lessons') {
        const l = computeLessons(d.reports, d.events, d.pinById)
        const which = s(input.which)
        const lines = lessonLines(l, 'en')
        const result = { ...(which !== 'peak' ? { hotspot: l.hotspot } : {}), ...(which !== 'hotspot' ? { peak: l.peak } : {}), lines }
        return { result, summary: lines.join(' ') || 'no lesson reaches the threshold' }
      }
      let out: ActOut
      if (name === 'edit_item') out = await edit(room, s(input.task_id), Number(input.crew_size), linesLang)
      else if (name === 'approve') out = await approve(room, s(input.proposal_id), linesLang)
      else if (name === 'dispatch') {
        const order = Array.isArray(input.order) ? (input.order as unknown[]).filter((x): x is string => typeof x === 'string') : null
        out = await dispatch(room, { proposal_id: s(input.proposal_id), task_id: s(input.task_id), order }, linesLang)
        if (out.dispatched.length) {
          dispatched.push(...out.dispatched)
          step({ step: 'route', ms: 0, ok: true, detail: { dispatched: out.dispatched.map((t) => t.agent).join(', ') } })
        }
      } else if (name === 'propose_tasks') out = await proposeFromPins(room, d, input, linesLang)
      else return { result: { error: `no tool ${name}` }, summary: `no tool ${name}`, is_error: true }
      acts.push(out)
      deferred.push(...out.messages)
      const result = { ok: out.ok, ...(out.error ? { error: out.error } : {}), done: out.summary, tasks: out.tasks.map((t) => ({ id: t.id, agent: t.agent, what: t.what_en, crew_size: t.crew_size, counted_size: t.counted_size, status: t.status, order: t.order })) }
      return { result, summary: out.summary, ...(out.ok ? {} : { is_error: true }) }
    }

    // ---- the chief: Claude with tools, or the plain template at the cap ----
    const effort = HIGH_RX.test(text) ? 'high' : 'medium'
    let answer = ''
    if (ledger.blocked('anthropic', ROUND_ESTIMATE_USD)) {
      step({ step: 'cap', ms: 0, ok: true, detail: { provider: 'anthropic' } })
      answer = capAnswer(tasks0, hi)
    } else {
      const system = systemPrompt(room, d)
      const messages: Msg[] = [
        {
          role: 'user',
          content: `The City Ops proposals and tasks right now (from get_tasks, counted in code):\n${JSON.stringify(context)}\n\nThe official ${isAudio ? 'said (voice, transcribed)' : 'typed'}: ${text}\n\n(Reply in ${LANG_NAME[saidLang]}.)`,
        },
      ]
      let retried = false
      for (let round = 1; round <= MAX_ROUNDS + 1; round++) {
        if (ledger.blocked('anthropic', ROUND_ESTIMATE_USD) || !budget.canStart()) {
          step({ step: 'cap', ms: 0, ok: true, detail: { round, reason: budget.canStart() ? 'anthropic cap' : 'time budget' } })
          answer = plainAnswer(acts, calls, hi)
          break
        }
        const t = performance.now()
        let res: Anthropic.Beta.BetaMessage
        try {
          res = await claudeHigh().beta.messages.create(
            {
              model: HIGH_MODEL,
              max_tokens: 16000,
              betas: HIGH_BETAS,
              fallbacks: 'default',
              output_config: { effort },
              system,
              tools: TOOLS,
              tool_choice: { type: 'auto' },
              messages,
            },
            budget.callOptions(),
          )
        } catch (e) {
          step({ step: 'chief', model: HIGH_MODEL, effort, ms: Math.round(performance.now() - t), ok: false, detail: { round, error: errText(e).slice(0, 120) } })
          answer = plainAnswer(acts, calls, hi)
          break
        }
        ledger.add('anthropic', claudeCost(res.usage))
        const uses = res.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === 'tool_use')
        step({
          step: 'chief',
          model: res.model,
          effort,
          ms: Math.round(performance.now() - t),
          ok: res.stop_reason !== 'refusal',
          detail: { round, stop: res.stop_reason ?? null, tools: uses.map((u) => u.name).join(', ') || null },
        })
        if (res.stop_reason === 'refusal' || res.stop_reason === 'max_tokens') {
          answer = plainAnswer(acts, calls, hi)
          break
        }
        if (uses.length) {
          if (round > MAX_ROUNDS) {
            answer = plainAnswer(acts, calls, hi)
            break
          }
          messages.push({ role: 'assistant', content: res.content })
          const results: Anthropic.Beta.BetaToolResultBlockParam[] = []
          // In the order the chief wrote them: edit, then approve, then dispatch.
          for (const u of uses) {
            const input = (u.input ?? {}) as Record<string, unknown>
            let run: { result: Record<string, unknown>; summary: string; is_error?: boolean }
            try {
              run = OFFICIAL_TOOLS.some((x) => x.name === u.name) ? runTool(u.name, input, d) : await runOps(u.name, input)
            } catch (e) {
              run = { result: { error: errText(e) }, summary: errText(e), is_error: true }
            }
            const shown = Object.fromEntries(Object.entries(input).filter(([, v]) => v !== null && v !== undefined))
            calls.push({ name: u.name, input: shown, result: run.result, summary: run.summary })
            results.push({ type: 'tool_result', tool_use_id: u.id, content: JSON.stringify(run.result), ...(run.is_error ? { is_error: true } : {}) })
          }
          messages.push({ role: 'user', content: results })
          continue
        }
        // A final answer: the number check (code), one retry with the reason, then the plain template.
        answer = textOf(res.content)
        const allowed = allowedRuns([text, context, ...calls.map((c) => c.result), ...calls.map((c) => c.input)])
        const c = checkNumbers(answer, allowed)
        step({ step: 'chief', ms: 0, ok: c.ok && !!answer, detail: { check: c.ok ? 'pass' : 'fail', ...(c.ok ? {} : { reason: describeFail(c).slice(0, 120) }), retry: retried } })
        if (c.ok && answer) break
        if (retried) {
          answer = plainAnswer(acts, calls, hi)
          break
        }
        retried = true
        messages.push({ role: 'assistant', content: res.content })
        messages.push({
          role: 'user',
          content: answer
            ? `Code checked your reply and it failed (${describeFail(c)}). Rewrite it so every number is copied in digits from a tool result, the tasks given, or the official's words, and no number is written as a word. Do not call an action tool again for what is already done.`
            : 'Please reply to the official in plain text, from the tool results.',
        })
      }
      if (!answer) answer = plainAnswer(acts, calls, hi)
    }

    // ---- post: the chief's reply, then the agents' lines; then the tasks; the auto crew; the voice ----
    const reply = opsMessage({ channel: 'group', from: 'chief', type: 'text', text: answer, lang: guessLang(answer) })
    // B10: the first sentence is voiced on its own, beside the rest, so the chief's first word comes sooner; the rest
    // follows as a second clip (message_id `<reply id>#2`, which the client plays after the first; lib/ops.ts).
    const parts = i.voice ? spokenParts(answer) : []
    const voiceP = parts.map((p) => speakLine(p, ledger))
    await postMessages(room, [reply, ...deferred])
    emit({ type: 'message', message: reply })
    for (const m of deferred) emit({ type: 'message', message: m })
    const [tasks, proposals] = await Promise.all([listTasks(room), listProposals(room)])
    emit({ type: 'tasks', tasks, proposals })
    if (dispatched.length) waitUntil(runAutoCrew(room, dispatched).catch((e) => console.error(`[chief] auto crew: ${errText(e)}`)))
    let firstOk = false
    for (const [k, p] of voiceP.entries()) {
      const v = await p
      step(v.step)
      if (!v.audio_url) continue
      emit({ type: 'audio', message_id: k > 0 && firstOk ? `${reply.id}#2` : reply.id, audio_url: v.audio_url, ms: since() })
      if (k === 0) firstOk = true
    }
  } catch (e) {
    console.error(`[chief] ${errText(e)}`)
    emit({ type: 'error', message: errText(e) })
  }
  await ledger.flush().catch((e) => console.error(`[chief] spend write: ${errText(e)}`))
  emit({ type: 'done', trace, total_ms: since() })
}

/** propose_tasks: one task per pin (agent by routing unless given), together as a proposal from the chief. */
async function proposeFromPins(room: string, d: RoomData, input: Record<string, unknown>, lang: Lang): Promise<ActOut> {
  const items = Array.isArray(input.items) ? (input.items as Record<string, unknown>[]) : []
  const id = opsId('pr')
  const tasks: Task[] = []
  for (const [k, it] of items.slice(0, 8).entries()) {
    const pin = d.pinById.get(String(it.pin_id ?? ''))
    if (!pin || pin.status === 'closed') continue
    const r = routePin(pin, d.reports.filter((x) => x.pin_id === pin.id))
    const agent = AGENT_IDS.includes(it.agent as AgentId) ? (it.agent as AgentId) : r.primary
    const n = Number.isInteger(it.crew_size) && (it.crew_size as number) > 0 ? (it.crew_size as number) : 1
    tasks.push(taskForPin(room, pin, agent, { crew_size: n, source: 'official', proposal_id: id, order: k + 1, ...(agent === r.primary && r.secondary.length ? { with: r.secondary } : {}) }))
  }
  if (!tasks.length) return { ok: false, error: 'no open pin among the ids given', messages: [], tasks: [], dispatched: [], summary: 'no open pin among the ids given' }
  const title_en = `The chief's proposal: ${tasks.map((t) => t.what_en).join('; ')}`
  const title_hi = `मुख्य सहायक का प्रस्ताव: ${tasks.map((t) => t.what_hi ?? t.what_en).join('; ')}`
  const proposal: Proposal = { id, room, source: 'chief', title_en, title_hi, task_ids: tasks.map((t) => t.id), status: 'proposed', created_at: new Date().toISOString() }
  await Promise.all(tasks.map((t) => putTask(room, t)))
  await putProposal(room, proposal)
  const msg = opsMessage({ channel: 'group', from: 'chief', type: 'proposal', proposal_id: id, text: lang === 'hi' ? title_hi : title_en, ...(lang === 'hi' ? {} : { text_hi: title_hi }), lang: lang === 'hi' ? 'hi' : 'en' })
  return { ok: true, messages: [msg], tasks, proposal, dispatched: [], summary: `proposed ${tasks.length} tasks (${proposal.id})` }
}
