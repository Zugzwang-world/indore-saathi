// B7: the AI photo check (contract/README.md, City Ops, "The crew and the photo check"). Before a task's pin closes,
// claude-sonnet-5-5 looks at the crew's "done" photo next to the task (kind, place, what) and answers, as structured
// output: fixed, not_fixed or unsure, with a one-line reason in English and Hindi. Strict by design: a closure on a
// doubtful photo would tell citizens a problem is fixed when it is not. Server-side refusal fallbacks are on, the
// stop_reason is checked before the answer is read, and the call goes through the turn's SpendLedger. At the cap, or on
// any failure, the answer is `unsure` with a plain reason, so the task goes back to the crew and never closes by itself.
import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import type { Kind, Task, TraceStep } from '../../shared/types.js'
import { claudeCost, type SpendLedger } from '../spend.js'
import { errText } from '../util.js'

export const CHECK_MODEL = 'claude-sonnet-5-5'
export const CHECK_EFFORT = 'medium'
const BETAS: Anthropic.Beta.AnthropicBeta[] = ['server-side-fallback-2026-07-01']
/** A 1280 px photo is about 1,600 input tokens; with the prompt and medium-effort thinking a check costs about 1 to 2
 *  cents. The ledger refuses the call when this much would cross the cap. */
const CHECK_ESTIMATE_USD = 0.03

