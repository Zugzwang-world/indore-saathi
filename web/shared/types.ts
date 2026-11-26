// THE CONTRACT between the API lane (web/api/, web/server/) and the UI lane (web/src/). Owned by the Coordinator:
// a lane that needs a change stops and asks. Prose rules: contract/README.md. Fixtures for local UI work: ./fixtures.ts.

/** What a report is about. Merging and the map's filters use it. */
export type Kind = 'garbage' | 'safety' | 'water' | 'road' | 'crowd' | 'event' | 'place' | 'other'
export const KINDS: Kind[] = ['garbage', 'safety', 'water', 'road', 'crowd', 'event', 'place', 'other']

export type Lang = 'hi' | 'en' | 'hinglish'
export type Channel = 'chat' | 'whatsapp' | 'seed' | 'bench'
export type PinStatus = 'open' | 'assigned' | 'closed'
/** How a report found its spot, in the order tried: our places list, the shared location pin, the cached geocoder. */
export type PlaceSource = 'list' | 'pin' | 'geocoder'
export type Urgency = 'low' | 'normal' | 'high'

/** Rooms: 'city' (the public live map), 'demo' (the founder's presenting room), 't-' + 6 of [a-z0-9] (one judge's tour
 *  sandbox), 'bench-' + 1 to 20 of [a-z0-9-] (benchmark runs). Validate with ROOM_RE at every API edge. */
export const ROOM_RE = /^(city|demo|t-[a-z0-9]{6}|bench-[a-z0-9-]{1,20})$/

/** One step of the pipeline, kept on every report for the under-the-hood panel and the benchmark. */
export type StepName = 'transcribe' | 'understand' | 'scrub' | 'place' | 'merge' | 'store' | 'reply' | 'voice' | 'notify' | 'cap' | 'ask' | 'plan'
export interface TraceStep {
  step: StepName
  /** Exact model id when a model ran ('scribe_v3', 'claude-sonnet-5-5', 'eleven_v4_turbo'); absent for code steps. */
  model?: string
  /** Effort for Claude steps ('low' | 'medium' | 'high'). */
  effort?: string
  ms: number
  ok: boolean
  /** Small, display-ready facts: { kind: 'garbage', place: 'Rajwada', source: 'list' } or { merged_into: 'p_ab12', distance_m: 42 }. No personal data. */
  detail?: Record<string, string | number | boolean | null>
}

/** A pin as everyone sees it on the public map. Never carries reporters, raw text or photos. */
export interface PublicPin {
  id: string
  kind: Kind
  lat: number
  lon: number
  place_name: string
  area?: string
  /** One line in English, written by the AI from the merged reports. */
  summary: string
  summary_hi?: string
  /** How many reports merged into this pin. */
  count: number
  first_at: string // ISO 8601
  last_at: string
  status: PinStatus
  /** Seeded data: drawn differently on the map and labelled "simulated". */
  simulated: boolean
  event_id?: string
}

/** A pin as officials see it. */
export interface Pin extends PublicPin {
  room: string
  place_id?: string
  report_ids: string[]
  assigned_to?: string
  assigned_at?: string
  closed_at?: string
  close_note?: string
  has_close_photo: boolean
}

export interface Report {
  id: string
  room: string
  pin_id: string
  channel: Channel
  /** Anonymous id ('u-' + 10 chars, or 'wa-' + 10 hex of a salted hash). Never a phone number or a name. */
  user: string
  at: string
  lang: Lang
  /** The transcript or typed text, with phone numbers and the like scrubbed out. */
  text: string
  kind: Kind
  place_words: string[]
  place_source: PlaceSource
  place_id?: string
  lat: number
  lon: number
  urgency: Urgency
  /** A citizen's photo exists (officials only, never on the public map). */
  has_photo: boolean
  simulated: boolean
  event_id?: string
  trace: TraceStep[]
  timings: { to_pin_ms?: number; to_first_audio_ms?: number; total_ms?: number }
}

/** One line in a citizen's conversation (the Saathi chat or WhatsApp). */
export interface ChatMessage {
  id: string
  at: string
  from: 'citizen' | 'saathi' | 'official'
  text: string
  lang?: Lang
  /** 'reply' (the assistant's answer), 'ask_pin' (please share a location), 'notice' (status change from officials,
   *  or the spend-cap message), 'heard' (the citizen's own words as transcribed). */
  kind?: 'heard' | 'reply' | 'ask_pin' | 'notice'
  /** A data: URL (mp3) for a spoken reply, or a /audio/... path. */
  audio_url?: string
  /** The official's close photo only, as a short path `/api/official/photo?room=<room>&id=close:<pin id>&v=<ms>` (the bytes
   *  live in room key `photo:close:<pin id>` as { data_url, at }), shown in the reporter's own thread as proof it was fixed. Citizens' photos never appear here, and no photo is ever on /api/map (B2 item 1). */
  image_url?: string
  pin_id?: string
}

/** Officials' teams (B2 item 1). The default team for a kind is DEFAULT_TEAM[kind]. */
export type Team = 'Sanitation' | 'Streetlights' | 'Police patrol' | 'Water' | 'Roads' | 'Event operations'
export const TEAMS: Team[] = ['Sanitation', 'Streetlights', 'Police patrol', 'Water', 'Roads', 'Event operations']
export const DEFAULT_TEAM: Record<Kind, Team> = {
  garbage: 'Sanitation', safety: 'Police patrol', water: 'Water', road: 'Roads',
  crowd: 'Event operations', event: 'Event operations', place: 'Event operations', other: 'Event operations',
}

