// `/chat` the Saathi chat: our own design with a familiar chat feel (no WhatsApp name, logo or screen copy).
// Hold to talk (or tap to start and tap to send), type, share a location, send an audio file. Each turn posts to
// /api/turn and renders the NDJSON events as they arrive; a filler plays at once while a voice turn is worked on.
// Notices from officials arrive by polling /api/thread every 3 s while the tab is visible.
// The chat itself is <Chat>, which the story at `/` embeds (chapter 3) with its own room, suggested lines and turn callbacks.
// B8 (REPORT lane): the live photo (the in-app camera, the phone's camera as the fallback, the labelled sample photo on a
// laptop), staged in the composer and sent with the next voice or text turn (alone, it joins the latest report); its
// badge ("taken live, hh:mm", "sample photo", "verified"); the story's place chip, whose place_id goes with every turn
// while it shows; the `photo` event.
// B9 (CITIZEN): the chat is not a plain chatbot. Each turn's moments are motion cards (components/cards, built by
// lib/cards.ts from the turn's events): the voice note, understood (with the model and effort), placed, the pin,
// merged, the photo verified, the categories (primary agent first), routed and the parameter card; an official's
// notice is an assigned or Fixed card. A pin card opens the issue and its conversation. No points anywhere.
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent as RPointerEvent } from 'react'
import './chat.css'
import type { AgentId, ChatMessage, Kind, Lang, LangHint, MotionCard, MotionCardKind, PublicPin, TurnEvent } from '../../shared/types'
import { LANG_HINTS } from '../../shared/types'
import { getThread, streamTurn, type Source } from '../lib/api'
import { enqueue, stopAll, unlockAudio } from '../lib/audio'
import { pickFiller } from '../lib/content'
import { DOING_AFTER } from '../lib/look'
import { pollVisible } from '../lib/poll'
import { chatWasReset, recordedRun, roomSettled, STAGE_WORDS, useStalled } from '../lib/tour'
import { Link, useRoom, withRoom } from '../lib/router'
import { getUserId, loadChat, loadLastHeard, loadSpeaker, saveChat, saveLastHeard, saveSpeaker, saveTurn, useTurns, type StoredTurn } from '../lib/store'
import { Icon, Mark } from '../components/bits'
import { Qr } from '../components/Qr'
import { TraceTimeline } from '../components/Trace'
import { isStoryAsk } from '../components/tour/story'
import { CameraSheet } from '../components/issue/CameraSheet'
import { hhmm, samplePhoto, type StagedPhoto } from '../components/issue/photo'
import { whoReported } from '../components/issue/counts'
import { IssueSheet } from '../components/issue/IssueSheet'
import { MotionCardView, Tag } from '../components/cards'
import { agentLook, cardFromNotice, cardsFromTurn, KIND_WORD, photoSentCard, routeOf, storableCards, upsertCards } from '../lib/cards'

type Loc = { lat: number; lon: number }
type Item =
  | { t: 'msg'; id: string; at: string; from: 'citizen' | 'saathi' | 'official'; text: string; lang?: Lang; audio?: string; loc?: Loc
      /** An official's close photo (ChatMessage.image_url): the proof it was fixed, in the reporter's own thread. */
      image?: string
      /** Sent for the citizen by an outside ask ("Hear its story"): it does not hide the suggested report lines. */
      asked?: boolean
      /** B7: buttons under the bubble (ChatMessage.actions, only tel: links), e.g. "Call 112" on an emergency reply. */
      actions?: { label: string; href: string }[]
      /** B8: the citizen's live photo: a small thumbnail, and its check once the `photo` event arrives. */
      photo?: ChatPhoto
      voice?: { seconds?: number; name?: string; url?: string; pending?: boolean } }
  | { t: 'pin'; id: string; at: string; pin: PublicPin; merged: boolean }
  /** B9: one turn's motion cards, kept in place after the citizen's message (later events update them). */
  | { t: 'cards'; id: string; at: string; turn: string; cards: MotionCard[] }
  | { t: 'askpin'; id: string; at: string; text: string }
  | { t: 'note'; id: string; at: string; text: string; tone: 'cap' | 'error' | 'info' }

/** B8: a photo in the citizen's bubble. `at` is the server's receive time; `matches` and `public` come from the check. */
interface ChatPhoto { thumb?: string; sample: boolean; checking: boolean; at?: string; matches?: 'yes' | 'no' | 'unsure'; public?: boolean }
const CAMERA_D = 'M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.4-2h5.8l1.4 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5zM12 16a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z'

const MAX_AUDIO = 4 * 1024 * 1024
const now = () => new Date().toISOString()
const rid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export interface Suggestion { text: string; lang: string }
export const SUGGESTIONS: Suggestion[] = [
  { text: 'Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain', lang: 'hinglish' },
  { text: 'The road to the BCC parking is dark, the street lights are off', lang: 'en' },
  { text: 'पलासिया चौराहे पर बड़ा गड्ढा है, गाड़ियाँ फँस रही हैं', lang: 'hi' },
]

function fromMessage(m: ChatMessage): Item {
  if (m.kind === 'ask_pin') return { t: 'askpin', id: m.id, at: m.at, text: m.text }
  if (m.kind === 'notice' && m.from !== 'official') return { t: 'note', id: m.id, at: m.at, text: m.text, tone: 'info' }
  return {
    t: 'msg', id: m.id, at: m.at, from: m.from, text: m.text, lang: m.lang,
    audio: m.audio_url && !m.audio_url.startsWith('data:') ? m.audio_url : undefined,
    image: m.from === 'official' && m.image_url ? m.image_url : undefined,
    actions: telActions(m.actions),
  }
}

/** B7: only tel: links become buttons; anything else is dropped. */
function telActions(a: ChatMessage['actions']): { label: string; href: string }[] | undefined {
  const ok = (a ?? []).filter((x) => typeof x?.href === 'string' && /^tel:\+?[0-9]{2,15}$/.test(x.href) && x.label)
  return ok.length ? ok : undefined
}
const PHONE_D = 'M5 3.5h3.2l1.6 4.2-2.1 1.4a11 11 0 0 0 7.2 7.2l1.4-2.1 4.2 1.6v3.2a1.8 1.8 0 0 1-1.9 1.8C10.4 20.2 3.8 13.6 3.2 5.4A1.8 1.8 0 0 1 5 3.5z'

