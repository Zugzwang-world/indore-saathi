// Claude, server-only (DECISIONS 22): claude-sonnet-5-5, `medium` effort to understand a report (structured output),
// `low` for the spoken reply. Server-side refusal fallbacks are on (`fallbacks: "default"`, beta
// server-side-fallback-2026-07-01), and stop_reason is checked before any content is read.
// Forced tool_choice is a 400 on Sonnet 5.5, so the understand step uses structured outputs (output_config.format).
import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import { KINDS, SIGNALS, type Kind, type Lang, type Signal, type Urgency } from '../shared/types.js'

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

// Field order matters: the turn reads the early fields (through `urgency`) from the stream and starts the reply, and
// stores the pin once `summary_en` is in, while the Hindi summary is still being written. Structured outputs keep the
// schema's property order.
const UnderstandSchema = z.object({
  is_report: z.boolean(),
  intent: z.enum(['report', 'place_story', 'other']),
  publishable: z.boolean(),
  kind: z.enum(KINDS as [Kind, ...Kind[]]),
  second_issue_kind: z.enum(['none', ...KINDS] as ['none', ...Kind[]]),
  second_issue_words: z.string(),
  place_words: z.array(z.string()),
  lang: z.enum(['hi', 'en', 'hinglish']),
  urgency: z.enum(['low', 'normal', 'high']),
  signals: z.array(z.enum(SIGNALS as [Signal, ...Signal[]])),
  summary_en: z.string(),
  geocode_query: z.string(),
  summary_hi: z.string(),
  unpublishable_reason: z.string(),
})
export type Understanding = z.infer<typeof UnderstandSchema>

const UNDERSTAND_SYSTEM = `You sort messages for Indore Saathi, a civic assistant that puts what citizens of Indore, India report on a shared live city map. Citizens speak or type Hindi, English or Hinglish (Hindi in Roman letters); a spoken message reaches you as a speech-to-text transcript, often a mix of Devanagari and Latin words, so allow for small recognition errors in names.

Fill every field:
- is_report: true when the message reports a problem or a situation at a place in the city. False for a greeting, a question, thanks, small talk, or a message that only names a place (an answer to "where is this?").
- intent: place_story when they ask to hear about a place, its story or its history ("Rajwada ke baare mein batao", "राजवाड़ा के बारे में बताइए", "Tell me about Rajwada"; is_report is then false, and place_words names the place); report when is_report is true; other otherwise. Never tell the story yourself: Saathi speaks a checked text for it.
- publishable: false only for abuse, spam, or a message mostly about a private person (names, phone numbers, accusations against someone). An angry complaint about a public problem is publishable.
- kind: garbage (waste, overflowing bins, dumping, dirty toilets' surroundings), safety (dark spots, broken streetlights, unsafe stretches, harassment risk, places unsafe for women or girls), water (leaks, waterlogging, blocked drains, no water), road (potholes, broken or blocked roads), crowd (crowding, long queues, crush risk), event (something happening at an event), place (a facility problem at a place: toilets, parking, signs, access), emergency (someone is hurt or in danger right now and needs help: an accident with someone injured, a fire, a medical emergency such as a person who collapsed, is unconscious, bleeding or not breathing), other. A crash or collision where no one is hurt stays road; smoke from burning garbage with no fire spreading stays garbage. When the message raises two different problems, kind is the first one mentioned.
- second_issue_kind: when the message raises a second, different problem (another kind, or the same kind somewhere else), its kind; else none.
- second_issue_words: that second problem in 2 to 5 words, in the citizen's language and script ("the dark road", "andhere wali sadak", "सड़क का गड्ढा"); empty when none.
- place_words: each place or landmark named, once, as said; when it was said in Devanagari or in mixed scripts, add its plain English name after it, e.g. ["राजवाड़ा", "Rajwada", "parking वाली road", "parking road", "food court"]. Empty when no place is named. Never invent a place.
- geocode_query: the most specific named place as one map search string in English letters, e.g. "Brilliant Convention Centre" or "56 Dukan". Empty when no place is named.
- lang: hi when the message is mainly Hindi in Devanagari (English nouns mixed in are fine), hinglish when Hindi is written in Roman letters, en for English.
- urgency: high when people are in danger now (open manhole, live wire, fire, crush risk), low for minor upkeep, else normal. An emergency is always high.
- signals: every one that applies, else an empty list: women_safety (harassment, eve teasing, women or girls unsafe, a woman or girl alone at night, "ladkiyon ke liye", "महिलाओं के लिए"), dark_spot (no streetlights, a dark stretch), congestion (traffic jam, vehicles stuck), blocked_road (a road or way blocked), venue_crowd (crowding at a venue's gate, entry or queue), medical (someone collapsed, unconscious, bleeding, not breathing, needs an ambulance), fire (fire or spreading smoke), accident (a collision or crash).
- summary_en: one short line in English for the public map, at most 12 words, no names or personal details, e.g. "Bins overflowing near the food court". About the first problem only, when there are two.
- summary_hi: the same line in Hindi (Devanagari).
- unpublishable_reason: when not publishable, one short polite English reason; else empty.`

