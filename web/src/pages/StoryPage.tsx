// `/` the story (B8; docs/briefs/B8-story-site.md). One example from start to end, the bins overflowing by the food
// stalls at Rajwada at night, in six chapters on one scrolling page: Land, Explore, Report, Together, The city acts,
// The city learns. Each chapter: a headline, one sentence, one infographic and a live panel in the sandbox room, with a
// one-tap "Do it for me". Chapters that need your report wait for it; the rail on the left (the top on a phone) shows
// where you are and jumps. Takes ?room= (the stage uses `demo`, the verifier a `t-*` room); otherwise each browser gets
// its own sandbox (lib/tour.ts sandboxRoom), reset on first open. ?chapter=N jumps there on load.
// Only chapter 1 is in this page's first download: the chat, the maps, City Ops and three.js load as their chapter nears.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import '../components/story/story.css'
import type {
  ChatMessage, DecideResponse, ForecastResponse, MissionDetail, OpsStateResponse, PublicPin, TurnEvent,
} from '../../shared/types'
import { MISSION_EVENT, ROOM_RE, STORY_PLACE_ID, STORY_PLACE_LABEL } from '../../shared/types'
import { decide, getForecast, getThread, type Source, type TurnInput } from '../lib/api'
import { enqueue, stopAll, unlockAudio } from '../lib/audio'
import type { Sample } from '../lib/ops'
import { pollVisible } from '../lib/poll'
import { getUserId, loadChat, saveChat } from '../lib/store'
import { firstImage, isMock, loadTourMap, resetSandbox, sandboxRoom, tourSend } from '../lib/tour'
import {
  AFTER_ACK, AFTER_DISPATCH, APPROVE_CREW, APPROVE_LINE, askedChapter, autoResets, CHAPTERS, errText, FRESH, loadStory,
  noteAudio, noteLanded, ONE_LINE, ourTask, reconcileWatch, saveStory, sleep, STORY_LINES, taskAt, waitFor, watchDone, watchRuns, type StoryState, type WatchRun,
} from '../lib/story'
import { Rail } from '../components/story/Rail'
import { CityFlow, Facts, FourToOne, HoodLoop, LearnedBars, LearnFlow, RajwadaPlan, ReportPath, TodayVsSaathi, type NodeState, type PathLive } from '../components/story/graphics'
import { ExplorePanel, startMission } from '../components/story/Explore'
import { G } from '../components/story/glyphs'
import { PanelBoundary } from '../components/story/PanelBoundary'
import { Icon } from '../components/bits'
import type { Step4 } from '../components/tour/Ops'
import type { CityView } from '../components/story/CityPanel'
// B9 (CITIZEN): chapters 3 and 4 mirror the chat's motion cards on the live map and in the steps beside the phone.
import type { MotionCard } from '../../shared/types'
import { emitCardActivity, latestTurn, storedTurnCards, type TurnCards } from '../components/story/citizen/mirror'
import type { TogetherTab } from '../components/story/TogetherPanel'
import type { DarkRun } from '../components/story/citizen/together'

const ReportPanel = lazy(() => import('../components/story/ReportPanel'))
const TogetherPanel = lazy(() => import('../components/story/TogetherPanel'))
const CityPanel = lazy(() => import('../components/story/CityPanel'))
const LearnPanel = lazy(() => import('../components/story/LearnPanel'))
const StepTrail = lazy(() => import('../components/story/citizen/StepTrail'))
/** B9, chapter 4: the dark-lane report's sender, loaded only when it runs. */
const togetherLib = () => import('../components/story/citizen/together')
const Qr = lazy(() => import('../components/Qr').then((m) => ({ default: m.Qr })))
/** City Ops' client (and its agents file) loads only when the story first talks to City Ops, not with chapter 1. */
const opsLib = () => import('../lib/ops')

export { CHAPTERS }

export function storyRoom(): string {
  const asked = new URLSearchParams(location.search).get('room') ?? ''
  return ROOM_RE.test(asked) && asked !== 'city' ? asked : sandboxRoom()
}

const PHONE_Q = '(max-width: 767px)'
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
const opsSig = (s: OpsStateResponse) => [
  s.updated_at, s.group.length, s.tasks.map((t) => `${t.id}:${t.status}:${t.crew_size}`).join(','),
  Object.entries(s.chats).map(([k, v]) => `${k}:${v?.length ?? 0}`).join(','),
].join('|')