/** What goes into localStorage: no object URLs, no large data: audio. */
function storable(it: Item): Item {
  if (it.t === 'cards') return { ...it, cards: storableCards(it.cards) }
  if (it.t !== 'msg') return it
  const out = { ...it }
  if (out.audio?.startsWith('data:')) delete out.audio
  if (out.image?.startsWith('data:')) delete out.image
  if (out.voice) out.voice = { ...out.voice, url: undefined, pending: false }
  if (out.photo) out.photo = { ...out.photo, checking: false }
  return out
}

export function pickMime(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return undefined
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/ogg;codecs=opus']
    .find((t) => MediaRecorder.isTypeSupported(t))
}
export function fileNameFor(mime: string): string {
  if (mime.includes('mp4') || mime.includes('aac') || mime.includes('m4a')) return 'voice.m4a'
  if (mime.includes('ogg')) return 'voice.ogg'
  if (mime.includes('wav')) return 'voice.wav'
  if (mime.includes('mpeg')) return 'voice.mp3'
  return 'voice.webm'
}
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

// ---- Hold to talk, or tap to start and tap again to send ----

interface RecState { mode: 'hold' | 'tap'; startedAt: number }
interface RecRef {
  rec?: MediaRecorder; stream?: MediaStream; chunks: Blob[]; startedAt: number; mode: 'hold' | 'tap'
  starting: boolean; stopping: boolean; cancel: boolean; timer?: ReturnType<typeof setTimeout>
}
/** Hold to talk, or tap to start and tap again (B7: /ops and /crew reuse it). */
export function useRecorder(onDone: (blob: Blob, seconds: number, mime: string) => void, onError: (msg: string) => void) {
  const [state, setState] = useState<RecState | null>(null)
  const ref = useRef<RecRef | null>(null)
  const cb = useRef({ onDone, onError })
  cb.current = { onDone, onError }

  const stop = useCallback((cancel: boolean) => {
    const r = ref.current
    if (!r || r.stopping) return
    r.cancel = cancel
    if (r.starting) { r.stopping = true; return }
    r.stopping = true
    if (r.timer) clearTimeout(r.timer)
    try { r.rec?.stop() } catch { /* already stopped */ }
  }, [])

  const start = useCallback(async () => {
    if (ref.current) return
    const r: RecRef = { chunks: [], startedAt: 0, mode: 'hold', starting: true, stopping: false, cancel: false }
    ref.current = r
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      ref.current = null
      cb.current.onError('This browser cannot record here. Type your report, or send an audio file.')
      return
    }
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
    } catch {
      ref.current = null
      cb.current.onError('The microphone is blocked. Allow it for this site in the browser, or type your report.')
      return
    }
    if (r.stopping) { stream.getTracks().forEach((t) => t.stop()); ref.current = null; return }
    const mime = pickMime()
    let rec: MediaRecorder
    try { rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined) } catch { rec = new MediaRecorder(stream) }
    rec.ondataavailable = (e) => { if (e.data.size) r.chunks.push(e.data) }
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop())
      const seconds = (performance.now() - r.startedAt) / 1000
      const type = (rec.mimeType || r.chunks[0]?.type || 'audio/webm')
      const blob = new Blob(r.chunks, { type })
      ref.current = null
      setState(null)
      if (r.cancel) return
      if (seconds < 0.7 || blob.size < 800) cb.current.onError('That was too short to hear. Hold the mic while you speak, then let go.')
      else cb.current.onDone(blob, seconds, type)
    }
    rec.start(250)
    r.rec = rec
    r.stream = stream
    r.startedAt = performance.now()
    r.starting = false
    r.timer = setTimeout(() => stop(false), 60_000)
    setState({ mode: r.mode, startedAt: Date.now() })
  }, [stop])

  /** pointerdown on the mic. */
  const press = useCallback(() => {
    const r = ref.current
    if (r && !r.starting && r.mode === 'tap') { stop(false); return }
    if (!r) void start()
  }, [start, stop])

  /** pointerup on the mic, after `held` ms. */
  const release = useCallback((held: number) => {
    const r = ref.current
    if (!r || r.stopping) return
    if (r.mode === 'hold' && !r.starting && held > 450) { stop(false); return }
    r.mode = 'tap'
    setState((s) => (s ? { ...s, mode: 'tap' } : s))
  }, [stop])

  useEffect(() => () => stop(true), [stop])
  return { state, press, release, cancel: () => stop(true) }
}

// ---- The chat ----

export interface ChatProps {
  room: string
  user: string
  /** The tappable example lines shown until the citizen sends something. */
  suggestions?: Suggestion[]
  /** Every event of every turn, as it arrives (the tour drops the pin and moves the camera from these). */
  onTurnEvent?: (e: TurnEvent, source: Source) => void
  /** A finished turn's trace, as /how keeps it. */
  onTurnSaved?: (t: StoredTurn) => void
  /** Sends a turn; defaults to POST /api/turn with the fixture fallback. */
  send?: typeof streamTurn
  /** The line under "Saathi" in the header while nothing is being worked on. */
  subtitle?: string
  /** The header's link to the live map (off where the map is already beside the chat). */
  showMapLink?: boolean
  /** The pin card's map link: open the live map in a new tab (default), or this instead. */
  onPinLink?: (pin: PublicPin) => void
  /** A line to send as the citizen once ("Tell me about Rajwada" from "Hear its story"); a new `n` sends again.
   *  B8: with `photoSample`, the labelled sample photo goes with it (the story's "Do it for me"). */
  ask?: { text: string; n: number; photoSample?: boolean }
  /** B8: the place handed from the 3D mission or the story: a chip ("You're at Rajwada, by the food stalls") above the
   *  composer, and `place_id` sent with every turn while it shows. The REPORT lane builds it. */
  placeHint?: { place_id: string; chip: string }
  /** B8: the camera button and the labelled "Sample photo" button (REPORT lane). Default true. */
  allowPhoto?: boolean
  /** B9: a turn's motion cards, each time they change (the story's map and step captions mirror them). */
  onCards?: (turn: string, cards: MotionCard[]) => void
  /** B9: what a pin card does when tapped: open the issue (the default, a sheet over the chat), or this instead. */
  onOpenPin?: (pinId: string) => void
  /** B11 (R7): each report's locate button: fly the map beside the chat to that pin and pulse it. Without it, the
   *  button opens the live map on the pin in a new tab. */
  onLocate?: (pinId: string) => void
}