export interface UnderstandResult {
  u: Understanding
  usage: Usage
  model: string
}

/** The fields before the summaries, available while the stream is still running. */
export type EarlyUnderstanding = Pick<
  Understanding,
  'is_report' | 'intent' | 'publishable' | 'kind' | 'second_issue_kind' | 'second_issue_words' | 'place_words' | 'lang' | 'urgency' | 'signals'
>
/** Everything but the Hindi summary and the refusal reason: enough to place, merge, store and show the pin. */
export type CoreUnderstanding = EarlyUnderstanding & Pick<Understanding, 'summary_en' | 'geocode_query'>

const EARLY_CUT = /,\s*"summary_en"\s*:/
const CORE_CUT = /,\s*"summary_hi"\s*:/

export interface UnderstandCall {
  /** Resolves once summary_en is written (or with the whole answer, if the cut is never seen). */
  core: Promise<{ u: CoreUnderstanding; ms: number }>
  /** The whole answer, validated against the schema, with usage for the spend ledger. */
  done: Promise<UnderstandResult>
}

/** One structured understand call, streamed. `onEarly` fires with kind, place words and language (the turn starts the
 *  reply from them); `core` resolves when the English summary is in (the turn stores and shows the pin); `done` brings
 *  the Hindi summary and the usage. */
export function understand(text: string, ctx: { sharedPin: boolean; pendingSummary?: string }, onEarly?: (e: EarlyUnderstanding) => void): UnderstandCall {
  const t0 = performance.now()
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
  const prefix = (snapshot: string, cut: number): unknown => JSON.parse(`${snapshot.slice(snapshot.indexOf('{'), cut)}}`)

  let resolveCore!: (v: { u: CoreUnderstanding; ms: number }) => void
  let rejectCore!: (e: unknown) => void
  let coreSettled = false
  const core = new Promise<{ u: CoreUnderstanding; ms: number }>((res, rej) => {
    resolveCore = res
    rejectCore = rej
  })
  let earlyFired = false
  stream.on('text', (_delta, snapshot) => {
    if (onEarly && !earlyFired) {
      const m = EARLY_CUT.exec(snapshot)
      if (m) {
        earlyFired = true
        try {
          onEarly(prefix(snapshot, m.index) as EarlyUnderstanding)
        } catch {
          // a prefix that does not parse: the turn simply waits for the rest
        }
      }
    }
    if (!coreSettled) {
      const m = CORE_CUT.exec(snapshot)
      if (m) {
        try {
          const u = prefix(snapshot, m.index) as CoreUnderstanding
          coreSettled = true
          resolveCore({ u, ms: Math.round(performance.now() - t0) })
        } catch {
          // wait for the whole answer
        }
      }
    }
  })

  const done = (async (): Promise<UnderstandResult> => {
    const res = await stream.finalMessage()
    if (res.stop_reason === 'refusal') throw new ClaudeStepError(`refusal (${res.stop_details?.category ?? 'no category'})`, res.usage)
    if (res.stop_reason === 'max_tokens') throw new ClaudeStepError('max_tokens', res.usage)
    if (!res.parsed_output) throw new ClaudeStepError(`no parsed output (${res.stop_reason})`, res.usage)
    return { u: res.parsed_output, usage: res.usage, model: res.model }
  })()
  done.then(
    (r) => {
      if (coreSettled) return
      coreSettled = true
      resolveCore({ u: r.u, ms: Math.round(performance.now() - t0) })
    },
    (e) => {
      if (coreSettled) return
      coreSettled = true
      rejectCore(e)
    },
  )
  return { core, done }
}

// ---- reply ----

/** Saathi is gender-neutral (DECISIONS 39): one rule for every prompt that writes what Saathi says. */
const NEUTRAL_VOICE =
  'Saathi is gender-neutral: in Hindi and Hinglish never give Saathi a gendered first-person verb form (no पाया/पाई, करता/करती हूँ, गया/गई हूँ, paaya/paayi, karta/karti hoon); use the plural हम forms (हम ठीक से सुन नहीं पाए, hum dekh rahe hain) or neutral constructions (दर्ज हो गई है, Maine ... daal diya hai).'

