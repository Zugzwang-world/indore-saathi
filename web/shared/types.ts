// THE CONTRACT between the API lane (web/api/, web/server/) and the UI lane (web/src/). Owned by the Coordinator:
// a lane that needs a change stops and asks. Prose rules: contract/README.md. Fixtures for local UI work: ./fixtures.ts.

/** What a report is about. Merging and the map's filters use it. */
export type Kind = 'garbage' | 'safety' | 'water' | 'road' | 'crowd' | 'event' | 'place' | 'emergency' | 'other'
export const KINDS: Kind[] = ['garbage', 'safety', 'water', 'road', 'crowd', 'event', 'place', 'emergency', 'other']
/** B7: emergency (accident, fire, medical) is officials-only: never on the public map or /api/map. The citizen's reply
 *  says to call 112 now (a fixed text, no AI); the Emergency agent only tracks and coordinates. */
export const PUBLIC_KINDS: Kind[] = KINDS.filter((k) => k !== 'emergency')

/** B7: what the understand step (and the keyword rules in code) notice beyond the kind; routing to agents reads them. */
export type Signal = 'women_safety' | 'dark_spot' | 'congestion' | 'blocked_road' | 'venue_crowd' | 'medical' | 'fire' | 'accident'
export const SIGNALS: Signal[] = ['women_safety', 'dark_spot', 'congestion', 'blocked_road', 'venue_crowd', 'medical', 'fire', 'accident']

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
export type StepName = 'transcribe' | 'understand' | 'scrub' | 'place' | 'merge' | 'store' | 'reply' | 'voice' | 'notify' | 'cap' | 'ask' | 'plan' | 'route' | 'chief' | 'photo_check'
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
  /** B7: the union of its reports' signals. */
  signals?: Signal[]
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
  /** B7: from the understand step, plus the keyword rules in code (seeds and the at-cap path get them from code only). */
  signals?: Signal[]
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
  /** B7: buttons under the bubble, e.g. [{ label: 'Call 112', href: 'tel:112' }] on an emergency reply. Only tel: links. */
  actions?: { label: string; href: string }[]
}

