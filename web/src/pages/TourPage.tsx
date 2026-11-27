// `/tour` the judges' tour (B3 item 1). A judge with only the link walks the loop alone, on a laptop or a phone, in a
// sandbox room of their own ('t-' + 6, kept in localStorage, reset on first open with the city background and the
// past event). Desktop: the map fills the screen, the chapter card sits bottom-left, the Saathi chat in a phone frame
// on the right when a chapter needs it. Phone: the card on top, the map below, the chat full-screen.
// Chapters: 1 the problem, 2 your turn, 3 watch the merge, 4 the officials (wave 2), 5 the memory (wave 2), 6 under the
// hood; then the end card. No dead ends: a failed call shows a plain message and the chapter's Skip.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import '../components/tour/tour.css'
import type { Kind, Pin, Place, PublicPin, TurnEvent } from '../../shared/types'
import { Chat } from './ChatPage'
import type { CityMapHandle, Pad } from './MapPage'
import { stopAll, unlockAudio } from '../lib/audio'
import { KIND_NAME, kindVar, peopleReported } from '../lib/look'
import { withRoom } from '../lib/router'
import { getUserId, saveChat, type StoredTurn } from '../lib/store'
import {
  FOOD_COURT, FRESH, isMock, joinsFoodCourt, loadTour, loadTourMap, makeRun, resetSandbox, sandboxRoom, saveTour,
  tourSend, TOUR_SUGGESTIONS, VENUE, watchPlan, type NoteRun, type TourState,
} from '../lib/tour'
import { CHAPTERS, Restart, Route, TourCard, type NavProps } from '../components/tour/Card'
import { Feed, MergeCount } from '../components/tour/Merge'
import { Bench, SAMPLE_TURN, TurnTrace, type TurnOrigin } from '../components/tour/Hood'
import { StageBar } from '../components/tour/Stage'
import { storyAsk, storyLang } from '../components/tour/story'
import { OfficialsView } from '../components/officials/OfficialsView'
import { MemoryView } from '../components/memory/MemoryView'
import { Architecture } from '../components/Architecture'
import { Icon, Mark } from '../components/bits'
import { Qr } from '../components/Qr'

// The map (and MapLibre) loads beside the card, so the first chapter shows before the map's code has arrived.
const CityMap = lazy(() => import('./MapPage').then((m) => ({ default: m.CityMap })))

const REPO = 'https://github.com/Zugzwang-world/indore-saathi'
const PHONE_Q = '(max-width: 767px)'
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e))