/** B9: the order a turn's cards read in, whatever order their events arrive. */
const CARD_ORDER: MotionCardKind[] = ['voice', 'understood', 'placed', 'pin', 'merged', 'photo_verified', 'category', 'routed', 'params', 'assigned', 'rejected', 'fixed', 'tracked']
const byOrder = (a: MotionCard, b: MotionCard) => CARD_ORDER.indexOf(a.kind) - CARD_ORDER.indexOf(b.kind)

export function Chat({ room, user, suggestions = SUGGESTIONS, onTurnEvent, onTurnSaved, send, subtitle, showMapLink = true, onPinLink, ask, placeHint, allowPhoto = true, onCards, onOpenPin, onLocate }: ChatProps) {
  const [items, setItems] = useState<Item[]>(() => loadChat<Item>(room, user))
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [working, setWorking] = useState<string | null>(null)
  const [attached, setAttached] = useState<Loc | null>(null)
  const [locating, setLocating] = useState(false)
  const [speaker, setSpeaker] = useState(loadSpeaker)
  const [drawer, setDrawer] = useState(false)
  const [playing, setPlaying] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  // B8: the photo staged for the next turn, the "Add a photo" sheet, and the story's place chip (dismissable).
  const [staged, setStaged] = useState<StagedPhoto | null>(null)
  const [camOpen, setCamOpen] = useState(false)
  const [hintOff, setHintOff] = useState<string | null>(null)
  const hintOn = !!placeHint && hintOff !== placeHint.place_id
  // The labelled sample photo stands in on sandboxes, never in the public city room.
  const allowSample = room !== 'city'
  const busyRef = useRef(false)
  const turnSeq = useRef(0)
  const listRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const downAt = useRef<number | null>(null)
  const threadFirst = useRef(true)
  const turns = useTurns()
  // B18 (C105): the story's live path: the "Recorded" tag while the recorded run is on, and the stall line when a live
  // turn has had no pin for 12 s (lib/tour.ts).
  const stalled = useStalled()
  const recorded = recordedRun()
  const hooks = useRef({ onTurnEvent, onTurnSaved, send, onCards })
  hooks.current = { onTurnEvent, onTurnSaved, send, onCards }
  // B9: the issue sheet opened from a pin card (when the page gives no onOpenPin), and the pins this chat has seen.
  const [issuePin, setIssuePin] = useState<string | null>(null)
  const pinsSeen = useRef(new Map<string, PublicPin>())

  useEffect(() => { saveChat(room, user, items.map(storable)) }, [items, room, user])

  const add = useCallback((it: Item) => setItems((cur) => (cur.some((x) => x.id === it.id) ? cur : [...cur, it])), [])
  const update = useCallback((id: string, f: (it: Item) => Item) => setItems((cur) => cur.map((x) => (x.id === id ? f(x) : x))), [])
  const note = useCallback((textMsg: string, tone: 'cap' | 'error' | 'info' = 'info') => add({ t: 'note', id: rid('note'), at: now(), text: textMsg, tone }), [add])
  /** B9: add or update a turn's motion cards (one 'cards' item per turn, created by its first card). */
  const pushCards = useCallback((turn: string, more: MotionCard[]) => {
    if (!more.length) return
    const id = `cards-${turn}`
    setItems((cur) => {
      const i = cur.findIndex((x) => x.id === id)
      const prev = i >= 0 && cur[i].t === 'cards' ? (cur[i] as Extract<Item, { t: 'cards' }>).cards : []
      const cards = upsertCards(prev, more).sort(byOrder)
      queueMicrotask(() => hooks.current.onCards?.(turn, cards))
      if (i < 0) return [...cur, { t: 'cards', id, at: now(), turn, cards }]
      const next = [...cur]
      next[i] = { t: 'cards', id, at: cur[i].at, turn, cards }
      return next
    })
  }, [])

  // Keep the newest line in view, also when the last line grows in place (its text, a photo, or the "Call 112" button).
  const tail = items[items.length - 1]
  const tailKey = tail?.t === 'msg' ? `${tail.id}:${tail.text.length}:${tail.actions?.length ?? 0}:${tail.image ? 1 : 0}` : tail?.id ?? ''
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [items.length, working, tailKey])
  // While the reader is at the bottom, stay there as the last line keeps growing after that scroll (its voice, a photo
  // loading, the "Call 112" button: gate O found the button 26 px under the composer). Scrolling up stops it.
  useEffect(() => {
    const el = listRef.current
    if (!el || typeof MutationObserver === 'undefined') return
    let stick = true
    const onScroll = () => { stick = el.scrollHeight - el.scrollTop - el.clientHeight < 120 }
    const keep = () => { if (stick) el.scrollTop = el.scrollHeight }
    const mo = new MutationObserver(keep)
    mo.observe(el, { childList: true, subtree: true, characterData: true })
    el.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('load', keep, true)
    return () => { mo.disconnect(); el.removeEventListener('scroll', onScroll); el.removeEventListener('load', keep, true) }
  }, [])

  // Notices from officials (and the whole thread, the first time, when this browser has none of it).
  useEffect(() => {
    threadFirst.current = true
    return pollVisible(async () => {
      await roomSettled(room)
      const r = await getThread(room, user)
      const first = threadFirst.current
      threadFirst.current = false
      setItems((cur) => {
        const have = new Set(cur.map((i) => i.id))
        // B18: never after the story's Reset emptied this chat (lib/tour.ts chatWasReset).
        const takeAll = first && r.source === 'live' && cur.length === 0 && !chatWasReset(room, user)
        const fresh = r.data.messages.filter((m) => !have.has(m.id) && (takeAll || m.from === 'official' || m.kind === 'notice'))
        return fresh.length ? [...cur, ...fresh.map(fromMessage)] : cur
      })
    }, 3000)
  }, [room, user])

  const pendingAsk = useMemo(() => {
    let ask = -1, citizen = -1
    items.forEach((it, i) => {
      if (it.t === 'askpin') ask = i
      if (it.t === 'msg' && it.from === 'citizen') citizen = i
    })
    return ask > citizen
  }, [items])

  // B9: a report on the map also puts the suggested lines away (the story's "Do it for me" sends an asked line).
  const hasCitizen = items.some((it) => (it.t === 'msg' && it.from === 'citizen' && !it.asked) || (it.t === 'cards' && it.cards.some((c) => c.kind === 'pin')))

  // B10 (PHONE): the language hint. The citizen's latest written line decides it: a suggested line (tapped, or sent by
  // the story's "Do it for me") gives its language, which the next voice notes carry as `lang_hint`; their own typed
  // words clear it. Voice notes, a shared location and a photo alone leave it as it is. Kept with the chat, so a
  // reload keeps it too.
  const langHint = useMemo((): LangHint | undefined => {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]
      if (it.t !== 'msg' || it.from !== 'citizen' || it.voice || !it.text.trim() || (it.loc && it.text === 'Shared my location')) continue
      const lang = suggestions.find((s) => s.text.trim() === it.text.trim())?.lang
      return LANG_HINTS.includes(lang as LangHint) ? (lang as LangHint) : undefined
    }
    return undefined
  }, [items, suggestions])
  const langHintRef = useRef(langHint)
  langHintRef.current = langHint

  const runTurn = useCallback(async (input: { via: 'voice' | 'text' | 'location' | 'photo'; text?: string; audio?: Blob; audioName?: string; seconds?: number; loc?: Loc; asked?: boolean; photo?: StagedPhoto | null }) => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    const seq = ++turnSeq.current
    // B8: the staged photo goes with this turn (or the one the caller passes, e.g. the story's sample).
    const photo = input.photo !== undefined ? input.photo : staged
    if (photo) setStaged(null)
    // A turn with a photo frees the composer at its reply: only the photo check is still running.
    let released = false
    const release = () => {
      if (released) return
      released = true
      if (turnSeq.current !== seq) return
      setWorking(null)
      busyRef.current = false
      setBusy(false)
    }
    // A new turn cuts the last spoken reply short, so this turn's filler plays at once instead of queueing behind it.
    stopAll()
    unlockAudio()
    const loc = input.loc ?? attached ?? undefined
    setAttached(null)
    const citizenId = rid('c')
    const chatPhoto: ChatPhoto | undefined = photo ? { thumb: photo.thumb, sample: photo.sample, checking: true } : undefined
    if (input.via === 'voice') {
      add({
        t: 'msg', id: citizenId, at: now(), from: 'citizen', text: '', loc, photo: chatPhoto,
        voice: { seconds: input.seconds, name: input.seconds === undefined ? input.audioName : undefined, url: input.audio ? URL.createObjectURL(input.audio) : undefined, pending: true },
      })
    } else {
      add({ t: 'msg', id: citizenId, at: now(), from: 'citizen', text: input.via === 'location' ? 'Shared my location' : input.text ?? '', loc, asked: input.asked, photo: chatPhoto })
    }
    if (photo) pushCards(citizenId, [photoSentCard(citizenId, photo.thumb, photo.sample)])
    const voice = input.via === 'voice' || speaker
    if (input.via === 'voice' && speaker) {
      const f = pickFiller(loadLastHeard())
      if (f) enqueue(f.src)
    }
    setWorking(input.via === 'voice' ? 'Listening to your voice note' : input.via === 'location' ? 'Placing it' : input.via === 'photo' ? 'Adding your photo' : 'Reading your message')

    let said = input.via === 'text' ? input.text : undefined
    let pinInfo: StoredTurn['pin']
    const placeId = hintOn ? placeHint?.place_id : undefined
    // B10: only a spoken turn carries the picked line's language (the server settles Hindi or Hinglish with it).
    const langHint = input.via === 'voice' ? langHintRef.current : undefined
    await (hooks.current.send ?? streamTurn)({
      room, user, voice,
      text: input.via === 'location' ? 'Shared my location' : input.via === 'photo' ? undefined : input.text,
      audio: input.audio, audioName: input.audioName,
      lat: loc?.lat, lon: loc?.lon,
      ...(photo ? { photo: photo.blob, photoName: 'photo.jpg', photoSample: photo.sample } : {}),
      ...(placeId ? { placeId } : {}),
      ...(langHint ? { langHint } : {}),
    }, (e, source) => {
      // B9: this event's motion cards (the photo's card keeps its thumbnail when the check updates it).
      pushCards(citizenId, cardsFromTurn(e, { turn: citizenId, via: input.via }))
      if (e.type === 'pin' || e.type === 'photo') pinsSeen.current.set(e.pin.id, e.pin)
      if (released && (e.type === 'step' || e.type === 'error')) {
        if (e.type === 'error') add({ t: 'note', id: rid('err'), at: now(), text: e.message, tone: 'error' })
        hooks.current.onTurnEvent?.(e, source)
        return
      }
      switch (e.type) {
        case 'heard':
          said = e.text
          saveLastHeard(e.lang)
          update(citizenId, (it) => (it.t === 'msg' ? { ...it, text: e.text, lang: e.lang, voice: it.voice && { ...it.voice, pending: false } } : it))
          setWorking(DOING_AFTER.heard ?? null)
          break
        case 'step':
          setWorking((w) => (w === null ? null : DOING_AFTER[e.step.step] ?? w))
          break
        case 'pin':
          pinInfo = { kind: e.pin.kind, place_name: e.pin.place_name, count: e.pin.count, merged: e.merged }
          // B9: the pin is a motion card now (pushCards above), not the B8 pin card.
          setWorking(DOING_AFTER.pin ?? null)
          break
        case 'ask_pin':
          add({ t: 'askpin', id: e.message.id, at: e.message.at, text: e.message.text })
          setWorking(null)
          break
        case 'reply':
          add(fromMessage(e.message))
          setWorking(null)
          if (photo) release()
          break
        case 'photo':
          // B8: the photo check came back: the badge, and the pin card's verified state.
          update(citizenId, (it) => (it.t === 'msg' && it.photo ? { ...it, photo: { ...it.photo, checking: false, at: e.at, matches: e.check.matches, public: e.public, sample: e.sample } } : it))
          update(`pin-${e.report_id}`, (it) => (it.t === 'pin' ? { ...it, pin: { ...it.pin, ...e.pin } } : it))
          break
        case 'audio':
          update(e.message_id, (it) => (it.t === 'msg' ? { ...it, audio: e.audio_url } : it))
          if (speaker) enqueue(e.audio_url, { onStart: () => setPlaying(e.message_id), onEnd: () => setPlaying(null) })
          break
        case 'cap':
          add({ t: 'note', id: e.message.id, at: e.message.at, text: e.message.text, tone: 'cap' })
          break
        case 'error':
          add({ t: 'note', id: rid('err'), at: now(), text: e.message, tone: 'error' })
          setWorking(null)
          break
        case 'done':
          update(citizenId, (it) => (it.t === 'msg' && it.photo?.checking ? { ...it, photo: { ...it.photo, checking: false } } : it))
          if (e.trace?.length) {
            const t: StoredTurn = {
              id: e.report_id ?? rid('turn'), at: now(), room, via: input.via === 'photo' ? 'text' : input.via, said,
              trace: e.trace, timings: e.timings, pin: pinInfo, source,
            }
            saveTurn(t)
            hooks.current.onTurnSaved?.(t)
          }
          break
      }
      hooks.current.onTurnEvent?.(e, source)
    })
    update(citizenId, (it) => (it.t === 'msg' && it.voice?.pending ? { ...it, voice: { ...it.voice, pending: false } } : it))
    if (!released) {
      released = true
      setWorking(null)
      busyRef.current = false
      setBusy(false)
    }
  }, [add, attached, room, speaker, update, user, staged, hintOn, placeHint, pushCards])

  // An ask from outside ("Hear its story"): sent once, as a typed line, as soon as no other turn is running.
  const runTurnRef = useRef(runTurn)
  runTurnRef.current = runTurn
  const askDone = useRef<number | null>(null)
  useEffect(() => {
    if (!ask || askDone.current === ask.n) return
    let t: ReturnType<typeof setTimeout> | undefined
    const tryAsk = () => {
      if (busyRef.current) { t = setTimeout(tryAsk, 500); return }
      askDone.current = ask.n
      // B8: the story's "Do it for me" sends the labelled sample photo with the line.
      if (ask.photoSample) {
        void samplePhoto().then(
          (ph) => runTurnRef.current({ via: 'text', text: ask.text, asked: true, photo: ph }),
          () => runTurnRef.current({ via: 'text', text: ask.text, asked: true, photo: null }),
        )
      } else void runTurnRef.current({ via: 'text', text: ask.text, asked: true })
    }
    tryAsk()
    return () => { if (t) clearTimeout(t) }
  }, [ask])

  const recorder = useRecorder(
    (blob, seconds, mime) => void runTurn({ via: 'voice', audio: blob, audioName: fileNameFor(mime), seconds }),
    (msg) => note(msg, 'info'),
  )

  // The recording clock.
  useEffect(() => {
    if (!recorder.state) return
    const t = setInterval(() => setTick((n) => n + 1), 500)
    return () => clearInterval(t)
  }, [recorder.state])
  void tick

  const shareLocation = (sendNow: boolean) => {
    unlockAudio()
    if (!navigator.geolocation) { note('This browser cannot share a location. Name a landmark nearby instead.'); return }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        const loc = { lat: pos.coords.latitude, lon: pos.coords.longitude }
        if (sendNow || pendingAsk) void runTurn({ via: 'location', loc })
        else setAttached(loc)
      },
      (err) => {
        setLocating(false)
        note(err.code === 1
          ? 'Location is blocked for this site. Allow it in the browser, or name a landmark nearby.'
          : 'Could not find your location. Name a landmark nearby instead.')
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 },
    )
  }

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    const t = text.trim()
    if (!t || busyRef.current) return
    setText('')
    void runTurn({ via: 'text', text: t })
  }

  const onFile = (f: File | undefined) => {
    if (!f) return
    if (f.size > MAX_AUDIO) { note('That file is over 4 MB. Send a shorter voice note.'); return }
    void runTurn({ via: 'voice', audio: f, audioName: f.name, seconds: undefined })
  }

  const micDown = (e: RPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || busyRef.current) return
    e.preventDefault()
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* not capturable */ }
    unlockAudio()
    stopAll()
    downAt.current = performance.now()
    recorder.press()
  }
  const micUp = () => {
    if (downAt.current === null) return
    const held = performance.now() - downAt.current
    downAt.current = null
    recorder.release(held)
  }

  const toggleSpeaker = () => {
    const on = !speaker
    setSpeaker(on)
    saveSpeaker(on)
    if (!on) stopAll()
    else unlockAudio()
  }

  const playItem = (id: string, src: string) => {
    unlockAudio()
    stopAll()
    enqueue(src, { onStart: () => setPlaying(id), onEnd: () => setPlaying(null) })
  }

  /** B9: a pin card opens the issue (its conversation, its parameter card), or the page's own handler. */
  const openCard = (c: MotionCard) => {
    if (!c.pin_id) return
    const pin = pinsSeen.current.get(c.pin_id)
    if (onOpenPin) onOpenPin(c.pin_id)
    else if (onPinLink && pin) onPinLink(pin)
    else setIssuePin(c.pin_id)
  }

  /** B11 (R7): fly the map to a report's pin (the story's map), else open the live map on it. */
  const locate = (pinId: string) => {
    if (onLocate) onLocate(pinId)
    else window.open(withRoom(`/map?pin=${encodeURIComponent(pinId)}`, room), '_blank', 'noopener')
  }
  /** The newest turn's cards carry the story's beats (data-beat), so a spotlight finds this report's moments. */
  const latestCards = [...items].reverse().find((x) => x.t === 'cards')?.id

  const lastTurn = turns.find((t) => t.room === room) ?? turns[0]
  const rec = recorder.state
  const recSecs = rec ? (Date.now() - rec.startedAt) / 1000 : 0

  return (
    <div className="chat">
      <header className="chat-head">
        <Mark size={42} />
        <div className="ch-title">
          <b>Saathi</b>
          <span>{working ? `${working}…` : subtitle ?? (room === 'city' ? 'Indore’s city assistant' : `Reports go to the ${room} room`)}</span>
        </div>
        {recorded && <span className="room-tag ch-rec">{STAGE_WORDS.recorded_tag}</span>}
        <div className="ch-tools">
          <button type="button" className="icon-btn" aria-pressed={speaker} onClick={toggleSpeaker}
            aria-label={speaker ? 'Spoken replies on' : 'Spoken replies off'} title={speaker ? 'Spoken replies on' : 'Spoken replies off'}>
            <Icon name={speaker ? 'speaker' : 'mute'} />
          </button>
          <button type="button" className="icon-btn" onClick={() => setDrawer(true)} aria-label="Under the hood" title="Under the hood">
            <Icon name="layers" />
          </button>
          {showMapLink && (
            <a className="icon-btn" href={withRoom('/map', room)} target="_blank" rel="noopener" aria-label="Open the live map" title="Open the live map">
              <Icon name="map" />
            </a>
          )}
        </div>
      </header>

      <div className="chat-list" ref={listRef} aria-live="polite">
        <div className="day">Today</div>
        <div className="row saathi">
          <div className="bubble saathi">
            <p>Namaste! I’m Saathi, Indore’s city assistant. Tell me what you see: an overflowing bin, a dark road, a pothole, a crowd. Speak or type in Hindi, English or Hinglish, and I’ll put it on the city’s live map.</p>
            <p lang="hi" className="hi-line">बोलिए या लिखिए, मैं इसे शहर के नक्शे पर डाल दूँगा।</p>
          </div>
        </div>

        {items.map((it) => {
          // B9: a turn's moments, as motion cards.
          if (it.t === 'cards') {
            return (
              <div key={it.id} className="row saathi cards-row">
                <TurnCards cards={it.cards} latest={it.id === latestCards} onOpen={openCard} locate={locate}
                  kindOf={(id) => pinsSeen.current.get(id)?.kind} />
              </div>
            )
          }
          // B9: an official's notice is an assigned or Fixed card (with the crew's photo), in the reporter's language.
          if (it.t === 'msg' && it.from === 'official') {
            const c = cardFromNotice({ id: it.id, at: it.at, from: 'official', text: it.text, image_url: it.image, lang: it.lang })
            if (c) {
              return (
                <div key={it.id} className="row saathi cards-row" lang={it.lang === 'hi' ? 'hi' : undefined}>
                  <MotionCardView card={c} />
                </div>
              )
            }
          }
          if (it.t === 'msg') {
            const audioSrc = it.audio
            const bubble = (
                <div className={`bubble ${it.from}`}>
                  {it.from === 'official' && <p className="from-line">City team</p>}
                  {it.voice && (
                    <div className="voice-note">
                      {it.voice.url ? (
                        <button type="button" className="vn-play" onClick={() => playItem(it.id, it.voice!.url!)} aria-label="Play your voice note">
                          <Icon name="play" size={16} />
                        </button>
                      ) : <span className="vn-play idle"><Icon name="mic" size={16} /></span>}
                      <span className={playing === it.id ? 'vn-wave on' : 'vn-wave'} aria-hidden="true">
                        {Array.from({ length: 18 }, (_, i) => <i key={i} style={{ height: `${30 + ((i * 37) % 70)}%` }} />)}
                      </span>
                      <span className="vn-len">{it.voice.seconds !== undefined ? clock(it.voice.seconds) : (it.voice.name ?? 'Audio')}</span>
                    </div>
                  )}
                  {it.photo && <PhotoInBubble photo={it.photo} />}
                  {it.voice?.pending && !it.text && <p className="heard pending">Turning your voice into words…</p>}
                  {it.text && <p className={it.voice ? 'heard' : undefined} lang={it.lang === 'hi' ? 'hi' : undefined}>{it.text}</p>}
                  {it.image && (
                    <a className="bubble-img" href={it.image} target="_blank" rel="noopener" aria-label="Open the photo of the fix full size">
                      <img src={it.image} alt="Photo of the fix" loading="lazy" />
                    </a>
                  )}
                  {it.loc && <p className="loc-line"><Icon name="pin" size={14} />Location shared</p>}
                  {audioSrc && it.from !== 'citizen' && (
                    <button type="button" className={playing === it.id ? 'say-btn on' : 'say-btn'} onClick={() => playItem(it.id, audioSrc)}>
                      <Icon name="play" size={14} />{playing === it.id ? 'Playing' : 'Play the spoken reply'}
                    </button>
                  )}
                  <time>{new Date(it.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
                </div>
            )
            if (!it.actions?.length) return <div key={it.id} className={`row ${it.from}`}>{bubble}</div>
            return (
              <div key={it.id} className={`row ${it.from}`}>
                <div className="bubble-col">
                  {bubble}
                  <div className="bubble-acts">
                    {it.actions.map((a) => (
                      <a key={a.href} className="btn act-btn" href={a.href}>
                        <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.9}
                          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PHONE_D} /></svg>
                        {a.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )
          }
          if (it.t === 'pin') {
            // A B8 pin card kept in this browser's history: drawn as the motion card now.
            const p = it.pin
            const c: MotionCard = { id: it.id, kind: it.merged && p.count > 1 ? 'merged' : 'pin', at: it.at, title: it.merged && p.count > 1 ? `Joined: ${p.count} reports` : 'On the map', detail: `${p.place_name} · ${whoReported(p.count, p.reporters)}`, tone: 'info', pin_id: p.id, count: p.count, people: p.reporters ?? p.count }
            return <div key={it.id} className="row saathi cards-row"><MotionCardView card={c} onOpen={openCard} /></div>
          }
          if (it.t === 'askpin') {
            return (
              <div key={it.id} className="row saathi">
                <div className="bubble saathi">
                  <p>{it.text}</p>
                  <button type="button" className="btn primary ask-btn" onClick={() => shareLocation(true)} disabled={busy || locating}>
                    <Icon name="pin" size={18} />{locating ? 'Finding you…' : 'Share my location'}
                  </button>
                </div>
              </div>
            )
          }
          return (
            <div key={it.id} className={`note ${it.tone}`} role={it.tone === 'error' ? 'alert' : undefined}>
              {it.text}
            </div>
          )
        })}

        {working && (
          <div className="row saathi">
            <div className="bubble saathi typing" aria-label={working}>
              <span className="dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="typing-label">{working}</span>
            </div>
          </div>
        )}
      </div>

      {!hasCitizen && !busy && !rec && (
        <div className="suggest" role="group" aria-label="Send an example report">
          <p className="sg-head" aria-hidden="true">Try saying</p>
          {suggestions.map((s) => (
            <button key={s.text} type="button" className="sg" lang={s.lang === 'hi' ? 'hi' : undefined}
              onClick={() => void runTurn({ via: 'text', text: s.text })}>
              <span>{s.text}</span>
            </button>
          ))}
        </div>
      )}

      {(hintOn || (allowPhoto && allowSample && !staged && !rec)) && (
        <div className="hint-row">
          {hintOn && placeHint && (
            <span className="place-chip" role="status">
              <Icon name="pin" size={15} />
              <span>{placeHint.chip}</span>
              <button type="button" onClick={() => setHintOff(placeHint.place_id)} aria-label="Remove the place"><Icon name="x" size={14} /></button>
            </span>
          )}
          {allowPhoto && allowSample && !staged && !rec && !isTouchNow() && (
            <button type="button" className="sample-chip" disabled={busy} onClick={() => void samplePhoto().then(setStaged, () => note('The sample photo could not be loaded.'))}>
              <CameraGlyph size={15} />Sample photo
            </button>
          )}
        </div>
      )}

      {staged && (
        <div className="staged">
          <img src={staged.thumb} alt={staged.sample ? 'The sample photo' : 'Your photo'} />
          <span className="st-text">
            <b>Your photo goes with your next message</b>
            {staged.sample && <small>sample photo</small>}
          </span>
          <button type="button" className="st-send" disabled={busy} onClick={() => void runTurn({ via: 'photo' })}>Send it now</button>
          <button type="button" className="st-x" onClick={() => setStaged(null)} aria-label="Remove the photo"><Icon name="x" size={16} /></button>
        </div>
      )}

      {attached && (
        <div className="attached">
          <Icon name="pin" size={16} />
          <span>Your location goes with the next message</span>
          <button type="button" onClick={() => setAttached(null)} aria-label="Remove the location"><Icon name="x" size={16} /></button>
        </div>
      )}

      {stalled && STAGE_WORDS.stall && <p className="chat-stall" role="status">{STAGE_WORDS.stall}</p>}

      <form className={rec ? 'composer recording' : 'composer'} onSubmit={submit}>
        {rec ? (
          <>
            <button type="button" className="icon-btn cancel" onClick={recorder.cancel} aria-label="Cancel the recording"><Icon name="x" /></button>
            <div className="rec-line" role="status">
              <span className="rec-dot" aria-hidden="true" />
              <span className="rec-time">{clock(recSecs)}</span>
              <span className="rec-hint">{rec.mode === 'hold' ? 'Release to send' : 'Tap the mic to send'}</span>
            </div>
          </>
        ) : (
          <>
            <button type="button" className="icon-btn" onClick={() => shareLocation(false)} disabled={busy || locating}
              aria-label="Share my location" title="Share my location">
              <Icon name="pin" />
            </button>
            {allowPhoto && (
              <button type="button" className="icon-btn" onClick={() => { unlockAudio(); setCamOpen(true) }} disabled={busy}
                aria-label="Add a photo" title="Add a photo">
                <CameraGlyph />
              </button>
            )}
            <div className="field">
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type what you see" aria-label="Your message"
                enterKeyHint="send" autoComplete="off" maxLength={600} />
              <button type="button" className="file-btn" onClick={() => fileRef.current?.click()} disabled={busy}
                aria-label="Send an audio file" title="Send an audio file">
                <Icon name="file" size={18} />
              </button>
              <input ref={fileRef} type="file" accept="audio/*,.ogg,.opus,.m4a,.mp3,.wav,.webm,.aac" hidden
                onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = '' }} />
            </div>
          </>
        )}
        <div className="talk">
        {text.trim() && !rec ? (
          <button type="submit" className="round-btn" disabled={busy} aria-label="Send"><Icon name="plane" size={22} /></button>
        ) : (
          <button type="button" className={rec ? 'round-btn mic live' : 'round-btn mic'} disabled={busy && !rec}
            aria-label={rec ? 'Send the voice note' : 'Hold to talk, or tap to start'}
            onPointerDown={micDown} onPointerUp={micUp} onPointerCancel={micUp}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                e.preventDefault()
                unlockAudio()
                recorder.press()
                recorder.release(0)
              }
            }}>
            <Icon name={rec ? 'send' : 'mic'} size={24} />
          </button>
        )}
          <span className="talk-label" aria-hidden="true">{rec ? 'Recording' : text.trim() ? 'Send' : 'Hold to talk'}</span>
        </div>
      </form>

      {camOpen && (
        <CameraSheet allowSample={allowSample} onClose={() => setCamOpen(false)} onPhoto={(ph) => { setStaged(ph); setCamOpen(false) }} />
      )}

      {issuePin && <IssueSheet room={room} pinId={issuePin} onClose={() => setIssuePin(null)} />}

      {drawer && (
        <div className="drawer" role="dialog" aria-modal="true" aria-label="Under the hood">
          <button type="button" className="drawer-scrim" aria-label="Close" onClick={() => setDrawer(false)} />
          <div className="drawer-sheet">
            <div className="drawer-head">
              <b>Under the hood</b>
              <button type="button" className="icon-btn" onClick={() => setDrawer(false)} aria-label="Close"><Icon name="close" /></button>
            </div>
            {lastTurn ? (
              <>
                {lastTurn.said && <p className="drawer-said">“{lastTurn.said}”</p>}
                <TraceTimeline turn={lastTurn} compact />
              </>
            ) : (
              <p className="drawer-empty">Send a report and every step of its journey shows here: which model ran, at what effort, and how many milliseconds it took.</p>
            )}
            <Link className="link" href={withRoom('/how', room)}>Open the full view</Link>
          </div>
        </div>
      )}
    </div>
  )
}