const REPLY_SYSTEM = `You are Saathi, the voice assistant citizens of Indore use to report civic problems onto a shared live city map that officials also see. Write what Saathi says back, spoken aloud: exactly one short sentence of 12 to 18 words, warm and plain. The map card shows the details, so do not repeat them.
- Answer in the citizen's language and script: Hindi in Devanagari when they used Hindi, Hinglish in Roman letters when they used Hinglish, English otherwise.
- Use only the facts given. When the outcome is merged, say how many people have now reported it, using the count as given. Never promise a fix or a time.
- No emojis, lists, markdown or quotation marks.
- ${NEUTRAL_VOICE}
- When the message was not a report, answer in that one sentence and invite them to report any problem in the city by voice or text.
- When second_issue is given, only the first problem was filed: say plainly what was put on the map, then ask them to send the second problem as its own message so it gets its own pin (two short sentences are fine here). Never word it as if both were filed.`

export interface ReplyFacts {
  citizen_said: string
  lang: Lang
  outcome: 'new_pin' | 'merged' | 'not_report' | 'not_publishable'
  /** The citizen just told us where their earlier report is; it is now on the map. */
  after_location?: boolean
  kind?: Kind
  place_name?: string
  /** How many people have now reported this pin: distinct reporters, counted in code (B8: never the number of reports,
   *  so the reply agrees with the card's "2 reports, 1 person"). */
  count?: number
  urgency?: Urgency
  reason?: string
  /** A second, different problem in the same message: not filed; the reply asks for it as its own message. */
  second_issue?: { kind: Kind; words: string }
}

export interface ReplyResult {
  text: string
  usage: Usage
  model: string
  /** The second (hedge) request answered first. */
  hedged?: boolean
  /** Both requests went out: the spend ledger counts the aborted one at the winner's cost (an upper estimate). */
  both_billed?: boolean
}

// ---- the reply, written ahead (two variants, while understand still runs) ----

const VariantsSchema = z.object({ new_pin: z.string(), merged: z.string() })
const VARIANTS_SYSTEM = `You are Saathi, the voice assistant citizens of Indore use to report civic problems onto a shared live city map that officials also see. A citizen's message is being placed on the map right now. Write Saathi's spoken reply in two versions, each exactly one short sentence of 12 to 18 words, warm and plain, in the citizen's language and script (Hindi in Devanagari when they used Hindi, Hinglish in Roman letters when they used Hinglish, English otherwise):
- new_pin: this is the first report of this problem; it is now on the map.
- merged: others already reported the same problem; it must contain the placeholder {count}, which code replaces with the number of people who have now reported it (this citizen included). Write {count} exactly like that, never a number.
Never promise a fix or a time. No emojis, lists, markdown or quotation marks. ${NEUTRAL_VOICE} Write both for any report about the city (problems, crowds, events, places, facilities, fares); set both to empty only for a question, a greeting or abuse.`

export interface ReplyVariants {
  new_pin: string
  merged: string
  usage: Usage
  model: string
  ms: number
}

/** Both reply variants at low effort, from the citizen's words alone: started right after speech-to-text, so the line
 *  is ready when the merge is known. Code picks the variant and fills {count}; every number spoken comes from code. */
export async function replyVariants(citizenSaid: string): Promise<ReplyVariants> {
  const t0 = performance.now()
  const res = await claude().beta.messages.parse(
    {
      model: CLAUDE_MODEL,
      max_tokens: 1000,
      betas: BETAS,
      fallbacks: 'default',
      output_config: { effort: 'low', format: betaZodOutputFormat(VariantsSchema) },
      system: VARIANTS_SYSTEM,
      messages: [{ role: 'user', content: `Citizen's message: ${citizenSaid}` }],
    },
    { maxRetries: 0 },
  )
  if (res.stop_reason === 'refusal') throw new ClaudeStepError(`refusal (${res.stop_details?.category ?? 'no category'})`, res.usage)
  if (!res.parsed_output) throw new ClaudeStepError(`no parsed output (${res.stop_reason})`, res.usage)
  return {
    // A variant that corrected itself is dropped (empty): the turn then writes a fresh reply.
    new_pin: SELF_CORRECTION.test(res.parsed_output.new_pin) ? '' : cleanReply(res.parsed_output.new_pin),
    merged: SELF_CORRECTION.test(res.parsed_output.merged) ? '' : cleanReply(res.parsed_output.merged),
    usage: res.usage,
    model: res.model,
    ms: Math.round(performance.now() - t0),
  }
}

/** No first sentence by this time: send a second request and keep whichever writes its first sentence first (the API's
 *  time to first token sometimes jumps to several seconds). */
const REPLY_HEDGE_MS = 2000

