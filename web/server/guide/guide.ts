// Chapter 2's tour guide (B9 SCENE lane; contract/README.md, "The guide"). Saathi answers questions about Rajwada only
// from the checked fact sheet, the in-game stall and tonight's simulated events; anything else gets "I don't know".
// Tappable questions answer from their stored, grounded answer (no AI, instant, also at the cap). Free questions go to
// Sonnet 5.5 at low effort with structured output { known, text, fact_ids, from }; code then checks the grounding (a
// "known" answer from the facts must cite at least one real fact id, else it becomes "I don't know").
import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import type { GuideAnswer, GuideFile, GuideQuestion, Lang, StallContent } from '../../shared/types.js'
// The fact sheet: DATA's checked facts, the five tappable questions with their grounded answers, tonight's simulated
// events. The client reads the same file (web/src/components/story/scene/guideContent.ts).
import guideJson from '../../content/story/guide.json' with { type: 'json' }
import stallJson from '../../content/story/stall.json' with { type: 'json' }

export const GUIDE = guideJson as unknown as GuideFile
export const STALL = stallJson as unknown as StallContent
export const GUIDE_MODEL = 'claude-sonnet-5-5'
export const GUIDE_EFFORT = 'low'
const BETAS: Anthropic.Beta.AnthropicBeta[] = ['server-side-fallback-2026-07-01']

