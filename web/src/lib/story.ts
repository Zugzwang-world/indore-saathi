// The story at `/` (B8; docs/briefs/B8-story-site.md): its content (web/content/story/, numbers.json), its saved
// progress per room, and the steps "Do it for me" runs. The sandbox, the reset and the fixture fallback are the tour's
// (lib/tour.ts), so a judge's story room behaves exactly like a tour room: `t-` + 6, reset on first open.
import type {
  AgentId, Lang, OpsStateResponse, PublicPin, ReportParams, Signal, StallContent, Task, TraceStep, WatchNote,
} from '../../shared/types'
import { STORY_PLACE_ID } from '../../shared/types'
import stallRaw from '../../content/story/stall.json'
import watchRaw from '../../content/story/watch.json'
import numbersRaw from '../../content/numbers.json'
import type { Suggestion } from '../pages/ChatPage'
import { categoryWords, routeOf } from './cards'
import type { DarkRun } from '../components/story/citizen/together'

// ---- Content (the DATA lane fills these files; the page reads them as they are) ----

export const STALL = stallRaw as unknown as StallContent
export const WATCH = (watchRaw as unknown as WatchNote[]).filter((n) => n && n.text)
/** The one source of every measured number on the page. */
export const NUM = numbersRaw as unknown as Record<string, string | undefined>

/** B8's one line (chapter 1 until B9). B9's landing shows the name and its line instead (LANDING_LINE). */

/** Chapter 3's three suggested lines: the same bins in Hinglish (sent by "Do it for me"), Hindi and English. */
export const STORY_LINES: Suggestion[] = [
  { text: 'Rajwada ke paas khaane ke thelon ke paas dustbin bhar gaye hain', lang: 'hinglish' },
  { text: 'राजवाड़ा के पास खाने के ठेलों के पास कूड़ेदान भर गए हैं', lang: 'hi' },
  { text: 'The bins by the food stalls near Rajwada are overflowing', lang: 'en' },
]

/** The line the official says to the chief in chapter 5: approve with one edit. */
export const APPROVE_LINE = 'Approve, but send 3'
export const APPROVE_CREW = 3

/** B12 (appendix A): the rail's name, the side shown by the number, the title and the line. */
export interface Chapter { n: number; name: string; side?: string; title: string; line: string }
export const CHAPTERS: Chapter[] = [
  { n: 1, name: 'The problem', title: 'Indore Saathi', line: 'Indore’s AI companion for visitors, citizens and the city' },
  { n: 2, name: 'Explore', side: 'For visitors', title: 'Explore Rajwada at night', line: 'Walk the square, meet a stall owner, then step into the yellow mission marker.' },
  { n: 3, name: 'Report', side: 'For citizens', title: 'Report your issue, in your voice, in your language', line: 'In Hindi, Hinglish or English. Saathi sorts it and pins it on the map.' },
  { n: 4, name: 'The city sees', side: 'The city’s view', title: 'Every report, sorted as it arrives', line: 'Neighbours report the same thing. The city sees one issue, and how many people it matters to.' },
  { n: 5, name: 'The city acts', side: 'For the government', title: 'One chief agent runs the city’s AI team', line: 'Officials talk to one chief. It coordinates the agents that handle every citizen’s report.' },
  { n: 6, name: 'The city learns', side: 'Under the hood', title: 'A city that learns from every report', line: 'Your report updates tonight’s forecast, so crews go out before anyone has to complain.' },
]

// ---- Saved progress, per room (a blocked localStorage never stops the story) ----

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key)
    return v === null ? fallback : (JSON.parse(v) as T)
  } catch { return fallback }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode: the story runs from memory */ }
}

export type NoteStatus = 'waiting' | 'sending' | 'pinned' | 'done' | 'error'
export interface WatchRun { id: string; lang: Lang; text: string; audio?: string; user: string; status: NoteStatus; count?: number; merged?: boolean; error?: string }

/** B12 (STAGE): every report the presenter made in this room, in order. */
export interface OwnReport {
  pin: PublicPin            // kept fresh from the map poll: count, status
  report_id?: string
  at: string
  agents: AgentId[]         // who it goes to, primary first: the turn's params.categories, else routeOf(kind, signals)
  params?: ReportParams
  voice?: boolean
  photo?: { url?: string; state: 'checking' | 'yes' | 'no' | 'unsure'; sample?: boolean }
  standIn?: boolean         // an example the page sent because he made no report of this kind
  /** B12 (STAGE, added): his own words, typed or heard (the first turn that made the pin). */
  text?: string
}

