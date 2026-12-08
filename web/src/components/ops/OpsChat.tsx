// The City Ops chat as one embeddable component: /ops renders it (full screen on a phone, in the phone frame on a
// desktop) and the tour's chapter 4 embeds it. Phone first, like a group chat: the City Ops group (the chief and the
// department agents posting), a row of agent avatars where one tap opens that agent's chat with its crew (read view),
// hold-to-talk and text to the chief (POST /api/ops/turn), the chief's spoken replies and the unasked brief's voice,
// and a language switch. Polls GET /api/ops/state every 2 s while the tab is visible. lib/ops.ts falls back to a local
// simulation of the fixtures under plain vite or ?mock=1.
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react'
import type { AgentId, DecideResponse, ForecastResponse, Lang, OpsActResponse, OpsEvent, OpsMessage, OpsStateResponse, Proposal, Task } from '../../../shared/types'
import { TASK_FLOW } from '../../../shared/types'
import { getForecast, type Source } from '../../lib/api'
import { enqueue, stopAll, unlockAudio } from '../../lib/audio'
import { isReadOnlyRoom } from '../../lib/officials'
import { AGENTS, getOpsState, onOpsPush, openOps, opsAct, opsTurn, TASK_TONE, warmOps } from '../../lib/ops'
import { pollVisible } from '../../lib/poll'
import { Link, withRoom } from '../../lib/router'
import { fileNameFor, useRecorder } from '../../pages/ChatPage'
import { Icon, Mark } from '../bits'
import { Avatar, whoName } from './bits'
import { MessageList, type MsgCtx } from './OpsMessages'
import { CHIEF_SUGGESTIONS, OPS_SUGGESTIONS, tr, uiLang, type UiLang } from './strings'
import './opschat.css'

export interface OpsChatProps {
  room: string
  /** The official's language for the agents' lines and the brief ('hi' or 'en'). */
  lang?: Lang
  /** Post the unasked brief, plan and lessons when it opens (default true). */
  autoOpen?: boolean
  /** Every state it polls or receives, so the page can draw the tasks on its map. */
  onState?: (s: OpsStateResponse) => void
  /** The official tapped an agent's chat or a task's crew: the page may switch to that crew's view (the tour does). */
  onOpenCrew?: (agent: AgentId) => void
  /** Speak the chief's replies and the brief (default true). */
  voice?: boolean
  className?: string
  /** OPS-UI: extra buttons at the end of the header (the /ops page's Map button on a phone). */
  tools?: ReactNode
  /** OPS-UI: the language the official switched to (EN / हिंदी), for a page that wants to follow it. */
  onLang?: (lang: 'en' | 'hi') => void
  /** B9: the page points the phone at a chat (a flow running): the group or one agent's whole chat. `n` re-applies it. */
  focus?: { view: 'group' | AgentId; n: number }
  /** B12 (R32), the story only: the group is "Chief", the intelligence layer. Its unasked posts show only the brief,
   *  posted silent; a plan that waits shows as one line that opens its agent's chat, where Approve lives; the chips are
   *  the chief's two questions. /ops keeps the default 'ops'. */
  mode?: 'ops' | 'chief'
  /** B12 (R33): the chat on screen (the group or one agent's), for a page whose steps follow it. */
  onView?: (view: 'group' | AgentId) => void
}

type Local =
  | { t: 'pending'; id: string; at: string; via: 'voice' | 'text'; text: string; seconds?: number; url?: string; sent?: boolean }
  | { t: 'note'; id: string; at: string; text: string; tone: 'error' | 'info' }

const now = () => new Date().toISOString()
const rid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
function mergeById<T extends { id: string }>(cur: T[], next: T[] | undefined): T[] {
  if (!next?.length) return cur
  const by = new Map(cur.map((x) => [x.id, x]))
  for (const x of next) by.set(x.id, x)
  const order = cur.map((x) => x.id)
  for (const x of next) if (!order.includes(x.id)) order.push(x.id)
  return order.map((id) => by.get(id)!)
}
const errText = (e: unknown, fallback: string) => (e instanceof Error && e.message ? e.message : fallback)
/** The most advanced live task per agent, for the ring on its avatar. */
function liveTone(tasks: Task[], agent: AgentId): string | undefined {
  let best = -1
  for (const t of tasks) {
    if (t.agent !== agent && !t.with?.includes(agent)) continue
    const i = TASK_FLOW.indexOf(t.status)
    if (t.status !== 'proposed' && i > best) best = i
  }
  return best < 0 ? undefined : TASK_TONE[TASK_FLOW[best]]
}

