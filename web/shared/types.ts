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
/** B10: the turn's optional `lang_hint` form field: the language of the sample line the visitor chose on the page before
 *  speaking. It settles only Hindi against Hinglish for a voice turn (`hinglish` stores it as Hinglish, so its notices
 *  come in Latin script; `hi` the reverse). It never turns English into Hindi or Hindi into English, and a turn without
 *  it behaves exactly as before (contract/README.md, B10). */
export type LangHint = Lang
export const LANG_HINTS: LangHint[] = ['hi', 'en', 'hinglish']
export type Channel = 'chat' | 'whatsapp' | 'seed' | 'bench'
export type PinStatus = 'open' | 'assigned' | 'closed'
/** How a report found its spot, in the order tried: our places list, the shared location pin, the cached geocoder. */
export type PlaceSource = 'list' | 'pin' | 'geocoder'
export type Urgency = 'low' | 'normal' | 'high'

/** Rooms: 'city' (the public live map), 'demo' (the founder's presenting room), 't-' + 6 of [a-z0-9] (one judge's tour
 *  sandbox), 'bench-' + 1 to 20 of [a-z0-9-] (benchmark runs). Validate with ROOM_RE at every API edge. */
export const ROOM_RE = /^(city|demo|t-[a-z0-9]{6}|bench-[a-z0-9-]{1,20})$/

/** One step of the pipeline, kept on every report for the under-the-hood panel and the benchmark. */
export type StepName = 'transcribe' | 'understand' | 'scrub' | 'place' | 'merge' | 'store' | 'reply' | 'voice' | 'notify' | 'cap' | 'ask' | 'plan' | 'route' | 'chief' | 'photo_check' | 'forecast' | 'guide' | 'flow'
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
  /** B8: verified when it has a matching live photo, or 2 or more distinct reporters, or the crew's verified photo;
   *  otherwise unconfirmed (shown with that label, sorted lower in the officials' queue, never deleted). */
  verified?: boolean
  verified_by?: VerifiedBy[]
  verified_at?: string
  /** B8: distinct reporters ("the count of people"); `count` stays the number of reports. */
  reporters?: number
  /** B8: the display category (traffic is its own category: categoryOf below). */
  category?: Category
  /** B8: how many photos the issue page shows publicly (the public rule: photoIsPublic). */
  public_photos?: number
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
  /** A citizen's photo exists (officials only, never on the public map; B8: public on the issue page only by photoIsPublic). */
  has_photo: boolean
  /** B8: the server's receive time of the photo (the "taken live, hh:mm" badge), the check, and the labelled sample. */
  photo_at?: string
  photo_check?: PhotoCheck
  photo_sample?: boolean
  /** B8: the place handed from the 3D mission or the story (a places.json id), when the turn carried one. */
  place_hint?: string
  /** B10: the turn's `lang_hint`, when it carried one (kept for the trace; `lang` is what the hint settled). */
  lang_hint?: LangHint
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
  /** B8: the citizen photo check finished (after the pin; never blocks it). `pin` carries the new verified state. */
  | { type: 'photo'; report_id: string; pin: PublicPin; at: string; check: PhotoCheck; public: boolean; sample: boolean }
  /** B9: the report's parameter card (after `pin`, and again after `photo` with photo_verified set). */
  | { type: 'params'; params: ReportParams }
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
  /** B8 (refinement C): `daily_cap_usd` is null where no daily limit is set (production); previews keep a daily fuse. */
  spend: { provider: 'anthropic' | 'elevenlabs'; today_usd: number; daily_cap_usd: number | null; total_usd: number; total_cap_usd: number }[]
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
  source: 'plan' | 'pin' | 'official' | 'auto' | 'model'
  plan_id?: string
  /** B8: the model's decision this task came from. */
  decision_id?: string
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
  source: 'plan' | 'chief' | 'auto' | 'model'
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
  part?: 'brief' | 'plan' | 'lessons' | 'flag' | 'risk'
  /** B8: the "Tonight's risk" post carries its decision cards. */
  decision_ids?: string[]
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