export interface StoryState {
  seeded: boolean
  /** B12: every report the presenter made in this room, in order (chapters 3 to 6 carry on from them). */
  mine?: OwnReport[]
  /** Chapter 2: the mission marker was reached (or "Start the mission" tapped). */
  mission?: boolean
  /** Chapter 3: your report (the bins, else the first of `mine`), its pin, its photo check and its measured times. */
  report?: {
    pin: PublicPin
    report_id?: string
    at: string
    /** `report_id`: the report the photo joined (a photo sent after a voice note joins that report, not the first). */
    photo?: { public: boolean; at: string; sample: boolean; matches: string; report_id?: string }
    to_pin_ms?: number
    total_ms?: number
    steps?: TraceStep[]
    /** How many of the pin's reports are yours (your chat's pin events on it); 1 for older saved progress. */
    own?: number
  }
  /** Chapter 4: the three Watch notes. */
  watch?: { notes: WatchRun[]; done: boolean }
  /** B9, chapter 4: the dark-lane report (a simulated neighbour), its pin and its motion cards. */
  dark?: DarkRun
  /** Chapter 5: the crew's overflowing photo was turned down (seen once, kept across reloads). */
  rejected?: boolean
  /** Chapter 5: the pin closed on the crew's verified photo. */
  closed?: boolean
  /** Chapter 6: the decision cards approved here. */
  decided?: string[]
  /** The chapters "Do it all for me" went through (B9): each shows as visited on the rail, chapter 2 included. */
  passed?: number[]
}

export const FRESH: StoryState = { seeded: false }

// ---- B12: his own reports (`mine`), from his chat's pin, params and photo events ----

/** Add or update one of his reports, keyed by its pin. A new pin goes to the end, so the order is his. */
export function upsertMine(list: OwnReport[] | undefined, pin: PublicPin, f: Partial<Omit<OwnReport, 'pin'>> = {}): OwnReport[] {
  const out = [...(list ?? [])]
  const i = out.findIndex((r) => r.pin.id === pin.id)
  const agents = f.agents?.length ? f.agents : undefined
  if (i < 0) {
    out.push({ pin, at: f.at ?? new Date().toISOString(), ...f, agents: agents ?? routeOf(pin.kind, guessSignals(pin.summary)) })
    return out
  }
  const cur = out[i]
  out[i] = {
    ...cur, ...stripUndef(f), pin: pin.count >= cur.pin.count ? { ...cur.pin, ...pin } : { ...pin, count: cur.pin.count },
    at: cur.at, agents: agents ?? cur.agents, voice: cur.voice || f.voice, report_id: cur.report_id ?? f.report_id, text: cur.text ?? f.text,
    photo: f.photo ? { ...cur.photo, ...f.photo } : cur.photo,
  }
  return out
}
/** Until the turn's route or params name the agents (and on sample data, which sends neither): the signals the words
 *  carry, so a dark lane goes to Women safety and a jam to Traffic, as the server routes them. */
export function guessSignals(text = ''): Signal[] {
  const t = text.toLowerCase()
  const out: Signal[] = []
  if (/girl|women|woman|unsafe|harass|ladki|mahila|लड़कि|महिला/.test(t)) out.push('women_safety')
  if (/dark|andher|light|अंधेर/.test(t)) out.push('dark_spot')
  if (/traffic|jam|gaadi|congest|ट्रैफिक|जाम/.test(t)) out.push('congestion')
  return out
}
function stripUndef<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>
}
/** His reports with each pin as fresh as the map's poll (its count and status), never counting down. */
export function freshMine(list: OwnReport[] | undefined, pins: PublicPin[]): OwnReport[] {
  if (!list?.length) return []
  return list.map((r) => {
    const q = pins.find((p) => p.id === r.pin.id)
    return q ? { ...r, pin: { ...r.pin, ...q, count: Math.max(q.count, r.pin.count) } } : r
  })
}
/** The words a beat's line takes from one of his reports (R26): its category, its agents, its place. */
export function reportVars(r: OwnReport | undefined): Record<string, string | undefined> {
  if (!r) return {}
  // The report's own params first (its categories, primary first), else the agents its turn was routed to.
  const words = categoryWords(r.params?.categories?.length ? r.params.categories : r.agents)
  return { category: words, agents: words, place: r.params?.place_name ?? r.pin.place_name }
}
const stateKey = (room: string) => `saathi.story.state.${room}`

export function loadStory(room: string): StoryState {
  const s = read<StoryState>(stateKey(room), FRESH)
  // A reload while Watch ran: a note that was on its way may or may not have reached the server. It waits again, and
  // the page reconciles it with the live pin's count (reconcileWatch) before Watch or Do it for me sends anything.
  const watch = s.watch ? (() => {
    const notes = s.watch.notes.map((n): WatchRun => (n.status === 'sending' ? { ...n, status: 'waiting', error: undefined } : n))
    return { notes, done: notes.every(noteLanded) }
  })() : s.watch
  // B9: a dark-lane send cut short by a reload is sent again (it joins its own pin if it had landed).
  const dark = s.dark && s.dark.status === 'sending' && !s.dark.pin ? undefined : s.dark && s.dark.status === 'sending' ? { ...s.dark, status: 'done' as const } : s.dark
  // B12: progress saved before `mine` existed: his report is his first own report.
  const mine = s.mine ?? (s.report ? upsertMine(undefined, s.report.pin, { at: s.report.at, report_id: s.report.report_id }) : undefined)
  return { ...FRESH, ...s, watch, dark, mine }
}
/** A Watch note that went through the pipeline. Waiting and failed notes are sent again. */
export const noteSent = (n: WatchRun) => n.status === 'pinned' || n.status === 'done'
/** Sent, and seen joining the pin (its pin event carried the count). */
export const noteLanded = (n: WatchRun) => noteSent(n) && n.count !== undefined