/** Our own list of Indore demo places: web/content/places.json (the Data lane keeps it; every row has a source). */
export interface Place {
  id: string
  name_en: string
  name_hi: string
  aliases: string[]
  lat: number
  lon: number
  /** A report placed here lands within this radius of (lat, lon). */
  radius_m: number
  area: string
  type: 'heritage' | 'market' | 'square' | 'venue' | 'landmark' | 'road' | 'area' | 'transport'
  /** Where the coordinates came from, with a date: "OSM node 123, checked 27 Nov 2026". */
  source: string
  /** The voice guide (B3 item 2a): four short factual lines, spoken as they are; the AI never writes history. */
  story_en?: string
  story_hi?: string
  /** The page the story rests on, with the date it was checked. */
  story_source?: string
}

export interface CityEvent {
  id: string
  name: string
  place_id: string
  starts_at: string
  ends_at: string
  status: 'past' | 'next'
  simulated: boolean
}

/** A number the memory shows. Always counted in code from stored reports; the AI never makes one up. */
export interface PlanCount {
  label: string // "garbage reports after 22:00 near the food court"
  kind: Kind
  place_id?: string
  after_hour?: number
  count: number
}
export interface PlanItem {
  what: string // "extra sweepers at the food court"
  number: number // counted or derived in code by a written rule
  unit: string // "sweepers"
  from: string // "22:00"
  basis: string // the PlanCount label it rests on, and the rule ("1 sweeper per 6 reports")
  /** API-1 (night run): the full display line, e.g. "4 extra sweepers at BCC Food Court from 22:00". */
  text?: string
  kind?: Kind
  place_id?: string
  count?: number
  /** The rule, word for word from web/server/memory/rules.ts. */
  rule?: string
}
export interface Plan {
  id: string
  room: string
  past_event_id: string
  next_event_id: string
  counts: PlanCount[]
  items: PlanItem[]
  /** The AI's wording of counts and items, in English (Hindi optional). Contains no number that is not in counts or items. */
  wording: string
  wording_hi?: string
  computed_at: string
  accepted_at?: string
  /** API-1 (night run): the `plan` step, and whether the wording came from the AI or the plain template. */
  trace?: TraceStep[]
  wording_source?: 'ai' | 'template'
}

/** Events streamed by POST /api/turn as NDJSON, one JSON object per line, in this order (some may be absent). */
export type TurnEvent =
  | { type: 'heard'; text: string; lang: Lang; ms: number }
  | { type: 'step'; step: TraceStep }
  | { type: 'pin'; pin: PublicPin; merged: boolean; report_id: string; ms: number }
  | { type: 'ask_pin'; message: ChatMessage }
  | { type: 'reply'; message: ChatMessage }
  | { type: 'audio'; message_id: string; audio_url: string; ms: number }
  | { type: 'cap'; message: ChatMessage }
  | { type: 'done'; report_id?: string; trace: TraceStep[]; timings: { to_pin_ms?: number; to_first_audio_ms?: number; total_ms: number } }
  | { type: 'error'; message: string }

// ---- Response shapes of the other routes (contract/README.md lists methods and parameters) ----
export interface MapResponse { room: string; pins: PublicPin[]; events: CityEvent[]; updated_at: string }
export interface ThreadResponse { room: string; user: string; messages: ChatMessage[] }
export interface QueueResponse { room: string; pins: (Pin & { reports: Report[]; urgency?: Urgency })[] }
export interface ActionResponse { pin: Pin; notified: number }
export interface AskResponse { answer: string; trace: TraceStep[]; tool_calls: { name: string; input: Record<string, unknown>; result_summary: string }[] }
export interface MemoryResponse {
  room: string
  past: CityEvent
  next: CityEvent
  /** The past event's reports in time order, for the replay. */
  replay: { at: string; report_id: string; pin_id: string; kind: Kind; lat: number; lon: number; count_after: number }[]
  plan: Plan
}
export interface ResetResponse { room: string; pins: number; reports: number; events: number }
export interface ActionRequest { room: string; pin_id: string; action: 'assign' | 'close'; team?: Team; note?: string; photo?: string }
/** One recorded outbound WhatsApp call (dry-run mode, or every real call), room `_wa`, key `outbox:<id>`. */
export interface WaOutboxEntry {
  id: string
  at: string
  dry_run: boolean
  /** Meta endpoint path, for example "/<phone-number-id>/messages" or "/<phone-number-id>/media". */
  endpoint: string
  /** 'text' | 'audio' | 'image' | 'media_upload' */
  type: string
  to_user: string
  /** The message text, or a short description of the body. */
  summary: string
  audio?: { format: string; bytes: number }
  ok: boolean
  error?: string
}
export interface OutboxResponse { entries: WaOutboxEntry[] }
export interface HealthResponse {
  ok: boolean
  models: { understand: string; reply: string; plan: string; stt: string; tts_live: string }
  spend: { provider: 'anthropic' | 'elevenlabs'; today_usd: number; daily_cap_usd: number; total_usd: number; total_cap_usd: number }[]
  capped: boolean
  /** B3 item 2e: the presenter's run-sheet lights. */
  store_ok?: boolean
  last_keepalive_at?: string
}