/** B8: the camera glyph (the shared icon set has none). */
function CameraGlyph({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={CAMERA_D} />
    </svg>
  )
}
const isTouchNow = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches

/** B8: the photo in the citizen's bubble with its badges: "taken live, hh:mm" from the server's receive time, "sample
 *  photo" for the stand-in, "verified" once the check passes; or what the check found. */
function PhotoInBubble({ photo }: { photo: ChatPhoto }) {
  const state = photo.checking
    ? 'Checking the photo…'
    : photo.matches === 'yes'
      ? photo.public === false ? 'Kept for officials only: people or a number plate are in view' : null
      : photo.matches === 'no'
        ? 'The photo check did not match it to the report'
        : photo.matches === 'unsure'
          ? 'The photo check could not confirm it'
          : null
  return (
    <div className="bubble-photo">
      {photo.thumb ? <img src={photo.thumb} alt={photo.sample ? 'The sample photo' : 'Your photo'} /> : <span className="bp-none">Photo</span>}
      <p className="bp-badges">
        {photo.at && <span className="bp-live">taken live, {hhmm(photo.at)}</span>}
        {photo.sample && <span className="bp-tag">sample photo</span>}
        {photo.matches === 'yes' && <span className="bp-tag ok">verified</span>}
      </p>
      {state && <p className={photo.checking ? 'bp-state wait' : 'bp-state'}>{state}</p>}
    </div>
  )
}

