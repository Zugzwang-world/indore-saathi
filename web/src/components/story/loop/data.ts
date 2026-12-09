// The report that travels the loop (B13 FIGS; C16).
// His own when forecast.update exists and the source is not a fixture, as B12's gaugeOf decided it (learn/F1Yours.tsx:
// `own = Boolean(forecast?.update) && source !== 'fixture'`). Else the sample: the bins at Rajwada's food stalls, the words
// from web/content/story/cases.json's first line, the place and slot from the forecast's fixture.
// Draw what the data says: before and after only on the signals the live update names; chance and rank only from the
// update. The sample carries neither, and nothing climbs.
import type { AgentId, ForecastResponse, HourBand, RiskSlot } from '../../../../shared/types'
import { fixtureSlots } from '../../../../shared/storyFixtures'
import CASES from '../../../../content/story/cases.json'
import type { Source } from '../../../lib/api'
import type { OwnReport } from '../../../lib/story'
import FIGS from '../../../../content/story/loop.figs.json'
import { featWord } from './words'

export type BucketId = 'recent' | 'time' | 'calendar' | 'weather' | 'now'

export interface Thread {
  /** No report of his in this room: the bins at Rajwada's food stalls stand in. */
  sample: boolean
  /** His own words, cut to about 60 characters for the chip. */
  words: string
  /** Primary first. */
  agents: AgentId[]
  place: string
  /** The place's id in places.json (figs.places), so the map can light it. Added by FIGS; optional. */
  place_id?: string
  slot: HourBand
  /** All 18, in bucket order. */
  signals: { key: string; bucket: BucketId; name: string; before?: number; after?: number }[]
  chance?: { before: number; after: number }
  rank?: { before: number; after: number }
  /** Tonight's top five slots from the live forecast (beat 5's list); absent on fixtures, where beat 5 reads the fixture. */
  spots?: RiskSlot[]
}

/** The 18 signals in bucket order, from loop.figs.json (the model's own list). */
const ORDER: { key: string; bucket: BucketId }[] = (FIGS as unknown as { signals: { buckets: { id: BucketId; keys: string[] }[] } })
  .signals.buckets.flatMap((b) => b.keys.map((key) => ({ key, bucket: b.id })))

/** About 60 characters, cut at a word; a line a little longer stays whole. */
export function cut(s: string, n = 60): string {
  const t = s.replace(/\s+/g, ' ').trim()
  if (t.length <= n + 6) return t
  const head = t.slice(0, n + 1)
  const at = head.lastIndexOf(' ')
  return `${(at > n * 0.6 ? head.slice(0, at) : t.slice(0, n)).replace(/[\s,.;:–-]+$/, '')}…`
}

function sample(spots?: RiskSlot[]): Thread {
  const c = (CASES as { agent: AgentId; text: string }[])[0]
  const s = fixtureSlots[0]
  return {
    sample: true, words: cut(c.text), agents: [c.agent], place: s.place_name, place_id: s.place_id, slot: s.hour_band,
    signals: ORDER.map((o) => ({ ...o, name: featWord(o.key) })), spots,
  }
}

/** Tonight's five likeliest places for beat 5's list. The forecast names a place once per kind and hour band, so a place
 * keeps only its first (likeliest) slot: the list never shows the same place twice. */
function topPlaces(slots: RiskSlot[], n = 5): RiskSlot[] {
  const seen = new Set<string>()
  const out: RiskSlot[] = []
  for (const s of slots) {
    if (seen.has(s.place_id)) continue
    seen.add(s.place_id)
    out.push(s)
    if (out.length === n) break
  }
  return out
}

export function threadOf(mine: OwnReport[] | undefined, forecast: ForecastResponse | undefined, source: Source | undefined): Thread {
  const u = forecast?.update
  const spots = source !== 'fixture' && forecast?.slots?.length ? topPlaces(forecast.slots) : undefined
  if (!u || source === 'fixture') return sample(spots)
  const all = mine ?? []
  const r = all.find((m) => u.from_pin_id && m.pin.id === u.from_pin_id) ?? all.find((m) => m.pin.place_name === u.place_name) ?? all[all.length - 1]
  const said = r?.text?.trim() || r?.pin.summary?.trim() || ''
  const agents: AgentId[] = r?.agents?.length ? [...r.agents] : [u.agent]
  const moved = new Map(u.features.map((f) => [f.name, f]))
  const signals = ORDER.map((o) => {
    const f = moved.get(o.key)
    return f && f.before !== f.after ? { ...o, name: featWord(o.key), before: f.before, after: f.after } : { ...o, name: featWord(o.key) }
  })
  const rank = u.rank.before > 0 && u.rank.after > 0 ? { before: u.rank.before, after: u.rank.after } : undefined
  return {
    sample: false, words: cut(said || u.place_name), agents, place: u.place_name, place_id: u.place_id, slot: u.slot, signals,
    chance: { before: u.p_any.before, after: u.p_any.after }, rank, spots,
  }
}
