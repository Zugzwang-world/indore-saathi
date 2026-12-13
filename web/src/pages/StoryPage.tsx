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
  AgentId, ChatMessage, DecideResponse, ForecastResponse, Lang, MissionDetail, OpsStateResponse, PublicPin, TurnEvent,
} from '../../shared/types'
import { MISSION_EVENT, ROOM_RE, STORY_PLACE_ID, STORY_PLACE_LABEL } from '../../shared/types'
import { decide, getForecast, getThread, type Source, type TurnInput } from '../lib/api'
import { enqueue, stopAll, unlockAudio } from '../lib/audio'
import { pollVisible } from '../lib/poll'
import { getUserId, loadChat, saveChat } from '../lib/store'
import { clearStall, firstImage, isMock, loadTourMap, markChatReset, recordedRun, resetSandbox, sandboxRoom, tourSend, warm } from '../lib/tour'
import {
  APPROVE_LINE, askedChapter, autoResets, CHAPTERS, errText, FRESH, freshMine, loadStory,
  ourTask, reconcileWatch, reportVars, saveStory, sleep, STORY_LINES, taskAt, upsertMine, waitFor, watchDone, type OwnReport, type StoryState,
} from '../lib/story'
import casesRaw from '../../content/story/cases.json'
import { setStageChapter, stageChapter, useStageKeys, useStageRoot, useStageShortcut } from '../components/story/stage'
import { openTab, resetSees, runJoin, showHook, useSees } from '../components/story/sees/store'
import { Rail } from '../components/story/Rail'
import type { PathLive } from '../components/story/graphics'
import { Landing } from '../components/story/landing/Landing'
import { ExploreGraphic, ExplorePanel, startMission } from '../components/story/Explore'
import { G } from '../components/story/glyphs'
import { PanelBoundary } from '../components/story/PanelBoundary'
import { useSpot } from '../components/story/spot'
import { Icon } from '../components/bits'
// B9 (CITIZEN): chapters 3 and 4 mirror the chat's motion cards on the live map and in the steps beside the phone.
import type { MotionCard } from '../../shared/types'
import { emitCardActivity, latestTurn, storedTurnCards, type TurnCards } from '../components/story/citizen/mirror'

const ReportPanel = lazy(() => import('../components/story/ReportPanel'))
/** B12 (SEES): chapter 4, the city's picture, in place of B9's TogetherPanel. */
const SeesPanel = lazy(() => import('../components/story/sees/SeesPanel'))
const framesLib = () => import('../components/story/loop/engine/stage')
const CityPanel = lazy(() => import('../components/story/CityPanel'))
/** B9 OPS: chapter 5's family tree and its flow buttons (they bring City Ops' agents file, so they load with chapter 5). */
const CityGraphic = lazy(() => import('../components/story/ops/CityGraphic'))
const flowLib = () => import('../components/story/ops/flowStore')
const LearnPanel = lazy(() => import('../components/story/LearnPanel'))
const StepTrail = lazy(() => import('../components/story/citizen/StepTrail'))
/** B12 (R22): the stand-in reports, one per case he may not have reported (the bins, the dark lane, traffic). */
const CASES = casesRaw as { agent: AgentId; lang: Lang; text: string }[]
/** City Ops' client (and its agents file) loads only when the story first talks to City Ops, not with chapter 1. */
const opsLib = () => import('../lib/ops')

/** B11 (R6): where a beat looks when no element carries its data-beat yet (parts that exist today). */
const BEAT_FALLBACK: Record<string, string> = {
  'c3-understood': '#ch-3 .cz-phone', 'c3-placed': '#ch-3 .cz-map-chip', 'c3-onmap': '#ch-3 .cz-mapbox', 'c3-photo': '#ch-3 .cz-phone', 'c3-sent': '#ch-3 .cz-status',
  'c4-joined': '#ch-4 .sees',
  'c5-routed': '#ch-5 .cg', 'c5-proposed': '#ch-5 .cg', 'c5-approved': '#ch-5 .cg', 'c5-onway': '#ch-5 .cg', 'c5-rejected': '#ch-5 .cg', 'c5-verified': '#ch-5 .cg', 'c5-fixed': '#ch-5 .cg',
}
const C3_BEATS = ['c3-understood', 'c3-placed', 'c3-onmap', 'c3-photo', 'c3-sent']
/** Chapter 5: the sanitation flow's ticks and their beats, in order. */
const C5_BEATS: [string, string][] = [['route', 'c5-routed'], ['propose', 'c5-proposed'], ['approve', 'c5-approved'], ['ack', 'c5-onway'],
  ['reject', 'c5-rejected'], ['verify', 'c5-verified'], ['fixed', 'c5-fixed']]

export { CHAPTERS }

export function storyRoom(): string {
  const asked = new URLSearchParams(location.search).get('room') ?? ''
  return ROOM_RE.test(asked) && asked !== 'city' ? asked : sandboxRoom()
}

/** B18 (C105): the recorded run switched on or off arrives with ?fresh=1. This browser's progress in the room starts
 *  clean in the new mode, before anything reads it, and the room is reset in that mode (the fixture room, or the live
 *  room through /api/reset), so the same three queries land as new pins. The flag leaves the address at once. */