// ---- B11: a turn's cards in the chat (R7 locate, R8 "Sent to", the story's beats) ----

/** The story's beat for each moment of the newest report (chapter 3). */
const BEAT: Partial<Record<MotionCardKind, string>> = { understood: 'c3-understood', placed: 'c3-placed', pin: 'c3-onmap', photo_verified: 'c3-photo' }
const KIND_OF_WORD = new Map(Object.entries(KIND_WORD).map(([k, w]) => [w, k as Kind]))

/** The agent a report went to: the route step's card, else the same routing table the server uses, from its kind. */
function sentTo(cards: MotionCard[], kindOf: (pinId: string) => Kind | undefined): { agents: AgentId[]; pinId?: string } | null {
  const routed = cards.find((c) => c.kind === 'routed' && c.agents?.length)
  const pin = cards.find((c) => (c.kind === 'pin' || c.kind === 'merged') && c.pin_id)
  if (routed?.agents?.length) return { agents: routed.agents, pinId: pin?.pin_id }
  if (!pin?.pin_id) return null
  const said = cards.find((c) => c.kind === 'understood')?.title.replace(/^Understood:\s*/, '')
  const kind = kindOf(pin.pin_id) ?? (said ? KIND_OF_WORD.get(said) : undefined)
  if (!kind) return null
  const agents = routeOf(kind)
  return agents.length ? { agents, pinId: pin.pin_id } : null
}

