// Spend caps (contract/README.md, Spend caps; DECISIONS 23). Checked before every paid call, recorded after it from the
// response's usage, kept in room `_spend` as `<provider>:<yyyy-mm-dd>` (the Indore day) and `<provider>:total`, in USD.
// At a cap the turn still works without paid calls (rules sorter, no voice, the notice). Resize the caps here.
import { getMany, upsertMany } from './sharedState.js'

/** The ledger's room. Previews set SAATHI_SPEND_ROOM=_spend_test (Vercel, Preview only), so testing never spends the live
 *  app's daily cap; production leaves it unset (DECISIONS 83). */
const SPEND_ROOM = /^_spend(_[a-z]+)?$/.test(process.env.SAATHI_SPEND_ROOM ?? '') ? (process.env.SAATHI_SPEND_ROOM as string) : '_spend'

export const ZERO_SPEND = (): Record<Provider, SpendRow> => ({
  anthropic: { provider: 'anthropic', today_usd: 0, total_usd: 0 },
  elevenlabs: { provider: 'elevenlabs', today_usd: 0, total_usd: 0 },
})
import { istDate, round } from './util.js'

/** True on previews (their own ledger, `_spend_test`). */
export const PREVIEW_LEDGER = SPEND_ROOM !== '_spend'

/** B8 refinement C (the founder's decision, 29 Nov 2026): production has no daily limit; the totals stay the hard stop.
 *  Previews keep a daily fuse (unattended runs spend real money there). Either can be set by environment:
 *  SAATHI_DAILY_CAP_ANTHROPIC_USD, SAATHI_DAILY_CAP_ELEVENLABS_USD (a number, or "off"). */
function dailyCap(name: string, previewFuse: number): number | null {
  const v = (process.env[name] ?? '').trim().toLowerCase()
  if (v === 'off' || v === 'none') return null
  const n = Number(v)
  if (v !== '' && Number.isFinite(n) && n > 0) return n
  return PREVIEW_LEDGER ? previewFuse : null
}

/** B9 (30 Nov 2026): a preview's total can be set lower by environment (SAATHI_TOTAL_CAP_ANTHROPIC_USD,
 *  SAATHI_TOTAL_CAP_ELEVENLABS_USD), so one unattended run cannot spend past its share. Production ignores these:
 *  its totals stay the hard stop. */
function totalCap(name: string, base: number): number {
  if (!PREVIEW_LEDGER) return base
  const n = Number((process.env[name] ?? '').trim())
  return Number.isFinite(n) && n > 0 ? Math.min(n, base) : base
}

// ---------------------------------------------------------------- the one block to resize -----------------------------
export const CAPS: Record<'anthropic' | 'elevenlabs', { daily_usd: number | null; total_usd: number }> = {
  anthropic: { daily_usd: dailyCap('SAATHI_DAILY_CAP_ANTHROPIC_USD', 3), total_usd: totalCap('SAATHI_TOTAL_CAP_ANTHROPIC_USD', 30) },
  elevenlabs: { daily_usd: dailyCap('SAATHI_DAILY_CAP_ELEVENLABS_USD', 1), total_usd: totalCap('SAATHI_TOTAL_CAP_ELEVENLABS_USD', 10) },
}
/** USD prices (contract table, 26 Nov 2026). Claude per million tokens; Scribe per hour of audio; voices per 1,000 chars. */
export const PRICES = {
  'claude-sonnet-5-5': { input_per_m: 2, output_per_m: 10, cache_read_per_m: 0.1, cache_write_per_m: 2.5 },
  scribe_v3: { per_hour: 0.2 },
  /** Finals (DECISIONS 246): Scribe v2 through fal, 0.008 USD a minute (fal pricing API, 8 Dec 2026). */
  scribe_v2_fal: { per_hour: 0.48 },
  eleven_v4_turbo: { per_1k_chars: 0.04 },
  eleven_v4: { per_1k_chars: 0.08 },
} as const
/** A tour room (`t-*`) takes at most this many turns a day. B18 (C108, 13 Dec 2026): 300 for Demo Day, was 30. */
export const TOUR_TURNS_PER_DAY = 300
// ----------------------------------------------------------------------------------------------------------------------

export type Provider = keyof typeof CAPS
export const PROVIDERS: Provider[] = ['anthropic', 'elevenlabs']

/** SAATHI_FORCE_CAP=anthropic | elevenlabs | all: act as if that provider were at its cap (testing the at-cap path). */
function forced(p: Provider): boolean {
  const f = (process.env.SAATHI_FORCE_CAP ?? '').trim().toLowerCase()
  return f === 'all' || f === p
}