/** Officials' teams (B2 item 1). The default team for a kind is DEFAULT_TEAM[kind]. */
export type Team = 'Sanitation' | 'Streetlights' | 'Police patrol' | 'Water' | 'Roads' | 'Event operations' | 'Traffic police' | 'Emergency response'
export const TEAMS: Team[] = ['Sanitation', 'Streetlights', 'Police patrol', 'Water', 'Roads', 'Event operations', 'Traffic police', 'Emergency response']
export const DEFAULT_TEAM: Record<Kind, Team> = {
  garbage: 'Sanitation', safety: 'Police patrol', water: 'Water', road: 'Roads',
  crowd: 'Event operations', event: 'Event operations', place: 'Event operations', emergency: 'Emergency response', other: 'Event operations',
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
  /** B7: the official changed the number in City Ops. `number` stays the counted value and is shown next to it. */
  edited_by_official?: boolean
  official_number?: number
  edited_at?: string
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

// ---- B7: City Ops, the officials' side as agents in a chat (docs/briefs/B7-city-ops-agents.md; contract/README.md, City Ops) ----

/** The department agents. One engine runs them all; each is a config in web/content/agents.json. */
export type AgentId = 'sanitation' | 'women_safety' | 'traffic' | 'emergency' | 'roads' | 'water' | 'streetlights' | 'event_ops'
export const AGENT_IDS: AgentId[] = ['sanitation', 'women_safety', 'traffic', 'emergency', 'roads', 'water', 'streetlights', 'event_ops']
/** The four the demo features; the other four are configured and work the same way. */
export const FEATURED_AGENTS: AgentId[] = ['sanitation', 'women_safety', 'traffic', 'emergency']

/** The department agents' fixed lines (no AI). Placeholders filled in code: {agent} {place} {crew_size} {unit} {what}
 *  {from} (" from 22:00" or "") {reason} {summary} {crew}. Every template has en and hi; Hindi uses neutral forms. */
export type AgentTemplateId =
  | 'dispatched' // group: the agent took the task. "Sanitation: on it. {crew_size} {unit} to {place}{from}."
  | 'crew_task' // crew chat: the task arrives. "New task: {what}{from}. Reply when you are on the way; send Done with a photo."
  | 'acknowledged' // group: the crew replied. "Sanitation: {crew} acknowledged, on the way to {place}."
  | 'verified' // group and crew: the photo check passed. "Sanitation: done and verified at {place}. Citizens told it is fixed."
  | 'rejected' // crew: the photo check failed. "The photo does not show it fixed: {reason}. Please finish and send a new photo."
  | 'unsure' // crew: the check could not tell. "The photo check could not confirm it: {reason}. Please send a clearer photo."
  | 'urgent' // group: an urgent pin routed here on arrival. "Women safety: urgent. {summary} at {place}."
  | 'tracking' // group (emergency only): "Emergency: tracking {summary} at {place}. The citizen was told to call 112 now."

export interface AgentConfig {
  id: AgentId
  name_en: string // "Sanitation"
  name_hi: string // "सफ़ाई"
  /** An SVG path `d` in a 16x16 box, stroked like KIND_GLYPH in web/src/lib/look.ts. */
  icon: string
  /** Hex, readable on the dusk background. */
  color: string
  /** The officials' team a dispatched pin is assigned to (the existing assign action and its notice). */
  team: Team
  featured: boolean
  /** Routing is code first (web/server/ops/route.ts): kind plus signals. `as` primary leads the task; secondary joins it. */
  handles: { kinds: Kind[]; signals: Signal[]; as: 'primary' | 'secondary' }[]
  /** What the crew is counted in: "sweepers", "patrol", "marshals". */
  unit_en: string
  unit_hi: string
  /** Simulated crew, labelled simulated wherever shown. The first is the crew lead who replies in the crew chat. */
  crew: { name: string; role_en: string; role_hi: string }[]
  crew_simulated: true
  templates: Record<AgentTemplateId, { en: string; hi: string }>
}
/** web/content/agents.json. `chief` is the chief agent's own fixed lines (the brief, the lessons, the flags). */
export interface AgentsFile {
  _note?: string
  chief: { name_en: string; name_hi: string; icon: string; color: string; templates: Record<ChiefTemplateId, { en: string; hi: string }> }
  agents: AgentConfig[]
  /** Keyword rules that add signals in code (seeds, the at-cap path, and a check on the AI's signals). */
  signal_words: Record<Signal, string[]>
  /** Facts shown to citizens, each with its source and the date it was checked; a fact without both is left out. */
  helplines: { id: 'emergency' | 'women'; number: string; label_en: string; label_hi: string; source: string; checked: string }[]
}
export type ChiefTemplateId =
  | 'brief_head' // "Good evening. {n} things need you now:"
  | 'brief_item' // "{i}. {summary} at {place}, {count} reports."
  | 'brief_none' // "Nothing urgent is open right now."
  | 'plan_head' // "The plan for {event}, counted from {past}:"
  | 'lessons_head' // "Two lessons from stored reports:"
  | 'lesson_hotspot' // "{kind} at {place}: reported on {days} of the last {of} days." (counted in code)
  | 'lesson_peak' // "{kind} reports {at} {place} peak at {hour}." (counted in code)
  | 'flag_rejected' // "{agent}'s photo at {place} was not accepted: {reason}. It is back with the crew."
  | 'dispatched_all' // "Dispatched {n} tasks."

/** A task: one agent's job, from a plan item, a pin, or the official's own words. Room key `task:<id>`; id `t_` + 8. */
export type TaskStatus = 'proposed' | 'approved' | 'dispatched' | 'acknowledged' | 'done' | 'verified' | 'closed'
export const TASK_FLOW: TaskStatus[] = ['proposed', 'approved', 'dispatched', 'acknowledged', 'done', 'verified', 'closed']
export interface Task {
  id: string
  room: string
  /** The pin it acts on: an open pin of the same kind near the item's place, linked in code; absent for a planned
   *  task with no pin yet (the map then shows it at the place). */
  pin_id?: string
  agent: AgentId
  /** Agents that join it (Streetlights on a safety task). */
  with?: AgentId[]
  kind: Kind
  place_id?: string
  place_name: string
  lat: number
  lon: number
  /** "4 extra sweepers at BCC Food Court", and in Hindi. */
  what_en: string
  what_hi?: string
  crew_size: number
  /** The counted number (the plan's rule), shown next to crew_size when the official changed it. */
  counted_size?: number
  edited_by_official?: boolean
  unit_en: string
  unit_hi?: string
  /** "22:00", IST. */
  from_time?: string
  source: 'plan' | 'pin' | 'official' | 'auto'
  plan_id?: string
  plan_item?: number
  proposal_id?: string
  urgent?: boolean
  /** Dispatch order inside its proposal, 1 first ("Pehle police bhejo" moves police to 1). */
  order: number
  status: TaskStatus
  /** Plain lines in time order: "Crew size 4 → 5 by the official", "Photo rejected: bins still full". */
  notes: { at: string; text: string }[]
  created_at: string
  approved_at?: string
  dispatched_at?: string
  ack_at?: string
  done_at?: string
  /** Room key of the latest crew photo: `photo:task:<task id>:<attempt>`. */
  photo_key?: string
  attempts?: number
  verify?: { result: 'fixed' | 'not_fixed' | 'unsure'; reason: string; reason_hi?: string; at: string; model?: string }
  closed_at?: string
}

/** A proposal card: tasks the official approves together. Room key `proposal:<id>`; id `pr_` + 8. */
export interface Proposal {
  id: string
  room: string
  source: 'plan' | 'chief' | 'auto'
  title_en: string
  title_hi?: string
  plan_id?: string
  task_ids: string[]
  status: 'proposed' | 'approved' | 'dispatched'
  urgent?: boolean
  created_at: string
  approved_at?: string
  dispatched_at?: string
}

/** One line in City Ops. The group is room key `ops:group` (last 100); each agent's chat with its crew is `ops:<agent id>`
 *  (last 100). Ids `m_` + 8. Audio is streamed, never stored (stored messages drop audio_url). */
export type OpsChannel = 'group' | AgentId
export interface OpsMessage {
  id: string
  at: string
  channel: OpsChannel
  from: 'official' | 'chief' | 'crew' | 'system' | AgentId
  type: 'text' | 'voice' | 'proposal' | 'task' | 'photo' | 'system'
  /** In the message's language. A 'voice' message's text is its transcript. */
  text: string
  text_hi?: string
  lang?: Lang
  /** Streamed only (an mp3 data URL), for the chief's spoken replies and the unasked brief. */
  audio_url?: string
  proposal_id?: string
  task_id?: string
  pin_id?: string
  /** A crew photo: `/api/crew/photo?room=<room>&key=<photo_key>`. */
  photo_url?: string
  verdict?: { result: 'fixed' | 'not_fixed' | 'unsure'; reason: string }
  /** The crew member's name (simulated) on a crew message. */
  crew_name?: string
  /** The chief's brief, plan and lessons carry this, so the UI can group them. */
  part?: 'brief' | 'plan' | 'lessons' | 'flag'
}

/** Streamed by POST /api/ops/open and POST /api/ops/turn as NDJSON, one per line. */
export type OpsEvent =
  | { type: 'heard'; text: string; lang: Lang; ms: number }
  | { type: 'step'; step: TraceStep }
  | { type: 'message'; message: OpsMessage }
  | { type: 'audio'; message_id: string; audio_url: string; ms: number }
  | { type: 'tasks'; tasks: Task[]; proposals: Proposal[] }
  | { type: 'done'; trace: TraceStep[]; total_ms: number }
  | { type: 'error'; message: string }

/** GET /api/ops/state?room= : everything /ops, /crew, /official and the maps need, polled every 2 seconds. */
export interface OpsStateResponse {
  room: string
  group: OpsMessage[]
  /** Each agent's crew chat, only agents with messages. */
  chats: Partial<Record<AgentId, OpsMessage[]>>
  tasks: Task[]
  proposals: Proposal[]
  /** The /presenter toggle: the crew answers on its own (labelled simulated). */
  auto_crew: boolean
  /** The unasked brief has been posted since the last reset. */
  opened: boolean
  updated_at: string
}
/** POST /api/ops/act: the tap path (code only, no AI). The chief's tools call the same functions. */
export interface OpsActRequest {
  room: string
  action: 'approve' | 'edit' | 'dispatch' | 'reorder'
  proposal_id?: string
  task_id?: string
  /** edit: the new crew size. */
  crew_size?: number
  /** reorder: task ids in the new dispatch order. */
  order?: string[]
  lang?: Lang
}
export interface OpsActResponse { messages: OpsMessage[]; tasks: Task[]; proposals: Proposal[] }
/** POST /api/crew/turn (multipart): room, agent, action ('say' | 'ack' | 'done'), task_id?, text | audio, photo (image
 *  file, at most 1.5 MB) or sample ('cleared' | 'overflowing'), lang?. 'done' needs a photo or a sample. */
export interface CrewTurnResponse { messages: OpsMessage[]; task?: Task; heard?: string }
