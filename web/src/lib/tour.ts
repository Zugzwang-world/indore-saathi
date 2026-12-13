// The story's sandbox (born as the judges' tour, B3 item 1; the /tour page is gone since B8): the sandbox room, the test notes,
// and a fixture sandbox for ?mock=1 (or plain `vite`, which has no /api) that behaves like a freshly reset room:
// the seeded background hollow, the judge's report a new pin, the test notes joining it 1, 2, 3, 4.
import { useSyncExternalStore } from 'react'
import type { CityEvent, DayType, HourBand, Kind, Lang, MapResponse, PublicPin, ReportParams, Signal, TraceStep, TurnEvent, Urgency } from '../../shared/types'
import { categoryOf, SIGNALS } from '../../shared/types'
import notesRaw from '../../content/test-notes/notes.json'
import rulesRaw from '../../content/rules.json'
import agentsRaw from '../../content/agents.json'
import casesRaw from '../../content/story/cases.json'
import loopWords from '../../content/story/loop.json'
import { fetchJSON, forceMock, getMap, Missing, streamTurn, type Source, type TurnInput } from './api'
import { routeOf } from './cards'
import { places, placeById } from './content'
import { langOf } from '../components/tour/story'
import type { StoredTurn } from './store'

// ---- Small storage helpers (a blocked localStorage never stops the tour) ----

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key)
    return v === null ? fallback : (JSON.parse(v) as T)
  } catch { return fallback }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode: the tour runs from memory */ }
}

// ---- The sandbox room: 't-' + 6 of [a-z0-9], one per browser ----

const ROOM_KEY = 'saathi.tour.room'
const TOUR_ROOM_RE = /^t-[a-z0-9]{6}$/

function newRoom(): string {
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return 't-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => abc[b % abc.length]).join('')
}

let memRoom: string | undefined
/** This browser's sandbox room. A `?room=t-xxxxxx` in the address wins (the verifier uses it). */
export function sandboxRoom(): string {
  const asked = new URLSearchParams(location.search).get('room') ?? ''
  if (TOUR_ROOM_RE.test(asked)) { write(ROOM_KEY, asked); return asked }
  const saved = read<string>(ROOM_KEY, '')
  if (TOUR_ROOM_RE.test(saved)) return saved
  memRoom ??= newRoom()
  write(ROOM_KEY, memRoom)
  return memRoom
}

// ---- Live or fixture ----

let fellBack = false
/** The tour plays on fixtures with ?mock=1, or when this server has no /api (plain `vite`). */
export const isMock = () => forceMock() || fellBack

// ---- B18 (STAGE, C104 and C105): the presenter's live path: the words, the recorded run, the stall line ----

type StageWords = { reset: string; recorded: string; recorded_tag: string; stall: string }
const SW = ((loopWords as unknown as { stage?: Partial<StageWords> }).stage ?? {}) as Partial<StageWords>
/** The live path's words, from web/content/story/loop.json's `stage` (the founder changes them there). */
export const STAGE_WORDS: StageWords = {
  reset: SW.reset ?? 'Reset', recorded: SW.recorded ?? 'Recorded run', recorded_tag: SW.recorded_tag ?? 'Recorded', stall: SW.stall ?? '',
}
/** A recorded run: the story on fixtures because the presenter chose it (?mock=1), never plain vite's fallback. */
export const recordedRun = () => forceMock()

/** The stall line: a live turn with no pin 12 s after it was sent. Nothing switches by itself. */
const STALL_MS = 12_000
let stalled = false
let stallTimer = 0
let sendSeq = 0
const stallSubs = new Set<() => void>()
function setStalled(v: boolean) {
  if (stalled === v) return
  stalled = v
  stallSubs.forEach((f) => f())
}
/** B18 (Reset): a chat emptied on purpose (Reset, Start over, a mode switch) never takes the server's whole thread back on
 *  its first poll: a turn cut off by Reset can still append its exchange to the thread after the room's reset, and that
 *  exchange would come back into the fresh chat. Notices from officials still arrive as usual. */
const chatResetKey = (room: string, user: string) => `saathi.story.chatreset.${room}.${user}`
export function markChatReset(room: string, user: string) { write(chatResetKey(room, user), new Date().toISOString()) }
export const chatWasReset = (room: string, user: string) => Boolean(read<string>(chatResetKey(room, user), ''))

