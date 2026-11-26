// Claude for the slow, careful steps (contract/README.md, Models and effort): the memory's plan wording and the
// officials' questions, both claude-sonnet-5-5 at effort `high`. Server-side refusal fallbacks are on (`fallbacks:
// "default"`, beta server-side-fallback-2026-07-01) and stop_reason is checked before content is read. A longer
// timeout than the turn's client: depth matters more than speed here.
import Anthropic from '@anthropic-ai/sdk'
import { CLAUDE_MODEL } from '../claude.js'

export const HIGH_MODEL = CLAUDE_MODEL
export const HIGH_EFFORT = 'high' as const
export const HIGH_BETAS: Anthropic.Beta.AnthropicBeta[] = ['server-side-fallback-2026-07-01']

let client: Anthropic | null = null
export function claudeHigh(): Anthropic {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) throw new Error('ANTHROPIC_API_KEY missing')
  client ??= new Anthropic({ apiKey: key.replace(/^["']|["']$/g, ''), maxRetries: 1, timeout: 90_000 })
  return client
}
