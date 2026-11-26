// GET /api/health: the models in use, spend against the caps, whether the store answers, and the keep-alive's last run
// (HealthResponse). /presenter shows green or red from it. When the store does not answer, the route still answers 200
// with ok: false and store_ok: false, so the page can show red rather than fall back to fixtures.
import type { HealthResponse } from '../shared/types.js'
import { CLAUDE_MODEL } from '../server/claude.js'
import { VOICE } from '../server/content.js'
import { STT_MODEL } from '../server/eleven.js'
import { getMany } from '../server/sharedState.js'
import { atCap, CAPS, PROVIDERS, readSpend, ZERO_SPEND } from '../server/spend.js'
import { errText, json, preflight, round } from '../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    const [spendR, configR] = await Promise.allSettled([readSpend(), getMany('_config', ['last_keepalive'])])
    const storeOk = spendR.status === 'fulfilled' && configR.status === 'fulfilled'
    const spend = spendR.status === 'fulfilled' ? spendR.value : ZERO_SPEND()
    const last = configR.status === 'fulfilled' ? configR.value.get('last_keepalive') : undefined
    const body: HealthResponse & { error?: string } = {
      ok: storeOk,
      models: { understand: CLAUDE_MODEL, reply: CLAUDE_MODEL, plan: CLAUDE_MODEL, stt: STT_MODEL, tts_live: VOICE.model_live || 'eleven_v4_turbo' },
      spend: PROVIDERS.map((p) => ({
        provider: p,
        today_usd: round(spend[p].today_usd, 4),
        daily_cap_usd: CAPS[p].daily_usd,
        total_usd: round(spend[p].total_usd, 4),
        total_cap_usd: CAPS[p].total_usd,
      })),
      capped: storeOk && PROVIDERS.some((p) => atCap(spend[p])),
      store_ok: storeOk,
    }
    if (typeof last === 'string') body.last_keepalive_at = last
    if (!storeOk) body.error = errText(spendR.status === 'rejected' ? spendR.reason : configR.status === 'rejected' ? configR.reason : 'store')
    return json(body)
  },
}