const cleanReply = (s: string) =>
  s
    .replace(/[*_#`"“”]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
/** The first complete sentence of a streamed text: a terminator (. ! ? or the Devanagari danda) followed by a space,
 *  or a danda, ! or ? that ends the text so far (a full stop alone could still be a decimal point). */
const FIRST_SENTENCE = /^([\s\S]*?[.!?।])\s|^([\s\S]*?[!?।])$/

/** At low effort the model sometimes slips a Devanagari word into a Hinglish reply and then corrects itself inside the
 *  reply ("usका … Wait, I need to keep script consistent in Roman letters. …"). Such a reply is never shown or spoken. */
const SELF_CORRECTION = /\b(correction|corrected|let me fix|rewritten)\s*:|\bwait,|\bi need to\b|\bi should\b|\broman letters\b|\bkeep (the )?script\b|\bdevanagari\b/i
const DEVANAGARI_CHAR = /[ऀ-ॿ]/
export const SELF_CORRECTION_ERROR = 'reply rejected: it corrected itself or mixed scripts'

/** True when a finished reply must not be used (the caller falls back to the plain template). */
function rejectReply(text: string, lang: Lang): boolean {
  return SELF_CORRECTION.test(text) || (lang === 'hinglish' && DEVANAGARI_CHAR.test(text))
}

/** The first sentence of a finished line (the whole line when it has one). One clip per turn speaks only this. */
export function firstSentenceOf(line: string): string {
  const m = FIRST_SENTENCE.exec(`${line} `)
  return cleanReply(m?.[1] ?? m?.[2] ?? line) || line
}

/** The spoken reply, streamed. `onFirstSentence` fires once, as soon as the first sentence is complete (or with the
 *  whole text, if it never ends one), so the voice can start while the rest is written. */
export async function reply(facts: ReplyFacts, onFirstSentence?: (sentence: string) => void): Promise<ReplyResult> {
  const ctl = { a: new AbortController(), b: new AbortController() }
  let winner: 'a' | 'b' | null = null
  let hedgeStarted = false
  // The first request to produce a sentence (or to finish) wins; the other is aborted.
  const claim = (w: 'a' | 'b') => {
    if (winner) return winner === w
    winner = w
    ;(w === 'a' ? ctl.b : ctl.a).abort()
    return true
  }
  const run = (w: 'a' | 'b') =>
    replyOnce(facts, ctl[w].signal, (s) => {
      if (claim(w)) onFirstSentence?.(s)
    }).then((r) => {
      if (!claim(w)) throw new Error('reply lost the race')
      return { r, w }
    })
  let timer: ReturnType<typeof setTimeout> | undefined
  const a = run('a')
  const b = new Promise<{ r: ReplyResult; w: 'a' | 'b' }>((resolve, reject) => {
    timer = setTimeout(() => {
      if (winner) return reject(new Error('hedge not needed'))
      hedgeStarted = true
      run('b').then(resolve, reject)
    }, REPLY_HEDGE_MS)
  })
  try {
    const { r, w } = await Promise.any([a, b])
    return { ...r, hedged: w === 'b', both_billed: hedgeStarted }
  } catch (e) {
    // Prefer the model's own failure (a refusal, a self-correction) over the other request's abort.
    throw e instanceof AggregateError ? (e.errors.find((x) => x instanceof ClaudeStepError) ?? e.errors[0]) : e
  } finally {
    clearTimeout(timer)
  }
}

async function replyOnce(facts: ReplyFacts, signal: AbortSignal, onFirst: (sentence: string) => void): Promise<ReplyResult> {
  const stream = claude().beta.messages.stream(
    {
      model: CLAUDE_MODEL,
      max_tokens: 1000,
      betas: BETAS,
      fallbacks: 'default',
      output_config: { effort: 'low' },
      system: REPLY_SYSTEM,
      messages: [{ role: 'user', content: `Facts (JSON):\n${JSON.stringify(facts)}\n\nWrite Saathi's reply.` }],
    },
    { signal, maxRetries: 0 },
  )
  let fired = false
  stream.on('text', (_delta, snapshot) => {
    if (fired) return
    const m = FIRST_SENTENCE.exec(snapshot)
    const s = m ? cleanReply(m[1] ?? m[2] ?? '') : ''
    if (s) {
      fired = true
      // A first sentence that will be rejected starts no voice (the template's voice starts instead).
      if (!rejectReply(s, facts.lang)) onFirst(s)
    }
  })
  const res = await stream.finalMessage()
  if (res.stop_reason === 'refusal') throw new ClaudeStepError(`refusal (${res.stop_details?.category ?? 'no category'})`, res.usage)
  const text = cleanReply(res.content.map((b) => (b.type === 'text' ? b.text : '')).join(''))
  if (!text) throw new ClaudeStepError(`empty reply (${res.stop_reason})`, res.usage)
  // A reply that corrected itself, or a Hinglish reply with Devanagari in it, is never spoken: the caller falls back
  // to the plain template.
  if (rejectReply(text, facts.lang)) throw new ClaudeStepError(SELF_CORRECTION_ERROR, res.usage)
  if (!fired) {
    fired = true
    onFirst(text)
  }
  return { text, usage: res.usage, model: res.model }
}