function usePhone(): boolean {
  const [phone, setPhone] = useState(() => matchMedia(PHONE_Q).matches)
  useEffect(() => {
    const m = matchMedia(PHONE_Q)
    const on = () => setPhone(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return phone
}

type Note = { tone: 'error' | 'cap' | 'info'; text: string }
interface PinResult { merged: boolean; pin: PublicPin }

/** The chapter asked for in the address (?chapter=3), for the verifier and for screenshots. */
function askedChapter(): number | undefined {
  const n = Number(new URLSearchParams(location.search).get('chapter'))
  return Number.isInteger(n) && n >= 1 && n <= 7 ? n : undefined
}

export default function TourPage() {
  const room = useMemo(sandboxRoom, [])
  const user = useMemo(getUserId, [])
  const phone = usePhone()
  const [st, setSt] = useState<TourState>(() => {
    const s = loadTour(room)
    const asked = askedChapter()
    return asked ? { ...s, chapter: asked } : s
  })
  const [gen, setGen] = useState(0)
  const [setup, setSetup] = useState<'busy' | 'ok' | 'error'>(() => (st.seeded ? 'ok' : 'busy'))
  const [setupError, setSetupError] = useState('')
  const [extra, setExtra] = useState<PublicPin[]>(() => [st.judge?.pin, st.watch?.pin].filter((p): p is PublicPin => Boolean(p)))
  const [chatShown, setChatShown] = useState(() => !st.judge)
  // The chat mounts on the first visit to chapter 2 (and stays, keeping the thread), so chapter 1 polls nothing extra.
  const [chatMounted, setChatMounted] = useState(() => st.chapter >= 2)
  // The chat shown outside chapter 2: after a close in chapter 4 ("Fixed" in the judge's thread), or for a story.
  const [chatPeek, setChatPeek] = useState(false)
  const [ask, setAsk] = useState<{ text: string; n: number }>()
  const [ch2Note, setCh2Note] = useState<Note | null>(null)
  const [watchNote, setWatchNote] = useState<Note | null>(null)
  const [watching, setWatching] = useState(false)
  const mapApi = useRef<CityMapHandle>(null)
  const abort = useRef<AbortController | null>(null)
  /** Watch sends once per sandbox (a second press, a double click or a reload never sends again); Start over clears it. */
  const watchSent = useRef(Boolean(st.watch))
  const cardH = useRef(320)
  const chapter = st.chapter
  const layout = useRef({ chapter, phone })
  layout.current = { chapter, phone }

  useEffect(() => { saveTour(room, st) }, [room, st])

  // First open: seed the sandbox (the city background and the past event). The call starts in the first render, so
  // it is registered before the map's first poll (a child's effects run before this page's); it runs once per room.
  const [firstReset] = useState(() => (st.seeded ? null : resetSandbox(room)))
  useEffect(() => {
    if (!firstReset) return
    let live = true
    firstReset
      .then(() => { if (live) { setSt((s) => ({ ...s, seeded: true })); setSetup('ok') } })
      .catch((e) => { if (live) { setSetup('error'); setSetupError(errText(e)) } })
    return () => { live = false }
  }, [firstReset])

  useEffect(() => () => abort.current?.abort(), [])

  const startOver = async () => {
    abort.current?.abort()
    stopAll()
    saveChat(room, user, [])
    setSt({ ...FRESH })
    setExtra([])
    setCh2Note(null)
    setWatchNote(null)
    setWatching(false)
    watchSent.current = false
    setChatShown(true)
    setChatMounted(false)
    setChatPeek(false)
    setAsk(undefined)
    setGen((g) => g + 1)
    setSetup('busy')
    try {
      await resetSandbox(room, true)
      setSt((s) => ({ ...s, seeded: true }))
      setSetup('ok')
    } catch (e) {
      setSetup('error')
      setSetupError(errText(e))
    }
  }

  const go = useCallback((n: number) => setSt((s) => ({ ...s, chapter: Math.max(1, Math.min(7, n)) })), [])

  // ---- The map's framing: clear of the card, and of the chat or the hood panel on the right ----

  useEffect(() => {
    const el = document.querySelector('.tour-card')
    if (!el) return
    const ro = new ResizeObserver(() => { cardH.current = el.getBoundingClientRect().height })
    ro.observe(el)
    cardH.current = el.getBoundingClientRect().height
    return () => ro.disconnect()
  }, [chapter, phone])

  const rightPad = () => (layout.current.chapter === 2 ? 440 : layout.current.chapter === 6 ? 660 : 60)
  const framePadding = useCallback((ph: boolean): Pad => (ph
    ? { top: cardH.current + 24, bottom: 40, left: 36, right: 36 }
    : { top: 90, bottom: 90, left: 480, right: rightPad() }), [])
  const focusPadding = useCallback((ph: boolean): Pad => (ph
    ? { top: cardH.current + 10, bottom: 30, left: 10, right: 10 }
    : { top: 60, bottom: 60, left: 470, right: rightPad() }), [])

  const judgePin = st.judge?.pin
  const watchPin = st.watch?.pin

  // Each chapter moves the camera to what it is about.
  useEffect(() => {
    const m = mapApi.current
    if (!m) return
    if (chapter === 1 || chapter === 7) m.overview()
    else if (chapter === 2) {
      if (judgePin) m.easeTo(judgePin.lat, judgePin.lon, { zoom: 16.2 })
      else m.easeTo(VENUE.lat, VENUE.lon, { zoom: 15.6, pitch: 55 })
    } else if (chapter === 3) {
      const p = watchPin ?? (joinsFoodCourt(judgePin) ? judgePin : undefined)
      m.easeTo(p?.lat ?? FOOD_COURT.lat, p?.lon ?? FOOD_COURT.lon, { zoom: 16.6 })
    } else if (chapter === 4 || chapter === 5) m.easeTo(VENUE.lat, VENUE.lon, { zoom: 15.2, pitch: 52 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter])

  // On a phone, chapter 2 opens the chat full-screen until the judge has a pin.
  useEffect(() => {
    if (chapter >= 2) setChatMounted(true)
    if (chapter === 2) setChatShown(!st.judge)
    setChatPeek(false)
  }, [chapter]) // eslint-disable-line react-hooks/exhaustive-deps

  // Chapter 4 on a phone: the dashboard stacks, so bring the judge's pin card (with Assign) into view once it loads.
  useEffect(() => {
    if (chapter !== 4 || !phone) return
    let n = 0
    const t = setInterval(() => {
      const el = document.querySelector('.tour-stage .qc-li.sel')
      if (el || ++n > 30) { clearInterval(t); el?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
    }, 200)
    return () => clearInterval(t)
  }, [chapter, phone])

  // ---- The voice guide (B3 item 2a): "Hear its story" asks the chat about the place, in the judge's language ----
  const saidRef = useRef<string | undefined>(undefined)
  saidRef.current = st.judge?.turn?.said
  const tellStory = useCallback((place: Place) => {
    unlockAudio()
    setChatMounted(true)
    if (layout.current.chapter === 2) setChatShown(true)
    else setChatPeek(true)
    setAsk({ text: storyAsk(place, storyLang(saidRef.current)), n: Date.now() })
  }, [])

  // ---- Chapters 4 and 5 ----
  const judgePinId = useRef<string | undefined>(undefined)
  judgePinId.current = st.judge?.pin.id
  /** Chapter 4's pin: the judge's own, else the watch's. Only its close counts as the chapter's close. */
  const focus4Id = useRef<string | undefined>(undefined)
  focus4Id.current = (st.judge?.pin ?? st.watch?.pin)?.id
  const onClosed = useCallback((pin: Pin) => {
    setSt((s) => ({
      ...s, closed: s.closed || pin.id === focus4Id.current,
      judge: s.judge && s.judge.pin.id === pin.id ? { ...s.judge, pin: { ...s.judge.pin, status: 'closed' } } : s.judge,
      watch: s.watch?.pin && s.watch.pin.id === pin.id ? { ...s.watch, pin: { ...s.watch.pin, status: 'closed' } } : s.watch,
    }))
    // The judge's own thread gets "Fixed" with the photo: show it (only when the judge reported this pin).
    if (judgePinId.current === pin.id) setTimeout(() => { setChatMounted(true); setChatPeek(true) }, 900)
  }, [])
  const onAccepted = useCallback(() => setSt((s) => ({ ...s, accepted: true })), [])

  // The polled map is the truth for the judge's and the watch's pins: after a reload, the count and the status catch up.
  const onMapData = useCallback(({ pins }: { pins: PublicPin[] }) => setSt((s) => {
    let changed = false
    const fresh = (p: PublicPin | undefined) => {
      const q = p && pins.find((x) => x.id === p.id)
      if (!p || !q || (q.count <= p.count && q.status === p.status)) return p
      changed = true
      return q.count >= p.count ? q : { ...q, count: p.count }
    }
    const judge = s.judge && { ...s.judge, pin: fresh(s.judge.pin)! }
    const watch = s.watch && { ...s.watch, pin: fresh(s.watch.pin) }
    return changed ? { ...s, judge, watch } : s
  }), [])

  const addPin = useCallback((p: PublicPin) => setExtra((xs) => {
    const old = xs.find((x) => x.id === p.id)
    if (old && old.count >= p.count) return xs
    return [...xs.filter((x) => x.id !== p.id), p]
  }), [])

  // ---- Chapter 2: the judge's own report, through the chat ----

  const onJudgeEvent = useCallback((e: TurnEvent) => {
    switch (e.type) {
      case 'pin':
        setSt((s) => ({ ...s, judge: { pin: e.pin, merged: e.merged } }))
        addPin(e.pin)
        setCh2Note(null)
        break
      case 'ask_pin':
        setCh2Note({ tone: 'info', text: 'Saathi needs the place: name a landmark nearby, share your location, or tap a suggested line.' })
        break
      case 'cap':
        setCh2Note({ tone: 'cap', text: e.message.text })
        break
      case 'error':
        setCh2Note({ tone: 'error', text: `${e.message} You can try again, or skip this chapter.` })
        break
      case 'done':
        // On a phone, the map comes back so the judge sees the pin land.
        if (layout.current.phone && e.report_id) setTimeout(() => { if (layout.current.chapter === 2) setChatShown(false) }, 1800)
        break
    }
  }, [addPin])

  const onJudgeSaved = useCallback((t: StoredTurn) => {
    if (!t.pin) return
    setSt((s) => (s.judge ? { ...s, judge: { ...s.judge, turn: t } } : s))
  }, [])

  const showPinOnMap = useCallback((p: PublicPin) => {
    if (layout.current.phone) setChatShown(false)
    setTimeout(() => mapApi.current?.easeTo(p.lat, p.lon, { zoom: 16.4 }), layout.current.phone ? 60 : 0)
  }, [])

  // ---- Chapter 3: the test notes, through the real pipeline as text turns ----

  const patchNote = (id: string, f: Partial<NoteRun>) => setSt((s) => (s.watch
    ? { ...s, watch: { ...s.watch, notes: s.watch.notes.map((n) => (n.id === id ? { ...n, ...f } : n)) } }
    : s))

  /** One test note: resolves `pinned` at its pin event (or null when none came), `ended` when its turn is over. */
  const sendNote = (run: NoteRun, signal: AbortSignal, first: boolean) => {
    let pinnedRes: (r: PinResult | null) => void = () => {}
    const pinned = new Promise<PinResult | null>((r) => { pinnedRes = r })
    let got: PinResult | null = null
    patchNote(run.id, { status: 'sending', error: undefined })
    const ended = tourSend({ room, user: run.user, text: run.text, voice: false }, (e, source) => {
      if (signal.aborted) return
      switch (e.type) {
        case 'pin':
          got = { merged: e.merged, pin: e.pin }
          patchNote(run.id, { status: 'pinned', count: e.pin.count, merged: e.merged, pin_id: e.pin.id, to_pin_ms: e.ms })
          addPin(e.pin)
          setSt((s) => {
            if (!s.watch) return s
            const w = s.watch.pin
            const pin = first || !w ? e.pin : w.id === e.pin.id && e.pin.count >= w.count ? e.pin : w
            return { ...s, watch: { ...s.watch, pin } }
          })
          pinnedRes(got)
          break
        case 'cap':
          patchNote(run.id, { capped: true })
          setWatchNote({ tone: 'cap', text: e.message.text })
          break
        case 'error':
          patchNote(run.id, { status: 'error', error: 'Not sent' })
          setWatchNote({ tone: 'error', text: `A test note did not go through: ${e.message} Skip carries on.` })
          break
        case 'done':
          setSt((s) => {
            if (!s.watch) return s
            const notes = s.watch.notes.map((n) => (n.id === run.id && n.status !== 'error' ? { ...n, status: 'done' as const } : n))
            const firstTurn = s.watch.firstTurn ?? (got && e.trace?.length ? {
              id: e.report_id ?? run.id, at: new Date().toISOString(), room, via: 'text' as const, said: run.text,
              trace: e.trace, timings: e.timings, source,
              pin: { kind: got.pin.kind, place_name: got.pin.place_name, count: got.pin.count, merged: got.merged },
            } : undefined)
            return { ...s, watch: { ...s.watch, notes, firstTurn } }
          })
          break
      }
    }, signal)
      .then(() => undefined)
      .catch((err) => {
        if (signal.aborted) return
        patchNote(run.id, { status: 'error', error: 'Connection dropped' })
        setWatchNote({ tone: 'error', text: `A test note did not go through: ${errText(err)}. Skip carries on.` })
      })
      .finally(() => pinnedRes(got))
    return { pinned, ended }
  }

  /** The first note goes alone, so it makes or joins the pin before the rest arrive together (two new reports at
   *  once could otherwise both start a pin). Its outcome settles the count: 3 notes after the judge's own report,
   *  or 4 when it started a new pin, so the count runs 1, 2, 3, 4. */
  const sendAll = async (runs: NoteRun[], ac: AbortController, joins: boolean, havePin: boolean) => {
    const queue = [...runs]
    const ends: Promise<void>[] = []
    let adjusted = havePin
    while (queue.length && !havePin) {
      const r = queue.shift()!
      const one = sendNote(r, ac.signal, true)
      ends.push(one.ended)
      const res = await one.pinned
      if (ac.signal.aborted) return
      if (!res) continue
      havePin = true
      if (!adjusted) {
        adjusted = true
        if (joins && !res.merged) {
          const more = makeRun('n01', room, runs.length)
          queue.push(more)
          setSt((s) => (s.watch ? { ...s, watch: { ...s.watch, notes: [...s.watch.notes, more] } } : s))
        } else if (!joins && res.merged && queue.length) {
          const drop = queue.pop()!
          setSt((s) => (s.watch ? { ...s, watch: { ...s.watch, notes: s.watch.notes.filter((n) => n.id !== drop.id) } } : s))
        }
      }
    }
    ends.push(...queue.map((r, i) => sleep(i * 320).then(() => (ac.signal.aborted ? undefined : sendNote(r, ac.signal, false).ended))))
    await Promise.all(ends)
  }

  const watch = async () => {
    if (watchSent.current || st.watch) return
    watchSent.current = true
    abort.current?.abort()
    const ac = new AbortController()
    abort.current = ac
    setWatching(true)
    setWatchNote(null)
    const joins = joinsFoodCourt(judgePin)
    const runs: NoteRun[] = watchPlan(judgePin, room)
    setSt((s) => ({ ...s, watch: { notes: runs, done: false, startCount: joins ? judgePin!.count : 0, pin: joins ? judgePin : undefined } }))
    const p = joins ? judgePin! : FOOD_COURT
    mapApi.current?.easeTo(p.lat, p.lon, { zoom: 16.6 })
    await sendAll(runs, ac, joins, false)
    if (ac.signal.aborted) return
    setSt((s) => (s.watch ? { ...s, watch: { ...s.watch, done: true } } : s))
    setWatching(false)
  }

  // ---- What each chapter shows ----

  const restart = <Restart onClick={() => void startOver()} busy={setup === 'busy'} disabled={watching} />
  const meta = CHAPTERS[chapter - 1]
  const baseNav: NavProps = { onBack: () => go(chapter - 1), onNext: () => go(chapter + 1), onSkip: () => go(chapter + 1) }
  const setupLine = setup === 'busy'
    ? <p className="tour-setup" role="status"><span className="dots" aria-hidden="true"><i /><i /><i /></span>Setting up your own sandbox map</p>
    : setup === 'error'
      ? <p className="tc-note error" role="alert">Your sandbox map could not be set up ({setupError}). The tour still runs; Start over tries again.</p>
      : null

  let body: ReactNode
  let nav: NavProps = baseNav
  let cardClass: string | undefined
  let cardMeta: { title: string; hi?: string } | undefined = meta

  if (chapter === 1) {
    nav = { ...baseNav, nextLabel: 'Next: your turn' }
    body = (
      <>
        <p className="tc-lede">Complaints go into private one-to-one chats, so nobody sees the city’s picture. And nothing is learned for the next event.</p>
        <p className="tc-cite">
          Indore’s own WhatsApp complaint bot works this way: each report goes into a private chat.
          <cite>Indore Municipal Corporation’s chatbot, announced July 2026 (patrika.com, 27 July 2026)</cite>
        </p>
        <p>Saathi puts every report on one shared, live map. Behind this card is your own copy of it; the hollow pins are the simulated background.</p>
        {isMock() && <p className="tc-note info">Playing on sample data: nothing in this tour reaches the live service.</p>}
        {setupLine}
      </>
    )
  } else if (chapter === 2) {
    const done = Boolean(judgePin)
    nav = { ...baseNav, nextLabel: 'Next: watch it merge', nextMain: done, urgeSkip: ch2Note?.tone === 'error' }
    body = (
      <>
        {judgePin ? (
          <div className="tc-result">
            <p><b>Your pin is on the map:</b> {KIND_NAME[judgePin.kind].toLowerCase()} at {judgePin.place_name}.</p>
            <p>{st.judge?.merged ? `${peopleReported(judgePin.count)}; yours joined the same pin.` : 'You are the first to report it, so it is a new pin, in the colour of its kind.'}</p>
          </div>
        ) : (
          <p className="tc-lede">
            {phone ? 'Tap a suggested line in the chat' : 'Tap a suggested line in the chat on the right'}, or hold the mic and speak in Hindi, English or Hinglish. Saathi sorts it, finds the spot and drops a pin on this map.
          </p>
        )}
        {ch2Note && <p className={`tc-note ${ch2Note.tone}`} role={ch2Note.tone === 'error' ? 'alert' : undefined}>{ch2Note.text}</p>}
        {phone && !chatShown && (
          <button type="button" className="btn ghost" onClick={() => setChatShown(true)}><Icon name="mic" size={18} />{judgePin ? 'Back to the chat' : 'Open the chat'}</button>
        )}
        {setupLine}
      </>
    )
  } else if (chapter === 3) {
    const w = st.watch
    const planned = w ? w.notes.length : watchPlan(judgePin, room).length
    const count = w ? Math.max(w.startCount, w.pin?.count ?? 0) : joinsFoodCourt(judgePin) ? judgePin!.count : 0
    nav = {
      ...baseNav, nextLabel: 'Next', nextMain: Boolean(w?.done), urgeSkip: watchNote?.tone === 'error',
      extra: !w ? (
        <button type="button" className="btn primary" onClick={() => void watch()} disabled={setup === 'busy' || watching}>Watch</button>
      ) : null,
    }
    body = (
      <>
        {!w?.done && (
          <p className="tc-lede">
            {planned === 3
              ? 'Three more people report the same bins, in Hindi, English and Hinglish.'
              : `${planned === 4 ? 'Four' : planned} people report the bins at the food court, in Hinglish, Hindi and English.`}{' '}
            {w ? 'They are going through the same pipeline as yours, as text.' : 'Press Watch to send them through the same pipeline as yours, as text.'}
          </p>
        )}
        <MergeCount count={count} started={Boolean(w)} />
        {w && <Feed notes={w.notes} />}
        <div className="merge-rule">
          <b>Merging is code, not AI.</b>
          <span>Same kind, within 120 m and 12 hours: a report joins the pin, and the pin’s count goes up.</span>
        </div>
        {w?.done && count > 1 && <p>{count} reports, one pin. An official sees one problem with its count, not {count} separate messages.</p>}
        {watchNote && <p className={`tc-note ${watchNote.tone}`} role={watchNote.tone === 'error' ? 'alert' : undefined}>{watchNote.text}</p>}
      </>
    )
  } else if (chapter === 6) {
    cardClass = phone ? 'tall' : 'wide'
    nav = { ...baseNav, nextLabel: 'Finish' }
    body = (
      <>
        <p className="tc-lede">AI sorts each report and writes the words; code places it, merges it and counts. Every step is timed.</p>
        {phone && <TurnTrace turn={hoodTurn(st).turn} origin={hoodTurn(st).origin} />}
        <Bench />
        {phone && <section className="hood-block" aria-label="How it is built"><h2 className="hood-h">How it is built</h2><Architecture /></section>}
      </>
    )
  } else {
    cardClass = 'tall'
    cardMeta = { title: 'You walked the whole loop', hi: 'धन्यवाद' }
    nav = { onBack: () => go(6) }
    const chatUrl = `${location.origin}/chat?room=${room}`
    body = (
      <>
        <p className="tc-lede">A report became a pin, other reports joined it, and every step was timed. The same core runs Indore’s live map.</p>
        <div className="end-links">
          <a className="link" href={withRoom('/', 'city')} target="_blank" rel="noopener"><Icon name="map" size={18} />Open the live city map</a>
          <a className="link" href={REPO} target="_blank" rel="noopener"><Icon name="arrowOut" size={18} />Read the code on GitHub</a>
        </div>
        <div className="end-qr">
          <Qr text={chatUrl} size={112} label="QR code that opens the Saathi chat in your sandbox on a phone" />
          <div>
            <b>Try it on your phone</b>
            <p>Scan to open the Saathi chat on your phone. What you report lands on this map, in your sandbox.</p>
          </div>
        </div>
      </>
    )
  }

  const showChat = (chapter === 2 && (!phone || chatShown)) || chatPeek
  const staged = chapter === 4 || chapter === 5
  // A notice that landed while the chat was hidden ("Fixed" after a close): show the newest line when it opens.
  useEffect(() => {
    if (!showChat) return
    const scroll = () => { const el = document.querySelector('.tour-chat .chat-list'); if (el) el.scrollTop = el.scrollHeight }
    const r = requestAnimationFrame(scroll)
    const t = setTimeout(scroll, 3500) // the thread polls every 3 s
    return () => { cancelAnimationFrame(r); clearTimeout(t) }
  }, [showChat])
  const pin4 = st.judge?.pin ?? st.watch?.pin
  const status4 = st.closed ? 'closed' : pin4?.status
  const hideChat = () => (chapter === 2 && !chatPeek ? setChatShown(false) : setChatPeek(false))
  // The views fetch their room once, so they open only on a seeded sandbox (an early view would find no past event and
  // point at the demo room, which the tour never does).
  const notReady = setup === 'ok' ? null : (
    <div className="stage-wait" role="status">
      {setup === 'busy'
        ? <p><span className="dots" aria-hidden="true"><i /><i /><i /></span>Setting up your own sandbox map</p>
        : <p>Your sandbox map could not be set up ({setupError}), so this chapter has nothing to show. Start over tries again, or Skip carries on.</p>}
    </div>
  )
  let stage: ReactNode = null
  if (chapter === 4) {
    stage = (
      <StageBar at={4} title={CHAPTERS[3].title} hi={CHAPTERS[3].hi} onJump={go} onBack={() => go(3)} onNext={() => go(5)} onSkip={() => go(5)}
        nextMain={status4 === 'closed'} restart={restart}
        hint={!pin4 ? <>Pick a pin in the queue, press <b>Assign</b>, then close it with <b>Use sample photo</b>.</>
          : status4 === 'open' ? <>{st.judge ? 'Your' : 'The merged'} pin is selected{phone ? ' below the map' : ''}. Press <b>Assign</b> to send it to a team.</>
          : status4 === 'assigned' ? <>Assigned: the pin shows a clock on the map{phone ? ' above' : ''}. Now close it: <b>Use sample photo</b>, then <b>Close as fixed</b>.</>
          : <>Closed. {st.judge ? 'Your own chat' : 'Each reporter’s chat'} shows <b>Fixed</b> with the photo, which never goes on the public map. Then ask: <b>What is urgent near the venue?</b></>}>
        {notReady ?? <OfficialsView key={`ov-${gen}`} room={room} focusPinId={pin4?.id} onClosed={onClosed} compact />}
      </StageBar>
    )
  } else if (chapter === 5) {
    stage = (
      <StageBar at={5} title={CHAPTERS[4].title} hi={CHAPTERS[4].hi} onJump={go} onBack={() => go(4)} onNext={() => go(6)} onSkip={() => go(6)}
        nextMain={Boolean(st.accepted)} restart={restart}
        hint={st.accepted
          ? <>Accepted. Every number in the plan was counted in code from the last event’s reports; the AI only worded it.</>
          : <>The last event replays in time order: watch the food court fill up after 22:00. Then the plan for the next event appears: press <b>Accept the plan</b>.</>}>
        {notReady ?? <MemoryView key={`mv-${gen}`} room={room} onAccepted={onAccepted} compact autoPlay seconds={20} />}
      </StageBar>
    )
  }
  const hood = chapter === 6 && !phone ? hoodTurn(st) : null
  const focusPinId = chapter === 3 ? (watchPin?.id ?? (joinsFoodCourt(judgePin) ? judgePin?.id : null)) : chapter === 2 ? judgePin?.id : null

  return (
    <div className={staged ? 'tour staged' : 'tour'}>
      <div className="tour-map">
        <Suspense fallback={null}>
          <CityMap
            key={`map-${gen}`} ref={mapApi} room={room} load={loadTourMap} extraPins={extra} focusPinId={focusPinId ?? null}
            openOnFocus={false} controls={false} framePadding={framePadding} focusPadding={focusPadding} absolutePadding
            onData={onMapData} onStory={tellStory}
          />
        </Suspense>
      </div>

      {stage ?? (
        <>
          <div className="tour-brand">
            <div className="tb-row">
              <Mark size={40} />
              <span className="tb-name"><b>Indore Saathi<span lang="hi">इंदौर साथी</span></b><span>The tour, on your own sandbox map</span></span>
              {restart}
            </div>
            <MapKey />
          </div>
          <TourCard at={chapter} meta={cardMeta} onJump={go} nav={nav} restart={restart} className={cardClass}>
            {body}
          </TourCard>
        </>
      )}

      {setup !== 'busy' && chatMounted && (
        <div className="tour-chat" hidden={!showChat}>
          <div className="tour-bar">
            <Route at={chapter} onJump={go} />
            <button type="button" className="restart" onClick={hideChat}>
              <Icon name={chapter === 2 && !chatPeek ? 'map' : 'close'} size={15} />{chapter === 2 && !chatPeek ? 'Map' : 'Close'}
            </button>
            <button type="button" className="tc-skip" onClick={() => go(chapter + 1)}>Skip</button>
          </div>
          <div className="tour-chat-inner">
            {chatPeek && chapter !== 2 && (
              <button type="button" className="chat-hide" onClick={hideChat} aria-label="Hide the chat"><Icon name="close" size={18} /></button>
            )}
            <div className="phone">
              <div className="phone-screen">
                <Chat
                  key={`${room}:${user}:${gen}`} room={room} user={user} suggestions={TOUR_SUGGESTIONS}
                  onTurnEvent={onJudgeEvent} onTurnSaved={onJudgeSaved} send={tourSend} ask={ask}
                  subtitle="On your own sandbox map" showMapLink={false} onPinLink={showPinOnMap}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {hood && (
        <aside className="tour-hood" aria-label="Under the hood">
          <TurnTrace turn={hood.turn} origin={hood.origin} />
          <section className="hood-block" aria-labelledby="arch-h2">
            <h2 id="arch-h2" className="hood-h">How it is built</h2>
            <p className="hood-sub">One assistant core behind every channel. The map, the officials and the memory all read the same store.</p>
            <Architecture />
          </section>
        </aside>
      )}
    </div>
  )
}

const KEY_KINDS: { kind: Kind; name: string }[] = [
  { kind: 'garbage', name: 'Garbage' }, { kind: 'safety', name: 'Safety' }, { kind: 'water', name: 'Water' },
  { kind: 'road', name: 'Road' }, { kind: 'crowd', name: 'Crowd' }, { kind: 'event', name: 'Event' }, { kind: 'place', name: 'Place' },
]

/** The map's key, under the brand: a live report is light, a simulated one a hollow ring, and the kinds' colours. */
function MapKey() {
  return (
    <div className="tour-legend" role="note" aria-label="Map key">
      <span className="k live-k">Live report</span>
      <span className="k sim-k">Simulated</span>
      <span className="sep" aria-hidden="true" />
      {KEY_KINDS.map((k) => <span key={k.kind} className="k" style={{ ['--k' as string]: kindVar(k.kind) }}>{k.name}</span>)}
    </div>
  )
}

/** Chapter 6's turn: the judge's own report, else the first test note, else the sample. */
function hoodTurn(st: TourState): { turn: StoredTurn; origin: TurnOrigin } {
  if (st.judge?.turn) return { turn: st.judge.turn, origin: 'judge' }
  if (st.watch?.firstTurn) return { turn: st.watch.firstTurn, origin: 'test-note' }
  return { turn: SAMPLE_TURN, origin: 'sample' }
}