export default function StoryPage() {
  const room = useMemo(storyRoom, [])
  const user = useMemo(getUserId, [])
  const phone = usePhone()
  const phoneRef = useRef(phone)
  phoneRef.current = phone

  const [st, setSt] = useState<StoryState>(() => loadStory(room))
  const stRef = useRef(st)
  stRef.current = st
  useEffect(() => { saveStory(room, st) }, [room, st])

  // ---- The sandbox: reset once on first open (a judge's `t-*` room); `demo` is reset from /presenter ----
  const [setup, setSetup] = useState<'busy' | 'ok' | 'error'>(() => (st.seeded || !autoResets(room) ? 'ok' : 'busy'))
  const [setupError, setSetupError] = useState('')
  const [firstReset] = useState(() => (st.seeded || !autoResets(room) ? null : resetSandbox(room)))
  useEffect(() => {
    if (!firstReset) return
    let live = true
    firstReset
      .then(() => { if (live) { setSt((s) => ({ ...s, seeded: true })); setSetup('ok') } })
      .catch((e) => { if (live) { setSetup('error'); setSetupError(errText(e)) } })
    return () => { live = false }
  }, [firstReset])
  const [gen, setGen] = useState(0)
  const [chatGen, setChatGen] = useState(0)

  // ---- Where you are: the chapter crossing the middle of the screen; panels mount as their chapter nears ----
  const asked = useMemo(askedChapter, [])
  const [current, setCurrent] = useState(asked ?? 1)
  // Chapter 1 (and the chapter asked for); the others mount as they come near.
  const [near, setNear] = useState<Set<number>>(() => new Set(asked ? [1, asked] : [1]))
  const mount = useCallback((n: number) => setNear((s) => (s.has(n) ? s : new Set([...s, n]))), [])
  useEffect(() => {
    const secs = [...document.querySelectorAll<HTMLElement>('.s-ch')]
    const mid = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setCurrent(Number(e.target.getAttribute('data-ch')))
    }, { rootMargin: '-48% 0px -48% 0px' })
    const soon = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) mount(Number(e.target.getAttribute('data-ch')))
    }, { rootMargin: '90% 0px 90% 0px' })
    secs.forEach((s) => { mid.observe(s); soon.observe(s) })
    return () => { mid.disconnect(); soon.disconnect() }
  }, [mount])
  // The 3D scene (and the phone's loop) loads only as chapter 2 comes into view, never at first open: on when the
  // chapter's top passes 85% of the screen's height; off again once it is more than a screen away (it renders every
  // frame).
  const [sceneOn, setSceneOn] = useState(asked === 2)
  useEffect(() => {
    const el = document.getElementById('ch-2')
    if (!el) return
    const on = new IntersectionObserver(([e]) => { if (e.isIntersecting) setSceneOn(true) }, { rootMargin: '0px 0px -15% 0px' })
    const off = new IntersectionObserver(([e]) => { if (!e.isIntersecting) setSceneOn(false) }, { rootMargin: '100% 0px 100% 0px' })
    on.observe(el)
    off.observe(el)
    return () => { on.disconnect(); off.disconnect() }
  }, [])

  const go = useCallback((n: number, smooth = true) => {
    const k = Math.max(1, Math.min(6, n))
    mount(k)
    const el = document.getElementById(`ch-${k}`)
    el?.scrollIntoView({ behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto', block: 'start' })
    // Panels above may still be loading and push the chapter down while the page scrolls: land on it once settled.
    setTimeout(() => { if (el && Math.abs(el.getBoundingClientRect().top) > 24) el.scrollIntoView({ behavior: 'auto', block: 'start' }) }, 900)
  }, [mount])
  // ?chapter=N: jump there once the page has its layout (and again after the first lazy panels settle).
  useEffect(() => {
    if (!asked) return
    const j = () => document.getElementById(`ch-${asked}`)?.scrollIntoView({ behavior: 'auto', block: 'start' })
    j()
    const t = setTimeout(j, 400)
    return () => clearTimeout(t)
  }, [asked])

  // ---- The room's pins: one poll for the whole page, while a chapter that shows them is in play ----
  const [pins, setPins] = useState<PublicPin[]>([])
  const wantPins = setup === 'ok' && (current >= 3 || Boolean(st.report))
  // Your pin gone from the live map (the room was reset elsewhere: /presenter, or Start over in another tab) means this
  // browser's progress is stale: start the story fresh. Three misses in a row, so the map's 2 s edge cache never trips it.
  const misses = useRef(0)
  useEffect(() => {
    if (!wantPins) return
    return pollVisible(async () => {
      const r = await loadTourMap(room)
      setPins(r.data.pins)
      const mine = stRef.current.report
      const gone = r.source === 'live' && mine && Date.now() - Date.parse(mine.at) > 15_000 && !r.data.pins.some((p) => p.id === mine.pin.id)
      misses.current = gone ? misses.current + 1 : 0
      if (misses.current >= 3) { misses.current = 0; forgetProgress() }
    }, 3000)
  }, [wantPins, room, gen]) // eslint-disable-line react-hooks/exhaustive-deps

  const watching = useRef(false)
  // Watch after a reload: reconcile the notes with the live pin's count once, before anything is sent again.
  const reconciled = useRef(!st.watch || watchDone(st.watch))
  useEffect(() => {
    if (reconciled.current || watching.current) return
    const mine = stRef.current.report
    const live = mine && pins.find((p) => p.id === mine.pin.id)
    if (!mine || !live || !stRef.current.watch) return
    reconciled.current = true
    setSt((s) => (s.watch ? { ...s, watch: reconcileWatch(s.watch, live.count, s.report?.own ?? 1) } : s))
  }, [pins])

  const ourPin = useMemo(() => {
    const r = st.report?.pin
    if (!r) return undefined
    const q = pins.find((p) => p.id === r.id)
    let p: PublicPin = q ? { ...r, ...q, count: Math.max(q.count, r.count), verified: q.verified ?? r.verified } : r
    if (st.closed && p.status !== 'closed') p = { ...p, status: 'closed' }
    // Until the server marks pins (REPORT lane), the contract's rule stands in: 2 or more reports from different people.
    if (p.verified === undefined) p = { ...p, verified: !p.simulated && p.count >= 2 }
    return p
  }, [pins, st.report?.pin, st.closed])
  const pinRef = useRef(ourPin)
  pinRef.current = ourPin
  const mapPins = useMemo(() => (ourPin ? [...pins.filter((p) => p.id !== ourPin.id), ourPin] : pins), [pins, ourPin])
  const reported = Boolean(st.report)

  // ---- Notes per chapter, and the run that "Do it for me" is doing ----
  const [notes, setNotes] = useState<Record<number, Note | undefined>>({})
  const note = useCallback((n: number, v: Note | undefined) => setNotes((x) => ({ ...x, [n]: v })), [])
  const [running, setRunning] = useState<number | null>(null)
  const [auto, setAuto] = useState(false)
  const runId = useRef(0)
  const alive = (id: number) => runId.current === id

  // ---- Chapter 3: your report, through the real chat ----
  const [ask, setAsk] = useState<{ text: string; n: number; photoSample?: boolean }>()
  const [chatOpen, setChatOpen] = useState(false)
  const [pathLive, setPathLive] = useState<PathLive>()
  // Chapter 4's issue page, open on a pin (B9: the conversation the phone shows).
  const [issueOpen, setIssueOpen] = useState<string | null>(null)
  // B9: every turn's motion cards (the chat's; saved with it), mirrored on chapter 3's map and in its steps.
  const [turnCards, setTurnCards] = useState<TurnCards>(() => storedTurnCards(room, user))
  useEffect(() => { if (gen > 0) setTurnCards(storedTurnCards(room, user)) }, [gen, room, user])
  const onCards = useCallback((turn: string, cards: MotionCard[]) => {
    setTurnCards((t) => ({ ...t, [turn]: cards }))
    emitCardActivity(cards)
  }, [])
  // B9, chapter 4: the phone's tab (the city's side as reports arrive, or the issue's conversation).
  const [tab4, setTab4] = useState<TogetherTab>('reports')
  const reportPath: PathLive | undefined = pathLive ?? (st.report ? {
    steps: (st.report.steps ?? []).map((s) => ({ step: s.step, ms: s.ms })), pinned: true, voice: Boolean(st.report.steps?.some((s) => s.step === 'transcribe')),
    photo: st.report.photo?.matches as PathLive['photo'], pinMs: st.report.to_pin_ms,
  } : undefined)

  const sendTurn = useCallback((input: TurnInput, onEvent: (e: TurnEvent, source: Source) => void, signal?: AbortSignal) => {
    setPathLive({ steps: [], pinned: false, voice: Boolean(input.audio) })
    return tourSend(input, onEvent, signal)
  }, [])

  const turnSource = useRef<Source>('live')
  const onTurnEvent = useCallback((e: TurnEvent, source?: Source) => {
    if (source) turnSource.current = source
    switch (e.type) {
      case 'step':
        setPathLive((p) => (p ? { ...p, steps: [...p.steps, { step: e.step.step, ms: e.step.ms }] } : p))
        break
      case 'heard':
        setPathLive((p) => (p ? { ...p, voice: true } : p))
        break
      case 'pin':
        setPathLive((p) => (p ? { ...p, pinned: true, pinMs: e.ms } : p))
        setSt((s) => {
          const cur = s.report
          // Your report is the first pin you make (a garbage pin wins over another kind).
          if (cur && cur.pin.id !== e.pin.id && !(cur.pin.kind !== 'garbage' && e.pin.kind === 'garbage')) return s
          const same = cur?.pin.id === e.pin.id
          return { ...s, report: { ...(same ? cur : {}), pin: e.pin, report_id: same ? cur?.report_id : e.report_id, at: same && cur ? cur.at : new Date().toISOString(), to_pin_ms: same ? cur?.to_pin_ms : e.ms, own: same && cur ? (cur.own ?? 1) + 1 : 1 } }
        })
        note(3, undefined)
        break
      case 'photo':
        setPathLive((p) => (p ? { ...p, photo: e.check.matches } : p))
        setSt((s) => (s.report ? {
          ...s, report: { ...s.report, pin: e.pin.id === s.report.pin.id ? e.pin : s.report.pin, photo: { public: e.public, at: e.at, sample: e.sample, matches: e.check.matches } },
        } : s))
        break
      case 'done':
        setSt((s) => (s.report && (!e.report_id || e.report_id === s.report.report_id) && !s.report.steps
          ? { ...s, report: { ...s.report, steps: e.trace, total_ms: e.timings.total_ms } } : s))
        // On a phone the story comes back, so you see your pin land in the next chapter.
        if (phoneRef.current && e.report_id) setTimeout(() => setChatOpen(false), 2200)
        break
      case 'cap':
        note(3, { tone: 'cap', text: e.message.text })
        break
      case 'error':
        note(3, { tone: 'error', text: `${e.message} Try again, or tap Do it for me.` })
        break
    }
  }, [note]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Chapter 2: the mission marker hands the place to chapter 3 ----
  const lastMission = useRef(0)
  const onMission = useCallback((_d?: MissionDetail) => {
    if (Date.now() - lastMission.current < 1500) return
    lastMission.current = Date.now()
    unlockAudio()
    setSt((s) => (s.mission ? s : { ...s, mission: true }))
    mount(3)
    setTimeout(() => go(3), 60)
    if (phoneRef.current) setChatOpen(true)
  }, [go, mount])
  useEffect(() => {
    const h = (e: Event) => onMission((e as CustomEvent<MissionDetail>).detail)
    addEventListener(MISSION_EVENT, h)
    return () => removeEventListener(MISSION_EVENT, h)
  }, [onMission])

  // ---- Chapter 5: City Ops in the sandbox ----
  const [ops, setOps] = useState<OpsStateResponse | null>(null)
  const opsRef = useRef(ops)
  opsRef.current = ops
  const onOps = useCallback((s: OpsStateResponse) => setOps((o) => (o && opsSig(o) === opsSig(s) ? o : s)), [])
  const refreshOps = useCallback(async () => { try { const r = await (await opsLib()).getOpsState(room); onOps(r.data); return r.data } catch { return opsRef.current } }, [room, onOps])
  const [cityView, setCityView] = useState<CityView>('ops')
  const [opsOpen, setOpsOpen] = useState(false)
  const [opsBusy, setOpsBusy] = useState(false)

  const task = useMemo(() => ourTask(ops, ourPin?.id, isMock()), [ops, ourPin?.id])
  const rejectMsg = useMemo(() => [...(ops?.chats.sanitation ?? [])].reverse().find((m) => m.verdict && m.verdict.result !== 'fixed' && (!task || !m.task_id || m.task_id === task.id)), [ops, task])
  const rejected = Boolean(st.rejected || rejectMsg)
  const verified = taskAt(task, 'verified', 'closed')
  const closed = Boolean(st.closed || (ourPin?.status === 'closed'))
  useEffect(() => { if (rejectMsg && !st.rejected) setSt((s) => ({ ...s, rejected: true })) }, [rejectMsg, st.rejected])

  // Your own thread's "Fixed" (the close notice with the crew's photo).
  const [fixedMsg, setFixedMsg] = useState<ChatMessage>()
  useEffect(() => {
    if (!reported || fixedMsg || current < 5 || isMock()) return
    return pollVisible(async () => {
      const r = await getThread(room, user)
      if (r.source !== 'live') return
      const m = [...r.data.messages].reverse().find((x) => x.from === 'official' && (x.pin_id === stRef.current.report?.pin.id || /fixed|ठीक/i.test(x.text)) && (x.image_url || /fixed/i.test(x.text)))
      if (m) setFixedMsg(m)
    }, 3000)
  }, [reported, fixedMsg, current, room, user])

  // Verified: the pin closes (the server's close action; on sample data, here) and your chat gets its "Fixed".
  useEffect(() => {
    if (!verified || st.closed) return
    if (isMock() || ourPin?.status === 'closed') {
      setSt((s) => ({ ...s, closed: true }))
      if (isMock()) void injectFixed()
    }
  }, [verified, ourPin?.status, st.closed]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Sample data only: the close notice the server sends, in your own thread, so the chat shows "Fixed". */
  const injectFixed = async () => {
    const { SAMPLE_PHOTOS } = await opsLib()
    const photo = (await firstImage(['/samples/story-crew-cleared.jpg', SAMPLE_PHOTOS.cleared])) ?? SAMPLE_PHOTOS.cleared
    const id = `m_fixstory-${stRef.current.report?.pin.id ?? 'pin'}`
    const msg: ChatMessage = { id, at: new Date().toISOString(), from: 'official', kind: 'notice', text: 'Fixed: verified by photo check', image_url: photo, pin_id: stRef.current.report?.pin.id }
    const items = loadChat<{ id: string }>(room, user)
    if (!items.some((i) => i.id === id)) saveChat(room, user, [...items, { t: 'msg', id, at: msg.at, from: 'official', text: msg.text, image: photo }])
    setFixedMsg(msg)
    setChatGen((g) => g + 1)
  }

  // ---- Chapter 6: tonight's forecast, recomputed when your issue or its close lands ----
  const [forecast, setForecast] = useState<{ data: ForecastResponse; source: Source }>()
  const forecastRef = useRef(forecast)
  forecastRef.current = forecast
  const [fcError, setFcError] = useState<string>()
  const loadForecast = useCallback(async () => {
    try { const r = await getForecast(room); setForecast(r); setFcError(undefined); return r.data } catch (e) { setFcError(errText(e)); return undefined }
  }, [room])
  const near6 = near.has(6)
  useEffect(() => { if (near6 && setup === 'ok') void loadForecast() }, [near6, setup, st.report?.pin.id, closed, st.decided?.length, loadForecast])
  const onApproved = useCallback((r: DecideResponse) => {
    setSt((s) => ({ ...s, decided: [...new Set([...(s.decided ?? []), r.decision.id])] }))
    void opsLib().then(({ agentName }) => note(6, { tone: 'info', text: `Approved: ${agentName(r.decision.agent)} has it in City Ops now.` }))
    void refreshOps()
  }, [note, refreshOps])

  // ================= "Do it for me": each chapter's step, and everything before it =================

  const ensureReport = async (id: number): Promise<boolean> => {
    if (stRef.current.report) return true
    mount(3)
    if (phoneRef.current) setChatOpen(true)
    note(3, undefined)
    setAsk({ text: STORY_LINES[0].text, n: Date.now(), photoSample: true })
    const ok = await waitFor(() => Boolean(stRef.current.report) || !alive(id), 60_000)
    // Sent once: a chat that mounts again later (Start over, a resize across the phone width) must not send it again.
    setAsk(undefined)
    // The sample photo's check lands after the pin, in the same stream: pace on it, so "verified" shows before moving on.
    // (Sample data has no photo check, so it does not wait there.)
    if (ok && turnSource.current === 'live') await waitFor(() => Boolean(stRef.current.report?.photo) || !alive(id), 15_000)
    if (!stRef.current.report && alive(id)) note(3, { tone: 'error', text: 'Your report did not reach the map. Try again, or type the line in the chat.' })
    return ok && Boolean(stRef.current.report) && alive(id)
  }

  const patchNote = (nid: string, f: Partial<WatchRun>) => setSt((s) => (s.watch
    ? { ...s, watch: { ...s.watch, notes: s.watch.notes.map((n) => (n.id === nid ? { ...n, ...f } : n)) } } : s))
  const bumpPin = (p: PublicPin) => setSt((s) => (s.report && s.report.pin.id === p.id && p.count >= s.report.pin.count ? { ...s, report: { ...s.report, pin: p } } : s))

  const ensureWatch = async (id: number): Promise<boolean> => {
    if (!(await ensureReport(id))) return false
    if (watchDone(stRef.current.watch)) return true
    if (watching.current) {
      await waitFor(() => watchDone(stRef.current.watch) || !watching.current || !alive(id), 90_000)
      return watchDone(stRef.current.watch)
    }
    // After a reload, the live pin first says which notes really landed (at most a few seconds).
    if (!reconciled.current) await waitFor(() => reconciled.current || !alive(id), 8000)
    reconciled.current = true
    if (watchDone(stRef.current.watch)) return true
    watching.current = true
    mount(4)
    note(4, undefined)
    // Resume: notes already through stay; waiting and failed ones are sent (again).
    const runs = stRef.current.watch?.notes.length ? stRef.current.watch.notes : watchRuns(room)
    setSt((s) => ({ ...s, watch: { notes: runs, done: false } }))
    // One at a time: each note lands on the pin before the next, so the count reads 2, 3, 4.
    for (const r of runs) {
      if (!alive(id)) break
      if (noteLanded(r)) continue
      patchNote(r.id, { status: 'sending', error: undefined })
      // The note's synthetic voice goes through the real pipeline (Scribe, then the same steps as yours); its text
      // stands in on sample data, when the file is missing, or when the voice did not make a pin (the voice budget
      // spent, say). Every send carries the note's own user and the place.
      const audio = isMock() ? undefined : await noteAudio(r.audio)
      let pinned = false
      const onEvent = (e: TurnEvent) => {
        if (e.type === 'pin') { pinned = true; patchNote(r.id, { status: 'pinned', count: e.pin.count, merged: e.merged }); bumpPin(e.pin) }
        if (e.type === 'cap') note(4, { tone: 'cap', text: e.message.text })
        if (e.type === 'error') note(4, { tone: 'error', text: `A note did not go through: ${e.message}` })
      }
      try {
        if (audio) await tourSend({ room, user: r.user, audio, audioName: `${r.id}.mp3`, voice: false, placeId: STORY_PLACE_ID }, onEvent)
        if (!pinned && alive(id)) await tourSend({ room, user: r.user, text: r.text, voice: false, placeId: STORY_PLACE_ID }, onEvent)
        patchNote(r.id, pinned ? { status: 'done' } : { status: 'error', error: 'Not placed' })
      } catch (e) {
        patchNote(r.id, { status: 'error', error: 'Connection dropped' })
        note(4, { tone: 'error', text: `A note did not go through: ${errText(e)}` })
      }
      await sleep(250)
    }
    // Watch is done only when every note went through; otherwise "Send the rest" (or Do it for me) carries on.
    setSt((s) => (s.watch ? { ...s, watch: { ...s.watch, done: watchDone(s.watch) } } : s))
    watching.current = false
    await sleep(50)
    const ok = watchDone(stRef.current.watch)
    // The issue page opens on your pin: the count of people, the photos, verified, the timeline.
    if (ok && stRef.current.report) setIssueOpen(stRef.current.report.pin.id)
    if (!ok && alive(id)) note(4, { tone: 'error', text: 'Not every note went through. Send the rest to finish.' })
    return ok && alive(id)
  }

  /** B9, chapter 4: the dark-lane report, from a simulated neighbour, through the real pipeline. */
  const darkBusy = useRef(false)
  const darkDone = () => stRef.current.dark?.status === 'done'
  const ensureDark = async (id: number): Promise<boolean> => {
    if (darkDone()) return true
    if (darkBusy.current) { await waitFor(() => !darkBusy.current || !alive(id), 60_000); return darkDone() }
    darkBusy.current = true
    note(4, undefined)
    try {
      const { runDarkLane } = await togetherLib()
      const r = await runDarkLane(room, (d: DarkRun) => { setSt((s) => ({ ...s, dark: d })); emitCardActivity(d.cards, d.pin?.id) }, () => alive(id))
      if (r.status !== 'done' && alive(id)) note(4, { tone: 'error', text: `The dark-lane report did not go through${r.error ? `: ${r.error}` : ''}. Try again.` })
      return r.status === 'done' && alive(id)
    } catch (e) {
      note(4, { tone: 'error', text: `The dark-lane report did not go through: ${errText(e)}` })
      return false
    } finally { darkBusy.current = false }
  }
  /** B9, chapter 4 in order: the others join (Watch), the dark lane is sorted and routed, then the conversation. */
  const ensureTogether = async (id: number): Promise<boolean> => {
    if (!(await ensureWatch(id))) return false
    setTab4('reports')
    await sleep(900)
    // The dark lane is the cross-category example; if its turn fails, "Do it all for me" still goes on to chapters 5 and 6.
    const dark = await ensureDark(id)
    if (!alive(id)) return false
    if (dark) await sleep(5200)
    if (!alive(id)) return false
    if (stRef.current.report) setIssueOpen(stRef.current.report.pin.id)
    setTab4('conversation')
    await sleep(1200)
    return alive(id)
  }

  /** Approve Sanitation's proposal with the one edit (send 3), by tap: code only, no AI. */
  const approveByTap = async (): Promise<boolean> => {
    const s = await refreshOps()
    const t = ourTask(s, pinRef.current?.id, isMock())
    if (!s || !t) { note(5, { tone: 'info', text: 'Sanitation has not proposed a crew for your pin yet.' }); return false }
    if (taskAt(t, ...AFTER_DISPATCH)) return true
    const prop = s.proposals.find((p) => p.task_ids.includes(t.id) || p.id === t.proposal_id)
    try {
      const { opsAct } = await opsLib()
      if (t.crew_size !== APPROVE_CREW) await opsAct({ room, action: 'edit', proposal_id: prop?.id, task_id: t.id, crew_size: APPROVE_CREW, lang: 'en' })
      if (prop && prop.status === 'proposed') await opsAct({ room, action: 'approve', proposal_id: prop.id, lang: 'en' })
      await opsAct({ room, action: 'dispatch', proposal_id: prop?.id, task_id: t.id, lang: 'en' })
    } catch (e) {
      note(5, { tone: 'error', text: `That did not go through: ${errText(e)}. Try again.` })
      return false
    }
    await refreshOps()
    return true
  }
  /** The same by voice: the line goes to the chief agent, whose spoken reply plays. */
  const sayApprove = async () => {
    if (opsBusy) return
    unlockAudio()
    setOpsBusy(true)
    note(5, undefined)
    try {
      // The chief's spoken reply is streamed, never stored: play it as it arrives, as City Ops' own mic does.
      await (await opsLib()).opsTurn({ room, text: APPROVE_LINE, lang: 'en', voice: true }, (e) => {
        if (e.type === 'audio') enqueue(e.audio_url)
        if (e.type === 'error') note(5, { tone: 'error', text: `${e.message} Approve by tap instead.` })
      })
    } catch (e) { note(5, { tone: 'error', text: `City Ops did not answer (${errText(e)}). Approve by tap instead.` }) }
    await refreshOps()
    setOpsBusy(false)
  }
  /** No proposal for your pin yet: ask the chief for a crew, in words. */
  const askChief = async () => {
    setOpsBusy(true)
    try { await (await opsLib()).opsTurn({ room, text: 'Send Sanitation to the Rajwada food stalls now: the bins are overflowing.', lang: 'en', voice: false }, () => {}) } catch { /* the note below covers it */ }
    await refreshOps()
    setOpsBusy(false)
  }
  const crew = async (action: 'ack' | 'done', sample?: Sample) => {
    const t = ourTask(await refreshOps(), pinRef.current?.id, isMock())
    if (!t) return
    setOpsBusy(true)
    setCityView('crew')
    try {
      const r = await (await opsLib()).crewTurn({ room, agent: 'sanitation', action, task_id: t.id, sample, lang: 'en' })
      if (r.data.task?.verify && r.data.task.verify.result !== 'fixed') setSt((s) => ({ ...s, rejected: true }))
    } catch (e) { note(5, { tone: 'error', text: `The crew's message did not go through: ${errText(e)}` }) }
    await refreshOps()
    setOpsBusy(false)
  }

  const ensureCityActs = async (id: number): Promise<boolean> => {
    if (stRef.current.closed) return true
    if (!(await ensureWatch(id))) return false
    mount(5)
    note(5, undefined)
    // Sanitation proposes a crew once your garbage pin is verified (REPORT lane, from City Ops); wait for it.
    let t = ourTask(await refreshOps(), pinRef.current?.id, isMock())
    for (let i = 0; !t && i < 12 && alive(id); i++) { await sleep(1500); t = ourTask(await refreshOps(), pinRef.current?.id, isMock()) }
    if (!t && alive(id)) {
      await askChief()
      for (let i = 0; !t && i < 8 && alive(id); i++) { await sleep(1500); t = ourTask(await refreshOps(), pinRef.current?.id, isMock()) }
    }
    if (!t || !alive(id)) { if (alive(id)) note(5, { tone: 'error', text: 'City Ops has no task for your pin yet. Try again in a moment.' }); return false }
    if (!taskAt(t, ...AFTER_DISPATCH)) { if (!(await approveByTap())) return false; await sleep(1200) }
    t = ourTask(await refreshOps(), pinRef.current?.id, isMock()) ?? t
    if (!alive(id)) return false
    if (!taskAt(t, ...AFTER_ACK)) { await crew('ack'); await sleep(1200) }
    if (!stRef.current.rejected && !taskAt(ourTask(opsRef.current, pinRef.current?.id, isMock()), 'verified', 'closed') && alive(id)) {
      await crew('done', 'overflowing')
      await sleep(1800)
    }
    if (!taskAt(ourTask(opsRef.current, pinRef.current?.id, isMock()), 'verified', 'closed') && alive(id)) await crew('done', 'cleared')
    // The pin closes on the server's close action; wait for the map (on sample data the close is here).
    await waitFor(() => Boolean(stRef.current.closed) || !alive(id), 20_000, 500)
    if (!stRef.current.closed && alive(id)) {
      const v = ourTask(opsRef.current, pinRef.current?.id, isMock())?.verify
      note(5, { tone: 'error', text: v && v.result !== 'fixed'
        ? `The photo check did not accept the cleared photo: ${v.reason} Send the cleared sample again.`
        : 'The pin has not closed yet. Send the cleared sample again, or wait a moment.' })
    }
    return Boolean(stRef.current.closed) && alive(id)
  }

  const ensureLearn = async (id: number): Promise<boolean> => {
    await ensureReport(id)
    if (!alive(id)) return false
    mount(6)
    note(6, undefined)
    const f = forecastRef.current?.data ?? (await loadForecast())
    if (!f) { note(6, { tone: 'error', text: 'The forecast did not load. Try again.' }); return false }
    const done = new Set(stRef.current.decided ?? [])
    const d = f.decisions.find((x) => x.includes_your_issue && x.status !== 'approved' && !done.has(x.id))
      ?? f.decisions.find((x) => x.status !== 'approved' && !done.has(x.id))
    if (d) {
      try { onApproved((await decide(room, d.id)).data) } catch (e) { note(6, { tone: 'error', text: `Approve did not go through: ${errText(e)}` }); return false }
    }
    await loadForecast()
    return alive(id)
  }

  const RUN: Record<number, (id: number) => Promise<boolean>> = { 3: ensureReport, 4: ensureTogether, 5: ensureCityActs, 6: ensureLearn }
  const runChapter = async (n: number) => {
    if (running !== null) return
    unlockAudio()
    const id = ++runId.current
    setRunning(n)
    try { await RUN[n](id) } finally { if (alive(id)) setRunning(null) }
  }
  /** The whole loop, chapters 3 to 6, without typing: the page moves with it. */
  const runAll = async () => {
    if (running !== null) return
    unlockAudio()
    const id = ++runId.current
    setAuto(true)
    for (const n of [3, 4, 5, 6]) {
      if (!alive(id)) break
      setRunning(n)
      go(n)
      await sleep(900)
      const ok = await RUN[n](id)
      if (!ok || !alive(id)) break
      await sleep(1600)
    }
    if (alive(id)) { setRunning(null); setAuto(false) }
  }
  const stop = () => { runId.current++; watching.current = false; setRunning(null); setAuto(false) }

  /** Forget this browser's progress in the room (the server's room is reset separately). */
  function forgetProgress(seeded = true) {
    stop()
    stopAll()
    saveChat(room, user, [])
    void opsLib().then((m) => m.resetOpsSim())
    setSt({ ...FRESH, seeded })
    setPathLive(undefined)
    setOps(null)
    setFixedMsg(undefined)
    setIssueOpen(null)
    setForecast(undefined)
    setAsk(undefined)
    setNotes({})
    setGen((g) => g + 1)
  }
  const startOver = async () => {
    forgetProgress(false)
    setPins([])
    setSetup('busy')
    go(1)
    try {
      await resetSandbox(room, true)
      setSt((s) => ({ ...s, seeded: true }))
      setSetup('ok')
    } catch (e) {
      setSetup('error')
      setSetupError(errText(e))
    }
  }

  // ---- What is done, and what waits ----
  const watchCount = ourPin?.count ?? 0
  const done = (n: number) => n === 1 ? current > 1 || reported : n === 2 ? Boolean(st.mission) : n === 3 ? reported
    : n === 4 ? watchDone(st.watch) || watchCount >= 4 : n === 5 ? closed : (st.decided?.length ?? 0) > 0
  const locked = (n: number) => (n === 4 || n === 5) && !reported

  // Chapter 5's steps, as the tour's checklist.
  const briefIn = Boolean(ops?.group.some((m) => m.part === 'brief'))
  const steps5: Step4[] = [
    {
      id: 'propose', title: 'Sanitation proposes a crew', done: Boolean(task),
      detail: <p>{briefIn ? 'The chief’s brief lists your pin.' : 'Opening City Ops.'}</p>,
      action: task ? undefined : <button type="button" className="tc-skip" onClick={() => void askChief()} disabled={opsBusy || !reported}>No proposal yet? Ask the chief</button>,
    },
    {
      id: 'approve', title: `Approve, with one edit: send ${APPROVE_CREW}`, done: taskAt(task, ...AFTER_DISPATCH),
      detail: <p>Say it, or tap.</p>,
      action: (
        <>
          <button type="button" className="btn primary os-say" onClick={() => void sayApprove()} disabled={opsBusy || !task}>
            <Icon name="mic" size={17} /><span>“{APPROVE_LINE}”</span>
          </button>
          <button type="button" className="tc-skip" onClick={async () => { setOpsBusy(true); await approveByTap(); setOpsBusy(false) }} disabled={opsBusy || !task}>Or approve by tap</button>
        </>
      ),
    },
    {
      id: 'ack', title: 'The crew acknowledges', done: taskAt(task, ...AFTER_ACK) || rejected || verified,
      detail: <p>Sanitation posts “on it”.</p>,
      action: <button type="button" className="btn ghost" onClick={() => void crew('ack')} disabled={opsBusy}>Reply as the crew: on the way</button>,
    },
    {
      id: 'reject', title: 'The overflowing photo is turned down', done: rejected || verified,
      detail: <p>Done, with the overflowing sample.</p>,
      action: <button type="button" className="btn ghost" onClick={() => void crew('done', 'overflowing')} disabled={opsBusy}>Send the overflowing sample</button>,
    },
    {
      id: 'verify', title: 'The cleared photo closes the pin', done: verified,
      detail: <>{rejectMsg?.verdict && <p className="os-bad"><b>Not accepted:</b> {rejectMsg.verdict.reason}</p>}<p>Done, with the cleared sample.</p></>,
      action: <button type="button" className="btn ghost" onClick={() => void crew('done', 'cleared')} disabled={opsBusy}>Send the cleared sample</button>,
    },
    {
      id: 'fixed', title: 'Your chat shows Fixed', done: Boolean(fixedMsg),
      detail: <p className="wait">Telling everyone who reported it</p>,
    },
  ]
  const crewSuggest: Sample | undefined = verified ? undefined : rejected ? 'cleared' : 'overflowing'
  const cityStates: Record<'chief' | 'agent' | 'crew' | 'check' | 'fixed', NodeState> = !reported
    ? { chief: 'todo', agent: 'todo', crew: 'todo', check: 'todo', fixed: 'todo' }
    : {
      chief: briefIn || task ? 'done' : 'now',
      agent: task ? 'done' : briefIn ? 'now' : 'todo',
      crew: taskAt(task, ...AFTER_ACK) || verified ? 'done' : taskAt(task, 'dispatched') ? 'now' : 'todo',
      check: verified ? 'done' : rejected ? 'bad' : taskAt(task, 'acknowledged', 'done') ? 'now' : 'todo',
      fixed: closed ? 'done' : verified ? 'now' : 'todo',
    }
  const fc = forecast?.data
  const decidedN = (st.decided?.length ?? 0) || (fc?.decisions.filter((d) => d.status === 'approved').length ?? 0)
  const learnStates: Record<'history' | 'issue' | 'risk' | 'decide' | 'tasks', NodeState> = {
    history: fc ? 'done' : 'todo',
    issue: fc?.learned ? 'done' : reported ? 'now' : 'todo',
    risk: fc ? 'done' : 'todo',
    decide: fc?.decisions.length ? 'done' : 'todo',
    tasks: decidedN ? 'done' : fc ? 'now' : 'todo',
  }

  // ---- B9 (CITIZEN): what chapters 3 and 4 show ----
  const myPhotoUrl = st.report?.photo?.public && st.report.report_id
    ? `/api/issue/photo?room=${encodeURIComponent(room)}&id=${encodeURIComponent(st.report.report_id)}` : undefined
  const trail4: MotionCard[] = useMemo(() => {
    const out: MotionCard[] = []
    const landed = st.watch?.notes.filter(noteLanded).length ?? 0
    if (ourPin && (landed > 0 || ourPin.count > 1)) {
      out.push({ id: 'together:merged', kind: 'merged', at: '', title: `Joined: ${ourPin.count} reports`, detail: `${ourPin.reporters ?? ourPin.count} people on one pin · merged in code: same kind, within 120 m and 12 hours`, tone: 'ok', count: ourPin.count })
    }
    const d = st.dark?.cards ?? []
    for (const k of ['understood', 'category', 'params', 'routed'] as const) {
      const c = d.find((x) => x.kind === k)
      if (c) out.push(k === 'params' ? { ...c, title: 'The parameter card', detail: 'what the model learns from' } : k === 'category' ? { ...c, detail: 'primary agent first' } : c)
    }
    return out
  }, [ourPin, st.watch, st.dark])
  const tail4 = useMemo(() => {
    const t: { id: string; kind: 'assigned' | 'pin'; text: string; sub?: string; ownerOf?: PublicPin['kind'] }[] = []
    if (st.dark?.status === 'done') t.push({ id: 'tail-queue', kind: 'assigned', text: 'Into the agents’ queue', sub: 'urgency, then people, then age' })
    if (tab4 === 'conversation' && ourPin) t.push({ id: 'tail-conv', kind: 'pin', text: 'The issue’s conversation', sub: 'owned by one agent, for the city', ownerOf: ourPin.kind })
    return t
  }, [st.dark?.status, tab4, ourPin])
  const together4Done = watchDone(st.watch) && st.dark?.status === 'done'

  // ---- The chapters ----
  const doBtn = (n: number, label = 'Do it for me') => (
    <button type="button" className={`btn primary s-do-btn${running === n ? ' running' : ''}`} onClick={() => void runChapter(n)} disabled={running !== null || setup === 'busy'}>
      <G name="spark" size={18} />{running === n ? 'Doing it for you…' : label}
    </button>
  )
  const noteLine = (n: number) => notes[n] && <p className={`s-note ${notes[n]!.tone}`} role={notes[n]!.tone === 'error' ? 'alert' : undefined}>{notes[n]!.text}</p>
  // A chapter that waits on your report: Do it for me (beside the headline) reports first, then does this chapter.
  const lockCard = () => (
    <div className="s-lock">
      <G name="lock" size={26} />
      <p><b>This needs your report first.</b> The city can’t act before someone reports it. Do it for me reports for you, then carries on.</p>
      <div className="s-lock-act">
        <button type="button" className="btn ghost" onClick={() => go(3)}>Report in chapter 3</button>
      </div>
    </div>
  )
  const wait = (h: string) => <div className={`s-panel-wait ${h}`} role="status"><p className="wait">Loading</p></div>

  const qrUrl = `${location.origin}/?room=${room}`

  return (
    <div className="story">
      <Rail at={current} done={done} locked={locked} onJump={go} />

      <main className="s-main">
        {/* ---- 1 Land in Indore ---- */}
        <section id="ch-1" data-ch="1" className="s-ch s-hero" aria-labelledby="ch-1-h">
          <header className="s-brand">
            <div className="s-brand-name">
              <b>Indore Saathi <span lang="hi">इंदौर साथी</span></b>
              <span>A layer built to plug into IMC’s site and its 311 app</span>
            </div>
            <button type="button" className="restart s-restart" onClick={() => void startOver()} disabled={setup === 'busy'}>
              <Icon name="reset" size={15} />{setup === 'busy' ? 'Setting up…' : 'Start over'}
            </button>
          </header>
          <div className="s-hero-grid">
            <div className="s-hero-copy">
              <h1 id="ch-1-h">{CHAPTERS[0].title}</h1>
              <p className="s-oneline">{ONE_LINE}</p>
              <div className="s-hero-act">
                <button type="button" className="btn primary big" onClick={() => { unlockAudio(); go(2) }}>Start</button>
                <button type="button" className="btn ghost big" onClick={() => void runAll()} disabled={running !== null || setup === 'busy'}>
                  <G name="spark" size={18} />Do it all for me
                </button>
              </div>
              <p className="s-setup" role="status">
                {setup === 'busy' ? <span className="wait">Setting up your own sandbox map</span>
                  : setup === 'error' ? <span className="s-note error">Your sandbox could not be set up ({setupError}). Start over tries again.</span>
                    : <>Everything here runs live, in {room.startsWith('t-') ? 'your own sandbox room' : `the ${room} room`}{isMock() ? ', on sample data' : ''}.</>}
              </p>
            </div>
            {/* Desktop: the facts and the QR beside the one line. A phone shows Today vs Saathi first, the facts after it. */}
            {!phone && (
              <div className="s-hero-side">
                <Facts />
                <aside className="s-qr" aria-label="Open the story on your phone">
                  <Suspense fallback={<div className="qr" style={{ width: 92, height: 92 }} />}>
                    <Qr text={qrUrl} size={92} label="QR code that opens this story, in this sandbox, on a phone" />
                  </Suspense>
                  <p><b>On your phone</b>Scan to carry on there, in the same sandbox.</p>
                </aside>
              </div>
            )}
          </div>
          <TodayVsSaathi />
          {phone && <Facts />}
        </section>

        {/* ---- 2 Explore ---- */}
        <Chapter n={2} graphic={<RajwadaPlan reached={st.mission} />}
          actions={<button type="button" className="btn primary s-do-btn" onClick={() => startMission(onMission)}><G name="marker" size={18} />Start the mission</button>}
          panel={<ExplorePanel phone={phone} live={sceneOn} onMission={onMission} />} />

        {/* ---- 3 Report ---- */}
        {/* B9 (CITIZEN): no step flow. The phone and the live map that mirrors it; the steps appear beside the phone. */}
        <Chapter n={3} note={noteLine(3)}
          graphic={near.has(3) ? (
            <Suspense fallback={null}>
              <StepTrail cards={latestTurn(turnCards)} keep={['voice', 'understood', 'placed', 'pin', 'merged', 'photo_verified', 'routed']}
                lead={[{ id: 'lead-placed', kind: 'placed', text: `Placed: ${STORY_PLACE_LABEL}`, sub: 'the place is set from the mission' }]}
                label="What happens to your report, step by step" />
            </Suspense>
          ) : null}
          actions={<>{doBtn(3)}{phone && <button type="button" className="btn ghost" onClick={() => { mount(3); setChatOpen(true) }}><Icon name="mic" size={17} />Open the chat</button>}</>}
          panel={
            (near.has(3) || chatOpen) && setup !== 'busy' ? (
              <PanelBoundary name="report"><Suspense fallback={phone ? null : wait('tall')}>
                <ReportPanel room={room} user={user} chatKey={`${room}:${user}:${gen}:${chatGen}`} ask={ask} send={sendTurn}
                  onTurnEvent={onTurnEvent} onPinLink={() => { setChatOpen(false); go(4) }} onCards={onCards} turns={turnCards}
                  pins={mapPins} ourPin={ourPin} photoUrl={myPhotoUrl}
                  sheet={phone} open={chatOpen} onOpen={() => { mount(3); setChatOpen(true) }} onClose={() => setChatOpen(false)} />
              </Suspense></PanelBoundary>
            ) : wait('tall')
          } />

        {/* ---- 4 Together ---- */}
        {/* B9 (CITIZEN): the same phone and live map, no flow diagram: the others join, the dark lane is sorted into two
            agents (primary first, Sonnet 5.5 named), the parameter card, routing, the priority list, the conversation. */}
        <Chapter n={4} note={noteLine(4)}
          graphic={near.has(4) && reported ? (
            <Suspense fallback={null}>
              <StepTrail cards={trail4} keep={['merged', 'understood', 'category', 'params', 'routed', 'assigned']} tail={tail4}
                label="From your report to the city's agents, step by step" />
            </Suspense>
          ) : null}
          actions={locked(4) ? doBtn(4) : together4Done ? (
            <button type="button" className="btn primary s-do-btn done" disabled><G name="check" size={18} />Sorted, routed, in its conversation</button>
          ) : doBtn(4)}
          panel={locked(4) ? lockCard() : near.has(4) ? (
            <PanelBoundary name="together"><Suspense fallback={wait('map')}>
              <TogetherPanel room={room} user={user} pins={mapPins} ourPin={ourPin} notes={st.watch?.notes} dark={st.dark}
                convPin={issueOpen} onConv={setIssueOpen} tab={tab4} onTab={setTab4} photoUrl={myPhotoUrl} />
            </Suspense></PanelBoundary>
          ) : wait('map')} />

        {/* ---- 5 The city acts ---- */}
        <Chapter n={5} graphic={<CityFlow states={cityStates} />} note={noteLine(5)}
          actions={<>{doBtn(5)}{phone && !locked(5) && <button type="button" className="btn ghost" onClick={() => setOpsOpen(true)}><Icon name="layers" size={17} />Open City Ops</button>}</>}
          panel={locked(5) ? lockCard() : near.has(5) ? (
            <PanelBoundary name="city"><Suspense fallback={wait('tall')}>
              <CityPanel room={room} gen={gen} view={cityView} onView={setCityView} onState={onOps} steps={steps5} fixed={fixedMsg}
                suggest={crewSuggest} sheet={phone} open={opsOpen} onClose={() => setOpsOpen(false)}
                task={task} ops={ops} closed={closed} />
            </Suspense></PanelBoundary>
          ) : wait('tall')} />

        {/* ---- 6 The city learns, then under the hood ---- */}
        <Chapter n={6} graphic={<><LearnFlow states={learnStates} n={{ decisions: fc?.decisions.length, approved: decidedN }} />{fc?.learned && <LearnedBars learned={fc.learned} />}</>} note={noteLine(6)}
          actions={doBtn(6, 'Approve one for me')}
          panel={near.has(6) ? (
            <PanelBoundary name="learn"><Suspense fallback={wait('tall')}>
              <LearnPanel room={room} forecast={fc} source={forecast?.source} ourPin={ourPin} onApproved={onApproved} error={fcError} />
            </Suspense></PanelBoundary>
          ) : wait('tall')}
          after={
            <section className="s-hood" aria-labelledby="hood-h">
              <h3 id="hood-h">Under the hood</h3>
              <p className="s-line">One loop: what you say becomes a pin, the city acts on it, and the model learns from both.</p>
              <HoodLoop backtest={fc?.backtest} />
              <p className="s-end">
                <a className="link" href={`/map${room === 'demo' ? '?room=demo' : ''}`}>The live city map</a>
                <a className="link" href="https://github.com/Zugzwang-world/indore-saathi" target="_blank" rel="noopener">The code on GitHub</a>
              </p>
            </section>
          } />
      </main>

      {auto && running !== null && (
        <div className="s-auto" role="status" aria-live="polite">
          <G name="spark" size={18} />
          <span>Doing it for you: <b>{running}. {CHAPTERS[running - 1].name}</b></span>
          <button type="button" className="tc-skip" onClick={stop}>Stop</button>
        </div>
      )}
    </div>
  )
}

/** A chapter: its number and name, a headline, one sentence, the infographic and the action on the left; the live
 *  panel on the right (stacked on a phone). */
function Chapter({ n, graphic, actions, note, panel, after }: { n: number; graphic: ReactNode; actions?: ReactNode; note?: ReactNode; panel: ReactNode; after?: ReactNode }) {
  const c = CHAPTERS[n - 1]
  return (
    <section id={`ch-${n}`} data-ch={n} className={`s-ch s-ch-${n}`} aria-labelledby={`ch-${n}-h`}>
      <div className="s-grid">
        <div className="s-copy">
          <p className="s-num"><span>{n}</span>{c.name}</p>
          <h2 id={`ch-${n}-h`}>{c.title}</h2>
          <p className="s-line">{c.line}</p>
          {actions && <div className="s-actions">{actions}</div>}
          {note}
          <div className="s-graphic">{graphic}</div>
        </div>
        <div className="s-live">{panel}</div>
      </div>
      {after}
    </section>
  )
}

/** Phone, chapter 3: what happened to your report, over the chat's button. */
function ReportStatus({ pin, photo, onOpen }: { pin?: PublicPin; photo?: { public: boolean; matches: string; at: string }; onOpen: () => void }) {
  return (
    <button type="button" className="s-report-card" onClick={onOpen}>
      <span className="s-rc-icon" aria-hidden="true"><G name={pin ? 'pin' : 'mic'} size={24} /></span>
      <span className="s-rc-words">
        {pin ? (
          <>
            <b>Your pin is on the map</b>
            <span>{pin.summary || 'Garbage'} at {pin.place_name}{pin.verified ? ', verified' : ''}{photo?.matches === 'yes' ? ', photo matches' : ''}</span>
          </>
        ) : (
          <>
            <b>Tell Saathi what you see</b>
            <span>Hold the mic, or tap a line. You’re at Rajwada, by the food stalls.</span>
          </>
        )}
      </span>
    </button>
  )
}
