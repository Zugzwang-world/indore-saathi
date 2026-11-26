// Claude for the slow, careful steps (contract/README.md, Models and effort): the memory's plan wording and the
// officials' questions, both claude-sonnet-5-5 at effort `high`. Server-side refusal fallbacks are on (`fallbacks:
// "default"`, beta server-side-fallback-2026-07-01) and stop_reason is checked before content is read. A longer
// timeout than the turn's client: depth matters more than speed here.
import Anthropic from '@anthropic-ai/sdk'
import { CLAUDE_MODEL } from '../claude.js'

export const HIGH_MODEL = CLAUDE_MODEL
export const HIGH_EFFORT = 'high' as const
export const HIGH_BETAS: Anthropic.Beta.AnthropicBeta[] = ['server-side-fallback-2026-07-01']

const CALL_TIMEOUT_MS = 90_000

let client: Anthropic | null = null
export function claudeHigh(): Anthropic {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) throw new Error('ANTHROPIC_API_KEY missing')
  client ??= new Anthropic({ apiKey: key.replace(/^["']|["']$/g, ''), maxRetries: 1, timeout: CALL_TIMEOUT_MS })
  return client
}

// ---- the time budget ----
// Vercel stops a function at 300 s. No new Claude call starts after 200 s from the request's start, and each call's
// timeout (with its one retry) is cut so the request still ends by about 280 s. The caller then answers without Claude
// (the ask's plain list of tool results, the plan's template) and notes it in the trace.
export const START_BY_MS = 200_000
const END_BY_MS = 280_000

export class TimeBudget {
  constructor(private readonly t0: number = performance.now()) {}
  elapsed(): number {
    return Math.round(performance.now() - this.t0)
  }
  /** May a new Claude call start now? */
  canStart(): boolean {
    return this.elapsed() < START_BY_MS
  }
  /** Request options for the next call: the full timeout and one retry while there is room for both, else one try cut
   *  to the time left. */
  callOptions(): { timeout: number; maxRetries: number } {
    const left = Math.max(5_000, END_BY_MS - this.elapsed())
    return left >= 2 * CALL_TIMEOUT_MS + 5_000 ? { timeout: CALL_TIMEOUT_MS, maxRetries: 1 } : { timeout: Math.min(CALL_TIMEOUT_MS, left), maxRetries: 0 }
  }
}