function takeFresh(room: string, user: string): boolean {
  const u = new URL(location.href)
  if (u.searchParams.get('fresh') !== '1') return false
  u.searchParams.delete('fresh')
  history.replaceState(history.state, '', `${u.pathname}${u.search}${u.hash}`)
  saveStory(room, { ...FRESH, seeded: true })
  saveChat(room, user, [])
  markChatReset(room, user)
  void resetSandbox(room, true).catch(() => undefined)
  return true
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
  const [fresh] = useState(() => takeFresh(room, user))
  const phone = usePhone()
  const phoneRef = useRef(phone)
  phoneRef.current = phone

  const [st, setSt] = useState<StoryState>(() => loadStory(room))
  const [gen, setGen] = useState(0)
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
  const [chatGen, setChatGen] = useState(0)

  // ---- Where you are: the chapter crossing the middle of the screen; panels mount as their chapter nears ----
  const asked = useMemo(askedChapter, [])
  const [current, setCurrent] = useState(asked ?? 1)
  // B12: chapter 5 has been the chapter on screen (the chief's chat opens, and posts its brief, only then).
  const [arrived, setArrived] = useState(false)
  const arrivedRef = useRef(arrived)
  arrivedRef.current = arrived
  // B18: only when chapter 5 holds the screen for 0.7 s (a rail jump from 3 to 6 passes it on the way and must not open
  // the chief's paid brief). After Reset on chapter 5 it waits until he comes back (a brief on an empty room is a paid
  // call about nothing).
  useEffect(() => {
    if (current !== 5) return
    const t = setTimeout(() => setArrived(true), 700)
    return () => clearTimeout(t)
  }, [current])
  // B12: the presenter's keys know the chapter on screen.
  useEffect(() => { setStageChapter(current) }, [current])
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
  // B10 (PHONE): warm the functions before the first tap. Chapter 3 in view: GET /api/turn; chapter 5 in view: the ops
  // routes' GETs. Each once per page load (lib/tour.ts warm), after first paint, never waited on.
  useEffect(() => {
    // B18: and /api/reset (a GET answers 405 and changes nothing), so Reset finds its function warm.
    const WARM: Record<number, string[]> = { 3: ['/api/turn', '/api/reset'], 5: ['/api/ops/turn', '/api/ops/flow'] }
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue
        warm(...(WARM[Number(e.target.getAttribute('data-ch'))] ?? []))
        io.unobserve(e.target)
      }
    })
    for (const n of [3, 5]) { const el = document.getElementById(`ch-${n}`); if (el) io.observe(el) }
    return () => io.disconnect()
  }, [])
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
  // B12: the presenter's keys (stage.ts): when the chapter on screen has nothing left to step, the page moves.
  // B13: chapter 6's loop steps on the keys (loopNext and loopPrev, components/story/loop/engine/stage.tsx), once loaded.
  const frames = useRef<typeof import('../components/story/loop/engine/stage') | null>(null)
  useEffect(() => { if (near.has(6) && !frames.current) void framesLib().then((m) => { frames.current = m }).catch(() => undefined) }, [near])
  useStageKeys(6, { next: () => frames.current?.loopNext() ?? false, prev: () => frames.current?.loopPrev() ?? false })
  // Two presses in a row while the page is still scrolling count from where the first one went.
  const keyGo = useRef({ to: 0, at: 0 })
  useStageRoot((dir, from) => {
    const base = Date.now() - keyGo.current.at < 1400 ? keyGo.current.to : from
    const to = Math.max(1, Math.min(6, base + dir))
    if (to === base) return
    keyGo.current = { to, at: Date.now() }
    go(to)
  })
  // ?chapter=N: jump there once the page has its layout (and again after the first lazy panels settle).
  useEffect(() => {
    if (!asked) return
    const j = () => document.getElementById(`ch-${asked}`)?.scrollIntoView({ behavior: 'auto', block: 'start' })
    j()
    const t = setTimeout(j, 400)
    // B18: after a recorded-run switch, land on the chapter again once the panels above it have loaded (unless he has
    // moved the page himself meanwhile).
    let moved = false
    const mark = () => { moved = true }
    const late = fresh ? [1500, 3500].map((ms) => setTimeout(() => { if (!moved) j() }, ms)) : []
    if (fresh) for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(ev, mark, { passive: true, once: true })
    return () => {
      clearTimeout(t)
      late.forEach(clearTimeout)
      for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) removeEventListener(ev, mark)
    }
  }, [asked, fresh])

  // ---- The room's pins: one poll for the whole page, while a chapter that shows them is in play ----
  const [pins, setPins] = useState<PublicPin[]>([])
  const wantPins = setup === 'ok' && (current >= 3 || Boolean(st.report))
  // Your pin gone from the live map (the room was reset elsewhere: /presenter, or Start over in another tab) means this
  // browser's progress is stale: start the story fresh. Three misses in a row, so the map's 2 s edge cache never trips it.
  const misses = useRef(0)
  // B18 (Reset): no poll paints the room's old pins while its reset is on its way, nor for 2.5 s after (the map's 2 s
  // edge cache).
  const pinsQuiet = useRef(0)
  useEffect(() => {
    if (!wantPins) return
    return pollVisible(async () => {
      const r = await loadTourMap(room)
      if (Date.now() < pinsQuiet.current) return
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

  // B11 (R6): every step of a run gets its moment. Each beat lights its part (data-beat="<id>", else the fallback
  // that exists today), captions it, and the run moves on only when the beat is over: nothing races.
  const { spot, clear: clearSpot } = useSpot()
  type Vars = Record<string, string | undefined>
  const spotBeat = useCallback((bid: string, fallback?: string, vars?: Vars) => {
    const own = document.querySelector(`[data-beat="${bid}"]`)
    return spot({ id: bid, el: own ? undefined : fallback ?? BEAT_FALLBACK[bid], vars })
  }, [spot])
  const beat = async (id: number, ...bs: (string | [string, string] | [string, string, Vars])[]): Promise<boolean> => {
    for (const b of bs) {
      if (!alive(id)) return false
      const [bid, fallback, vars] = typeof b === 'string' ? [b, undefined, undefined] : b
      await spotBeat(bid, fallback, vars)
    }
    return alive(id)
  }
  /** Chapter 3's beats for one of his reports: its own words; the photo's beat only when a photo went (R26). */
  const c3Beats = (r?: OwnReport): [string, string, Vars][] => {
    const v = reportVars(r)
    return C3_BEATS.filter((b) => b !== 'c3-photo' || Boolean(r?.photo)).map((b) => [b, BEAT_FALLBACK[b], v])
  }
  // R6 by hand: the same beats when the visitor does the step themselves, one after another, each set once; never
  // while a run is going (a run that starts takes the spotlight over).
  const runningRef = useRef(running)
  runningRef.current = running
  const handQ = useRef<{ id: string; vars?: Vars }[]>([])
  const handBusy = useRef(false)
  const handFired = useRef(new Set<string>())
  const handBeat = useCallback((key: string, ...ids: (string | { id: string; vars?: Vars })[]) => {
    if (runningRef.current !== null || handFired.current.has(key)) return
    handFired.current.add(key)
    handQ.current.push(...ids.map((b) => (typeof b === 'string' ? { id: b } : b)))
    if (handBusy.current) return
    handBusy.current = true
    void (async () => {
      try {
        while (handQ.current.length && runningRef.current === null) {
          const b = handQ.current.shift()!
          // B18: a beat of a chapter no longer on screen is dropped: its spotlight would scroll the page back to it
          // (three reports queue fifteen beats; he moves on to chapter 4 long before they end).
          if (!b.id.startsWith(`c${stageChapter()}-`)) continue
          await spotBeat(b.id, undefined, b.vars)
        }
      } finally { handQ.current = []; handBusy.current = false }
    })()
  }, [spotBeat])
  // B18: moving to another chapter by hand ends the beats of the one he left (the spotlight on screen with them).
  useEffect(() => {
    if (runningRef.current !== null || !handBusy.current) return
    handQ.current = handQ.current.filter((b) => b.id.startsWith(`c${current}-`))
    clearSpot()
  }, [current]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Chapter 3: your report, through the real chat ----
  const [ask, setAsk] = useState<{ text: string; n: number; photoSample?: boolean }>()
  const [chatOpen, setChatOpen] = useState(false)
  const [pathLive, setPathLive] = useState<PathLive>()
  // B9: every turn's motion cards (the chat's; saved with it), mirrored on chapter 3's map and in its steps.
  const [turnCards, setTurnCards] = useState<TurnCards>(() => storedTurnCards(room, user))
  useEffect(() => { if (gen > 0) setTurnCards(storedTurnCards(room, user)) }, [gen, room, user])
  const onCards = useCallback((turn: string, cards: MotionCard[]) => {
    setTurnCards((t) => ({ ...t, [turn]: cards }))
    emitCardActivity(cards)
  }, [])
  // B12: what the turn on its way carries (its voice, its photo, the agents it was routed to), for `mine`.
  const turnRef = useRef<{ voice: boolean; photo: boolean; agents?: AgentId[]; pinId?: string; standIn?: boolean; text?: string }>({ voice: false, photo: false })

  // B18 (Reset): every turn belongs to Reset's epoch. Reset cuts the turns on their way off and drops anything they
  // still say (a late pin would bring his old report back; its spoken reply would play over the fresh chat).
  const epoch = useRef(0)
  const turnAborts = useRef(new Set<AbortController>())
  const guardTurn = (signal?: AbortSignal) => {
    const ep = epoch.current
    const ac = new AbortController()
    signal?.addEventListener('abort', () => ac.abort())
    turnAborts.current.add(ac)
    return { ac, live: () => epoch.current === ep, done: () => { turnAborts.current.delete(ac) } }
  }
  const sendTurn = useCallback((input: TurnInput, onEvent: (e: TurnEvent, source: Source) => void, signal?: AbortSignal) => {
    const g = guardTurn(signal)
    setPathLive({ steps: [], pinned: false, voice: Boolean(input.audio) })
    turnRef.current = { voice: Boolean(input.audio), photo: Boolean(input.photo), text: input.text?.trim() || undefined }
    return tourSend(input, (e, source) => { if (g.live()) onEvent(e, source) }, g.ac.signal)
      .catch((e: unknown): Source => { if (g.ac.signal.aborted) return 'live'; throw e })
      .finally(g.done)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  /** B12: one of his turn's events into `mine` (every pin his own chat makes, in order). */
  const mineEvent = useCallback((e: TurnEvent) => {
    const t = turnRef.current
    if (e.type === 'heard') { t.voice = true; if (e.text) t.text = e.text }
    if (e.type === 'step' && e.step.step === 'route' && e.step.ok && typeof e.step.detail?.agent === 'string') {
      const withs = String(e.step.detail?.with ?? '').split(',').map((x) => x.trim()).filter(Boolean)
      t.agents = [e.step.detail.agent as AgentId, ...(withs as AgentId[])]
      if (t.pinId) { const id = t.pinId; setSt((s) => { const r = s.mine?.find((x) => x.pin.id === id); return r ? { ...s, mine: upsertMine(s.mine, r.pin, { agents: t.agents }) } : s }) }
    }
    if (e.type === 'pin') {
      t.pinId = e.pin.id
      setSt((s) => ({ ...s, mine: upsertMine(s.mine, e.pin, {
        report_id: e.report_id, voice: t.voice || undefined, agents: t.agents, standIn: t.standIn || undefined, text: t.text,
        photo: t.photo && !s.mine?.find((x) => x.pin.id === e.pin.id)?.photo ? { state: 'checking' } : undefined,
      }) }))
    }
    if (e.type === 'params') {
      const p = e.params
      setSt((s) => { const r = s.mine?.find((x) => x.pin.id === p.pin_id); return r ? { ...s, mine: upsertMine(s.mine, r.pin, { params: p, agents: p.categories }) } : s })
    }
    if (e.type === 'photo') {
      const url = e.public ? `/api/issue/photo?room=${encodeURIComponent(room)}&id=${encodeURIComponent(e.report_id)}` : undefined
      setSt((s) => ({ ...s, mine: upsertMine(s.mine, e.pin, { photo: { state: e.check.matches, url, sample: e.sample } }) }))
    }
  }, [room])

  const turnSource = useRef<Source>('live')
  const onTurnEvent = useCallback((e: TurnEvent, source?: Source) => {
    if (source) turnSource.current = source
    mineEvent(e)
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
          ...s, report: { ...s.report, pin: e.pin.id === s.report.pin.id ? e.pin : s.report.pin, photo: { public: e.public, at: e.at, sample: e.sample, matches: e.check.matches, report_id: e.report_id } },
        } : s))
        break
      case 'done':
        setSt((s) => (s.report && (!e.report_id || e.report_id === s.report.report_id) && !s.report.steps
          ? { ...s, report: { ...s.report, steps: e.trace, total_ms: e.timings.total_ms } } : s))
        // B11 (R6) by hand, B12 (R26): each of his reports, typed or spoken, gets chapter 3's beats once, in its own
        // words (a run plays its own).
        setTimeout(() => {
          const pid = turnRef.current.pinId
          const r = pid ? stRef.current.mine?.find((x) => x.pin.id === pid) : undefined
          if (r) handBeat(`c3:${r.pin.id}`, ...c3Beats(r).map(([id, , vars]) => ({ id, vars })))
        }, 400)
        // B10 (PHONE): on a phone the chat sheet stays open after a turn, so the pin, the voice note and the photo
        // happen in one go; it closes when the visitor closes it (or when a "Do it for me" run moves past chapter 3).
        break
      case 'cap':
        note(3, { tone: 'cap', text: e.message.text })
        break
      case 'error':
        note(3, { tone: 'error', text: `${e.message} Try again, or tap Do it for me.` })
        break
    }
  }, [note, mineEvent]) // eslint-disable-line react-hooks/exhaustive-deps

  /** B12 (R22): his reports with fresh pins; and a stand-in for a case he did not report, through the real pipeline. */
  const mine = useMemo(() => freshMine(st.mine, pins), [st.mine, pins])
  const mineRef = useRef(mine)
  mineRef.current = mine
  const standInBusy = useRef(new Set<AgentId>())
  // One at a time: "Add example reports" asks for all three at once, and each lands before the next is sent.
  const standInQ = useRef<Promise<unknown>>(Promise.resolve())
  const sendStandIn = useCallback((agent: AgentId): Promise<OwnReport | undefined> => {
    // B18: one queued before Reset is not sent after it.
    const ep = epoch.current
    const go = () => (epoch.current === ep ? sendStandInNow(agent) : Promise.resolve(undefined))
    const next = standInQ.current.then(go, go)
    standInQ.current = next
    return next
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const sendStandInNow = async (agent: AgentId): Promise<OwnReport | undefined> => {
    const has = () => mineRef.current.find((r) => r.agents.includes(agent))
    if (has()) return has()
    const c = CASES.find((x) => x.agent === agent)
    if (!c || standInBusy.current.has(agent)) return undefined
    standInBusy.current.add(agent)
    const g = guardTurn()
    try {
      // The case's own agent until the live turn's route and params name them (sample data names none).
      const t = { voice: false, photo: false, standIn: true, agents: [c.agent], text: c.text } as typeof turnRef.current
      const onEvent = (e: TurnEvent) => {
        if (!g.live()) return
        const keep = turnRef.current
        turnRef.current = t
        try { mineEvent(e) } finally { turnRef.current = keep }
        if (e.type === 'cap') note(4, { tone: 'cap', text: e.message.text })
        if (e.type === 'error') note(4, { tone: 'error', text: `The example report did not go through: ${e.message}` })
      }
      await tourSend({ room, user, text: c.text, voice: false, placeId: STORY_PLACE_ID }, onEvent, g.ac.signal)
      if (!g.live()) return undefined
      await waitFor(() => Boolean(has()) || !g.live(), 4000, 200)
      return g.live() ? has() : undefined
    } catch (e) {
      if (g.live()) note(4, { tone: 'error', text: `The example report did not go through: ${errText(e)}` })
      return undefined
    } finally { standInBusy.current.delete(agent); g.done() }
  }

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
  const [opsOpen, setOpsOpen] = useState(false)
  const [opsBusy, setOpsBusy] = useState(false)

  const task = useMemo(() => ourTask(ops, ourPin?.id, isMock()), [ops, ourPin?.id])
  const verified = taskAt(task, 'verified', 'closed')
  const closed = Boolean(st.closed || (ourPin?.status === 'closed'))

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
  // B9: the model reruns on the room, so the forecast reloads as your pin gains reports (chapter 4) and when it closes.
  useEffect(() => { if (near6 && setup === 'ok') void loadForecast() }, [near6, setup, st.report?.pin.id, ourPin?.count, closed, st.decided?.length, loadForecast, gen])
  const onApproved = useCallback((r: DecideResponse) => {
    setSt((s) => ({ ...s, decided: [...new Set([...(s.decided ?? []), r.decision.id])] }))
    void opsLib().then(({ agentName }) => note(6, { tone: 'info', text: `Approved: ${agentName(r.decision.agent)} has it in City Ops now.` }))
    void refreshOps()
  }, [note, refreshOps])

  // ================= "Do it for me": each chapter's step, and everything before it =================

  /** `stay`: chapter 3's own Do it for me keeps the phone's chat sheet open (the visitor closes it). A later chapter's
   *  run that reports first closes it once the report is on the map, so its own chapter shows (B10, PHONE). */
  const ensureReport = async (id: number, stay = false): Promise<boolean> => {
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
    // B11 (R6): what Saathi understood (the sorting is the powerful part), then where, the pin, the photo, the department.
    if (ok && stRef.current.report && alive(id)) {
      await sleep(400)
      await sleep(300)
      const r = mineRef.current.find((x) => x.pin.id === stRef.current.report?.pin.id) ?? mineRef.current[0]
      handFired.current.add(`c3:${r?.pin.id}`)
      await beat(id, ...c3Beats(r))
    }
    if (!stay && phoneRef.current && stRef.current.report && alive(id)) {
      await sleep(600)
      if (alive(id)) setChatOpen(false)
    }
    return ok && Boolean(stRef.current.report) && alive(id)
  }

  /** B12 (R29): chapter 4's run: his three cases (a stand-in for any he did not report), then each one's neighbours join
   *  its pin (SEES's runJoin), one category after another. The hook shows when they have. */
  const ensureSees = async (id: number): Promise<boolean> => {
    const had = Boolean(stRef.current.report)
    if (!(await ensureReport(id))) return false
    mount(4)
    note(4, undefined)
    // A report made by this run showed its beats in chapter 3: back to the city's picture.
    if (!had) { go(4); await sleep(900) }
    for (const a of ['women_safety', 'traffic'] as AgentId[]) {
      if (!alive(id)) return false
      if (!mineRef.current.some((r) => r.agents.includes(a))) await sendStandIn(a)
    }

    for (const r of mineRef.current) {
      if (!alive(id)) return false
      openTab(r.agents[0])
      await sleep(500)
      await runJoin(room, r)
      await sleep(700)
    }
    if (!alive(id)) return false
    // Then the hook: each category is an AI agent.
    showHook()
    await sleep(1800)
    return alive(id)
  }

  /** "Approve, but send 3", one tap: the line goes to the chief agent, whose spoken reply plays. */
  const sayApprove = async () => {
    if (opsBusy) return
    unlockAudio()
    setOpsBusy(true)
    note(5, undefined)
    try {
      // The chief's spoken reply is streamed, never stored: play it as it arrives, as City Ops' own mic does.
      const ops = await opsLib()
      await ops.opsTurn({ room, text: APPROVE_LINE, lang: 'en', voice: true }, (e) => {
        // The answer to the official's tap speaks now, over anything still playing (the brief's voice, say).
        if (e.type === 'audio') { stopAll(); enqueue(e.audio_url) }
        // The chief's words and the agents' lines show on the phone as they come (before its poll).
        if (e.type === 'message') ops.pushOps({ room, messages: [e.message] })
        if (e.type === 'tasks') ops.pushOps({ room, tasks: e.tasks, proposals: e.proposals })
        if (e.type === 'error') note(5, { tone: 'error', text: `${e.message} Run the flow instead.` })
      })
    } catch (e) { note(5, { tone: 'error', text: `City Ops did not answer (${errText(e)}). Run the flow instead.` }) }
    await refreshOps()
    setOpsBusy(false)
  }
  /** B9: your Rajwada bins to "Fixed", by the sanitation flow on the server (POST /api/ops/flow): the card for your pin,
   *  "Approve, but send 3" (spoken), the crew, the overflowing photo turned down, the cleared one verified, the close. */
  const ensureCityActs = async (id: number): Promise<boolean> => {
    if (stRef.current.closed) return true
    if (!(await ensureReport(id))) return false
    mount(5)
    note(5, undefined)
    // B12 (C5): the chief's brief first: it is posted when he arrives at chapter 5; a run that brings him gives it a
    // moment on screen before the Sanitation flow starts.
    if (!arrivedRef.current) { setArrived(true); await sleep(2600) }
    if (!alive(id)) return false
    const lib = await flowLib()
    // Another flow tapped meanwhile: let it finish first, so this run is the sanitation flow's own (OPS review).
    await waitFor(() => !lib.flowsNow().running || !alive(id), 60_000, 500)
    const going = lib.startFlow(room, 'sanitation', { voice: true })
    // B11 (R6): each act of the flow gets its beat, in order, as its tick lands (the flow may run ahead; the beats
    // follow it one at a time, and the run waits for the last one before it moves on).
    let ended = false
    void going.finally(() => { ended = true })
    for (const [tick, bid] of C5_BEATS) {
      const has = () => Boolean(lib.flowsNow().runs.sanitation?.ticks.includes(tick as never))
      await waitFor(() => has() || ended || !alive(id), 60_000, 250)
      if (!alive(id)) return false
      if (!has()) continue
      await beat(id, [bid, BEAT_FALLBACK[bid], { agents: 'Sanitation' }])
    }
    const run = await going
    if (!alive(id)) return false
    if (run.status === 'error') { note(5, { tone: 'error', text: run.error ?? 'The flow stopped. Run it again.' }); return false }
    await refreshOps()
    // The pin closes on the server's close action; wait for the map (on sample data the close is here).
    await waitFor(() => Boolean(stRef.current.closed) || !alive(id), 15_000, 500)
    return Boolean(stRef.current.closed) && alive(id)
  }

  // B9: "Updated from your issue" moves with your report and again with your fix, so chapter 6's Do it for me makes
  // both (chapter 5's run, which reports first when needed), then approves the card the chief proposes for your place.
  // B13: chapter 6's run: his report (the loop's thread starts from it), tonight's forecast, then every beat in order
  // with 1.2 s on each poster, then the future page (the loop's playLoop).
  const ensureLearn = async (id: number): Promise<boolean> => {
    const had = Boolean(stRef.current.report)
    if (!(await ensureReport(id))) return false
    mount(6)
    note(6, undefined)
    // A report made by this run showed its beats in chapter 3: back to the loop before it plays (as chapter 4 does).
    if (!had) { go(6); await sleep(900) }
    if (!forecastRef.current) await loadForecast()
    if (!alive(id)) return false
    await sleep(600)
    try { await (await framesLib()).playLoop() } catch { /* the loop not there yet: the chapter shows as it is */ }
    return alive(id)
  }

  const RUN: Record<number, (id: number) => Promise<boolean>> = { 3: (id) => ensureReport(id, true), 4: ensureSees, 5: ensureCityActs, 6: ensureLearn }
  const runChapter = async (n: number) => {
    if (running !== null) return
    unlockAudio()
    const id = ++runId.current
    setRunning(n)
    try { await RUN[n](id) } finally { if (alive(id)) setRunning(null) }
  }
  /** Chapters "Do it all for me" went through, for the rail. */
  const pass = (...ns: number[]) => setSt((s) => ({ ...s, passed: [...new Set([...(s.passed ?? []), ...ns])] }))
  /** The whole loop, chapters 3 to 6, without typing: the page moves with it. */
  const runAll = async () => {
    if (running !== null) return
    unlockAudio()
    const id = ++runId.current
    setAuto(true)
    // It starts from here and goes past chapter 2 on its way to 3: both show as visited on the rail.
    pass(1, 2)
    let through = 0
    for (const n of [3, 4, 5, 6]) {
      if (!alive(id)) break
      setRunning(n)
      // The whole loop moves the page on: past chapter 3 the phone's chat sheet makes way for the chapter.
      if (n > 3 && phoneRef.current) setChatOpen(false)
      go(n)
      await sleep(900)
      const ok = await RUN[n](id)
      if (!ok || !alive(id)) break
      pass(n)
      through = n
      await sleep(1600)
    }
    // B13: the run ends on chapter 6's future page, which fills the chapter's one screen: it is already in view.
    if (through === 6 && alive(id)) document.getElementById('ch-6')?.scrollIntoView({ behavior: 'auto', block: 'start' })
    if (alive(id)) { setRunning(null); setAuto(false) }
  }
  const stop = () => { runId.current++; watching.current = false; clearSpot(); setRunning(null); setAuto(false); void framesLib().then((m) => m.stopLoop()).catch(() => undefined) }

  // B11 (R6) by hand, chapter 5: the sanitation flow tapped by the visitor gets the same beats as its ticks land.
  // Ticks already there when this starts (a run that just ended, a reload) never replay.
  useEffect(() => {
    if (current !== 5 || running !== null) return
    let off = false
    let timer = 0
    void flowLib().then((lib) => {
      if (off) return
      let seen = new Set<string>(lib.flowsNow().runs.sanitation?.ticks ?? [])
      let was = lib.flowsNow().runs.sanitation?.status
      let n = 0
      timer = window.setInterval(() => {
        const r = lib.flowsNow().runs.sanitation
        if (!r) return
        if (r.status === 'running' && was !== 'running') { seen = new Set(); n = Date.now() }
        was = r.status
        for (const t of r.ticks) {
          if (seen.has(t)) continue
          seen.add(t)
          const b = C5_BEATS.find(([k]) => k === t)
          if (b) handBeat(`c5:${gen}:${n}:${t}`, { id: b[1], vars: { agents: 'Sanitation' } })
        }
      }, 300)
    })
    return () => { off = true; clearInterval(timer) }
  }, [current, running, gen, handBeat])

  /** Forget this browser's progress in the room (the server's room is reset separately). */
  function forgetProgress(seeded = true) {
    stop()
    void framesLib().then((m) => m.resetLoop()).catch(() => undefined)
    stopAll()
    saveChat(room, user, [])
    markChatReset(room, user)
    void opsLib().then((m) => m.resetOpsSim())
    setSt({ ...FRESH, seeded })
    setPathLive(undefined)
    setOps(null)
    setFixedMsg(undefined)
    setForecast(undefined)
    resetSees()
    setArrived(false)
    setAsk(undefined)
    setNotes({})
    setGen((g) => g + 1)
  }
  /** B18 (R89, C104): Reset. Everything forgetProgress does, and his own reports leave the room (the story's room is bare,
   *  so the room's reset takes exactly his pins), so the same three queries land again as new pins with their own reply.
   *  It stays on the chapter he is on: no page reload, no jump, the map neither rebuilt nor moved. The screen clears at
   *  once; the button stays busy until the room's reset lands. */
  const [resetting, setResetting] = useState(false)
  const resetBusy = useRef(false)
  const reset = async () => {
    if (resetBusy.current) return
    resetBusy.current = true
    setResetting(true)
    const ch = stageChapter()
    const sec = document.getElementById(`ch-${ch}`)
    const top0 = sec?.getBoundingClientRect().top ?? 0
    epoch.current++
    turnAborts.current.forEach((a) => a.abort())
    turnAborts.current.clear()
    stop()
    stopAll()
    clearStall()
    // The spotlight's queue of his old reports' beats goes too (the one on screen ends with stop's clear).
    handQ.current = []
    pinsQuiet.current = Infinity
    // The screen clears at once; the room's reset runs meanwhile (a turn sent before it lands waits for it, and the
    // fresh chat never takes the old thread back: markChatReset).
    const roomReset = resetSandbox(room, true)
    forgetProgress(true)
    setPins([])
    misses.current = 0
    // The chapter stays where it was on screen while the panels above it settle (a browser without scroll anchoring).
    const hold = () => {
      if (!sec || stageChapter() !== ch) return
      const d = sec.getBoundingClientRect().top - top0
      if (Math.abs(d) > 2) window.scrollBy({ top: d, behavior: 'auto' })
    }
    requestAnimationFrame(() => requestAnimationFrame(hold))
    setTimeout(hold, 350)
    let failed: string | undefined
    // At most 4 s: on a slow connection the button frees and says so, and Reset can be pressed again.
    try {
      await Promise.race([roomReset, sleep(4000).then(() => { throw new Error('it is slow') })])
    } catch (e) { failed = errText(e) }
    pinsQuiet.current = Date.now() + 2500
    // Chapter 6's forecast again, on the room as it is now.
    if (!failed && near.has(6)) void loadForecast()
    if (failed) note(ch, { tone: 'error', text: `The room did not reset (${failed}). Press Reset again.` })
    resetBusy.current = false
    setResetting(false)
  }
  /** B18 (R90, C105): the recorded run, on and off. The story reloads on the same chapter in the same room with or
   *  without ?mock=1, and starts clean in the new mode (takeFresh). */
  const toggleRecorded = () => {
    epoch.current++
    turnAborts.current.forEach((a) => a.abort())
    stop()
    stopAll()
    const u = new URL(location.href)
    if (recordedRun()) u.searchParams.delete('mock')
    else u.searchParams.set('mock', '1')
    u.searchParams.set('room', room)
    u.searchParams.set('chapter', String(stageChapter()))
    u.searchParams.set('fresh', '1')
    location.replace(u.toString())
  }
  useStageShortcut('KeyR', () => void reset())
  useStageShortcut('KeyF', toggleRecorded)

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
  const sees = useSees()
  const seen4 = mine.length > 0 && mine.every((r) => sees.joins[r.pin.id]?.done)
  const done = (n: number) => Boolean(st.passed?.includes(n)) || (n === 1 ? current > 1 || reported : n === 2 ? Boolean(st.mission) : n === 3 ? reported
    : n === 4 ? seen4 : n === 5 ? closed : (st.decided?.length ?? 0) > 0)
  // B12 (R22): no chapter locks; chapters 4 and 5 each show their own empty state.
  const locked = (_n: number) => false

  // Chapter 5: your pin's Sanitation card waits for the official (the one-tap "Approve, but send 3").
  const approveWaits = Boolean(task && taskAt(task, 'proposed', 'approved'))
  // Start over (a new generation): the flows' checklists start fresh too.
  useEffect(() => { if (gen > 0) void flowLib().then((m) => m.resetFlows()) }, [gen])

  const fc = forecast?.data

  // ---- B9 (CITIZEN): what chapters 3 and 4 show ----
  // The photo is served under the report it joined (a photo after a voice note joins that report; gate F, F4).
  const photoReportId = st.report?.photo?.report_id ?? st.report?.report_id
  const myPhotoUrl = st.report?.photo?.public && photoReportId
    ? `/api/issue/photo?room=${encodeURIComponent(room)}&id=${encodeURIComponent(photoReportId)}` : undefined

  // ---- The chapters ----
  const doBtn = (n: number, label = 'Do it for me') => (
    <button type="button" className={`btn primary s-do-btn${running === n ? ' running' : ''}`} onClick={() => void runChapter(n)} disabled={running !== null || setup === 'busy'}>
      <G name="spark" size={18} />{running === n ? 'Doing it for you…' : label}
    </button>
  )
  const noteLine = (n: number) => notes[n] && <p className={`s-note ${notes[n]!.tone}`} role={notes[n]!.tone === 'error' ? 'alert' : undefined}>{notes[n]!.text}</p>
  const wait = (h: string) => <div className={`s-panel-wait ${h}`} role="status"><p className="wait">Loading</p></div>

  return (
    <div className="story">
      <Rail at={current} done={done} locked={locked} onJump={go}
        menu={{ running: running !== null || setup === 'busy', onStartOver: () => void startOver(), onRunAll: () => void runAll(),
          onReset: () => void reset(), resetting, onRecorded: toggleRecorded, recorded: recordedRun() }} />

      <main className="s-main">
        {/* ---- 1 The problem (LAND). Start over and Do it all for me are on the presenter menu, on the mark (C6). ---- */}
        <Landing setup={setup} setupError={setupError} onStart={() => { unlockAudio(); go(2) }} />

        {/* ---- 2 Explore ---- */}
        <Chapter n={2} graphic={<ExploreGraphic />}
          actions={<button type="button" className="btn primary s-do-btn" onClick={() => startMission(onMission)}><G name="marker" size={18} />Start the mission</button>}
          panel={<ExplorePanel phone={phone} live={sceneOn} onMission={onMission} room={room} />} />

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
                  pins={mapPins} ourPin={ourPin} photoUrl={myPhotoUrl} mine={mine}
                  sheet={phone} open={chatOpen} onOpen={() => { mount(3); setChatOpen(true) }} onClose={() => setChatOpen(false)} />
              </Suspense></PanelBoundary>
            ) : wait('tall')
          } />

        {/* ---- 4 The city sees (SEES): the city's picture, sorted by category, from his own reports (R29) ---- */}
        <Chapter n={4} wide note={noteLine(4)} graphic={null}
          actions={doBtn(4)}
          panel={near.has(4) && setup !== 'busy' ? (
            <PanelBoundary name="sees"><Suspense fallback={wait('map')}>
              <SeesPanel room={room} user={user} mine={mine} pins={mapPins}
                onStandIn={(a) => { void sendStandIn(a) }} onNext={() => go(5)} onBack={() => go(3)} />
            </Suspense></PanelBoundary>
          ) : wait('map')} />

        {/* ---- 5 The city acts ---- */}
        <Chapter n={5} note={noteLine(5)}
          graphic={near.has(5) ? (
            <PanelBoundary name="city-tree"><Suspense fallback={<div className="s-panel-wait" style={{ minHeight: 300 }} role="status"><p className="wait">Loading</p></div>}>
              <CityGraphic room={room} ops={ops} />
            </Suspense></PanelBoundary>
          ) : <div className="s-panel-wait" style={{ minHeight: 300 }} role="status"><p className="wait">Loading</p></div>}
          actions={<>{doBtn(5)}{phone && <button type="button" className="btn ghost" onClick={() => setOpsOpen(true)}><Icon name="layers" size={17} />Talk to the chief</button>}</>}
          panel={near.has(5) ? (
            <PanelBoundary name="city"><Suspense fallback={wait('tall')}>
              <CityPanel room={room} gen={gen} onState={onOps} ops={ops} fixed={fixedMsg} sheet={phone} open={opsOpen} onClose={() => setOpsOpen(false)}
                ourPinId={ourPin?.id} mine={mine} arrived={arrived} />
            </Suspense></PanelBoundary>
          ) : wait('tall')} />

        {/* ---- 6 The city learns: one loop, stepped by hand, then the future page (B13; components/story/LearnPanel.tsx and loop/) ---- */}
        <section id="ch-6" data-ch="6" className="s-ch s-ch-6" aria-labelledby="ch-6-h">
          {(() => {
            const c6 = CHAPTERS[5]
            const num = <p className="s-num"><span>6</span>{c6.side ?? c6.name}</p>
            const head = <div className="s-copy">{num}<h2 id="ch-6-h">{c6.title}</h2><p className="s-line">{c6.line}</p><div className="s-actions">{doBtn(6)}</div>{noteLine(6)}</div>
            return near.has(6) ? (
              <PanelBoundary name="learn"><Suspense fallback={head}>
                <LearnPanel room={room} head={{ num, title: c6.title, line: c6.line }} actions={doBtn(6)} note={noteLine(6)}
                  forecast={fc} source={forecast?.source} error={fcError} reported={reported} fixed={closed}
                  onReport={() => go(3)} onApproved={onApproved} mine={mine} />
              </Suspense></PanelBoundary>
            ) : head
          })()}
        </section>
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
function Chapter({ n, graphic, actions, note, panel, after, wide }: { n: number; graphic: ReactNode; actions?: ReactNode; note?: ReactNode; panel: ReactNode; after?: ReactNode; wide?: boolean }) {
  const c = CHAPTERS[n - 1]
  return (
    <section id={`ch-${n}`} data-ch={n} className={`s-ch s-ch-${n}`} aria-labelledby={`ch-${n}-h`}>
      <div className={wide ? 's-grid wide' : 's-grid'}>
        <div className="s-copy">
          <p className="s-num"><span>{n}</span>{c.side ?? c.name}</p>
          <h2 id={`ch-${n}-h`}>{c.title}</h2>
          <p className="s-line">{c.line}</p>
          {actions && <div className="s-actions">{actions}</div>}
          {note}
          {graphic && <div className="s-graphic">{graphic}</div>}
        </div>
        <div className="s-live">{panel}</div>
      </div>
      {after}
    </section>
  )
}