// ---- B8: the story site (docs/briefs/B8-story-site.md; contract/README.md, Story) ----

/** The one example, fixed for the whole site: bins overflowing by the food stalls at Rajwada, at night. */
export const STORY_PLACE_ID = 'rajwada-stalls'
export const STORY_PLACE_LABEL = 'Rajwada food stalls'
export const STORY_CHIP = "You're at Rajwada, by the food stalls"

/** The 3D scene's mission marker hands the place to the story: `window.dispatchEvent(new CustomEvent(MISSION_EVENT,
 *  { detail }))`, and the scene's `onMission` prop gets the same detail. Outside the story (/explore) the title card
 *  links to `/?chapter=3`. */
export const MISSION_EVENT = 'saathi:mission'
export interface MissionDetail { mission: 'register_complaint'; place_id: string; place_label: string }

/** B8: the citizen photo check (the crew check's pattern: Sonnet 5.5 vision, structured output, through the ledger).
 *  Any failure answers matches 'unsure', so it never blocks a report. Trace step `photo_check` with detail.who 'citizen'. */
export interface PhotoCheck {
  matches: 'yes' | 'no' | 'unsure'
  people_or_plates: 'yes' | 'no'
  /** One short line in English, no names or personal details. */
  reason: string
  at: string
  model?: string
}
/** The public rule: a citizen's photo shows on the issue page only when it matches and shows no people or plates.
 *  Otherwise it stays officials-only, as before. */
export const photoIsPublic = (c?: PhotoCheck): boolean => !!c && c.matches === 'yes' && c.people_or_plates === 'no'

export type VerifiedBy = 'photo' | 'reporters' | 'crew'

/** Display categories: the kinds, with traffic as its own category (a crowd or road pin carrying the congestion or
 *  blocked_road signal). Not a new Kind, so merging, routing and the understand step stay as they are. */
export type Category = 'garbage' | 'safety' | 'traffic' | 'water' | 'road' | 'crowd' | 'event' | 'place' | 'other'
export const CATEGORIES: Category[] = ['garbage', 'safety', 'traffic', 'water', 'road', 'crowd', 'event', 'place', 'other']
export function categoryOf(kind: Kind, signals: Signal[] = []): Category {
  if ((kind === 'crowd' || kind === 'road') && (signals.includes('congestion') || signals.includes('blocked_road'))) return 'traffic'
  return kind === 'emergency' ? 'other' : kind
}

/** The issue page (a sheet from any pin): GET /api/issue/pin?room=&id= . Public: no reporters, no raw text. */
export type IssueStage = 'reported' | 'confirmed' | 'assigned' | 'on_the_way' | 'done' | 'verified' | 'fixed'
export const ISSUE_STAGES: IssueStage[] = ['reported', 'confirmed', 'assigned', 'on_the_way', 'done', 'verified', 'fixed']
export interface IssueStep { stage: IssueStage; done: boolean; at?: string; note?: string }
export interface IssuePhoto {
  /** `/api/issue/photo?room=&id=<report id>` (public citizen photos only) or the close photo's existing path. */
  url: string
  at: string
  source: 'citizen' | 'crew'
  /** "taken live, 21:04" (the server's receive time, IST) for citizens' photos; "verified by photo check" for the crew's. */
  badge: string
  /** The labelled stand-ins: true for the sample photo button and the crew's sample photos ("sample photo"). */
  sample: boolean
}
export interface IssueChatMessage { id: string; at: string; from: 'citizen' | 'official' | 'system'; text: string; who?: string }
export interface IssueResponse {
  room: string
  pin: PublicPin
  /** Distinct reporters. */
  people: number
  photos: IssuePhoto[]
  timeline: IssueStep[]
  /** Drop order 6, only if there is room: anyone reads and posts; locks when the pin closes. */
  chat?: IssueChatMessage[]
  chat_locked?: boolean
  /** B9: the parameter card of the pin's latest live report (else its latest report). */
  params?: ReportParams
  /** B9: the agent that owns the issue's conversation on the corporation's side (the primary of route()). */
  owner?: AgentId
  updated_at: string
}

