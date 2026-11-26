// GET /api/health: the models in use and spend against the caps (HealthResponse).
import type { HealthResponse } from '../shared/types.js'
import { CLAUDE_MODEL } from '../server/claude.js'
import { VOICE } from '../server/content.js'
import { STT_MODEL } from '../server/eleven.js'
import { atCap, CAPS, PROVIDERS, readSpend } from '../server/spend.js'
import { errText, json, preflight, round } from '../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    try {
      const spend = await readSpend()
      const body: HealthResponse = {
        ok: true,
        models: { understand: CLAUDE_MODEL, reply: CLAUDE_MODEL, plan: CLAUDE_MODEL, stt: STT_MODEL, tts_live: VOICE.model_live || 'eleven_v4_turbo' },
        spend: PROVIDERS.map((p) => ({
          provider: p,
          today_usd: round(spend[p].today_usd, 4),
          daily_cap_usd: CAPS[p].daily_usd,
          total_usd: round(spend[p].total_usd, 4),
          total_cap_usd: CAPS[p].total_usd,
        })),
        capped: PROVIDERS.some((p) => atCap(spend[p])),
      }
      return json(body)
    } catch (e) {
      return json({ ok: false, error: errText(e) }, 502)
    }
  },
}