/** Reset (and a new turn) takes the stall line away. */
export function clearStall() {
  clearTimeout(stallTimer)
  stallTimer = 0
  sendSeq++
  setStalled(false)
}
export function useStalled(): boolean {
  return useSyncExternalStore((f) => { stallSubs.add(f); return () => { stallSubs.delete(f) } }, () => stalled)
}

/** B10 (PHONE): GET each route once per page load, so its function is warm before the visitor's first tap (the story
 *  calls it as chapters 3 and 5 come into view; contract/README.md, B10 "Warm-ups"). Fire-and-forget: no paid call,
 *  nothing waits on it, any answer (a 405 before the API lane's GETs land) is ignored. Never on fixtures. */
const warmed = new Set<string>()
export function warm(...paths: string[]) {
  if (isMock()) return
  for (const p of paths) {
    if (warmed.has(p)) continue
    warmed.add(p)
    // The small answer is read, never cancelled: cancelling it stalled the sandbox reset in flight beside it under the
    // verifier's intercepting browser (B10 PHONE log).
    fetch(p, { cache: 'no-store' }).then((r) => r.text()).catch(() => {})
  }
}

// ---- The tour's progress, kept per room so a reload carries on where the judge was ----

export type NoteStatus = 'waiting' | 'sending' | 'pinned' | 'done' | 'error'
export interface NoteRun {
  id: string
  lang: Lang
  text: string
  user: string
  status: NoteStatus
  count?: number
  merged?: boolean
  pin_id?: string
  to_pin_ms?: number
  capped?: boolean
  error?: string
  /** Sent before the page reloaded: it went through the pipeline, but its answer never came back here. */
  interrupted?: boolean
}
export interface JudgeReport {
  pin: PublicPin
  merged: boolean
  turn?: StoredTurn
}
export interface TourState {
  chapter: number // 1 to 6; 7 is the end card
  seeded: boolean
  judge?: JudgeReport
  watch?: { notes: NoteRun[]; pin?: PublicPin; done: boolean; startCount: number; firstTurn?: StoredTurn }
  /** Chapter 4 (B7, City Ops): the crew's cleared photo was verified, so the food court's pin closed. */
  closed?: boolean
  /** Chapter 4: the judge switched to the crew's phone. */
  crew?: boolean
  /** Chapter 4: the photo check turned down the overflowing photo (seen once, kept across reloads). */
  rejected?: boolean
  /** Chapter 4: the judge's own chat was opened on its "Fixed". */
  fixedShown?: boolean
  /** Chapter 5: the judge accepted the plan. */
  accepted?: boolean
}

const stateKey = (room: string) => `saathi.tour.state.${room}`
export const FRESH: TourState = { chapter: 1, seeded: false }


// ---- Reset: B12 (ROOM, C2): the story's room starts bare ----

/** B12 C2: the story's room resets bare (`/api/reset?seed=none`): no background pins and no events, so chapters 4 to 6
 *  carry on from the presenter's own reports only. Set to false to go back to the seeded room (the city background and
 *  the past event), the brief's fallback if a bare room ever breaks the forecast or the chief. */
export const BARE_ROOM = true

const resets = new Map<string, Promise<void>>()
/** POST /api/reset on the sandbox (once per call site; StrictMode's second effect shares the first one's call). */
export function resetSandbox(room: string, force = false): Promise<void> {
  const have = resets.get(room)
  if (have && !force) return have
  const p = (async () => {
    if (isMock()) { await mockReset(room); return }
    try {
      await fetchJSON('reset', `/api/reset?room=${encodeURIComponent(room)}${BARE_ROOM ? '&seed=none' : ''}`, { method: 'POST' })
    } catch (e) {
      if (!(e instanceof Missing)) throw e
      fellBack = true
      await mockReset(room)
    }
  })()
  resets.set(room, p)
  p.catch(() => resets.delete(room))
  return p
}
/** B18 (the reviewer's read): settles once the room's latest reset has landed (at once when none ran), so a chat
 *  emptied by Reset reads the thread only after the room is clear and an official's old "Fixed" cannot come back. */