/** B9: points and coins are removed everywhere (the founder, 29 Nov 2026). The stall keeps a plain offer, labelled simulated. */

// ---- B8: the learning decision model (MODEL lane; code, no AI spend; contract/README.md, The model) ----

export type DayType = 'weekday' | 'weekend' | 'festival' | 'event_night'
export type HourBand = '06-10' | '10-14' | '14-18' | '18-21' | '21-24' | '00-06'
export const HOUR_BANDS: HourBand[] = ['06-10', '10-14', '14-18', '18-21', '21-24', '00-06']
/** One place x kind x hour band x day type: a Gamma-Poisson rate with recency decay over the simulated history, plus this
 *  room's own live reports on top. */
export interface RiskSlot {
  /** `${place_id}|${kind}|${hour_band}|${day_type}` */
  key: string
  place_id: string
  place_name: string
  area: string
  lat: number
  lon: number
  kind: Kind
  hour_band: HourBand
  day_type: DayType
  /** Expected reports tonight in this slot, and the chance of at least one (0 to 1), with an 80 percent interval. */
  expected: number
  p_any: number
  lo: number
  hi: number
  /** From the simulated history alone, before this room's reports. */
  base_expected: number
  base_p_any: number
  /** This room's own (non-seed) reports counted into the slot. */
  live_reports: number
  signals?: Signal[]
}
/** An assisted decision: a proposed pre-emptive task for a top risk, its "because" line from templates (instant, free). */
export interface Decision {
  /** 'd_' + 8 */
  id: string
  slot_key: string
  source: 'risk' | 'similar_events'
  kind: Kind
  agent: AgentId
  with?: AgentId[]
  place_id: string
  place_name: string
  lat: number
  lon: number
  what_en: string
  what_hi?: string
  crew_size: number
  unit_en: string
  unit_hi?: string
  /** "21:00", IST; `by` true reads "before 21:00". */
  from_time: string
  by?: boolean
  because_en: string
  because_hi?: string
  /** The slot holds this room's own report (the visitor's issue). */
  includes_your_issue: boolean
  status: 'proposed' | 'approved'
  proposal_id?: string
  task_ids?: string[]
}
/** "Updated from your issue": the slot's risk and the area's time to fix, before and after this room's reports and closes. */
export interface LearnedDelta {
  slot_key: string
  place_name: string
  area: string
  kind: Kind
  from_pin_id?: string
  before: { expected: number; p_any: number }
  after: { expected: number; p_any: number }
  ttf_before_h: number | null
  ttf_after_h: number | null
}
/** Time to fix by area and kind, the median and 80th percentile in hours, updated by every close. */
export interface TtfRow { area: string; kind: Kind; median_h: number; p80_h: number; n: number; live_closes: number; slow: boolean }
/** scripts/model/backtest: train on days 1 to 76, predict 77 to 90; also at 30, 45, 60 and 76 days of history. */
export interface BacktestSummary {
  train_days: number
  test_nights: number
  top_k: number
  /** Of the top_k predicted slots each night summed over the test nights: how many had at least one report. */
  hits_model: number
  hits_baseline: number
  of: number
  ttf_mae_model_h: number
  ttf_mae_baseline_h: number
  growth: { history_days: number; hits_model: number; hits_baseline: number; of: number; skill_pct?: number }[]
  /** B8 MODEL: skill against the city-wide rate, in percent (the top-10 count stays flat while probabilities sharpen). */
  skill_pct?: number
  /** "On simulated history: it proves the method, not the city's numbers." */
  label: string
}
/** GET /api/model/forecast?room= */
export interface ForecastResponse {
  room: string
  tonight: { date: string; day_type: DayType; label: string }
  /** Top risks tonight, highest first (the map's risk layer). */
  slots: RiskSlot[]
  /** The three decision cards: the Sarafa lane's dark spot and women-safety risk, the Rajwada stalls' garbage after 22:00
   *  (holding the visitor's issue when there is one), and the TiE Summit plan at BCC from similar past events. */
  decisions: Decision[]
  /** Present once the room has a live report in a forecast slot. */
  learned?: LearnedDelta
  ttf: TtfRow[]
  backtest: BacktestSummary
  /** B9: the live model behind it (MODEL-SPEC.md). */
  model?: { version: string; trained_on: { from: string; to: string; days: number }; label: string }
  /** B9: "Updated from your issue", through real features; present once the room has a live report in a model slot. */
  update?: LiveUpdate
  simulated: true
  label: string
  computed_at: string
}
/** POST /api/model/decide: Approve on a decision card creates its tasks in City Ops (writes on `city` need x-reset-key). */
export interface DecideRequest { room: string; decision_id: string; lang?: Lang }
export interface DecideResponse { decision: Decision; tasks: Task[]; proposals: Proposal[]; messages: OpsMessage[] }