/** R8: one clear card for where the report went and what happens next. B12 (R21): where it went is the amber
 *  category tags, primary first; no agent colour on the card. */
function SentCard({ agents, beat }: { agents: AgentId[]; beat?: string }) {
  const names = agents.map((id) => agentLook(id).name).join(' and ')
  return (
    <div className="sent-card" data-beat={beat} aria-label={`Sent to ${names}`}>
      <span className="sent-words">
        <span className="sent-to"><b>Sent to</b>{agents.slice(0, 2).map((id) => <Tag key={id} agent={id} />)}</span>
        <span>Next: a crew is planned, an official approves it, and you hear here when it’s fixed.</span>
      </span>
    </div>
  )
}

function TurnCards({ cards, latest, onOpen, locate, kindOf }: {
  cards: MotionCard[]; latest: boolean; onOpen: (c: MotionCard) => void; locate: (pinId: string) => void
  kindOf: (pinId: string) => Kind | undefined
}) {
  const shown = cards.filter((c) => c.kind !== 'routed')
  const sent = sentTo(cards, kindOf)
  // The locate button sits on the turn's last pin card (the pin, or the merge that joined it).
  const pinCard = [...shown].reverse().find((c) => (c.kind === 'pin' || c.kind === 'merged') && c.pin_id)
  if (!shown.length && !sent) return null
  return (
    <ol className="mc-stack md" aria-label="What Saathi did with your report">
      {shown.map((c) => (
        <li key={c.id} data-beat={latest ? BEAT[c.kind] : undefined} className={c === pinCard ? 'has-locate' : undefined}>
          <MotionCardView card={c} size="md" onOpen={c.pin_id ? onOpen : undefined} />
          {c === pinCard && c.pin_id && (
            <button type="button" className="locate-btn" onClick={() => locate(c.pin_id!)} aria-label="Show this report’s pin on the map" title="Show it on the map">
              <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="6.5" /><circle cx="12" cy="12" r="2" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
              </svg>
              <span>Locate</span>
            </button>
          )}
        </li>
      ))}
      {sent && <li><SentCard agents={sent.agents} beat={latest ? 'c3-sent' : undefined} /></li>}
    </ol>
  )
}