export const roomSettled = (room: string): Promise<void> => (resets.get(room) ?? Promise.resolve()).catch(() => undefined)

// ---- The test notes (web/content/test-notes/notes.json, the benchmark's own) ----

interface Note { id: string; lang: Lang; text: string }
const NOTES = notesRaw as unknown as Note[]
export const noteById = (id: string): Note | undefined => NOTES.find((n) => n.id === id)

/** Chapter 2's three suggested lines: the food-court bins first (test note n01), then a dark road and a pothole. */
export const TOUR_SUGGESTIONS = [
  { text: noteById('n01')?.text ?? 'Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain', lang: 'hinglish' },
  { text: 'The road to the BCC parking is dark, the street lights are off', lang: 'en' },
  { text: 'पलासिया चौराहे पर बड़ा गड्ढा है, गाड़ियाँ फँस रही हैं', lang: 'hi' },
]

export const FOOD_COURT = placeById('bcc-food-court') ?? { lat: 22.76305, lon: 75.88275, name_en: 'BCC Food Court' }
export const VENUE = placeById('bcc') ?? { lat: 22.76279, lon: 75.88217, name_en: 'Brilliant Convention Centre' }

export function metres(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const rad = (d: number) => (d * Math.PI) / 180
  const h = Math.sin(rad(bLat - aLat) / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLon - aLon) / 2) ** 2
  return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** The test notes join this pin: garbage, still open, at the food court (the merge rule is 120 m; 110 leaves room
 *  for the place's jitter). */
export function joinsFoodCourt(pin: PublicPin | undefined): boolean {
  return Boolean(pin && pin.kind === 'garbage' && pin.status !== 'closed'
    && metres(pin.lat, pin.lon, FOOD_COURT.lat, FOOD_COURT.lon) <= 110)
}

export function makeRun(id: string, room: string, i: number): NoteRun {
  const n = noteById(id)!
  return { id: n.id, lang: n.lang, text: n.text, user: `u-tn${room.slice(2)}${i}`, status: 'waiting' }
}


/** A photo URL that really is an image here (the dev server answers a missing file with the page itself). */
export async function firstImage(urls: string[]): Promise<string | undefined> {
  for (const u of urls) {
    try {
      const r = await fetch(u, { method: 'HEAD' })
      if (r.ok && (r.headers.get('content-type') ?? '').startsWith('image/')) return u
    } catch { /* try the next */ }
  }
  return undefined
}

// ---- Pins and turns, live or fixture ----

/** The tour map's pins: /api/map once the reset has landed, or the fixture sandbox. */
export async function loadTourMap(room: string): Promise<{ data: MapResponse; source: Source }> {
  await resets.get(room)?.catch(() => {})
  if (!isMock()) {
    const r = await getMap(room)
    if (r.source === 'live') return r
    // No /api here (a reload under plain `vite`): the whole tour moves to the fixture sandbox, turns included.
    fellBack = true
    if (!mockGet(room).pins.length) await mockReset(room)
  }
  return { data: mockMap(room), source: 'fixture' }
}

/** Sends a turn: POST /api/turn, or the fixture sandbox's turn. B18: a turn sent while the room's reset is still on its
 *  way waits for it (Reset, then the same report at once, lands in the fresh room); a live turn with no pin after 12 s
 *  shows the stall line until its pin lands or another turn starts. */
export async function tourSend(input: TurnInput, onEvent: (e: TurnEvent, source: Source) => void, signal?: AbortSignal): Promise<Source> {
  // The stall clock starts at the send, before any wait for the room's reset (a slow reset is a slow turn too).
  let seq = -1
  if (!isMock()) {
    clearStall()
    seq = sendSeq
    stallTimer = window.setTimeout(() => { if (seq === sendSeq) setStalled(true) }, STALL_MS)
  }
  const settle = (hide: boolean) => {
    if (seq !== sendSeq) return
    clearTimeout(stallTimer)
    stallTimer = 0
    if (hide) setStalled(false)
  }
  try {
    await resets.get(input.room)?.catch(() => {})
    if (signal?.aborted) return isMock() ? 'fixture' : 'live'
    if (isMock()) { settle(true); await mockTurn(input, (e) => onEvent(e, 'fixture'), signal); return 'fixture' }
    return await streamTurn(input, (e, source) => {
      // The pin, or an answer that has none (a place's story, a question back): nothing more to wait for. An error or
      // the day's cap keeps a line already showing (the recorded run is still the way on).
      if (e.type === 'pin' || e.type === 'reply' || e.type === 'ask_pin' || e.type === 'done') settle(true)
      else if (e.type === 'error' || e.type === 'cap') settle(false)
      onEvent(e, source)
    }, signal)
  } finally { settle(false) }
}

// ================= The fixture sandbox =================

interface MockPin extends PublicPin { place_id?: string }
/** `voice`: B18 (C105): how many voice notes this fixture room has heard, so a recorded run plays his three cases in
 *  order; the room's reset (Reset) starts the order again. */
interface MockRoom { pins: MockPin[]; events: CityEvent[]; voice?: number }
const mockKey = (room: string) => `saathi.tour.mock.${room}`
const mockRooms = new Map<string, MockRoom>()

function mockGet(room: string): MockRoom {
  let r = mockRooms.get(room)
  if (!r) { r = read<MockRoom>(mockKey(room), { pins: [], events: [] }); mockRooms.set(room, r) }
  return r
}
function mockPut(room: string, r: MockRoom) { mockRooms.set(room, r); write(mockKey(room), r) }

let pinSeq = 0
const mockId = (p: string) => `${p}_${Date.now().toString(36).slice(-5)}${(pinSeq++).toString(36).padStart(3, '0')}`

/** The city background from web/content/seed/city.json, grouped the way the server's reset merges it (same kind,
 *  same place), dates moved up to this week; every pin simulated. Loaded only in fixture mode. */
async function mockReset(room: string) {
  // B12 C2: the fixture's reset is bare too, as the server's `seed=none`.
  if (BARE_ROOM) { mockPut(room, { pins: [], events: [] }); return }
  const seed = (await import('../../content/seed/city.json')).default as unknown as {
    seed_today: string
    reports: { at: string; kind: Kind; place_id: string; status?: string; text: string }[]
  }
  const today = new Date().toISOString().slice(0, 10)
  const shift = Math.round((Date.parse(today) - Date.parse(seed.seed_today)) / 86_400_000) * 86_400_000
  const groups = new Map<string, MockPin>()
  for (const r of seed.reports) {
    const place = placeById(r.place_id)
    if (!place) continue
    const at = new Date(Date.parse(r.at) + shift).toISOString()
    const key = `${r.kind}:${r.place_id}`
    const g = groups.get(key)
    const status = (r.status === 'closed' || r.status === 'assigned' ? r.status : 'open') as PublicPin['status']
    if (g) {
      g.count++
      if (at > g.last_at) { g.last_at = at; g.status = status }
      if (at < g.first_at) g.first_at = at
    } else {
      groups.set(key, {
        id: mockId('p'), kind: r.kind, lat: place.lat, lon: place.lon, place_name: place.name_en, area: place.area,
        summary: r.text.length > 70 ? `${r.text.slice(0, 68)}…` : r.text, count: 1, first_at: at, last_at: at,
        status, simulated: true, place_id: place.id,
      })
    }
  }
  mockPut(room, { pins: [...groups.values()], events: [] })
}

/** B12 (ROOM): one simulated neighbour joins a pin of the fixture sandbox, so the fixture map's poll shows the same
 *  count as chapter 4 (web/src/lib/storyRoom.ts keeps the cap). Undefined when the pin is not in this fixture room. */
export function mockJoinPin(room: string, pinId: string): PublicPin | undefined {
  const r = mockGet(room)
  const cur = r.pins.find((p) => p.id === pinId)
  if (!cur || cur.status === 'closed') return undefined
  const now = new Date().toISOString()
  const reporters = (cur.reporters ?? cur.count) + 1
  const next: MockPin = {
    ...cur, count: cur.count + 1, reporters, last_at: now,
    ...(reporters >= 2 && !cur.verified ? { verified: true, verified_by: [...(cur.verified_by ?? []), 'reporters' as const], verified_at: now } : {}),
  }
  mockPut(room, { ...r, pins: r.pins.map((p) => (p.id === pinId ? next : p)) })
  const { place_id: _p, ...pub } = next
  return pub
}

function mockMap(room: string): MapResponse {
  const r = mockGet(room)
  return { room, pins: r.pins.map(({ place_id: _p, ...p }) => p), events: r.events, updated_at: new Date().toISOString() }
}

const RULES = rulesRaw as unknown as Record<Kind, string[]>

// B12 (ROOM, the lead's fix): the fixture turn routes as a live one does, so chapter 4 on fixtures opens the same
// categories: the keyword signals of web/server/ops/route.ts (agents.json's signal_words, a Latin word at a word's
// start, a Devanagari word anywhere), then routeOf (the same rows of agents.json as the server's route()).
const SIGNAL_WORDS = (agentsRaw as unknown as { signal_words?: Partial<Record<Signal, string[]>> }).signal_words ?? {}
const SIGNAL_RULES = SIGNALS.flatMap((s) => (SIGNAL_WORDS[s] ?? []).map((w) => {
  const word = w.normalize('NFC').toLowerCase().trim()
  if (!word) return { s, test: () => false }
  if (/[a-z]/.test(word)) {
    const re = new RegExp(`(^|[^a-z])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)
    return { s, test: (t: string) => re.test(t) }
  }
  return { s, test: (t: string) => t.includes(word) }
}))
function signalsOf(text: string): Signal[] {
  const t = text.normalize('NFC').toLowerCase()
  const found = new Set(SIGNAL_RULES.filter((r) => r.test(t)).map((r) => r.s))
  return SIGNALS.filter((s) => found.has(s))
}

/** The story's own bins line (web/content/story/cases.json), the fixture's transcript for a voice note. */
const STORY_CASES = (casesRaw as unknown as { agent: string; text: string }[]).map((c) => c.text).filter(Boolean)
const STORY_BINS = (casesRaw as unknown as { agent: string; text: string }[]).find((c) => c.agent === 'sanitation')?.text
  ?? 'Rajwada ke paas khaane ke thelon ke paas dustbin bhar gaye hain'
/** B18 (C105): a recorded run's voice notes are his three queries in order (the bins, the dark lane, the traffic jam),
 *  then round again. */
function nextVoiceCase(roomId: string): string {
  const r = mockGet(roomId)
  const i = r.voice ?? 0
  mockPut(roomId, { ...r, voice: i + 1 })
  return STORY_CASES.length ? STORY_CASES[i % STORY_CASES.length] : STORY_BINS
}
/** The fixture's place when the words name none: Rajwada (the story's place; never BCC on the presenter's path). */
const STORY_FALLBACK = placeById('rajwada') ?? { id: 'rajwada', lat: 22.71802, lon: 75.85476, name_en: 'Rajwada', area: 'Old City' }

const istParts = (at: string) => {
  const d = new Date(Date.parse(at) + 5.5 * 3_600_000)
  return { hour: d.getUTCHours(), dow: d.getUTCDay() }
}
const slotOf = (h: number): HourBand => (h < 6 ? '00-06' : h < 10 ? '06-10' : h < 14 ? '10-14' : h < 18 ? '14-18' : h < 21 ? '18-21' : '21-24')

/** The parameter card a live turn sends after its pin (web/server/report/params.ts), built here for the fixture turn.
 *  A bare room has no events, so the day is a weekday or the weekend. */
function fixtureParams(a: { reportId: string; pin: MockPin; kind: Kind; signals: Signal[]; agents: ReturnType<typeof routeOf>; urgency: Urgency; lang: Lang; at: string }): ReportParams {
  const { hour, dow } = istParts(a.at)
  const day: DayType = dow === 0 || dow === 6 ? 'weekend' : 'weekday'
  return {
    report_id: a.reportId, pin_id: a.pin.id, kind: a.kind, signals: a.signals, categories: a.agents,
    ...(a.pin.place_id ? { place_id: a.pin.place_id } : {}), place_name: a.pin.place_name, ...(a.pin.area ? { area: a.pin.area } : {}),
    hour, slot: slotOf(hour), day_type: day, urgency: a.urgency, lang: a.lang, people: a.pin.reporters ?? a.pin.count,
    photo_verified: false, time_to_fix_h: null, understood_by: { model: 'claude-sonnet-5-5', effort: 'medium' }, simulated: false,
  }
}
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim()

function sortKind(text: string): Kind {
  const t = ` ${norm(text)} `
  let best: Kind = 'other', hits = 0
  for (const [kind, words] of Object.entries(RULES) as [Kind, string[]][]) {
    const n = words.filter((w) => t.includes(` ${norm(w)} `) || (w.length > 4 && t.includes(norm(w)))).length
    if (n > hits) { best = kind; hits = n }
  }
  return best
}

/** The most specific listed place the words name ("food court" over "Brilliant Convention Centre"). */
function findPlace(text: string) {
  const t = norm(text)
  let best: (typeof places)[number] | undefined
  for (const p of places) {
    const hit = [p.name_en, p.name_hi, ...p.aliases].some((name) => { const n = norm(name); return n.length >= 3 && t.includes(n) })
    if (hit && (!best || p.radius_m < best.radius_m)) best = p
  }
  return best
}

function replyText(lang: Lang, merged: boolean, count: number, place: string): string {
  if (lang === 'hi') return merged ? `धन्यवाद। ${place} पर अब ${count} लोगों ने यह बताया है, नक्शे पर एक ही पिन है।` : `धन्यवाद। यह ${place} पर नक्शे पर लग गया है, आप पहले हैं।`
  if (lang === 'hinglish') return merged ? `Shukriya. ${place} par ab ${count} logon ne yeh bataya hai, map par ek hi pin hai.` : `Shukriya. Yeh ${place} par map par lag gaya hai, aap pehle ho.`
  return merged ? `Thanks. ${count} people have now reported this at ${place}; it is one pin on the map.` : `Thanks. It is on the map at ${place}, and you are the first to report it.`
}

/** A turn played against the fixture sandbox: sorted by the at-cap rules, placed from our list, merged in code. */
async function mockTurn(input: TurnInput, onEvent: (e: TurnEvent) => void, signal?: AbortSignal) {
  const t0 = performance.now()
  const jitter = 0.8 + Math.random() * 0.5
  const at = (ms: number) => new Promise<void>((res) => setTimeout(res, Math.max(0, ms * jitter - (performance.now() - t0))))
  const audio = Boolean(input.audio)
  const text = input.text ?? (audio ? nextVoiceCase(input.room) : '')
  const lang = langOf(text)
  const trace: TraceStep[] = []
  const step = (s: TraceStep) => { trace.push(s); onEvent({ type: 'step', step: s }) }
  let clock = 0
  if (audio) {
    clock = 640
    await at(clock)
    if (signal?.aborted) return
    step({ step: 'transcribe', model: 'scribe_v3', ms: 640, ok: true, detail: { lang } })
    onEvent({ type: 'heard', text, lang, ms: clock })
  }
  // The voice guide: "Tell me about Rajwada" is not a report; the reply is the place's sourced story, as written.
  const storyPlace = /tell me about|ke baare|के बारे में/i.test(text) ? findPlace(text) : undefined
  if (storyPlace?.story_en) {
    clock += 880
    await at(clock)
    if (signal?.aborted) return
    step({ step: 'understand', model: 'claude-sonnet-5-5', effort: 'medium', ms: 880, ok: true, detail: { is_report: false, intent: 'place_story', place_id: storyPlace.id } })
    step({ step: 'reply', ms: 1, ok: true, detail: { source: 'content', place: storyPlace.name_en } })
    const story = lang === 'hi' && storyPlace.story_hi ? storyPlace.story_hi : storyPlace.story_en
    onEvent({ type: 'reply', message: { id: mockId('m'), at: new Date().toISOString(), from: 'saathi', kind: 'reply', lang: lang === 'hi' ? 'hi' : 'en', text: story } })
    onEvent({ type: 'done', trace, timings: { total_ms: Math.round(performance.now() - t0) } })
    return
  }
  const kind = sortKind(text)
  const place = findPlace(text) ?? (input.placeId ? placeById(input.placeId) : undefined) ?? (input.lat !== undefined ? undefined : placeById('rajwada'))
  const signals = signalsOf(text)
  const agents = routeOf(kind, signals)
  const urgency: Urgency = kind === 'emergency' || (kind === 'safety' && signals.includes('women_safety')) ? 'high' : 'normal'
  clock += 930
  await at(clock)
  if (signal?.aborted) return
  step({ step: 'understand', model: 'claude-sonnet-5-5', effort: 'medium', ms: 930, ok: true, detail: { kind, place_words: place?.name_en ?? '', publishable: true, signals: signals.join(', ') || null } })
  step({ step: 'scrub', ms: 1, ok: true, detail: { removed: 0 } })
  step({ step: 'place', ms: 3, ok: true, detail: { place: place?.name_en ?? 'shared pin', source: place ? 'list' : 'pin' } })
  const lat = place?.lat ?? input.lat ?? STORY_FALLBACK.lat
  const lon = place?.lon ?? input.lon ?? STORY_FALLBACK.lon
  const room = mockGet(input.room)
  const now = new Date().toISOString()
  const rule: Partial<Record<Kind, number>> = { garbage: 120, safety: 200, water: 150, road: 100, crowd: 200 }
  const match = rule[kind] === undefined ? undefined : room.pins.find((p) => p.kind === kind && p.status !== 'closed'
    && (p.place_id && p.place_id === place?.id ? true : metres(p.lat, p.lon, lat, lon) <= rule[kind]!)
    && Date.now() - Date.parse(p.last_at) < 12 * 3_600_000)
  step({ step: 'merge', ms: 2, ok: true, detail: match ? { merged_into: match.id, distance_m: 0, count: match.count + 1 } : { new_pin: 'new', candidates: room.pins.length } })
  clock += 90
  await at(clock)
  // B18: a turn cut off by Reset never writes its pin into the fresh room.
  if (signal?.aborted) return
  // Read the room again: another note may have landed while this one was being sorted.
  const latest = mockGet(input.room)
  let pin: MockPin
  const joined = match && latest.pins.find((p) => p.id === match.id)
  if (joined) {
    pin = { ...joined, count: joined.count + 1, last_at: now, simulated: false, category: joined.category ?? categoryOf(kind, signals) }
    latest.pins = latest.pins.map((p) => (p.id === pin.id ? pin : p))
  } else {
    pin = {
      id: mockId('p'), kind, lat, lon, place_name: place?.name_en ?? 'Shared location', area: place?.area,
      summary: kind === 'garbage' ? `Bins overflowing near ${place?.name_en ?? 'the shared location'}` : text.slice(0, 70), count: 1,
      first_at: now, last_at: now, status: 'open', simulated: false, place_id: place?.id, category: categoryOf(kind, signals),
    }
    latest.pins = [...latest.pins, pin]
  }
  mockPut(input.room, latest)
  step({ step: 'store', ms: 84, ok: true, detail: { pin: pin.id, count: pin.count } })
  step({ step: 'route', ms: 1, ok: true, detail: { agent: agents[0], with: agents.slice(1).join(', ') || null, signals: signals.join(', ') || null } })
  const toPin = Math.round(clock * jitter)
  const reportId = mockId('r')
  const { place_id: _p, ...pub } = pin
  onEvent({ type: 'pin', pin: pub, merged: Boolean(joined), report_id: reportId, ms: toPin })
  onEvent({ type: 'params', params: fixtureParams({ reportId, pin, kind, signals, agents, urgency, lang, at: now }) })
  clock += 700
  await at(clock)
  if (signal?.aborted) return
  step({ step: 'reply', model: 'claude-sonnet-5-5', effort: 'low', ms: 700, ok: true })
  const msgId = mockId('m')
  onEvent({ type: 'reply', message: { id: msgId, at: new Date().toISOString(), from: 'saathi', kind: 'reply', lang, text: replyText(lang, Boolean(joined), pin.count, pin.place_name), pin_id: pin.id } })
  let toAudio: number | undefined
  if (input.voice || audio) {
    clock += 420
    await at(clock)
    step({ step: 'voice', model: 'eleven_v4_turbo', ms: 420, ok: true, detail: { chars: 90, sample: true } })
    toAudio = Math.round(clock * jitter)
  }
  const total = Math.round((performance.now() - t0))
  onEvent({ type: 'done', report_id: reportId, trace, timings: { to_pin_ms: toPin, to_first_audio_ms: toAudio, total_ms: Math.max(total, toAudio ?? 0) } })
}
