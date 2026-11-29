// B8: the citizen photo check (contract/README.md, Story, "POST /api/turn additions"). After a report's pin is placed,
// claude-sonnet-5-5 looks at the citizen's live photo next to the report (kind, place, the one-line summary) and answers,
// as structured output: does the photo show this problem (yes, no or unsure), and does it show a person or a readable
// number plate (yes or no). The crew check's pattern (web/server/crew/check.ts): server-side refusal fallbacks on,
// stop_reason checked before the answer is read, the call goes through the turn's SpendLedger. At the cap, or on any
// failure, the answer is `unsure` with a plain reason, so a report is never blocked or delayed by its photo.
import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import type { Kind, PhotoCheck, TraceStep } from '../../shared/types.js'
import { claudeCost, type SpendLedger } from '../spend.js'
import { errText } from '../util.js'

export const CITIZEN_CHECK_MODEL = 'claude-sonnet-5-5'
export const CITIZEN_CHECK_EFFORT = 'medium'
const BETAS: Anthropic.Beta.AnthropicBeta[] = ['server-side-fallback-2026-07-01']
/** A 1280 px photo is about 1,600 input tokens; with the prompt and medium-effort thinking a check costs 1 to 2 cents. */
const CHECK_ESTIMATE_USD = 0.03

let client: Anthropic | null = null
function claude(): Anthropic {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) throw new Error('ANTHROPIC_API_KEY missing')
  client ??= new Anthropic({ apiKey: key.replace(/^["']|["']$/g, ''), maxRetries: 1, timeout: 30_000 })
  return client
}

const CheckSchema = z.object({
  matches: z.enum(['yes', 'no', 'unsure']),
  people_or_plates: z.enum(['yes', 'no']),
  reason: z.string(),
})

/** What the problem looks like, per kind, so the check knows what to look for. */
const LOOKS: Record<Kind, string> = {
  garbage: 'overflowing bins, garbage or bags on the ground, litter piled up',
  safety: 'a dark stretch of road or lane, a broken or unlit streetlight, or a hazard on the way',
  water: 'water leaking, standing, flooding or overflowing from a drain or pipe',
  road: 'a pothole, a broken road surface, or a road blocked by something',
  crowd: 'a dense crowd or a jam of people or vehicles',
  event: 'a problem at an event spot',
  place: 'a problem with a public facility',
  emergency: 'an emergency scene',
  other: 'the problem the citizen describes',
}

const SYSTEM = `You check a citizen's live photo for Indore's city map, before it is shown publicly on the issue's page. You get the report (the kind of problem, the place, a one-line summary) and the photo the citizen took.

Answer three fields:
- matches: "yes" only when the photo clearly shows this kind of problem in a public place that fits the report (you cannot check the exact location from a photo; judge whether the scene fits). "no" when the photo clearly shows something else, or the problem plainly is not there. "unsure" when the photo is blank, dark, blurred, cropped so the scene is hidden, a screenshot or a picture of a screen, or you cannot judge.
- people_or_plates: "yes" when any person (a face or a recognisable figure, even small or in the background) or a readable vehicle number plate is visible; otherwise "no". When in doubt, "yes": the photo then stays with officials only.
- reason: one short sentence in English, at most 14 words, saying what the photo shows, e.g. "Two bins overflow onto the pavement beside food carts at night." Never names, faces described in detail, or other personal details.`

export interface CitizenCheckResult {
  check: PhotoCheck
  step: TraceStep
  /** The call did not run (cap) or failed: the answer is the plain `unsure`. */
  fallback?: 'cap' | 'error' | 'refusal' | 'max_tokens'
}

const DATA_URL = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/
const unsure = (reason: string): Omit<PhotoCheck, 'at'> => ({ matches: 'unsure', people_or_plates: 'yes', reason })
const CAP_REASON = 'The photo check is paused: Saathi has used its demo budget.'
const ERROR_REASON = 'The photo check could not run just now.'

/** Run the check on one citizen photo (an image data URL). Never throws: failures come back as `unsure`, which keeps
 *  the photo officials-only and the pin as it was. */
export async function checkCitizenPhoto(
  report: { kind: Kind; place_name: string; summary: string },
  dataUrl: string,
  ledger: SpendLedger,
): Promise<CitizenCheckResult> {
  const t0 = performance.now()
  const ms = () => Math.round(performance.now() - t0)
  const at = () => new Date().toISOString()
  const who = { who: 'citizen' }
  if (ledger.blocked('anthropic', CHECK_ESTIMATE_USD)) {
    return { check: { ...unsure(CAP_REASON), at: at() }, fallback: 'cap', step: { step: 'photo_check', ms: ms(), ok: true, detail: { ...who, matches: 'unsure', cap: 'anthropic' } } }
  }
  const m = DATA_URL.exec(dataUrl)
  if (!m) return { check: { ...unsure(ERROR_REASON), at: at() }, fallback: 'error', step: { step: 'photo_check', ms: ms(), ok: false, detail: { ...who, error: 'not an image data URL' } } }
  const media_type = (m[1] === 'image/jpg' ? 'image/jpeg' : m[1]) as 'image/jpeg' | 'image/png' | 'image/webp'
  const data = m[2].replace(/\s+/g, '')

  const lines = [
    `Kind of problem: ${report.kind}`,
    `Place: ${report.place_name}`,
    `The report in one line: ${report.summary}`,
    `This problem looks like: ${LOOKS[report.kind] ?? LOOKS.other}.`,
    "Here is the citizen's live photo. Check it.",
  ]
  try {
    const res = await claude().beta.messages.parse({
      model: CITIZEN_CHECK_MODEL,
      max_tokens: 4000,
      betas: BETAS,
      fallbacks: 'default',
      output_config: { effort: CITIZEN_CHECK_EFFORT, format: betaZodOutputFormat(CheckSchema) },
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type, data } },
            { type: 'text', text: lines.join('\n') },
          ],
        },
      ],
    })
    ledger.add('anthropic', claudeCost(res.usage))
    const base = { step: 'photo_check' as const, model: res.model, effort: CITIZEN_CHECK_EFFORT, ms: ms() }
    if (res.stop_reason === 'refusal') {
      return { check: { ...unsure(ERROR_REASON), at: at(), model: res.model }, fallback: 'refusal', step: { ...base, ok: false, detail: { ...who, stop: 'refusal', category: res.stop_details?.category ?? null } } }
    }
    if (res.stop_reason === 'max_tokens' || !res.parsed_output) {
      return { check: { ...unsure(ERROR_REASON), at: at(), model: res.model }, fallback: 'max_tokens', step: { ...base, ok: false, detail: { ...who, stop: res.stop_reason ?? null } } }
    }
    const v = res.parsed_output
    const check: PhotoCheck = { matches: v.matches, people_or_plates: v.people_or_plates, reason: sentence(v.reason) || ERROR_REASON, at: at(), model: res.model }
    return {
      check,
      step: {
        ...base,
        ok: true,
        detail: { ...who, matches: check.matches, people_or_plates: check.people_or_plates, stop: res.stop_reason ?? null, in_tokens: res.usage.input_tokens ?? null, out_tokens: res.usage.output_tokens ?? null },
      },
    }
  } catch (e) {
    console.error(`[report] photo check: ${errText(e)}`)
    return {
      check: { ...unsure(ERROR_REASON), at: at() },
      fallback: 'error',
      step: { step: 'photo_check', model: CITIZEN_CHECK_MODEL, effort: CITIZEN_CHECK_EFFORT, ms: ms(), ok: false, detail: { ...who, error: errText(e).slice(0, 120) } },
    }
  }
}

/** One clean line: no quotes or markdown, ends with a full stop. */
function sentence(s: string): string {
  const t = s.replace(/[*_#`"“”]/g, '').replace(/\s+/g, ' ').trim()
  if (!t) return ''
  return /[.!?]$/.test(t) ? t : `${t}.`
}