/** After a reload, the live pin says how many notes really landed: its count minus your own reports. Notes seen
 *  joining the pin stay; as many of the others as the count still owes are taken as landed (in the order they are
 *  sent); every other note waits, so "Send the rest" sends it with its own user and the place. */
export function reconcileWatch(w: NonNullable<StoryState['watch']>, pinCount: number, own: number): NonNullable<StoryState['watch']> {
  let owed = Math.max(0, pinCount - Math.max(1, own)) - w.notes.filter(noteLanded).length
  const notes = w.notes.map((n): WatchRun => {
    if (noteLanded(n)) return n
    if (owed > 0 && n.status !== 'error') { owed--; return { ...n, status: 'done', count: pinCount, error: undefined } }
    return n.status === 'error' ? n : { ...n, status: 'waiting', error: undefined }
  })
  return { notes, done: notes.every(noteLanded) }
}
export const watchDone = (w?: StoryState['watch']) => Boolean(w && w.notes.length > 0 && w.notes.every(noteLanded))
export function saveStory(room: string, s: StoryState) { write(stateKey(room), s) }

/** The rooms a story may reset by itself on first open: a judge's own sandbox. The stage's `demo` is reset only from
 *  /presenter or by Start over. */
export const autoResets = (room: string) => room.startsWith('t-')

// ---- The chapter asked for in the address (?chapter=3), for the verifier, the presenter and the 3D scene ----

export function askedChapter(): number | undefined {
  const n = Number(new URLSearchParams(location.search).get('chapter'))
  return Number.isInteger(n) && n >= 1 && n <= 6 ? n : undefined
}

// ---- Watch: three notes about the same bins, from three simulated people ----

/** Each note comes from its own anonymous user, so the pin counts distinct people (u- + 6 to 32 letters or digits). */
export function watchRuns(room: string): WatchRun[] {
  const tag = room.replace(/[^a-z0-9]/gi, '').slice(0, 12)
  return WATCH.slice(0, 3).map((n, i) => ({ id: n.id, lang: n.lang, text: n.text, audio: n.audio, user: `u-sw${tag}${i}`, status: 'waiting' }))
}

/** A Watch note's audio, when the file is really there (the dev server answers a missing file with the page). */
export async function noteAudio(url?: string): Promise<Blob | undefined> {
  if (!url) return undefined
  try {
    const r = await fetch(url)
    if (!r.ok || !(r.headers.get('content-type') ?? '').startsWith('audio/')) return undefined
    return await r.blob()
  } catch { return undefined }
}

// ---- Chapter 5: the Sanitation task that acts on your pin ----

const LIVE: Task['status'][] = ['proposed', 'approved', 'dispatched', 'acknowledged', 'done', 'verified', 'closed']
/** The Sanitation task for your pin: linked by pin id, else the auto proposal's task at the Rajwada stalls; on the
 *  fixture sandbox (no server) the sample plan's sweep stands in, so the steps can be seen. */
export function ourTask(s: OpsStateResponse | null, pinId: string | undefined, fixture: boolean): Task | undefined {
  if (!s) return undefined
  const san = s.tasks.filter((t) => t.agent === 'sanitation' && LIVE.includes(t.status))
  // A decision's task (chapter 6) is never this one, even at the same stalls.
  return san.find((t) => pinId && t.pin_id === pinId && t.source !== 'model')
    ?? san.find((t) => t.place_id === STORY_PLACE_ID && t.source !== 'model')
    ?? (fixture ? san[0] : undefined)
}
export const taskAt = (t: Task | undefined, ...states: Task['status'][]) => Boolean(t && states.includes(t.status))
export const AFTER_DISPATCH: Task['status'][] = ['dispatched', 'acknowledged', 'done', 'verified', 'closed']
export const AFTER_ACK: Task['status'][] = ['acknowledged', 'done', 'verified', 'closed']

// ---- Small helpers ----

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
export const errText = (e: unknown) => (e instanceof Error ? e.message : String(e))

/** Wait until `ok()` holds, checking every `every` ms, at most `ms`. */
export async function waitFor(ok: () => boolean, ms: number, every = 400): Promise<boolean> {
  const end = Date.now() + ms
  while (Date.now() < end) {
    if (ok()) return true
    await sleep(every)
  }
  return ok()
}

/** "2.6 s" from a numbers.json key, or undefined when the key is not there yet. */
export const secs = (k: string) => (NUM[k] ? `${NUM[k]} s` : undefined)
export const pct = (k: string) => (NUM[k] ? `${NUM[k]}%` : undefined)
