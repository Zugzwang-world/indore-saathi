// The browser's API client (contract/README.md, Routes). Every call falls back to web/shared/fixtures.ts when the
// route is missing (plain `vite` has no /api; a branch preview may not have the API lane's routes yet) or when the
// page carries ?mock=1. Once a route has answered for real, it never falls back again: a later failure keeps the last
// values on screen instead of swapping in sample data.
import type {
  ChatMessage, DecideResponse, ForecastResponse, HealthResponse, IssueResponse, Lang, MapResponse, PointsResponse, PublicPin,
  ResetResponse, ThreadResponse, TurnEvent,
} from '../../shared/types'
import { fixturePins, fixtureTrace, fixtureTurn } from '../../shared/fixtures'
import { fixtureDecisions, fixtureForecast, fixtureIssue, fixturePoints } from '../../shared/storyFixtures'

export type Source = 'live' | 'fixture'

const q = encodeURIComponent
export const forceMock = () => new URLSearchParams(location.search).get('mock') === '1'

/** The route is not there (404 or 405 without a JSON body, or HTML from the dev server's page fallback). */
export class Missing extends Error {}
const liveSeen: Record<string, boolean> = {}

export async function fetchJSON<T>(route: string, url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, init)
  const json = (r.headers.get('content-type') ?? '').includes('json')
  if (!json && (r.ok || r.status === 404 || r.status === 405)) {
    if (liveSeen[route]) throw new Error(`${route} answered ${r.status} without JSON`)
    throw new Missing(route)
  }
  const body = (await r.json()) as T & { error?: string }
  if (!r.ok) throw new Error(body?.error ?? `${route} ${r.status}`)
  liveSeen[route] = true
  return body
}

export async function withFallback<T>(route: string, live: () => Promise<T>, fixture: () => T): Promise<{ data: T; source: Source }> {
  if (!forceMock()) {
    try {
      return { data: await live(), source: 'live' }
    } catch (e) {
      if (!(e instanceof Missing)) throw e
    }
  }
  return { data: fixture(), source: 'fixture' }
}

// ---- Fixture state: a fixture turn in the chat bumps the venue pin, so the map in another tab shows the merge ----

const FIX_KEY = 'saathi.fixture'
const FIX_PIN = fixturePins[0].id
type FixState = Record<string, { bumps: number; at: string }>

function fixState(): FixState {
  try { return JSON.parse(localStorage.getItem(FIX_KEY) ?? '{}') as FixState } catch { return {} }
}
function fixRoom(room: string) { return fixState()[room] ?? { bumps: 0, at: '' } }
function fixBump(room: string): number {
  const s = fixState()
  const cur = s[room] ?? { bumps: 0, at: '' }
  s[room] = { bumps: cur.bumps + 1, at: new Date().toISOString() }
  try { localStorage.setItem(FIX_KEY, JSON.stringify(s)) } catch { /* private mode */ }
  return s[room].bumps
}
function fixReset(room: string) {
  const s = fixState()
  delete s[room]
  try { localStorage.setItem(FIX_KEY, JSON.stringify(s)) } catch { /* private mode */ }
}
function fixPins(room: string): PublicPin[] {
  const { bumps, at } = fixRoom(room)
  return fixturePins.map((p) => (p.id === FIX_PIN ? { ...p, count: 3 + bumps, last_at: at || p.last_at } : p))
}

// ---- Routes ----

export function getMap(room: string) {
  return withFallback<MapResponse>(
    'map',
    () => fetchJSON('map', `/api/map?room=${q(room)}`),
    () => ({ room, pins: fixPins(room), events: [], updated_at: new Date().toISOString() }),
  )
}

export function getThread(room: string, user: string) {
  return withFallback<ThreadResponse>(
    'thread',
    () => fetchJSON('thread', `/api/thread?room=${q(room)}&user=${q(user)}`, { cache: 'no-store' }),
    () => {
      // A sample notice from officials a few seconds after the first fixture turn, so the bubble can be seen.
      const { bumps, at } = fixRoom(room)
      const messages: ChatMessage[] = []
      if (bumps > 0 && Date.now() - Date.parse(at) > 6000) {
        messages.push({
          id: 'm_fixnote1', at, from: 'official', kind: 'notice', pin_id: FIX_PIN,
          text: 'Assigned to the Vijay Nagar sanitation team. They will clear the food court bins tonight.',
        })
      }
      return { room, user, messages }
    },
  )
}

