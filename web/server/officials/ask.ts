// The officials' questions (B2 item 1; POST /api/official/ask): Sonnet 5.5 at effort `high` with three strict tools
// (tool_choice auto; forced tool choice is a 400 on Sonnet 5.5) that run in code over the room. Every number in the
// answer must appear in a tool result (or the question); otherwise one retry with the reason, then the tool results
// as a plain list. Returns the answer, the trace and every tool call.
import type Anthropic from '@anthropic-ai/sdk'
import type { AskResponse, TraceStep } from '../../shared/types.js'
import { PLACES, PLACE_BY_ID } from '../content.js'
import { claudeCost, readSpendCached, SpendLedger, ZERO_SPEND } from '../spend.js'
import { errText } from '../util.js'
import { allowedRuns, checkNumbers, describeFail } from '../memory/check.js'
import { claudeHigh, HIGH_BETAS, HIGH_EFFORT, HIGH_MODEL, TimeBudget } from '../memory/claudeHigh.js'
import { istDateLabel, istTime } from '../memory/time.js'
import { loadRoom, type RoomData } from './data.js'
import { runTool, TOOLS } from './tools.js'

const MAX_ROUNDS = 4
const ROUND_ESTIMATE_USD = 0.04

type Msg = Anthropic.Beta.BetaMessageParam

function systemPrompt(room: string, d: RoomData): string {
  const events = d.events.map(
    (e) =>
      `- ${e.id}: "${e.name}" at ${PLACE_BY_ID.get(e.place_id)?.name_en ?? e.place_id} (${e.place_id}), ${istDateLabel(e.starts_at)} ${istTime(e.starts_at)} to ${istTime(e.ends_at)} IST, ${e.status === 'past' ? 'the past event ("the last event")' : 'the next event'}`,
  )
  const next = d.events.find((e) => e.status === 'next')
  const places = PLACES.map((p) => `${p.id}: ${p.name_en}`).join('; ')
  return `You answer questions from city officials about citizens' reports in Indore Saathi, a shared civic map of Indore, India (room "${room}"). Citizens report problems by voice or text; code merges reports of the same problem into one pin, and count is the number of reports in a pin.

You see the data only through three tools, which run in code over this room: list_pins, count_reports and get_pin. Use them for every fact; call several at once when that helps. Times in tool results are Indore time (IST).

Write the answer for an official reading it on a dashboard:
- Every number you write must be copied from a tool result, written in digits (4, 23, 22:00). Never add or total numbers yourself; when you need a total, call a tool that counts it.
- Never write a number as a word, in any language: none of one, two, three ... twenty, none of एक, दो, तीन ... बीस, and avoid phrases such as "no one" or "one of".
- Answer in the language of the question: a Hindi question in Hindi (Devanagari) with digits; otherwise English.
- 1 to 4 short sentences of plain text: no markdown, lists or headings. Name each pin by its place and kind ("BCC Food Court, garbage"); never write a pin id such as p_ab12cd34, in any language, since the dashboard links the pin itself. When the pins or reports you cite are simulated (simulated: true), say they are simulated.
- "Urgent", "needs attention" or "what to act on" means what needs attention now: the active (open or assigned) pins in the area, not only those with urgency high. Call list_pins with status active; it ranks pins by urgency, then report count, then the latest report, so its first pin needs attention first. Start the answer with that pin and why, in counted facts from the result: place, kind, reports, status and team, for example "First to act on: BCC Food Court, garbage, 4 reports, assigned to Sanitation." The same holds in every language: a Hindi question about what is urgent or what needs attention first (सबसे पहले ध्यान) starts the same way, for example "सबसे पहले: BCC Food Court, कचरा, 4 रिपोर्ट, Sanitation को सौंपा गया।" Then name the next pins briefly if they matter, and when you say how many there are, copy the digit from the result ("the other 3 pins", never "three" or "one"). Do not open with what the pins are not, and call a pin's urgency high only when the result says high.
- Never say that nothing is urgent or that nothing needs attention while list_pins shows active pins in the area, in any language: in Hindi, never "कोई urgent पिन नहीं" or "कुछ भी ज़रूरी नहीं" while pins are active. Only when it shows 0 active pins, say plainly that nothing is open there.
- For other questions, if nothing matches, say so and say what the tools did show.

Events in this room:
${events.join('\n') || '- none'}
${next ? `"The venue" means the next event's place: ${PLACE_BY_ID.get(next.place_id)?.name_en ?? next.place_id} (${next.place_id}); its sub-places have ids that start with "${next.place_id}-".` : ''}

Places (id: name): ${places}`
}

interface Call {
  name: string
  input: Record<string, unknown>
  result_summary: string
  result: Record<string, unknown>
}

/** The tool results as a plain list, when the wording cannot be trusted. */
function plainList(calls: Call[]): string {
  if (!calls.length) return 'No tool was used, so there is no counted answer to show. Try asking about pins or reports at a place.'
  const seen = new Set<string>()
  const unique = calls.filter((c) => {
    const k = `${c.name}|${JSON.stringify(c.input)}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
  const lines = unique.map((c) => {
    const args = Object.entries(c.input)
      .map(([k, v]) => `${k} ${typeof v === 'string' ? v : JSON.stringify(v)}`)
      .join(', ')
    return `- ${c.name}${args ? ` (${args})` : ''}: ${c.result_summary}`
  })
  return `Here is what the tools counted:\n${lines.join('\n')}`
}