export interface SpendRow {
  provider: Provider
  today_usd: number
  total_usd: number
}

/** Spend as stored, for both providers, in one read. */
export async function readSpend(day = istDate()): Promise<Record<Provider, SpendRow>> {
  const keys = PROVIDERS.flatMap((p) => [`${p}:${day}`, `${p}:total`])
  const m = await getMany(SPEND_ROOM, keys)
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
  const out = {} as Record<Provider, SpendRow>
  for (const p of PROVIDERS) out[p] = { provider: p, today_usd: num(m.get(`${p}:${day}`)), total_usd: num(m.get(`${p}:total`)) }
  return out
}

// A warm instance reuses its last read for a few seconds, so the check before the first paid call of a turn costs no
// database round trip (Supabase sits in Mumbai). Staleness is bounded by the TTL and by this instance's own additions.
const CACHE_TTL_MS = 60_000
let cached: { at: number; day: string; spend: Record<Provider, SpendRow> } | null = null

/** This instance's last known spend, if fresh; no database call. */
export function peekSpend(day = istDate()): Record<Provider, SpendRow> | null {
  return cached && cached.day === day && Date.now() - cached.at < CACHE_TTL_MS ? structuredClone(cached.spend) : null
}

export async function readSpendCached(day = istDate()): Promise<Record<Provider, SpendRow>> {
  const known = peekSpend(day)
  if (known) return known
  const spend = await readSpend(day)
  cached = { at: Date.now(), day, spend: structuredClone(spend) }
  return spend
}

export function atCap(row: SpendRow): boolean {
  const c = CAPS[row.provider]
  return forced(row.provider) || (c.daily_usd !== null && row.today_usd >= c.daily_usd) || row.total_usd >= c.total_usd
}

/** One turn's view of spend: loaded once, checked before each paid call, added to after it, written once at the end. */
export class SpendLedger {
  private added: Record<Provider, number> = { anthropic: 0, elevenlabs: 0 }
  constructor(private base: Record<Provider, SpendRow>, private day = istDate()) {}

  /** Replace the stored spend this ledger checks against (when the database read lands after the turn began). */
  setBase(base: Record<Provider, SpendRow>): void {
    this.base = base
  }

  /** True when a paid call to this provider must not go out. `estimate` is the call's expected cost. */
  blocked(p: Provider, estimate = 0): boolean {
    const b = this.base[p]
    const c = CAPS[p]
    if (forced(p)) return true
    const today = b.today_usd + this.added[p] + estimate
    const total = b.total_usd + this.added[p] + estimate
    return (c.daily_usd !== null && today > c.daily_usd) || total > c.total_usd
  }

  add(p: Provider, usd: number): void {
    if (usd > 0) this.added[p] += usd
  }

  spent(p: Provider): number {
    return this.added[p]
  }

  /** Re-read and write the turn's spend (a short read-modify-write; a lost increment under a race costs cents). */
  async flush(): Promise<void> {
    const ps = PROVIDERS.filter((p) => this.added[p] > 0)
    if (ps.length === 0) return
    const next = await readSpend(this.day)
    for (const p of ps) {
      next[p].today_usd = round(next[p].today_usd + this.added[p])
      next[p].total_usd = round(next[p].total_usd + this.added[p])
    }
    cached = { at: Date.now(), day: this.day, spend: structuredClone(next) }
    await upsertMany(
      ps.flatMap((p) => [
        { room: SPEND_ROOM, key: `${p}:${this.day}`, value: next[p].today_usd },
        { room: SPEND_ROOM, key: `${p}:total`, value: next[p].total_usd },
      ]),
    )
  }
}

export function claudeCost(usage: { input_tokens?: number | null; output_tokens?: number | null; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null }): number {
  const p = PRICES['claude-sonnet-5-5']
  return (
    ((usage.input_tokens ?? 0) * p.input_per_m +
      (usage.output_tokens ?? 0) * p.output_per_m +
      (usage.cache_read_input_tokens ?? 0) * p.cache_read_per_m +
      (usage.cache_creation_input_tokens ?? 0) * p.cache_write_per_m) /
    1_000_000
  )
}
export const scribeCost = (seconds: number) =>
  (seconds / 3600) * ((process.env.SAATHI_ELEVEN_VIA ?? '').trim().toLowerCase() === 'fal' ? PRICES.scribe_v2_fal.per_hour : PRICES.scribe_v3.per_hour)
export const ttsCost = (chars: number, model: string) =>
  (chars / 1000) * (model === 'eleven_v4' ? PRICES.eleven_v4.per_1k_chars : PRICES.eleven_v4_turbo.per_1k_chars)