export function OpsChat({ room, lang = 'en', autoOpen = true, onState, onOpenCrew, voice = true, className, tools, onLang, focus, mode = 'ops', onView }: OpsChatProps) {
  const chief = mode === 'chief'
  const readOnly = isReadOnlyRoom(room)
  const [ui, setUi] = useState<UiLang>(() => uiLang(lang))
  useEffect(() => setUi(uiLang(lang)), [lang])
  const [state, setState] = useState<OpsStateResponse | null>(null)
  const [source, setSource] = useState<Source>()
  const [streamed, setStreamed] = useState<OpsMessage[]>([])
  const [local, setLocal] = useState<Local[]>([])
  const [audio, setAudio] = useState<Record<string, string>>({})
  const [voiceUrls, setVoiceUrls] = useState<Record<string, string>>({})
  const [needTap, setNeedTap] = useState<string | null>(null)
  const [playing, setPlaying] = useState<string | null>(null)
  const [view, setView] = useState<'group' | AgentId>('group')
  const [seen, setSeen] = useState<Partial<Record<AgentId, number>> | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [working, setWorking] = useState<string | null>(null)
  const [acting, setActing] = useState<string | null>(null)
  const [speaker, setSpeaker] = useState(voice)
  useEffect(() => setSpeaker(voice), [voice])
  // B10: wake the chief's function and learn whether his filler may start at the tap (no paid call).
  useEffect(() => { if (!readOnly) warmOps() }, [readOnly])
  const [tick, setTick] = useState(0)

  const busyRef = useRef(false)
  const listRef = useRef<HTMLDivElement>(null)
  const downAt = useRef<number | null>(null)
  const pendingRef = useRef<{ id: string; url?: string } | null>(null)
  const refresh = useRef<() => Promise<void>>(async () => {})
  const uiRef = useRef(ui)
  uiRef.current = ui
  const speakerRef = useRef(speaker)
  speakerRef.current = speaker
  const cb = useRef({ onState, onOpenCrew, onLang, onView })
  cb.current = { onState, onOpenCrew, onLang, onView }

  const addNote = useCallback((t: string, tone: 'error' | 'info' = 'error') => setLocal((cur) => [...cur, { t: 'note', id: rid('note'), at: now(), text: t, tone }]), [])

  const play = useCallback((id: string, src: string) => {
    unlockAudio()
    stopAll()
    setNeedTap((n) => (n === id ? null : n))
    enqueue(src, { onStart: () => setPlaying(id), onEnd: () => setPlaying((p) => (p === id ? null : p)) })
  }, [])

  /** A spoken reply arrived: play it now, unless the page has had no tap yet (the browser would refuse). */
  const gotAudio = useCallback((id: string, url: string) => {
    setAudio((a) => ({ ...a, [id]: url }))
    if (!speakerRef.current) return
    const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation
    if (ua && !ua.hasBeenActive) { setNeedTap(id); return }
    enqueue(url, { onStart: () => setPlaying(id), onEnd: () => setPlaying((p) => (p === id ? null : p)) })
  }, [])

  const applyAct = useCallback((r: OpsActResponse) => {
    setState((s) => (s ? { ...s, tasks: mergeById(s.tasks, r.tasks), proposals: mergeById(s.proposals, r.proposals) } : s))
    if (r.messages?.length) setStreamed((cur) => [...cur, ...r.messages.filter((m) => !cur.some((x) => x.id === m.id))])
  }, [])

  const onEvent = useCallback((e: OpsEvent) => {
    switch (e.type) {
      case 'heard':
        setLocal((cur) => cur.map((x) => (x.t === 'pending' ? { ...x, text: e.text } : x)))
        setWorking(tr(uiRef.current, 'thinking'))
        break
      case 'message': {
        const m = e.message
        if (m.from === 'official') {
          const p = pendingRef.current
          if (p?.url) setVoiceUrls((v) => ({ ...v, [m.id]: p.url! }))
          setLocal((cur) => cur.filter((x) => x.t !== 'pending'))
          pendingRef.current = null
        }
        setStreamed((cur) => (cur.some((x) => x.id === m.id) ? cur : [...cur, m]))
        if (m.audio_url) gotAudio(m.id, m.audio_url)
        break
      }
      case 'audio':
        gotAudio(e.message_id, e.audio_url)
        break
      case 'tasks':
        setState((s) => (s ? { ...s, tasks: mergeById(s.tasks, e.tasks), proposals: mergeById(s.proposals, e.proposals) } : s))
        break
      case 'error':
        addNote(e.message)
        break
    }
  }, [addNote, gotAudio])

  // The state, every 2 s while the tab is visible; and the unasked brief, once, when it opens.
  useEffect(() => {
    let alive = true
    setState(null); setStreamed([]); setLocal([]); setAudio({}); setView('group'); setSeen(null); setNeedTap(null)
    let last = ''
    const pull = async () => {
      const r = await getOpsState(room)
      if (!alive) return
      setSource(r.source)
      // Only a changed state re-renders (the poll runs every 2 s).
      const sig = JSON.stringify(r.data)
      if (sig === last) return
      last = sig
      setState(r.data)
    }
    refresh.current = () => pull().catch(() => {})
    const stop = pollVisible(pull, 2000)
    if (autoOpen && !readOnly) {
      setWorking(tr(uiRef.current, 'opening'))
      void openOps(room, uiRef.current, chief ? false : speakerRef.current, (e) => { if (alive) onEvent(e) })
        .catch(() => { /* the poll still shows what is there */ })
        .finally(() => { if (alive) { setWorking((w) => (w === tr(uiRef.current, 'opening') ? null : w)); void refresh.current() } })
    }
    return () => { alive = false; stop(); stopAll() }
  }, [room, autoOpen, readOnly, onEvent, chief])

  // B9: a flow's messages and tasks arrive here as they stream (lib/ops.ts pushOps), before the next poll.
  useEffect(() => onOpsPush((p) => {
    if (p.room !== room) return
    if (p.messages?.length) setStreamed((cur) => [...cur, ...p.messages!.filter((m) => !cur.some((x) => x.id === m.id))])
    if (p.tasks || p.proposals) setState((s) => (s ? { ...s, tasks: mergeById(s.tasks, p.tasks), proposals: mergeById(s.proposals, p.proposals) } : s))
  }), [room])
  // B9: the page points the phone at a chat (the agent a running flow has just dispatched).
  const focusN = focus?.n
  useEffect(() => {
    if (focus && focusN) setView(focus.view)
  }, [focusN]) // eslint-disable-line react-hooks/exhaustive-deps

  // Hand every state to the page; drop streamed messages once the server has them; count what the crew chats held.
  useEffect(() => {
    if (!state) return
    cb.current.onState?.(state)
    const ids = new Set<string>()
    state.group.forEach((m) => ids.add(m.id))
    Object.values(state.chats).forEach((list) => list?.forEach((m) => ids.add(m.id)))
    setStreamed((cur) => (cur.some((m) => ids.has(m.id)) ? cur.filter((m) => !ids.has(m.id)) : cur))
    setSeen((s) => s ?? Object.fromEntries(AGENTS.map((a) => [a.id, state.chats[a.id]?.length ?? 0])))
  }, [state])

  useEffect(() => {
    if (view === 'group' || !state) return
    const n = state.chats[view]?.length ?? 0
    setSeen((s) => (s && s[view] === n ? s : { ...(s ?? {}), [view]: n }))
  }, [view, state])

  const tasks = useMemo(() => new Map((state?.tasks ?? []).map((t) => [t.id, t])), [state])
  const proposals = useMemo(() => new Map((state?.proposals ?? []).map((p) => [p.id, p])), [state])

  // An agent's whole chat (B9): its chat with its crew, and its own lines in City Ops (its proposals, "on it", "verified")
  // with the official's approvals and the chief's flags on its tasks, in time order.
  const messages = useMemo<OpsMessage[]>(() => {
    if (view === 'group') {
      const base = state?.group ?? []
      const ids = new Set(base.map((m) => m.id))
      const all = [...base, ...streamed.filter((m) => m.channel === 'group' && !ids.has(m.id))]
      // The chief's chat (R32): of the unasked posts only the brief; no plan, lessons or tonight's risk.
      if (!chief) return all
      const kept = all.filter((m) => m.part !== 'plan' && m.part !== 'lessons' && m.part !== 'risk')
      // A card proposed before he arrived (his verified pin's Sanitation card) reads after the brief, not above it.
      const brief = kept.findIndex((m) => m.part === 'brief')
      if (brief < 0) return kept
      const early = kept.slice(0, brief).filter((m) => m.type === 'proposal')
      return early.length ? [...kept.slice(0, brief).filter((m) => m.type !== 'proposal'), kept[brief], ...early, ...kept.slice(brief + 1)] : kept
    }
    const mineTask = (id?: string) => {
      const t = id ? tasks.get(id) : undefined
      return Boolean(t && (t.agent === view || t.with?.includes(view)))
    }
    // The chief's chat sends a plan that waits to its agent's chat: a proposal the chief wrote shows there too.
    const mineProp = (m: OpsMessage) => {
      if (!chief || m.type !== 'proposal' || m.part === 'plan' || m.part === 'risk' || !m.proposal_id) return false
      const p = proposals.get(m.proposal_id)
      return Boolean(p && p.source !== 'plan' && p.source !== 'model' && p.task_ids.some((id) => mineTask(id)))
    }
    const all = [...(state?.chats[view] ?? []), ...(state?.group ?? []), ...streamed]
    const seen = new Set<string>()
    return all
      .filter((m) => (m.channel === view || (m.channel === 'group' && m.from !== 'official' && (m.from === view || mineTask(m.task_id) || mineProp(m)))))
      .filter((m) => (seen.has(m.id) ? false : (seen.add(m.id), true)))
      .sort((a, b) => a.at.localeCompare(b.at))
  }, [state, streamed, view, tasks, proposals, chief])

  // B8 MODEL: the "Tonight's risk" post's cards come from the forecast; it is read once the post is there and again when
  // the room's tasks change (an Approve here or anywhere else).
  const [forecast, setForecast] = useState<ForecastResponse | null>(null)
  const hasRisk = (state?.group ?? []).some((m) => m.part === 'risk' && !!m.decision_ids?.length) || streamed.some((m) => m.part === 'risk' && !!m.decision_ids?.length)
  const taskCount = state?.tasks.length ?? 0
  useEffect(() => {
    if (!hasRisk) return
    let live = true
    getForecast(room).then((r) => { if (live) setForecast(r.data) }, () => {})
    return () => { live = false }
  }, [hasRisk, room, taskCount])
  const onDecided = useCallback((r: DecideResponse) => {
    applyAct({ messages: r.messages, tasks: r.tasks, proposals: r.proposals })
    setForecast((f) => (f ? { ...f, decisions: f.decisions.map((d) => (d.id === r.decision.id ? r.decision : d)) } : f))
    void refresh.current()
  }, [applyAct])

  const officialSpoke = messages.some((m) => m.from === 'official') || local.some((x) => x.t === 'pending')
  const planWaiting = (state?.proposals ?? []).some((p) => p.status !== 'dispatched')

  useEffect(() => { cb.current.onView?.(view) }, [view])

  // Keep the newest line in view; jump (no glide) when switching chats.
  const lastView = useRef(view)
  useEffect(() => {
    const el = listRef.current
    if (!el) return
    const jump = lastView.current !== view
    lastView.current = view
    el.scrollTo({ top: el.scrollHeight, behavior: jump ? 'auto' : 'smooth' })
  }, [messages.length, local.length, working, view])

  // ---- Talking to the chief ----

  const runTurn = useCallback(async (input: { via: 'voice' | 'text'; text?: string; audio?: Blob; audioName?: string; seconds?: number }) => {
    if (busyRef.current || readOnly) return
    busyRef.current = true
    setBusy(true)
    stopAll()
    unlockAudio()
    setNeedTap(null)
    setView('group')
    const id = rid('local')
    const url = input.audio ? URL.createObjectURL(input.audio) : undefined
    pendingRef.current = { id, url }
    setLocal((cur) => [...cur.filter((x) => x.t !== 'pending'), { t: 'pending', id, at: now(), via: input.via, text: input.via === 'text' ? input.text ?? '' : '', seconds: input.seconds, url }])
    setWorking(tr(uiRef.current, input.via === 'voice' ? 'listening' : 'thinking'))
    try {
      await opsTurn({
        room, text: input.text, audio: input.audio, audioName: input.audioName, lang: uiRef.current,
        voice: input.via === 'voice' || speakerRef.current,
      }, (e) => onEvent(e))
    } catch (e) {
      addNote(errText(e, 'City Ops could not be reached.'))
    }
    // If the server never echoed the official's words, keep them on screen as sent.
    setLocal((cur) => cur.map((x) => (x.t === 'pending' ? { ...x, sent: true } : x)))
    pendingRef.current = null
    setWorking(null)
    busyRef.current = false
    setBusy(false)
    void refresh.current()
  }, [addNote, onEvent, readOnly, room])

  const approve = useCallback(async (p: Proposal) => {
    if (readOnly) return
    setActing(p.id)
    unlockAudio()
    try {
      if (p.status === 'proposed') applyAct((await opsAct({ room, action: 'approve', proposal_id: p.id, lang: uiRef.current })).data)
      applyAct((await opsAct({ room, action: 'dispatch', proposal_id: p.id, lang: uiRef.current })).data)
    } catch (e) {
      addNote(errText(e, 'The approval did not go through.'))
    }
    setActing(null)
    void refresh.current()
  }, [addNote, applyAct, readOnly, room])

  const edit = useCallback(async (t: Task, size: number) => {
    if (readOnly) return
    setActing(t.proposal_id ?? t.id)
    try {
      applyAct((await opsAct({ room, action: 'edit', task_id: t.id, proposal_id: t.proposal_id, crew_size: size, lang: uiRef.current })).data)
    } catch (e) {
      addNote(errText(e, 'The change did not go through.'))
    }
    setActing(null)
    void refresh.current()
  }, [addNote, applyAct, readOnly, room])

  const openAgent = useCallback((a: AgentId) => {
    setView(a)
    cb.current.onOpenCrew?.(a)
  }, [])

  const recorder = useRecorder(
    (blob, seconds, mime) => void runTurn({ via: 'voice', audio: blob, audioName: fileNameFor(mime), seconds }),
    (msg) => addNote(msg, 'info'),
  )
  useEffect(() => {
    if (!recorder.state) return
    const t = setInterval(() => setTick((n) => n + 1), 500)
    return () => clearInterval(t)
  }, [recorder.state])
  void tick
  const rec = recorder.state
  const recSecs = rec ? (Date.now() - rec.startedAt) / 1000 : 0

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

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    const t = text.trim()
    if (!t || busyRef.current) return
    setText('')
    void runTurn({ via: 'text', text: t })
  }

  const switchLang = (l: UiLang) => {
    setUi(l)
    cb.current.onLang?.(l)
  }
  const toggleSpeaker = () => {
    const on = !speaker
    setSpeaker(on)
    if (!on) stopAll()
    else unlockAudio()
  }

  const ctx: MsgCtx = {
    lang: ui, tasks, proposals, readOnly, audio, voiceUrls, playing, needTap, onPlay: play, acting,
    onApprove: (p) => void approve(p), onEdit: edit, onCrew: openAgent, view, forecast, room, onDecided, chief,
  }
  // The chief's chips (R32): each until it is asked, never while a turn runs.
  const asked = new Set([...messages.filter((m) => m.from === 'official').map((m) => m.text.trim()), ...local.filter((x) => x.t === 'pending').map((x) => (x.t === 'pending' ? x.text.trim() : ''))])
  const chips = chief ? CHIEF_SUGGESTIONS[ui].filter((s) => !asked.has(s.text)) : OPS_SUGGESTIONS[ui].filter((s) => !s.plan || planWaiting)
  const showChips = chief ? !busy && !rec && Boolean(state) && chips.length > 0 : !officialSpoke && !busy && !rec && Boolean(state)

  const agent = view === 'group' ? null : AGENTS.find((a) => a.id === view) ?? null
  const crewHref = agent ? withRoom('/crew', room, { team: agent.id }) : ''

  return (
    <section className={`chat oc${chief ? ' oc-chief' : ''}${className ? ` ${className}` : ''}`} aria-label={chief ? 'Chief' : 'City Ops'}>
      <header className="chat-head oc-head">
        {agent ? (
          <>
            <button type="button" className="icon-btn oc-back" onClick={() => setView('group')} aria-label={tr(ui, chief ? 'backChief' : 'back')} title={tr(ui, chief ? 'backChief' : 'back')}>
              <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <Avatar who={agent.id} size={38} />
            <div className="ch-title">
              <b>{whoName(agent.id, ui)}</b>
              <span>{ui === 'hi' ? 'दल' : 'Crew'}: {agent.crew.map((c) => c.name.replace(/\s*\(simulated\)\s*$/i, '')).join(', ')} · simulated</span>
            </div>
          </>
        ) : (
          <>
            {chief ? <Avatar who="chief" size={38} /> : <Mark size={38} />}
            <div className="ch-title">
              <b>{tr(ui, chief ? 'chief' : 'cityOps')}</b>
              <span>{working ? `${working}…` : tr(ui, chief ? 'chiefSub' : 'groupSub', { n: AGENTS.length })}</span>
            </div>
          </>
        )}
        <div className="ch-tools">
          <div className="oc-lang" role="group" aria-label={tr(ui, 'langSwitch')}>
            <button type="button" aria-pressed={ui === 'en'} onClick={() => switchLang('en')} lang="en">EN</button>
            <button type="button" aria-pressed={ui === 'hi'} onClick={() => switchLang('hi')} lang="hi">हिंदी</button>
          </div>
          <button type="button" className="icon-btn" aria-pressed={speaker} onClick={toggleSpeaker}
            aria-label={speaker ? tr(ui, 'voiceOn') : tr(ui, 'voiceOff')} title={speaker ? tr(ui, 'voiceOn') : tr(ui, 'voiceOff')}>
            <Icon name={speaker ? 'speaker' : 'mute'} />
          </button>
          {tools}
        </div>
      </header>

      <nav className="oc-agents" aria-label={tr(ui, 'agents')} onWheel={(e) => {
        // A mouse wheel scrolls the row sideways on a desktop (a trackpad already does).
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY
      }}>
        <button type="button" className={`oc-ag${view === 'group' ? ' on' : ''}`} aria-current={view === 'group' ? 'page' : undefined} onClick={() => setView('group')}>
          {chief ? <Avatar who="chief" size={52} /> : <Mark size={52} />}
          <span>{tr(ui, chief ? 'chief' : 'cityOps')}</span>
        </button>
        {AGENTS.map((a) => {
          const n = state?.chats[a.id]?.length ?? 0
          const unread = view !== a.id && seen !== null && n > (seen[a.id] ?? 0)
          const ring = state ? liveTone(state.tasks, a.id) : undefined
          return (
            <button key={a.id} type="button" className={`oc-ag${view === a.id ? ' on' : ''}${a.featured ? '' : ' minor'}`}
              aria-current={view === a.id ? 'page' : undefined} onClick={() => openAgent(a.id)}
              aria-label={`${whoName(a.id, ui)}${unread ? ', new messages' : ''}`} style={{ '--a': a.color } as CSSProperties}>
              <span className="oc-ag-av">
                <Avatar who={a.id} size={52} ring={ring} />
                {unread && <i className="oc-unread" aria-hidden="true" />}
              </span>
              <span lang={ui === 'hi' ? 'hi' : undefined}>{whoName(a.id, ui)}</span>
            </button>
          )
        })}
      </nav>

      <div className="chat-list oc-list" ref={listRef} aria-live="polite">
        <div className="day">{tr(ui, 'today')}</div>
        {source === 'fixture' && <div className="note info oc-sample">{tr(ui, 'sample')}</div>}
        {!state && <p className="oc-loading wait">{tr(ui, 'opening')}</p>}
        {agent && state && messages.length === 0 && <div className="note info">{tr(ui, 'noCrewYet')}</div>}
        <MessageList messages={messages} ctx={ctx} />
        {view === 'group' && local.map((x) => (x.t === 'note' ? (
          <div key={x.id} className={`note ${x.tone}`} role={x.tone === 'error' ? 'alert' : undefined}>{x.text}</div>
        ) : (
          <div key={x.id} className="row oc-row mine">
            <div className="bubble citizen oc-bubble">
              {x.via === 'voice' && (
                <div className="voice-note">
                  {x.url ? (
                    <button type="button" className="vn-play" onClick={() => play(x.id, x.url!)} aria-label={tr(ui, 'play')}><Icon name="play" size={16} /></button>
                  ) : <span className="vn-play idle"><Icon name="mic" size={16} /></span>}
                  <span className={playing === x.id ? 'vn-wave on' : 'vn-wave'} aria-hidden="true">
                    {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ height: `${30 + ((i * 37) % 70)}%` }} />)}
                  </span>
                  {x.seconds !== undefined && <span className="vn-len">{clock(x.seconds)}</span>}
                </div>
              )}
              {x.via === 'voice' && !x.text && !x.sent && <p className="heard pending">{tr(ui, 'turning')}</p>}
              {x.text && <p className={x.via === 'voice' ? 'heard' : undefined}>{x.text}</p>}
              <time>{new Date(x.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
            </div>
          </div>
        )))}
        {view === 'group' && working && busy && (
          <div className="row oc-row theirs first">
            <span className="oc-avslot"><Avatar who="chief" size={30} /></span>
            <div className="bubble saathi typing" aria-label={working}>
              <span className="dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="typing-label">{working}</span>
            </div>
          </div>
        )}
      </div>

      {readOnly ? (
        <div className="oc-foot ro">
          <p>{tr(ui, 'roNote')}</p>
          <Link className="link" href={withRoom('/ops', 'demo')}>{tr(ui, 'roLink')}</Link>
        </div>
      ) : agent ? (
        <div className="oc-foot">
          <p>{tr(ui, 'readOnlyCrew')}</p>
          {onOpenCrew ? (
            <button type="button" className="btn ghost oc-crewbtn" onClick={() => onOpenCrew(agent.id)}>{tr(ui, 'openCrew')}</button>
          ) : (
            <a className="btn ghost oc-crewbtn" href={crewHref} target="_blank" rel="noopener">{tr(ui, 'openCrew')}<Icon name="arrowOut" size={16} /></a>
          )}
        </div>
      ) : (
        <>
          {showChips && (
            <div className="suggest oc-suggest" role="group" aria-label={tr(ui, 'tryHead')}>
              <p className="sg-head" aria-hidden="true">{tr(ui, 'tryHead')}</p>
              {chips.map((s) => (
                <button key={s.text} type="button" className="sg" lang={s.lang === 'hi' ? 'hi' : undefined}
                  onClick={() => void runTurn({ via: 'text', text: s.text })}>
                  <span>{s.text}</span>
                </button>
              ))}
            </div>
          )}
          <form className={rec ? 'composer oc-composer recording' : 'composer oc-composer'} onSubmit={submit}>
            {rec ? (
              <>
                <button type="button" className="icon-btn cancel" onClick={recorder.cancel} aria-label={tr(ui, 'cancelRec')}><Icon name="x" /></button>
                <div className="rec-line" role="status">
                  <span className="rec-dot" aria-hidden="true" />
                  <span className="rec-time">{clock(recSecs)}</span>
                  <span className="rec-hint">{rec.mode === 'hold' ? tr(ui, 'releaseToSend') : tr(ui, 'tapToSend')}</span>
                </div>
              </>
            ) : (
              <div className="field">
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder={tr(ui, 'message')} aria-label={tr(ui, 'message')}
                  enterKeyHint="send" autoComplete="off" maxLength={600} />
              </div>
            )}
            <div className="talk">
              {text.trim() && !rec ? (
                <button type="submit" className="round-btn" disabled={busy} aria-label={tr(ui, 'send')}><Icon name="plane" size={22} /></button>
              ) : (
                <button type="button" className={rec ? 'round-btn mic live' : 'round-btn mic'} disabled={busy && !rec}
                  aria-label={rec ? tr(ui, 'sendVoice') : tr(ui, 'micLabel')}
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
              <span className="talk-label" aria-hidden="true">{rec ? tr(ui, 'recording') : text.trim() ? tr(ui, 'send') : tr(ui, 'holdToTalk')}</span>
            </div>
          </form>
        </>
      )}
    </section>
  )
}