const textOf = (content: Anthropic.Beta.BetaContentBlock[]) =>
  content
    .map((b) => (b.type === 'text' ? b.text : ''))
    .join('')
    .replace(/[*_#`]/g, '')
    .trim()

/** `t0`: performance.now() at the request's start, for the time budget (no new Claude round after 200 s). */
export async function ask(room: string, question: string, t0: number = performance.now()): Promise<AskResponse> {
  const budget = new TimeBudget(t0)
  const trace: TraceStep[] = []
  const calls: Call[] = []
  const [d, spend] = await Promise.all([loadRoom(room), readSpendCached().catch(() => ZERO_SPEND())])
  const ledger = new SpendLedger(spend)
  const done = async (answer: string): Promise<AskResponse> => {
    await ledger.flush().catch((e) => console.error(`[ask] spend write: ${errText(e)}`))
    return { answer, trace, tool_calls: calls.map(({ name, input, result_summary }) => ({ name, input, result_summary })) }
  }

  if (ledger.blocked('anthropic', ROUND_ESTIMATE_USD)) {
    trace.push({ step: 'cap', ms: Math.round(performance.now() - t0), ok: true, detail: { provider: 'anthropic' } })
    return done("Saathi has used today's demo budget for questions, so this one waits until midnight in Indore. The queue and the map still work.")
  }

  const system = systemPrompt(room, d)
  const messages: Msg[] = [{ role: 'user', content: question }]
  let retried = false
  let answer = ''

  for (let round = 1; round <= MAX_ROUNDS + 1; round++) {
    if (ledger.blocked('anthropic', ROUND_ESTIMATE_USD)) {
      trace.push({ step: 'cap', ms: 0, ok: true, detail: { provider: 'anthropic', round } })
      return done(plainList(calls))
    }
    if (!budget.canStart()) {
      trace.push({ step: 'ask', ms: 0, ok: false, detail: { round, time_budget: 'no new round after 200 s', elapsed_ms: budget.elapsed() } })
      return done(plainList(calls))
    }
    const t = performance.now()
    let res: Anthropic.Beta.BetaMessage
    try {
      res = await claudeHigh().beta.messages.create({
        model: HIGH_MODEL,
        max_tokens: 16000,
        betas: HIGH_BETAS,
        fallbacks: 'default',
        output_config: { effort: HIGH_EFFORT },
        system,
        tools: TOOLS,
        tool_choice: { type: 'auto' },
        messages,
      }, budget.callOptions())
    } catch (e) {
      trace.push({ step: 'ask', model: HIGH_MODEL, effort: HIGH_EFFORT, ms: Math.round(performance.now() - t), ok: false, detail: { round, error: errText(e).slice(0, 120) } })
      return done(plainList(calls))
    }
    ledger.add('anthropic', claudeCost(res.usage))
    const toolUses = res.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === 'tool_use')
    trace.push({
      step: 'ask',
      model: res.model,
      effort: HIGH_EFFORT,
      ms: Math.round(performance.now() - t),
      ok: res.stop_reason !== 'refusal',
      detail: { round, stop: res.stop_reason ?? null, tools: toolUses.map((u) => u.name).join(', ') || null },
    })
    if (res.stop_reason === 'refusal') return done(plainList(calls))
    if (res.stop_reason === 'max_tokens') return done(plainList(calls))

    if (toolUses.length) {
      if (round > MAX_ROUNDS) return done(plainList(calls))
      messages.push({ role: 'assistant', content: res.content })
      const results: Anthropic.Beta.BetaToolResultBlockParam[] = toolUses.map((u) => {
        const run = runTool(u.name, u.input, d)
        // The tools' filters are all nullable (strict order): the chips show only the ones the model set.
        const input = Object.fromEntries(Object.entries((u.input ?? {}) as Record<string, unknown>).filter(([, v]) => v !== null && v !== undefined))
        calls.push({ name: u.name, input, result_summary: run.summary, result: run.result })
        return { type: 'tool_result', tool_use_id: u.id, content: JSON.stringify(run.result), ...(run.is_error ? { is_error: true } : {}) }
      })
      messages.push({ role: 'user', content: results })
      continue
    }

    // A final answer: the number check (code). One retry with the reason, then the plain list.
    answer = textOf(res.content)
    const t2 = performance.now()
    const allowed = allowedRuns([question, ...calls.map((c) => c.result), ...calls.map((c) => c.input)])
    const c = checkNumbers(answer, allowed)
    trace.push({
      step: 'ask',
      ms: Math.round(performance.now() - t2),
      ok: c.ok && !!answer,
      detail: { check: c.ok ? 'pass' : 'fail', ...(c.ok ? {} : { reason: describeFail(c).slice(0, 120) }), retry: retried },
    })
    if (c.ok && answer) return done(answer)
    if (retried) return done(plainList(calls))
    retried = true
    messages.push({ role: 'assistant', content: res.content })
    messages.push({
      role: 'user',
      content: answer
        ? `Code checked your answer and it failed (${describeFail(c)}). Rewrite it so that every number is copied in digits from a tool result, and no number is written as a word. Call a tool again if you need a number you do not have.`
        : 'Please answer the question in plain text, from the tool results.',
    })
  }
  return done(plainList(calls))
}