let client: Anthropic | null = null
function claude(): Anthropic {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) throw new Error('ANTHROPIC_API_KEY missing')
  client ??= new Anthropic({ apiKey: key.replace(/^["']|["']$/g, ''), maxRetries: 1, timeout: 15_000 })
  return client
}

/** The line for anything the material does not cover, in the asker's language. */
export function dontKnow(lang: Lang): string {
  if (lang === 'hi') return 'यह मुझे नहीं पता। इसके इतिहास, खाने, ख़रीदारी या समय के बारे में पूछिए।'
  if (lang === 'hinglish') return 'Yeh mujhe nahi pata. Iske itihaas, khaane, shopping ya timings ke baare mein poochhiye.'
  return "I don't know that one; ask me about its history, food, shopping or hours."
}
/** At the cap a free question gets "I don't know" plus this notice; the tappable questions keep working. */
export const GUIDE_CAP_NOTICE = 'Saathi has used its demo budget, so for now it answers the questions below.'

export function findQuestion(id: string): GuideQuestion | undefined {
  return GUIDE.questions.find((q) => q.id === id)
}

/** A tappable question's stored answer (Hindi when asked in Hindi, else English). */
export function storedAnswer(q: GuideQuestion, lang: Lang): GuideAnswer {
  const hi = lang === 'hi' && q.answer_hi
  return { text: hi ? q.answer_hi! : q.answer_en, lang: hi ? 'hi' : 'en', known: true, fact_ids: q.fact_ids, from: q.from }
}

// ---- the free question

const AnswerSchema = z.object({
  known: z.boolean(),
  text: z.string(),
  fact_ids: z.array(z.string()),
  from: z.enum(['facts', 'stall', 'events', 'none']),
})

const NEUTRAL_VOICE =
  'Saathi is gender-neutral: in Hindi and Hinglish never give Saathi a gendered first-person verb form; use the plural हम forms or neutral constructions.'

/** The only material the guide may use, as plain lines with ids. Built once. */
const MATERIAL = (() => {
  const facts = GUIDE.facts.map((f) => `[${f.id}] (${f.topic}) ${f.text_en}`)
  const menu = STALL.menu.map((m) => `${m.name_en} ₹${m.price_inr}`).join(', ')
  const stall = `${STALL.name_en} (${STALL.name_hi}), a SIMULATED stall in this game at the Rajwada food stalls, run by ${STALL.owner_name} (a fictional person). Menu: ${menu}. Tonight's offer (simulated): ${STALL.offer.text_en}.`
  const events = GUIDE.events.map((e) => `[${e.id}] (simulated, in the game) ${e.text_en}`)
  return `FACTS (checked, each with a source):\n${facts.join('\n')}\n\nTHE STALL:\n${stall}\n\nTONIGHT'S EVENTS:\n${events.join('\n')}`
})()

const SYSTEM = `You are Saathi, a friendly tour guide on a visitor's phone at Rajwada, the Holkar palace in Indore, India. You answer one question about the place, spoken aloud.

Use ONLY the material below. Never add a fact, a date, a time, a price, a name or a place that is not in it, even one you are sure of. If the material does not answer the question, set known to false, from to "none", fact_ids to an empty list and text to an empty string.

When you can answer:
- text: one to three short sentences (at most 45 words), warm and plain, for speaking aloud. No lists, markdown, emojis or quotation marks.
- Reply in the asker's language and script: Hindi in Devanagari when they asked in Hindi, Hinglish in Roman letters when they asked in Hinglish, English otherwise.
- When you use the stall or the events, say that they are simulated, in the game (in Hindi: सिम्युलेटेड, never नकली).
- fact_ids: the ids in square brackets of every fact you used (empty when you used only the stall).
- from: "facts" when facts carry the answer, "stall" when only the stall does, "events" when the events do.
- ${NEUTRAL_VOICE}

${MATERIAL}`

export interface AskResult {
  answer: GuideAnswer
  usage: { input_tokens?: number | null; output_tokens?: number | null; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null }
  model: string
  ms: number
}

const DEVANAGARI = /[ऀ-ॿ]/
const FACT_IDS = new Set(GUIDE.facts.map((f) => f.id))
const EVENT_IDS = new Set(GUIDE.events.map((e) => e.id))
const clean = (s: string) => s.replace(/[*_#`"“”]/g, '').replace(/\s+/g, ' ').trim()

/** One free question, through Sonnet 5.5 at low effort. `lang` is the asker's language (code's guess). */
export async function askGuide(question: string, lang: Lang): Promise<AskResult> {
  const t0 = performance.now()
  const res = await claude().beta.messages.parse(
    {
      model: GUIDE_MODEL,
      max_tokens: 2000,
      betas: BETAS,
      fallbacks: 'default',
      output_config: { effort: GUIDE_EFFORT, format: betaZodOutputFormat(AnswerSchema) },
      system: SYSTEM,
      messages: [{ role: 'user', content: `The visitor asks (language: ${lang}): ${question}` }],
    },
    { maxRetries: 0 },
  )
  const ms = Math.round(performance.now() - t0)
  if (res.stop_reason === 'refusal') throw Object.assign(new Error(`refusal (${res.stop_details?.category ?? 'no category'})`), { usage: res.usage })
  const out = res.parsed_output
  if (!out) throw Object.assign(new Error(`no parsed output (${res.stop_reason})`), { usage: res.usage })
  const ids = out.fact_ids.filter((id) => FACT_IDS.has(id) || EVENT_IDS.has(id))
  const text = clean(out.text)
  // The grounding check, in code: a known answer needs its material (a fact id for "facts"), and some words.
  const grounded = out.known && !!text && out.from !== 'none' && (out.from !== 'facts' || ids.some((id) => FACT_IDS.has(id)))
  const answerLang: Lang = DEVANAGARI.test(text) ? 'hi' : lang === 'hi' ? 'en' : lang
  const answer: GuideAnswer = grounded
    ? { text, lang: answerLang, known: true, fact_ids: ids, from: out.from, model: res.model || GUIDE_MODEL, effort: GUIDE_EFFORT }
    : { text: dontKnow(lang), lang, known: false, fact_ids: [], from: 'none', model: res.model || GUIDE_MODEL, effort: GUIDE_EFFORT }
  return { answer, usage: res.usage, model: res.model || GUIDE_MODEL, ms }
}

// ---- voice: a warm instance keeps the last few clips (the tappable answers repeat), so a repeat costs nothing

const CLIPS = new Map<string, Uint8Array>()
export function cachedClip(text: string): Uint8Array | undefined {
  return CLIPS.get(text)
}
export function keepClip(text: string, bytes: Uint8Array) {
  CLIPS.set(text, bytes)
  if (CLIPS.size > 24) CLIPS.delete(CLIPS.keys().next().value as string)
}