// ---- B8: the story's content files (DATA lane; web/content/story/) ----

/** web/content/story/stall.json: an original stall with an invented name. Labelled "Simulated stall and offer". */
export interface StallContent {
  id: string
  name_en: string
  name_hi: string
  owner_name: string
  place_id: string
  /** The owner's lines; the first is the greeting the "E: Talk" panel shows. `audio` is a /audio/story/... mp3 made once. */
  lines: { id: string; lang: Lang; text: string; audio?: string }[]
  menu: { name_en: string; name_hi: string; price_inr: number }[]
  /** A plain offer (B9: no points), labelled simulated wherever it shows. */
  offer: { text_en: string; text_hi: string }
  simulated: true
  label: string
  /** How the invented name was checked: "web search, 29 Nov 2026: no well-known Indore stall uses this name". */
  name_check: string
}
/** web/content/story/facts.json: chapter 1's facts, each with its source and the date it was read. */
export interface StoryFact { id: string; text_en: string; text_hi?: string; source: string; url: string; checked: string }
/** web/content/story/watch.json: the three "Watch" notes of chapter 4 (synthetic voices). */
export interface WatchNote { id: string; lang: Lang; text: string; audio: string; synthetic: true }

// ---- B9: the final build (docs/briefs/B9-final-build.md; contract/README.md, B9) ----

/** Chapter 4's parameter card: what a report becomes, the exact fields chapter 6's model learns from (MODEL-SPEC.md,
 *  Features). Built in code (web/server/report/params.ts, CITIZEN) from the report and its pin. Served on the `params`
 *  turn event (after `pin`, and again after `photo`) and on the issue page. The runtime model (LEARN) reads the same
 *  shape from a room's live reports, so the card and the model never disagree. */
export interface ReportParams {
  report_id: string
  pin_id: string
  kind: Kind
  signals: Signal[]
  /** The agents it routes to, primary first (routing is code: web/server/ops/route.ts). The dark lane: streetlights and
   *  women_safety, in the order route() gives. */
  categories: AgentId[]
  place_id?: string
  place_name: string
  area?: string
  /** The report's IST hour (0 to 23) and the model's time slot. */
  hour: number
  slot: HourBand
  day_type: DayType
  urgency: Urgency
  lang: Lang
  /** Distinct reporters on the pin ("the count of people"). */
  people: number
  photo_verified: boolean
  /** Hours from the pin's first report to its close; null until it is fixed. */
  time_to_fix_h: number | null
  /** The understand step's model and effort, read from the report's trace (shown on screen, honestly). Null at the cap. */
  understood_by: { model: string; effort: string } | null
  simulated: boolean
}