export function resetRoom(room: string) {
  return withFallback<ResetResponse>(
    'reset',
    () => fetchJSON('reset', `/api/reset?room=${q(room)}`, { method: 'POST' }),
    () => {
      fixReset(room)
      return { room, pins: fixturePins.length, reports: fixturePins.reduce((n, p) => n + p.count, 0) - 1, events: 0 }
    },
  )
}

export async function getHealth(): Promise<HealthResponse | undefined> {
  if (forceMock()) return undefined
  try { return await fetchJSON<HealthResponse>('health', '/api/health', { cache: 'no-store' }) } catch { return undefined }
}

/** The room WhatsApp reports land in (`_config/whatsapp_room` through /api/state). Falls back to this browser only. */
const WA_LOCAL = 'saathi.whatsapp_room'
export async function getWhatsappRoom(): Promise<{ room: 'city' | 'demo'; source: Source }> {
  const r = await withFallback<{ value: unknown }>(
    'state',
    () => fetchJSON('state', `/api/state?room=_config&key=whatsapp_room`, { cache: 'no-store' }),
    () => ({ value: localStorage.getItem(WA_LOCAL) }),
  )
  return { room: r.data.value === 'demo' ? 'demo' : 'city', source: r.source }
}
export async function setWhatsappRoom(room: 'city' | 'demo'): Promise<Source> {
  const r = await withFallback<{ ok: boolean }>(
    'state',
    () => fetchJSON('state', '/api/state', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room: '_config', key: 'whatsapp_room', value: room }),
    }),
    () => { try { localStorage.setItem(WA_LOCAL, room) } catch { /* private mode */ } return { ok: true } },
  )
  return r.source
}

// ---- The turn: POST multipart, read NDJSON line by line ----

export interface TurnInput {
  room: string
  user: string
  text?: string
  audio?: Blob
  audioName?: string
  lat?: number
  lon?: number
  voice: boolean
  /** B8: a live photo (compressed in the browser, at most 1.5 MB). Sent alone, it joins the user's latest report within
   *  10 minutes. `photoSample` marks the labelled "Sample photo" stand-in. */
  photo?: Blob
  photoName?: string
  photoSample?: boolean
  /** B8: the place handed from the 3D mission or the story (a places.json id, e.g. 'rajwada-stalls'). */
  placeId?: string
}

export async function streamTurn(input: TurnInput, onTurnEvent: (e: TurnEvent, source: Source) => void, signal?: AbortSignal): Promise<Source> {
  const onEvent = (e: TurnEvent) => onTurnEvent(e, 'live')
  if (!forceMock()) {
    const fd = new FormData()
    fd.set('room', input.room)
    fd.set('user', input.user)
    if (input.text) fd.set('text', input.text)
    if (input.audio) fd.set('audio', input.audio, input.audioName ?? 'voice.webm')
    if (input.lat !== undefined && input.lon !== undefined) {
      fd.set('lat', input.lat.toFixed(6))
      fd.set('lon', input.lon.toFixed(6))
    }
    if (input.voice) fd.set('voice', '1')
    if (input.photo) fd.set('photo', input.photo, input.photoName ?? 'photo.jpg')
    if (input.photoSample) fd.set('photo_sample', '1')
    if (input.placeId) fd.set('place_id', input.placeId)
    let r: Response
    try {
      r = await fetch('/api/turn', { method: 'POST', body: fd, signal })
    } catch {
      if (signal?.aborted) return 'live'
      onEvent({ type: 'error', message: 'Saathi could not be reached. Check the connection and send it again.' })
      return 'live'
    }
    const ct = r.headers.get('content-type') ?? ''
    if (r.ok && (ct.includes('ndjson') || ct.includes('json'))) {
      liveSeen.turn = true
      await readNdjson(r, onEvent)
      return 'live'
    }
    const missing = !ct.includes('json') && (r.ok || r.status === 404 || r.status === 405)
    if (!missing || liveSeen.turn) {
      let message = `Saathi answered ${r.status}. Send it again in a moment.`
      if (ct.includes('json')) {
        try { message = ((await r.json()) as { error?: string }).error ?? message } catch { /* keep the default */ }
      }
      onEvent({ type: 'error', message })
      return 'live'
    }
  }
  await playFixtureTurn(input, (e) => onTurnEvent(e, 'fixture'), signal)
  return 'fixture'
}