let client: Anthropic | null = null
function claude(): Anthropic {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) throw new Error('ANTHROPIC_API_KEY missing')
  client ??= new Anthropic({ apiKey: key.replace(/^["']|["']$/g, ''), maxRetries: 1, timeout: 45_000 })
  return client
}

const VerdictSchema = z.object({
  result: z.enum(['fixed', 'not_fixed', 'unsure']),
  reason_en: z.string(),
  reason_hi: z.string(),
})
export type Verdict = z.infer<typeof VerdictSchema>

/** What "fixed" looks like, per kind, so the check knows what to look for. */
const FIXED_LOOKS: Record<Kind, string> = {
  garbage: 'the bins are emptied (not overflowing) and the ground around them is clear of litter and garbage bags',
  safety: 'the spot is lit (the streetlight or lamp is working) or the hazard is gone',
  water: 'no water is leaking, standing or overflowing, and the drain or pipe looks repaired',
  road: 'the pothole is filled or the road is clear and passable',
  crowd: 'the area is orderly, with the crowd thinned or managed (barriers or marshals in place)',
  event: 'the problem at the event spot is visibly resolved',
  place: 'the facility problem is visibly resolved',
  emergency: 'the scene is clear and the hazard is gone',
  other: 'the problem described is visibly resolved',
}

const SYSTEM = `You check a field crew's "done" photo for Indore's city operations, before the citizens who reported a problem are told it is fixed. You get the task (the kind of problem, the place, what the crew was sent to do) and one photo the crew sent.

Answer with one result:
- fixed: only when the photo clearly shows this kind of problem gone in a scene that fits the task (a public place of that kind). You cannot check the exact location from a photo; judge whether the scene fits. A place is often named after the nearest landmark (a palace, a square, a temple) while the spot itself is a street, lane or corner near it: never ask for the landmark to be visible.
- not_fixed: when the photo clearly shows the problem still there (for garbage: bins still overflowing, garbage or bags on the ground).
- unsure: when the photo does not show the place or the problem: blank, dark, blurred or cropped so the surroundings are hidden, unrelated to the task, a screenshot or a picture of a screen, or anything else you cannot judge.

Be strict. A closure on a doubtful photo tells citizens a problem is fixed when it is not, so say fixed only when you are confident. Between fixed and anything else, choose the other.

reason_en: one short sentence in English, at most 14 words, saying what the photo shows, e.g. "The bins are still overflowing onto the ground." No names or personal details.
reason_hi: the same sentence in Hindi (Devanagari), plain and neutral: describe the scene in the passive or with the scene as the subject (e.g. "डिब्बे अब भी भरे हैं और कचरा ज़मीन पर फैला है।"), never a gendered first person.`

export interface CheckResult {
  verdict: Verdict
  model?: string
  step: TraceStep
  /** The call did not run (cap) or failed: the verdict is the plain `unsure` line. */
  fallback?: 'cap' | 'error' | 'refusal' | 'max_tokens'
}

const CAP_VERDICT: Verdict = {
  result: 'unsure',
  reason_en: "The photo check is paused: Saathi has used its demo budget.",
  reason_hi: 'आज के बजट के कारण फ़ोटो की जाँच रुकी हुई है।',
}
const ERROR_VERDICT: Verdict = {
  result: 'unsure',
  reason_en: 'The photo check could not run just now.',
  reason_hi: 'फ़ोटो की जाँच अभी नहीं हो सकी।',
}

const DATA_URL = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/

/** Run the check on one photo (an image data URL). Never throws: failures come back as `unsure`. */
export async function checkPhoto(task: Pick<Task, 'kind' | 'place_name' | 'what_en' | 'from_time'>, dataUrl: string, ledger: SpendLedger, reported?: string): Promise<CheckResult> {
  const t0 = performance.now()
  const ms = () => Math.round(performance.now() - t0)
  if (ledger.blocked('anthropic', CHECK_ESTIMATE_USD)) {
    return { verdict: CAP_VERDICT, fallback: 'cap', step: { step: 'photo_check', ms: ms(), ok: true, detail: { result: 'unsure', cap: 'anthropic' } } }
  }
  const m = DATA_URL.exec(dataUrl)
  if (!m) return { verdict: ERROR_VERDICT, fallback: 'error', step: { step: 'photo_check', ms: ms(), ok: false, detail: { error: 'not an image data URL' } } }
  const media_type = (m[1] === 'image/jpg' ? 'image/jpeg' : m[1]) as 'image/jpeg' | 'image/png' | 'image/webp'
  const data = m[2].replace(/\s+/g, '')

  const taskLines = [
    `Kind of problem: ${task.kind}`,
    `Place: ${task.place_name}`,
    ...(reported ? [`What was reported: ${reported.slice(0, 200)}`] : []),
    `What the crew was sent to do: ${task.what_en}${task.from_time ? ` (from ${task.from_time})` : ''}`,
    `Fixed looks like: ${FIXED_LOOKS[task.kind] ?? FIXED_LOOKS.other}.`,
    'Here is the crew\'s "done" photo. Check it.',
  ]
  try {
    const res = await claude().beta.messages.parse({
      model: CHECK_MODEL,
      max_tokens: 4000,
      betas: BETAS,
      fallbacks: 'default',
      output_config: { effort: CHECK_EFFORT, format: betaZodOutputFormat(VerdictSchema) },
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type, data } },
            { type: 'text', text: taskLines.join('\n') },
          ],
        },
      ],
    })
    ledger.add('anthropic', claudeCost(res.usage))
    const base = { step: 'photo_check' as const, model: res.model, effort: CHECK_EFFORT, ms: ms() }
    if (res.stop_reason === 'refusal') {
      return { verdict: ERROR_VERDICT, model: res.model, fallback: 'refusal', step: { ...base, ok: false, detail: { stop: 'refusal', category: res.stop_details?.category ?? null } } }
    }
    if (res.stop_reason === 'max_tokens' || !res.parsed_output) {
      return { verdict: ERROR_VERDICT, model: res.model, fallback: 'max_tokens', step: { ...base, ok: false, detail: { stop: res.stop_reason ?? null } } }
    }
    const v = res.parsed_output
    const verdict: Verdict = {
      result: v.result,
      reason_en: sentence(v.reason_en) || ERROR_VERDICT.reason_en,
      reason_hi: sentence(v.reason_hi, '।') || ERROR_VERDICT.reason_hi,
    }
    return {
      verdict,
      model: res.model,
      step: { ...base, ok: true, detail: { result: verdict.result, stop: res.stop_reason ?? null, in_tokens: res.usage.input_tokens ?? null, out_tokens: res.usage.output_tokens ?? null } },
    }
  } catch (e) {
    console.error(`[crew] photo check: ${errText(e)}`)
    return { verdict: ERROR_VERDICT, fallback: 'error', step: { step: 'photo_check', model: CHECK_MODEL, effort: CHECK_EFFORT, ms: ms(), ok: false, detail: { error: errText(e).slice(0, 120) } } }
  }
}

/** One clean line: no quotes or markdown, ends with a full stop (or the danda in Hindi). */
function sentence(s: string, end = '.'): string {
  const t = s.replace(/[*_#`"“”]/g, '').replace(/\s+/g, ' ').trim()
  if (!t) return ''
  return /[.!?।]$/.test(t) ? t : `${t}${end}`
}

/** The reason as a clause for the agents' templates ("...: {reason}. Please ..."): no closing stop, and in English a
 *  lower-case first letter unless the first word is an acronym or a name in capitals. */
export function reasonClause(s: string): string {
  const t = s.trim().replace(/[.!?।\s]+$/u, '')
  if (/^[A-Z][a-z]/.test(t) && !/^I\b/.test(t)) return t[0].toLowerCase() + t.slice(1)
  return t
}
