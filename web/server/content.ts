// The Data lane's content files, bundled into every function that imports this module. JSON import attributes make
// Vercel's file tracer include each file (checked with `vercel build`: the files sit next to the function code).
import placesJson from '../content/places.json' with { type: 'json' }
import voiceJson from '../content/voice.json' with { type: 'json' }
import rulesJson from '../content/rules.json' with { type: 'json' }
import cityJson from '../content/seed/city.json' with { type: 'json' }
import lastEventJson from '../content/seed/last-event.json' with { type: 'json' }
import noticesJson from '../content/notices.json' with { type: 'json' }
import type { CityEvent, Kind, Lang, PinStatus, Place, Team, Urgency } from '../shared/types.js'

export const PLACES: Place[] = placesJson as unknown as Place[]
export const PLACE_BY_ID = new Map(PLACES.map((p) => [p.id, p]))

export interface VoiceConfig {
  voice_id: string
  voice_name?: string
  model_live: string
  model_premade?: string
  output_format: string
}
export const VOICE: VoiceConfig = voiceJson as unknown as VoiceConfig

/** The at-cap sorter's keywords: { kind: [keyword, ...] }. */
export const RULES: Partial<Record<Kind, string[]>> = rulesJson as unknown as Partial<Record<Kind, string[]>>

/** One seeded report as the Data lane writes it (contract/README.md, Seeds and reset). */
export interface SeedReport {
  id: string
  at: string
  lang: Lang
  text: string
  kind: Kind
  place_id?: string
  lat?: number
  lon?: number
  urgency?: Urgency
  event_id?: string
  status?: PinStatus
  summary?: string
  summary_hi?: string
  place_words?: string[]
}
export interface SeedFile {
  seed_today: string
  events: CityEvent[]
  reports: SeedReport[]
}
export const SEEDS: { name: string; file: SeedFile }[] = [
  { name: 'city', file: cityJson as unknown as SeedFile },
  { name: 'last-event', file: lastEventJson as unknown as SeedFile },
]

/** The officials' notices to reporters (B2 item 1), English and Hindi; `{team}` and `{note}` are filled in code. */
export interface Notices {
  assigned_safety: { en: string; hi: string }
  assigned: { en: string; hi: string }
  closed: { en: string; hi: string }
  closed_with_note: { en: string; hi: string }
  teams_hi: Partial<Record<Team, string>>
}
export const NOTICES: Notices = noticesJson as unknown as Notices