/** The shared motion card system (web/src/components/cards/, CITIZEN owns; OPS and the standalone /chat, /ops and /crew
 *  use it). A card is built in the browser from turn and ops events (web/src/lib/cards.ts); no route changes. */
export type MotionCardKind =
  | 'understood' // "Understood: garbage" (Sonnet 5.5, medium)
  | 'placed' // "Placed: Rajwada food stalls"
  | 'pin' // the pin is on the map
  | 'voice' // a voice note is attached
  | 'photo_verified' // the live photo matched
  | 'category' // the categories, primary agent first
  | 'params' // the parameter card (ReportParams)
  | 'routed' // sent to its agents
  | 'merged' // others reported it too: count and people
  | 'assigned' // a crew is on the way
  | 'fixed' // fixed, with the verified photo
  | 'rejected' // a crew photo was not accepted
  | 'tracked' // emergency: tracked, never "fixed" by us
export interface MotionCard {
  id: string
  kind: MotionCardKind
  at: string
  /** One short line: "Understood: garbage". */
  title: string
  detail?: string
  tone?: 'info' | 'ok' | 'warn' | 'urgent'
  pin_id?: string
  agents?: AgentId[]
  count?: number
  people?: number
  image_url?: string
  /** Set where an AI step made the card (named on screen). */
  model?: string
  effort?: string
  params?: ReportParams
}

/** The activity bus (web/src/lib/activity.ts): one browser-side stream every chapter 5 view listens to, so the family
 *  tree, the phone and the checklist move together. Emitted by the code that sees the change (the ops poll diff, a flow
 *  run, the story's own steps). `window` CustomEvent named ACTIVITY_EVENT with an ActivityDetail. */
export const ACTIVITY_EVENT = 'saathi:activity'
/** 'citizen' | 'saathi' (the assistant core) | 'model' | 'chief' | an agent | one of an agent's 3 simulated crews. */
export type ActorId = 'citizen' | 'saathi' | 'model' | 'chief' | AgentId | `crew:${AgentId}:${1 | 2 | 3}`
export type ActivityVerb =
  | 'report' | 'understand' | 'route' | 'merge' | 'propose' | 'approve' | 'dispatch' | 'ack' | 'photo' | 'verify'
  | 'reject' | 'visit' | 'close' | 'fixed' | 'track' | 'forecast' | 'learn'
export interface ActivityDetail {
  id: string
  at: string
  actor: ActorId
  /** Where the data moves (the tree draws a pulse from actor to each). */
  to?: ActorId[]
  verb: ActivityVerb
  /** A short caption: "Sanitation → crew 1: dispatch". */
  label: string
  agent?: AgentId
  pin_id?: string
  task_id?: string
  flow?: FlowId
}

/** Chapter 5's flows (OPS lane; fixtures in web/content/flows.json by DATA). One tap runs any flow; each runs through
 *  the real ops engine in the room (tasks, crew turns, the photo check), with simulated crews and sample photos. */
export type FlowId = 'sanitation' | 'women_safety' | 'traffic' | 'emergency' | 'roads' | 'water' | 'event_ops' | 'sanitation_2'
export const FULL_FLOWS: FlowId[] = ['sanitation', 'women_safety', 'traffic', 'emergency']
export const SHORT_FLOWS: FlowId[] = ['roads', 'water', 'event_ops', 'sanitation_2']
/** How a flow closes, honestly: the crew's checked photo; the patrol's logged visit (never a photo of people) plus the lit
 *  lamp's photo; the marshal's acknowledgement; emergency is tracked (the 112 reply), never fixed by us. */
