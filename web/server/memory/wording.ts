// The plan's wording (B2 item 2): Sonnet 5.5 at effort `high` words the counts and items that code produced, and code
// checks the words. Input to the model is only { past, next, counts, items }. Every digit run in the wording must
// appear in that input or in the events' dates and times; number words fail. A failed check is retried once with the
// reason; a second fail (or a cap, or an error) falls back to the plain template. Trace step `plan`.
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import type { CityEvent, PlanCount, TraceStep } from '../../shared/types.js'
import { claudeCost, type SpendLedger } from '../spend.js'
import { errText } from '../util.js'
import { allowedRuns, checkNumbers, describeFail, type NumberCheck } from './check.js'
import { claudeHigh, HIGH_BETAS, HIGH_EFFORT, HIGH_MODEL, TimeBudget } from './claudeHigh.js'
import type { RuledItem } from './rules.js'
import { istDateLabel, istTime } from './time.js'

/** What the model sees of an event: its name and place, and the date and times in IST. */
export interface EventBrief {
  name: string
  place: string
  date: string
  starts: string
  ends: string
}
export function brief(e: CityEvent, place: string): EventBrief {
  return { name: e.name, place, date: istDateLabel(e.starts_at), starts: istTime(e.starts_at), ends: istTime(e.ends_at) }
}

export interface WordingInput {
  past: EventBrief
  next: EventBrief
  counts: PlanCount[]
  items: RuledItem[]
}

export interface WordingResult {
  wording: string
  wording_hi?: string
  source: 'ai' | 'template'
  step: TraceStep
}

const WordingSchema = z.object({ wording: z.string(), wording_hi: z.string() })

const SYSTEM = `You write the short plan note that city officials in Indore, India read before an event. You get JSON with four parts: the past event, the next event, counts taken in code from the citizens' reports at the past event, and plan items that code derived from those counts by written rules.

Write two fields:
- wording: 2 to 4 plain English sentences telling the officials what to put in place for the next event and why, resting each step on its count.
- wording_hi: the same note in Hindi, in Devanagari.

Code checks both fields, and a note that breaks a rule is thrown away:
- Every number must be copied from the JSON and written in digits: 4, 23, 22:00. Never add, total, subtract, round or convert a number; keep times as they are written (22:00, not 10 pm); write a date or a year only as the JSON writes it.
- Never write a number as a word, in either language: none of one, two, three ... twenty, and none of एक, दो, तीन ... बीस. That includes "no one", "one of", "a patrol" said as "एक गश्त" (write "1 गश्त"), and the verb "दो".
- Plain text only: no markdown, lists, headings or quotation marks. The event names say the data is simulated; keep that word.`

const fmt = (c: NumberCheck) => describeFail(c) || 'ok'

/** The plain template: "Plan for <next>: <items>. Based on <counts>." */
export function templateWording(input: WordingInput): string {
  const items = input.items.map((i) => i.text).join('; ')
  const counts = input.counts.map((c) => `${c.count} ${c.label}`).join('; ')
  if (!input.items.length) return `Plan for ${input.next.name}: no signal at ${input.past.name} reached 3 reports, so nothing extra is planned.`
  return `Plan for ${input.next.name}: ${items}. Based on ${counts}.`
}

/** A number that is not allowed, for the forced-fail test (`test=extra_number`). */
function extraNumber(allowed: Set<string>): string {
  for (let n = 37; ; n++) if (!allowed.has(String(n))) return String(n)
}

export async function wordPlan(
  input: WordingInput,
  events: CityEvent[],
  ledger: SpendLedger,
  opts: { forceExtraNumber?: boolean; budget?: TimeBudget } = {},
): Promise<WordingResult> {
  const t0 = performance.now()
  const budget = opts.budget ?? new TimeBudget(t0)
  const allowed = allowedRuns([input, ...events.flatMap((e) => [e.starts_at, e.ends_at])])
  const extra = opts.forceExtraNumber ? ` Keep ${extraNumber(allowed)} spare bins ready.` : ''
  const detail: Record<string, string | number | boolean | null> = {}
  let attempts = 0
  let lastFail = ''
  let keptEnglish: string | null = null

  const finish = (r: Omit<WordingResult, 'step'>, ok: boolean): WordingResult => ({
    ...r,
    step: { step: 'plan', model: HIGH_MODEL, effort: HIGH_EFFORT, ms: Math.round(performance.now() - t0), ok, detail: { attempts, template: r.source === 'template', ...detail } },
  })

  if (input.items.length === 0) {
    detail.reason = 'no items'
    return finish({ wording: templateWording(input), source: 'template' }, true)
  }

  for (let attempt = 1; attempt <= 2; attempt++) {
    if (ledger.blocked('anthropic', 0.05)) {
      detail.reason = 'spend cap'
      break
    }
    if (!budget.canStart()) {
      detail.reason = `time budget: no new call after 200 s (${budget.elapsed()} ms elapsed)`
      break
    }
    attempts = attempt
    const content = [`Plan data (JSON):\n${JSON.stringify(input, null, 1)}`]
    if (lastFail) content.push(`Your previous note failed the code check (${lastFail}). Write it again and follow the number rules exactly.`)
    try {
      const res = await claudeHigh().beta.messages.parse({
        model: HIGH_MODEL,
        max_tokens: 8000,
        betas: HIGH_BETAS,
        fallbacks: 'default',
        output_config: { effort: HIGH_EFFORT, format: betaZodOutputFormat(WordingSchema) },
        system: SYSTEM,
        messages: [{ role: 'user', content: content.join('\n\n') }],
      }, budget.callOptions())
      ledger.add('anthropic', claudeCost(res.usage))
      if (res.stop_reason === 'refusal') throw new Error(`refusal (${res.stop_details?.category ?? 'no category'})`)
      if (!res.parsed_output) throw new Error(`no parsed output (${res.stop_reason})`)
      const en = (res.parsed_output.wording.trim() + extra).trim()
      const hi = res.parsed_output.wording_hi.trim()
      const cEn = checkNumbers(en, allowed)
      const cHi = hi ? checkNumbers(hi, allowed) : { ok: true, bad_numbers: [], number_words: [] }
      detail[`check_${attempt}`] = `en ${fmt(cEn)}; hi ${hi ? fmt(cHi) : 'none'}`.slice(0, 160)
      if (cEn.ok && cHi.ok) {
        detail.check = 'pass'
        return finish({ wording: en, ...(hi ? { wording_hi: hi } : {}), source: 'ai' }, true)
      }
      if (cEn.ok) keptEnglish = en
      lastFail = [cEn.ok ? '' : `English: ${describeFail(cEn)}`, cHi.ok ? '' : `Hindi: ${describeFail(cHi)}`].filter(Boolean).join('; ')
    } catch (e) {
      detail[`error_${attempt}`] = errText(e).slice(0, 120)
      lastFail = ''
    }
  }

  // Second fail: an English note that passed keeps its place without the Hindi; otherwise the plain template.
  if (keptEnglish) {
    detail.check = 'pass (Hindi dropped)'
    return finish({ wording: keptEnglish, source: 'ai' }, true)
  }
  detail.check = detail.reason ? 'skipped' : 'fail'
  return finish({ wording: templateWording(input), source: 'template' }, false)
}