export default function ChatPage() {
  const room = useRoom()
  const user = useMemo(getUserId, [])
  const chatUrl = `${location.origin}/chat${room !== 'city' ? `?room=${room}` : ''}`
  // `?ask=` from the map's "Hear its story": only the story asks are sent, once; the address drops it after.
  const [ask] = useState(() => {
    const t = new URLSearchParams(location.search).get('ask') ?? ''
    return t && isStoryAsk(t) ? { text: t, n: 1 } : undefined
  })
  useEffect(() => {
    if (!new URLSearchParams(location.search).has('ask')) return
    const u = new URL(location.href)
    u.searchParams.delete('ask')
    history.replaceState(history.state, '', u.pathname + u.search)
  }, [])
  return (
    <div className="chat-page">
      <aside className="chat-aside">
        <Mark size={52} />
        <h1>Talk to Saathi</h1>
        <p className="ca-hi" lang="hi">साथी से बात कीजिए</p>
        <p>Hold the mic and say what you see on the street, in Hindi, English or Hinglish, or type it. Saathi sorts it, finds the spot, and puts it on the live city map, joined with everyone who reported the same thing.</p>
        <p>Nothing personal goes on the map: no names, no numbers, no photos.</p>
        <nav className="aside-links">
          <a className="link" href={withRoom('/map', room)} target="_blank" rel="noopener">Open the live map</a>
          <Link className="link" href={withRoom('/how', room)}>See how a turn works</Link>
        </nav>
        <div className="aside-qr">
          <Qr text={chatUrl} size={104} label="QR code that opens this chat on a phone" />
          <span>Or scan to carry on with your phone.</span>
        </div>
      </aside>
      <div className="phone">
        <div className="phone-screen">
          <Chat key={`${room}:${user}`} room={room} user={user} ask={ask} />
        </div>
      </div>
    </div>
  )
}