export type FlowClose = 'photo' | 'visit_log' | 'ack' | 'tracked'
export interface FlowFixture {
  id: FlowId
  agent: AgentId
  with?: AgentId[]
  title_en: string
  title_hi?: string
  full: boolean
  place_id: string
  /** The report that opens the flow (the sanitation flow uses the visitor's own Rajwada pin when the room has one). */
  report: { text: string; lang: Lang; kind: Kind; signals: Signal[] }
  /** The simulated crew's lines, in order. */
  crew_lines: {
    step: 'ack' | 'note' | 'done' | 'visit'
    text: string
    lang: Lang
    crew?: 1 | 2 | 3
    /** Whose crew speaks in a joint flow (Streetlights' lamp lines in women_safety); else the flow's agent. */
    agent?: AgentId
    /** Which sample photo a `done` line sends (sanitation sends `rejected`, then `verified`). */
    photo?: 'rejected' | 'verified'
  }[]
  /** Sample photos under /samples/ (no people, no text, no brands), labelled "sample photo" wherever shown. */
  photos?: { rejected?: string; verified?: string; before?: string; after?: string }
  close: FlowClose
  close_note_en: string
  close_note_hi?: string
  simulated: true
}
/** POST /api/ops/flow { room, flow, lang? } → NDJSON OpsEvent (the same events as /api/ops/turn), ending with `done`.
 *  Writes on `city` need x-reset-key. */
export interface FlowRequest { room: string; flow: FlowId; lang?: Lang }

/** Chapter 2's tour guide (SCENE lane: web/api/guide.ts; content web/content/story/guide.json by DATA). It answers only
 *  from the checked Rajwada fact sheet, the in-game stall and tonight's events; otherwise it says it doesn't know. */
export type GuideTopic = 'history' | 'food' | 'shopping' | 'hours' | 'events' | 'access'
export interface GuideFact {
  id: string
  topic: GuideTopic
  text_en: string
  text_hi?: string
  /** Every line has a source and the date it was read; anything unconfirmed is left out. */
  source: string
  url: string
  checked: string
}
export interface GuideQuestion {
  id: string
  text_en: string
  text_hi?: string
  /** The grounded answer, written once from the facts (tappable questions answer instantly, no AI). */
  answer_en: string
  answer_hi?: string
  fact_ids: string[]
  /** 'stall' and 'events' answers come from the in-game stall and events, labelled simulated. */
  from: 'facts' | 'stall' | 'events'
}
export interface GuideFile { place_id: 'rajwada'; facts: GuideFact[]; questions: GuideQuestion[]; events: { id: string; text_en: string; text_hi?: string; simulated: true }[]; label: string }
/** POST /api/guide (multipart or JSON): room, text | audio (at most 4 MB) | question_id, lang?, voice=1? →
 *  NDJSON GuideEvent. Sonnet 5.5 (low effort) through the turn's SpendLedger, replying in the asker's language; voice
 *  through the existing reply path (eleven.ts, the TTS ledger's live model). At the cap: tappable answers still work,
 *  free questions get the "I don't know" line plus the budget notice. */
export interface GuideAnswer {
  text: string
  lang: Lang
  /** False when the facts don't cover it: "I don't know that one; ask me about its history, food, shopping or hours." */
  known: boolean
  fact_ids: string[]
  from: 'facts' | 'stall' | 'events' | 'none'
  model?: string
  effort?: string
}
export type GuideEvent =
  | { type: 'heard'; text: string; lang: Lang; ms: number }
  | { type: 'answer'; answer: GuideAnswer; ms: number }
  | { type: 'audio'; audio_url: string; ms: number }
  | { type: 'done'; trace: TraceStep[]; total_ms: number }
  | { type: 'error'; message: string }

// ---- B9: the learning model's export (MODEL writes web/content/model/*.json; LEARN reads them; docs/story/MODEL-SPEC.md) ----

/** The learning curve's checkpoints: days of history the models were trained on. */
export const CHECKPOINTS = [1, 7, 30, 60, 90] as const
export type Checkpoint = (typeof CHECKPOINTS)[number]
export type BaselineId = 'yesterday' | 'last_week' | 'average'

