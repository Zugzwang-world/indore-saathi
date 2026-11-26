// Claude, server-only (DECISIONS 22): claude-sonnet-5-5, `medium` effort to understand a report (structured output),
// `low` for the spoken reply. Server-side refusal fallbacks are on (`fallbacks: "default"`, beta
// server-side-fallback-2026-07-01), and stop_reason is checked before any content is read.
// Forced tool_choice is a 400 on Sonnet 5.5, so the understand step uses structured outputs (output_config.format).
import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import { KINDS, type Kind, type Lang, type Urgency } from '../shared/types.js'

export const CLAUDE_MODEL = 'claude-sonnet-5-5'
const BETAS: Anthropic.Beta.AnthropicBeta[] = ['server-side-fallback-2026-07-01']

let client: Anthropic | null = null
function claude(): Anthropic {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) throw new Error('ANTHROPIC_API_KEY missing')
  client ??= new Anthropic({ apiKey: key.replace(/^["']|["']$/g, ''), maxRetries: 1, timeout: 20_000 })
  return client
}

export interface Usage {
  input_tokens?: number | null
  output_tokens?: number | null
  cache_read_input_tokens?: number | null
  cache_creation_input_tokens?: number | null
}

export class ClaudeStepError extends Error {
  constructor(message: string, public usage?: Usage) {
    super(message)
  }
}

// ---- understand ----

// Field order matters: the turn reads the early fields (through `urgency`) from the stream and starts the reply while
// the summaries are still being written. Structured outputs keep the schema's property order.
const UnderstandSchema = z.object({
  is_report: z.boolean(),
  publishable: z.boolean(),
  kind: z.enum(KINDS as [Kind, ...Kind[]]),
  place_words: z.array(z.string()),
  geocode_query: z.string(),
  lang: z.enum(['hi', 'en', 'hinglish']),
  urgency: z.enum(['low', 'normal', 'high']),
  summary_en: z.string(),
  summary_hi: z.string(),
  unpublishable_reason: z.string(),
})
export type Understanding = z.infer<typeof UnderstandSchema>

const UNDERSTAND_SYSTEM = `You sort messages for Indore Saathi, a civic assistant that puts what citizens of Indore, India report on a shared live city map. Citizens speak or type Hindi, English or Hinglish (Hindi in Roman letters); a spoken message reaches you as a speech-to-text transcript, so allow for small recognition errors in names.

Fill every field:
- is_report: true when the message reports a problem or a situation at a place in the city. False for a greeting, a question, thanks, small talk, or a message that only names a place (an answer to "where is this?").
- publishable: false only for abuse, spam, or a message mostly about a private person (names, phone numbers, accusations against someone). An angry complaint about a public problem is publishable.
- kind: garbage (waste, overflowing bins, dumping, dirty toilets' surroundings), safety (dark spots, broken streetlights, unsafe stretches, harassment risk), water (leaks, waterlogging, blocked drains, no water), road (potholes, broken or blocked roads), crowd (crowding, long queues, crush risk), event (something happening at an event), place (a facility problem at a place: toilets, parking, signs, access), other.
- place_words: each place or landmark named, once, as said; when it was said in Devanagari add its usual English spelling after it, e.g. ["राजवाड़ा", "Rajwada", "food court"]. Empty when no place is named. Never invent a place.
- geocode_query: the most specific named place as one map search string in English letters, e.g. "Brilliant Convention Centre" or "56 Dukan". Empty when no place is named.
- lang: hi when the message is mainly Hindi in Devanagari (English nouns mixed in are fine), hinglish when Hindi is written in Roman letters, en for English.
- urgency: high when people are in danger now (open manhole, live wire, fire, crush risk), low for minor upkeep, else normal.
- summary_en: one short line in English for the public map, at most 12 words, no names or personal details, e.g. "Bins overflowing near the food court".
- summary_hi: the same line in Hindi (Devanagari).
- unpublishable_reason: when not publishable, one short polite English reason; else empty.`

export interface UnderstandResult {
  u: Understanding
  usage: Usage
  model: string
}

/** The fields before the summaries, available while the stream is still running. */
export type EarlyUnderstanding = Pick<Understanding, 'is_report' | 'publishable' | 'kind' | 'place_words' | 'geocode_query' | 'lang' | 'urgency'>
const EARLY_CUT = /,\s*"summary_en"\s*:/

export async function understand(
  text: string,
  ctx: { sharedPin: boolean; pendingSummary?: string },
  onEarly?: (e: EarlyUnderstanding) => void,
): Promise<UnderstandResult> {
  const lines = [`Citizen's message: ${text}`]
  if (ctx.sharedPin) lines.push('The citizen also shared a location pin with this message.')
  if (ctx.pendingSummary) lines.push(`Their previous report is waiting for a place ("${ctx.pendingSummary}"); this message may only answer where it is.`)
  const stream = claude().beta.messages.stream({
    model: CLAUDE_MODEL,
    max_tokens: 4000,
    betas: BETAS,
    fallbacks: 'default',
    output_config: { effort: 'medium', format: betaZodOutputFormat(UnderstandSchema) },
    system: UNDERSTAND_SYSTEM,
    messages: [{ role: 'user', content: lines.join('\n') }],
  })
  if (onEarly) {
    let fired = false
    stream.on('text', (_delta, snapshot) => {
      if (fired) return
      const m = EARLY_CUT.exec(snapshot)
      if (!m) return
      fired = true
      try {
        onEarly(JSON.parse(`${snapshot.slice(snapshot.indexOf('{'), m.index)}}`) as EarlyUnderstanding)
      } catch {
        // a prefix that does not parse: the turn simply waits for the whole answer
      }
    })
  }
  const res = await stream.finalMessage()
  if (res.stop_reason === 'refusal') throw new ClaudeStepError(`refusal (${res.stop_details?.category ?? 'no category'})`, res.usage)
  if (res.stop_reason === 'max_tokens') throw new ClaudeStepError('max_tokens', res.usage)
  if (!res.parsed_output) throw new ClaudeStepError(`no parsed output (${res.stop_reason})`, res.usage)
  return { u: res.parsed_output, usage: res.usage, model: res.model }
}

// ---- reply ----

const REPLY_SYSTEM = `You are Saathi, the voice assistant citizens of Indore use to report civic problems onto a shared live city map that officials also see. Write what Saathi says back, spoken aloud: one sentence, or two very short ones, at most 18 words in all, warm and plain.
- Answer in the citizen's language and script: Hindi in Devanagari when they used Hindi, Hinglish in Roman letters when they used Hinglish, English otherwise.
- Use only the facts given. If a count is given, say it as given. Never promise a fix or a time.
- No emojis, lists, markdown or quotation marks.
- When the message was not a report, answer briefly and say they can tell you about any problem in the city (garbage, dark spots, water, roads, crowds) by voice or text.`

export interface ReplyFacts {
  citizen_said: string
  lang: Lang
  outcome: 'new_pin' | 'merged' | 'not_report' | 'not_publishable' | 'placed_pending'
  kind?: Kind
  place_name?: string
  /** How many reports this pin now has (counted in code). */
  count?: number
  urgency?: Urgency
  reason?: string
}

export interface ReplyResult {
  text: string
  usage: Usage
  model: string
}

export async function reply(facts: ReplyFacts, signal?: AbortSignal): Promise<ReplyResult> {
  const res = await claude().beta.messages.create(
    {
      model: CLAUDE_MODEL,
      max_tokens: 1000,
      betas: BETAS,
      fallbacks: 'default',
      output_config: { effort: 'low' },
      system: REPLY_SYSTEM,
      messages: [{ role: 'user', content: `Facts (JSON):\n${JSON.stringify(facts)}\n\nWrite Saathi's reply.` }],
    },
    { signal },
  )
  if (res.stop_reason === 'refusal') throw new ClaudeStepError(`refusal (${res.stop_details?.category ?? 'no category'})`, res.usage)
  const text = res.content
    .map((b) => (b.type === 'text' ? b.text : ''))
    .join('')
    .replace(/[*_#`"“”]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!text) throw new ClaudeStepError(`empty reply (${res.stop_reason})`, res.usage)
  return { text, usage: res.usage, model: res.model }
}