/** Read an NDJSON stream line by line (B7: /api/ops/open and /api/ops/turn stream OpsEvent lines the same way). */
export async function readNdjson<E = TurnEvent>(r: Response, onEvent: (e: E) => void) {
  const emit = (line: string) => {
    try { onEvent(JSON.parse(line) as E) } catch { /* a partial or foreign line: skip it */ }
  }
  if (!r.body) {
    for (const line of (await r.text()).split('\n')) if (line.trim()) emit(line.trim())
    return
  }
  const reader = r.body.getReader()
  const dec = new TextDecoder()
  let buf = ''
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buf += dec.decode(value, { stream: true })
    let i: number
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim()
      buf = buf.slice(i + 1)
      if (line) emit(line)
    }
  }
  buf += dec.decode()
  if (buf.trim()) emit(buf.trim())
}

/** Plays web/shared/fixtures.ts's turn with its own timings, so the chat works under plain vite. */
async function playFixtureTurn(input: TurnInput, onEvent: (e: TurnEvent) => void, signal?: AbortSignal) {
  const audio = Boolean(input.audio)
  const t0 = performance.now()
  const at = (ms: number) => new Promise<void>((res) => setTimeout(res, Math.max(0, ms - (performance.now() - t0))))
  const count = 3 + fixBump(input.room)
  // A typed turn skips the transcribe step: shift every time back by its 640 ms.
  const shift = audio ? 0 : fixtureTrace[0].ms
  let clock = 0
  for (const e of fixtureTurn) {
    if (signal?.aborted) return
    if (e.type === 'heard') {
      clock = e.ms - shift
      if (!audio) continue
      await at(e.ms)
      onEvent(e)
    } else if (e.type === 'step') {
      clock += e.step.ms
      await at(clock)
      onEvent(e)
    } else if (e.type === 'pin') {
      await at(e.ms - shift)
      onEvent({ ...e, ms: e.ms - shift, report_id: `${e.report_id}-${count}`, pin: { ...e.pin, count, last_at: new Date().toISOString() } })
    } else if (e.type === 'reply') {
      clock = 1650 - shift + 720
      await at(clock)
      onEvent({ ...e, message: { ...e.message, id: `${e.message.id}-${count}`, at: new Date().toISOString() } })
    } else if (e.type === 'done') {
      await at(e.timings.total_ms - shift)
      const trace = audio ? e.trace : e.trace.filter((s) => s.step !== 'transcribe' && (input.voice || s.step !== 'voice'))
      onEvent({
        ...e,
        report_id: `${e.report_id}-${count}`,
        trace,
        timings: {
          to_pin_ms: (e.timings.to_pin_ms ?? 0) - shift,
          to_first_audio_ms: input.voice || audio ? (e.timings.to_first_audio_ms ?? 0) - shift : undefined,
          total_ms: e.timings.total_ms - shift,
        },
      })
    } else {
      onEvent(e)
    }
  }
}

// ---- B8: the story (contract/README.md, Story). Fixtures in web/shared/storyFixtures.ts. ----

/** The issue page behind any pin. */
export function getIssue(room: string, pinId: string) {
  return withFallback<IssueResponse>(
    'issue',
    () => fetchJSON('issue', `/api/issue/pin?room=${q(room)}&id=${q(pinId)}`),
    () => ({ ...fixtureIssue, room, pin: { ...fixtureIssue.pin, id: pinId } }),
  )
}

/** This device's Saathi points in a room (labelled simulated). */
export function getPoints(room: string, user: string) {
  return withFallback<PointsResponse>(
    'points',
    () => fetchJSON('points', `/api/issue/points?room=${q(room)}&user=${q(user)}`),
    () => fixturePoints(room, user),
  )
}

/** Tonight's risk, the decision cards, time to fix, the backtest, and what this room's reports changed. */
export function getForecast(room: string) {
  return withFallback<ForecastResponse>(
    'forecast',
    () => fetchJSON('forecast', `/api/model/forecast?room=${q(room)}`),
    () => fixtureForecast(room),
  )
}

/** Approve a decision card: its tasks are created in City Ops. */
export function decide(room: string, decisionId: string, lang: Lang = 'en') {
  return withFallback<DecideResponse>(
    'decide',
    () => fetchJSON('decide', '/api/model/decide', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room, decision_id: decisionId, lang }) }),
    () => {
      const d = fixtureDecisions.find((x) => x.id === decisionId) ?? fixtureDecisions[0]
      return { decision: { ...d, status: 'approved' }, tasks: [], proposals: [], messages: [] }
    },
  )
}