/** One gradient-boosted model, exported as flat arrays so a small TypeScript evaluator (web/server/model/gbm.ts) runs
 *  it: at node i, if f[i] < 0 it is a leaf with value v[i]; else go to l[i] when x[f[i]] <= t[i], otherwise r[i].
 *  raw = base + the sum of each tree's leaf; poisson and log_ttf predict exp(raw), binary predicts 1 / (1 + exp(-raw)). */
export interface GbmModel {
  /** 'demand:<agent>', 'ttf:<agent>', 'doubt' */
  id: string
  objective: 'poisson' | 'log_ttf' | 'binary'
  /** Names, in the feature vector's order (MODEL-SPEC.md, Features). */
  features: string[]
  base: number
  trees: { f: number[]; t: number[]; l: number[]; r: number[]; v: number[] }[]
}
/** web/content/model/bundle.json: the live models, trained on the full simulated history. */
export interface ModelBundle {
  version: string
  seed: number
  trained_on: { from: string; to: string; days: number }
  models: GbmModel[]
  simulated: true
  label: string
}
/** web/content/model/state.json: tonight's feature rows before any room's reports (the simulated city as of the history's
 *  last day, rolled to today's date and day type). The runtime adds a room's live reports and fixes into the count,
 *  backlog, verified-share and recent time-to-fix features (MODEL-SPEC.md, Live update) and re-evaluates the trees. */
export interface ModelStateRow { agent: AgentId; place_id: string; slot: HourBand; x: number[] }
export interface ModelState {
  as_of: string
  /** Feature name → index, shared by every demand row (the ttf rows use ttf_features). */
  demand_features: string[]
  ttf_features: string[]
  rows: ModelStateRow[]
  ttf_rows: { agent: AgentId; place_id: string; x: number[] }[]
  /** Neighbours within the spec's radius, for the neighbour features. */
  neighbours: Record<string, string[]>
  severity: Record<AgentId, number>
}
/** Scores on held-out days (no look-ahead). `mae` is per place-slot-day; `hit_rate_top` is the share of the top-k
 *  predicted place-slots per night that had at least one report. */
export interface MetricSet { mae: number; poisson_dev: number; hit_rate_top: number; top_k: number; hits: number; of: number; n: number }
export interface CurvePoint {
  checkpoint: Checkpoint
  train: { from: string; to: string; days: number }
  test: { from: string; to: string; days: number }
  model: MetricSet
  baselines: Record<BaselineId, MetricSet>
  /** Time to fix, mean absolute error in hours, model against the average baseline. */
  ttf_mae_h: number
  ttf_baseline_mae_h: number
  ttf_n: number
  /** 1 - model mae / best baseline mae, in percent. */
  skill_pct: number
}
export interface FeatureImportance { feature: string; gain_pct: number }
/** web/content/model/cards.json: one model card per agent. */
export interface ModelCard {
  agent: AgentId
  objective: string
  features: string[]
  training: { from: string; to: string; days: number; rows: number }
  validation: string
  curve: CurvePoint[]
  importance: FeatureImportance[]
  ttf_importance: FeatureImportance[]
  simulated: true
}
/** The chief's replay over the test days: crews sent on the chief's ranking (predicted load × severity × backlog) against
 *  first come, first served, with the same crews. */
export interface ReplayResult { avg_ttf_h: number; hotspots_missed: number; hotspots: number; crews: number }
export interface ReplayPoint { checkpoint: Checkpoint; test: { from: string; to: string; days: number }; chief: ReplayResult; fcfs: ReplayResult }
/** web/content/model/eval.json: everything chapter 6 plots. Every number on the page traces here. */
export interface ModelEval {
  generated_at: string
  seed: number
  history: { from: string; to: string; days: number; reports: number; places: number; agents: number }
  /** Pooled over agents, one point per checkpoint. */
  curve: CurvePoint[]
  replay: ReplayPoint[]
  /** Rolling-origin backtest of the live configuration: several origins, each scored on the next 14 days. */
  backtest: { origins: number; test_days: number; model: MetricSet; baselines: Record<BaselineId, MetricSet>; skill_pct: number }
  doubt: { auc: number; n: number; false_share: number; label: string }
  label: string
}
/** web/content/model/decisions.json: written once by Opus 5.5 from the model outputs, then checked (every number must
 *  appear in `numbers`, the model outputs it was given). */
export interface WrittenDecision {
  id: string
  agent: AgentId | 'chief'
  checkpoint: Checkpoint
  question?: string
  text_en: string
  /** The model outputs handed to Opus (the only numbers it may use). */
  numbers: Record<string, number | string>
  check: { ok: boolean; numbers_found: string[]; failed?: string[] }
  model: string
  effort: string
  generated_at: string
}
export interface DecisionsFile {
  playbooks: WrittenDecision[]
  chief: { question: string; day1: WrittenDecision; day90: WrittenDecision }
  label: string
}
/** "Updated from your issue": the features your report and fix changed, and the model's before and after. */
export interface LiveUpdate {
  agent: AgentId
  place_id: string
  place_name: string
  slot: HourBand
  from_pin_id?: string
  features: { name: string; before: number; after: number }[]
  demand: { before: number; after: number }
  p_any: { before: number; after: number }
  ttf_h: { before: number | null; after: number | null }
  /** The place-slot's position in the chief's ranking for tonight, 1 first. */
  rank: { before: number; after: number }
}

// ---------------------------------------------------------------- B10 (API adds here, additively; the lead reviews) ----
// docs/briefs/B10-core-freeze.md. New event or response shapes for the spoken approve's filler, the warm-ups and the
// adapter's delivery status go in this block only, so lanes never collide elsewhere in this file.

/** B10 (API): the spoken approve's filler is an ordinary OpsEvent `audio` with this message_id and a static URL
 *  (web/public/audio/fillers/chief-*.mp3, synthetic), sent at once on a voice=1 turn unless the voice is at its cap. */
export const OPS_FILLER_ID = 'filler'

/** B10 (API): a sent WhatsApp message's delivery, from Meta's status webhooks, kept on its outbox entry
 *  (`WaOutboxEntry & WaDelivery` in GET /api/wa-outbox). A failed status also sets the entry's `ok: false` and `error`
 *  ("131031 Business Account locked"), so the presenter's outbox shows it as it shows a failed send. */
export interface WaDelivery {
  /** The message id Meta returned ('wamid.…'; 'wamid.dry-run-…' in dry-run). Not on media uploads. */
  wamid?: string
  status?: 'sent' | 'delivered' | 'read' | 'failed'
  status_at?: string
  error_code?: number | string
  error_title?: string
}

// ---------------------------------------------------------------- B12 (ROOM: the story's neighbours) ----
// docs/briefs/B12-stage-round-1.md, C3. The one route added in the finals freeze (DECISIONS 242's exception).

/** POST /api/story/join: one simulated neighbour's report joins the presenter's own open pin through the merge code.
 *  Only in 't-*', 'demo' and 'bench-*' rooms, only on a pin a person made (not a seeded one), at most 12 joins a pin.
 *  No AI call. The report is marked simulated, has its own reporter key, and its words come from
 *  web/content/story/neighbours.json. */
export interface StoryJoinRequest { room: string; pin_id: string }
export interface StoryJoinResponse {
  /** The pin as the map now shows it (count and reporters up by one, verified from the second reporter on). */
  pin: PublicPin
  /** How many simulated neighbours have joined this pin so far, this one included. */
  joins: number
  /** True when the pin already had 12 joins: nothing was added and `pin` is unchanged. */
  capped?: boolean
  /** The neighbour's line that joined (absent when capped). */
  text?: string
  lang?: Lang
}

