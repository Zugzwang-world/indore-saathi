// The crew's chat with its department agent (B7, docs/briefs/B7-city-ops-agents.md, "The crew"). /crew renders it in a
// phone frame and the tour's chapter 4 embeds it. It polls `chats[agent]` from /api/ops/state every 2 s. The task card
// arrives with the place, the crew size, the status and a small map pin; the crew replies by voice or text ('say'),
// taps "On the way" ('ack'), and sends "Done" with a photo (an upload, resized in the browser to 1280 px JPEG at most
// 1.5 MB, or one of the two sample photos, each labelled "sample photo"). The AI photo check's verdict and reason show
// under the photo. Crew names are simulated, and it says so. English or Hindi, switched in the header.
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent as RPointerEvent } from 'react'
import '../../pages/chat.css'
import './crew-chat.css'
import type { AgentId, Lang, OpsMessage, OpsStateResponse, Task } from '../../../shared/types'
import { AGENT_BY_ID, crewTurn, getOpsState, SAMPLE_PHOTOS, type CrewInput, type Sample } from '../../lib/ops'
import type { Source } from '../../lib/api'
import { resizePhoto } from '../../lib/officials'
import { pollVisible } from '../../lib/poll'
import { KIND_NAME, kindVar } from '../../lib/look'
import { fileNameFor, useRecorder } from '../../pages/ChatPage'
import { Icon, SourceNote } from '../bits'
import { RoomMap, type MapMark } from '../officials/RoomMap'

export interface CrewChatProps {
  room: string
  agent: AgentId
  /** The language it opens in; the header switches English and Hindi. */
  lang?: Lang
  /** Every state it polls, so a page (the tour) can follow the task. */
  onState?: (s: OpsStateResponse) => void
  className?: string
  /** The tour: which sample photo to point at next ("Try this one"). */
  suggest?: Sample
}

type UiLang = 'en' | 'hi'
const ACTIVE: Task['status'][] = ['dispatched', 'acknowledged', 'done']

const STATUS: Record<UiLang, Record<Task['status'], string>> = {
  en: { proposed: 'Proposed', approved: 'Approved', dispatched: 'Dispatched', acknowledged: 'On the way', done: 'Done, checking the photo', verified: 'Verified', closed: 'Verified and closed' },
  hi: { proposed: 'प्रस्तावित', approved: 'मंज़ूर', dispatched: 'भेजा गया', acknowledged: 'रास्ते में', done: 'पूरा, फ़ोटो की जाँच', verified: 'जाँचा गया', closed: 'जाँचा गया और बंद' },
}
const TONE: Record<Task['status'], string> = {
  proposed: 'muted', approved: 'muted', dispatched: 'accent', acknowledged: 'water', done: 'accent', verified: 'ok', closed: 'ok',
}

const S = {
  en: {
    crewChat: 'Crew chat', simulated: 'simulated', namesNote: 'Crew names are simulated.',
    empty: (a: string) => `No task yet. When City Ops dispatches a task to ${a}, it arrives here with its place.`,
    newTask: 'New task', from: (t: string) => `from ${t}`, setBy: (n: number) => `set by the official, counted ${n}`,
    onWay: 'On the way', done: 'Done, with a photo', sheetTitle: 'Send Done with a photo',
    sheetHelp: 'An AI checks the photo before the pin closes and citizens are told it is fixed.',
    upload: 'Take or choose a photo', cleared: 'Bins cleared', overflowing: 'Still overflowing', sample: 'sample photo',
    tryThis: 'Try this one', cancel: 'Cancel', checking: 'Checking the photo', sending: 'Sending', hearing: 'Turning your voice into words',
    fixed: 'Verified', not_fixed: 'Not accepted', unsure: 'Could not tell', reply: (a: string) => `Reply to ${a}`,
    hold: 'Hold to talk', send: 'Send', recording: 'Recording', release: 'Release to send', tapSend: 'Tap the mic to send',
    closed: 'Done and verified. Citizens are told it is fixed.', voiceNote: 'Voice note', today: 'Today',
    failed: (e: string) => `That did not go through: ${e} Try again.`, photoErr: 'That photo could not be read. Try another one.',
    map: (p: string) => `Map: the task at ${p}`, langLabel: 'Language', status: 'Task status',
  },
  hi: {
    crewChat: 'क्रू चैट', simulated: 'सिम्युलेटेड', namesNote: 'क्रू के नाम सिम्युलेटेड हैं।',
    empty: (a: string) => `अभी कोई काम नहीं। City Ops से ${a} को काम मिलते ही यहाँ जगह के साथ दिखेगा।`,
    newTask: 'नया काम', from: (t: string) => `${t} से`, setBy: (n: number) => `अधिकारी ने तय किया, गिनती ${n}`,
    onWay: 'रास्ते में हूँ', done: 'काम पूरा, फ़ोटो के साथ', sheetTitle: 'फ़ोटो के साथ काम पूरा भेजें',
    sheetHelp: 'पिन बंद होने और नागरिकों को बताने से पहले AI फ़ोटो जाँचता है।',
    upload: 'फ़ोटो लें या चुनें', cleared: 'डस्टबिन साफ़', overflowing: 'अभी भी भरे हुए', sample: 'नमूना फ़ोटो',
    tryThis: 'इसे आज़माएँ', cancel: 'रद्द करें', checking: 'फ़ोटो जाँची जा रही है', sending: 'भेजा जा रहा है', hearing: 'आपकी आवाज़ को शब्दों में बदला जा रहा है',
    fixed: 'जाँच में सही', not_fixed: 'स्वीकार नहीं', unsure: 'पक्का नहीं', reply: (a: string) => `${a} को जवाब दें`,
    hold: 'दबाकर बोलें', send: 'भेजें', recording: 'रिकॉर्डिंग', release: 'छोड़ें तो जाएगा', tapSend: 'भेजने के लिए माइक दबाएँ',
    closed: 'काम पूरा और जाँचा गया। नागरिकों को बता दिया गया है।', voiceNote: 'वॉइस नोट', today: 'आज',
    failed: (e: string) => `यह नहीं गया: ${e} फिर कोशिश करें।`, photoErr: 'यह फ़ोटो पढ़ी नहीं जा सकी। दूसरी आज़माएँ।',
    map: (p: string) => `नक्शा: ${p} पर काम`, langLabel: 'भाषा', status: 'काम की स्थिति',
  },
}

const isoNow = () => new Date().toISOString()
const localId = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const hhmm = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
const plainName = (n: string) => n.replace(/\s*\(simulated\)\s*$/i, '')
const SAMPLE_URLS = new Set<string>(Object.values(SAMPLE_PHOTOS))

/** A local line shown before the server's copy arrives (a voice note in fixture mode, a photo on its way). */
interface Pending { id: string; at: string; kind: 'say' | 'voice' | 'photo'; text?: string; photo?: string; sample?: boolean; seconds?: number }

/** The agent's icon: an SVG path in a 16x16 box, stroked like the kinds' glyphs. */
export function AgentGlyph({ agent, size = 16 }: { agent: AgentId; size?: number }) {
  const a = AGENT_BY_ID.get(agent)
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={a?.icon ?? 'M8 2v12M2 8h12'} />
    </svg>
  )
}

/** A photo that may not be there yet (a sample before the Data lane's files land): a labelled stand-in instead of a broken image. */
function Photo({ src, alt, label }: { src?: string; alt: string; label?: string }) {
  const [broken, setBroken] = useState(false)
  useEffect(() => setBroken(false), [src])
  return (
    <span className="cc-photo">
      {src && !broken ? <img src={src} alt={alt} loading="lazy" onError={() => setBroken(true)} /> : <span className="cc-photo-missing" role="img" aria-label={alt}><Icon name="file" size={22} /></span>}
      {label && <span className="cc-photo-tag">{label}</span>}
    </span>
  )
}

export function CrewChat({ room, agent, lang = 'en', onState, className, suggest }: CrewChatProps) {
  const [ui, setUi] = useState<UiLang>(lang === 'hi' ? 'hi' : 'en')
  const t = S[ui]
  const cfg = AGENT_BY_ID.get(agent)
  const name = cfg ? (ui === 'hi' ? cfg.name_hi : cfg.name_en) : agent
  const crewName = plainName(cfg?.crew[0]?.name ?? 'Crew')
  const [state, setState] = useState<OpsStateResponse | null>(null)
  const [source, setSource] = useState<Source>()
  const [extra, setExtra] = useState<OpsMessage[]>([])
  const [pending, setPending] = useState<Pending[]>([])
  const [busy, setBusy] = useState<null | 'say' | 'ack' | 'done'>(null)
  const [note, setNote] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [sheet, setSheet] = useState(false)
  const [tick, setTick] = useState(0)
  const busyRef = useRef(false)
  const listRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const downAt = useRef<number | null>(null)
  /** Crew photo messages this browser sent as a sample, so they keep their "sample photo" label. */
  const samples = useRef(new Set<string>())
  const cb = useRef({ onState })
  cb.current = { onState }

  const refresh = useCallback(async () => {
    const r = await getOpsState(room)
    setState(r.data)
    setSource(r.source)
    cb.current.onState?.(r.data)
  }, [room])

  useEffect(() => {
    setState(null)
    setExtra([])
    setPending([])
    return pollVisible(refresh, 2000)
  }, [refresh, agent])

  // The thread: the polled chat, the replies a turn returned before the next poll, and lines still on their way.
  const thread = useMemo(() => {
    const polled = state?.chats[agent] ?? []
    const have = new Set(polled.map((m) => m.id))
    return [...polled, ...extra.filter((m) => m.channel === agent && !have.has(m.id))].sort((a, b) => a.at.localeCompare(b.at))
  }, [state, extra, agent])

  const tasks = useMemo(() => (state?.tasks ?? []).filter((x) => x.agent === agent || x.with?.includes(agent)), [state, agent])
  const taskById = useMemo(() => new Map(tasks.map((x) => [x.id, x])), [tasks])
  // The task the crew is working on: the newest dispatched, acknowledged or done one; else the newest closed one.
  const active = useMemo(() => {
    const mine = tasks.filter((x) => x.agent === agent && x.status !== 'proposed' && x.status !== 'approved')
    const newest = (xs: Task[]) => [...xs].sort((a, b) => (b.dispatched_at ?? b.created_at).localeCompare(a.dispatched_at ?? a.created_at))[0]
    return newest(mine.filter((x) => ACTIVE.includes(x.status))) ?? newest(mine)
  }, [tasks, agent])
  // Only the newest card of each task draws its map.
  const mapFor = useMemo(() => {
    const last = new Map<string, string>()
    for (const m of thread) if (m.type === 'task' && m.task_id) last.set(m.task_id, m.id)
    return new Set(last.values())
  }, [thread])

  // Keep the newest line in view.
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [thread.length, pending.length, busy, note])

  const run = useCallback(async (input: Omit<CrewInput, 'room' | 'agent' | 'lang'>, local?: Pending) => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(input.action)
    setNote(null)
    if (local) setPending((p) => [...p, local])
    try {
      const { data } = await crewTurn({ room, agent, lang: ui, task_id: active?.id, ...input })
      const crewSaid = data.messages.some((m) => m.from === 'crew')
      if (input.sample) for (const m of data.messages) if (m.type === 'photo') samples.current.add(m.id)
      setExtra((x) => [...x, ...data.messages])
      // A voice note the server did not post back (fixture mode) stays as the crew's own line.
      if (local && !crewSaid && local.kind === 'voice') {
        setExtra((x) => [...x, { id: local.id, at: local.at, channel: agent, from: 'crew', type: 'voice', text: data.heard ?? '', crew_name: crewName }])
      }
      if (data.task) setState((s) => (s ? { ...s, tasks: s.tasks.map((x) => (x.id === data.task!.id ? data.task! : x)) } : s))
      void refresh().catch(() => {})
    } catch (e) {
      setNote(t.failed(e instanceof Error ? e.message : String(e)))
    } finally {
      if (local) setPending((p) => p.filter((x) => x.id !== local.id))
      busyRef.current = false
      setBusy(null)
    }
  }, [room, agent, ui, active, crewName, refresh, t])

  const say = (e?: FormEvent) => {
    e?.preventDefault()
    const said = text.trim()
    if (!said || busyRef.current) return
    setText('')
    void run({ action: 'say', text: said }, { id: localId('say'), at: isoNow(), kind: 'say', text: said })
  }

  const recorder = useRecorder(
    (blob, seconds, mime) => void run({ action: 'say', audio: blob, audioName: fileNameFor(mime) }, { id: localId('voice'), at: isoNow(), kind: 'voice', seconds }),
    (msg) => setNote(msg),
  )
  useEffect(() => {
    if (!recorder.state) return
    const i = setInterval(() => setTick((n) => n + 1), 500)
    return () => clearInterval(i)
  }, [recorder.state])
  void tick

  const micDown = (e: RPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || busyRef.current) return
    e.preventDefault()
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* not capturable */ }
    downAt.current = performance.now()
    recorder.press()
  }
  const micUp = () => {
    if (downAt.current === null) return
    const held = performance.now() - downAt.current
    downAt.current = null
    recorder.release(held)
  }

  const sendSample = (s: Sample) => {
    setSheet(false)
    void run({ action: 'done', sample: s }, { id: localId('photo'), at: isoNow(), kind: 'photo', photo: SAMPLE_PHOTOS[s], sample: true })
  }
  const sendFile = async (f: File | undefined) => {
    setSheet(false)
    if (!f) return
    try {
      const { dataUrl } = await resizePhoto(f)
      const blob = await (await fetch(dataUrl)).blob()
      void run({ action: 'done', photo: blob }, { id: localId('photo'), at: isoNow(), kind: 'photo', photo: dataUrl })
    } catch (e) {
      setNote(e instanceof Error ? e.message : t.photoErr)
    }
  }

  const rec = recorder.state
  const recSecs = rec ? (Date.now() - rec.startedAt) / 1000 : 0
  const canAct = Boolean(active && (active.status === 'dispatched' || active.status === 'acknowledged'))
  const style = { ['--agent' as string]: cfg?.color ?? 'var(--accent)' }

  const taskWhat = (x: Task) => (ui === 'hi' && x.what_hi ? x.what_hi : x.what_en)
  const unit = (x: Task) => (ui === 'hi' && x.unit_hi ? x.unit_hi : x.unit_en)
  const words = (m: OpsMessage) => (ui === 'hi' && m.text_hi ? m.text_hi : m.text)

  const card = (m: OpsMessage) => {
    const x = m.task_id ? taskById.get(m.task_id) : undefined
    if (!x) return <div className="cc-bubble agent"><p>{words(m)}</p></div>
    const mark: MapMark = { id: x.id, kind: x.kind, lat: x.lat, lon: x.lon, count: 1, simulated: false, label: `${KIND_NAME[x.kind]} at ${x.place_name}` }
    // The agent's words, unless they only repeat the card's title ("New task: 4 extra sweepers at BCC Food Court.").
    const said = words(m)
    const bare = (s: string) => s.replace(/^[^:：]*[:：]\s*/, '').replace(/[\s.।]+$/, '').toLowerCase()
    const showSaid = bare(said) !== bare(taskWhat(x))
    return (
      <article className="cc-task" style={{ ['--k' as string]: kindVar(x.kind) }} aria-label={`${t.newTask}: ${taskWhat(x)}`}>
        <header className="cc-task-top">
          <span className="cc-task-kicker">{t.newTask}</span>
          <span className={`cc-status t-${TONE[x.status]}`}>{STATUS[ui][x.status]}</span>
        </header>
        <p className="cc-task-what">{taskWhat(x)}</p>
        <p className="cc-task-place"><Icon name="pin" size={15} />{x.place_name}</p>
        <p className="cc-task-meta">
          <b>{x.crew_size}</b> {unit(x)}{x.from_time ? `, ${t.from(x.from_time)}` : ''}
          {x.edited_by_official && x.counted_size !== undefined && <span className="cc-edited">{t.setBy(x.counted_size)}</span>}
        </p>
        {mapFor.has(m.id) && (
          <div className="cc-map">
            <RoomMap marks={[mark]} selectedId={x.id} focusZoom={16} tasks={[x]} label={t.map(x.place_name)}
              view={{ center: [x.lon, x.lat], zoom: 15.6, pitch: 30 }} />
          </div>
        )}
        {showSaid && <p className="cc-task-words">{said}</p>}
      </article>
    )
  }

  const verdict = (m: OpsMessage) => m.verdict && (
    <p className={`cc-verdict v-${m.verdict.result}`} role="status">
      <Icon name={m.verdict.result === 'fixed' ? 'check' : 'x'} size={16} />
      <span><b>{t[m.verdict.result]}</b>{m.verdict.reason}</span>
    </p>
  )

  return (
    <div className={`chat cc${className ? ` ${className}` : ''}`} style={style}>
      <header className="chat-head cc-head">
        <span className="cc-avatar"><AgentGlyph agent={agent} size={22} /></span>
        <div className="ch-title">
          <b>{name}</b>
          <span>{t.crewChat} · {crewName} <em className="cc-sim">{t.simulated}</em></span>
        </div>
        <div className="cc-lang" role="radiogroup" aria-label={t.langLabel}>
          {(['en', 'hi'] as const).map((l) => (
            <button key={l} type="button" role="radio" aria-checked={ui === l} onClick={() => setUi(l)} lang={l === 'hi' ? 'hi' : undefined}>
              {l === 'en' ? 'EN' : 'हिंदी'}
            </button>
          ))}
        </div>
      </header>

      {active && (
        <div className="cc-strip" aria-label={t.status}>
          <span className={`cc-dot t-${TONE[active.status]}`} aria-hidden="true" />
          <span className="cc-strip-what">{taskWhat(active)}</span>
          <b className={`t-${TONE[active.status]}`}>{STATUS[ui][active.status]}</b>
        </div>
      )}

      <div className="chat-list cc-list" ref={listRef} aria-live="polite">
        <div className="day">{t.today}</div>
        <p className="cc-names">{t.namesNote}</p>
        {state && thread.length === 0 && pending.length === 0 && <div className="note info">{t.empty(name)}</div>}

        {thread.map((m) => {
          if (m.type === 'task') return <div key={m.id} className="row saathi">{card(m)}</div>
          if (m.from === 'crew') {
            const sample = samples.current.has(m.id) || (m.photo_url ? SAMPLE_URLS.has(m.photo_url) : false) || /sample/i.test(m.text)
            return (
              <div key={m.id} className="row citizen cc-crew">
                <div className="bubble citizen">
                  {m.crew_name && <p className="cc-from">{plainName(m.crew_name)}</p>}
                  {m.type === 'photo' && <Photo src={m.photo_url} alt={sample ? `${t.sample}` : 'Crew photo'} label={sample ? t.sample : undefined} />}
                  {m.type === 'voice' && <p className="cc-voice"><Icon name="mic" size={14} />{t.voiceNote}</p>}
                  {(m.type !== 'voice' || m.text) && <p className={m.type === 'voice' ? 'heard' : undefined}>{words(m) || (m.type === 'photo' ? 'Done' : '')}</p>}
                  <time>{hhmm(m.at)}</time>
                </div>
                {verdict(m)}
              </div>
            )
          }
          if (m.from === 'system' || m.type === 'system') return <div key={m.id} className="note info">{words(m)}</div>
          return (
            <div key={m.id} className="row saathi">
              <div className={`bubble saathi cc-agent${m.verdict ? ` v-${m.verdict.result}` : ''}`}>
                <p className="cc-from agent">{m.from === 'chief' ? 'Chief' : name}</p>
                <p>{words(m)}</p>
                <time>{hhmm(m.at)}</time>
              </div>
            </div>
          )
        })}

        {pending.map((p) => (
          <div key={p.id} className="row citizen cc-crew">
            <div className="bubble citizen">
              {p.kind === 'photo' && <Photo src={p.photo} alt={p.sample ? t.sample : 'Crew photo'} label={p.sample ? t.sample : undefined} />}
              {p.kind === 'voice' && <p className="cc-voice"><Icon name="mic" size={14} />{t.voiceNote}{p.seconds ? ` · ${clock(p.seconds)}` : ''}</p>}
              {p.kind === 'say' && <p>{p.text}</p>}
              {p.kind === 'photo' && <p>Done</p>}
              <time>{hhmm(p.at)}</time>
            </div>
          </div>
        ))}

        {busy && (
          <div className="row saathi">
            <div className="bubble saathi typing" aria-label={busy === 'done' ? t.checking : t.sending}>
              <span className="dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="typing-label">{busy === 'done' ? t.checking : pending.some((p) => p.kind === 'voice') ? t.hearing : t.sending}</span>
            </div>
          </div>
        )}
        {active && (active.status === 'verified' || active.status === 'closed') && !busy && <div className="note cc-done">{t.closed}</div>}
        {note && <div className="note error" role="alert">{note}</div>}
        <SourceNote source={source} />
      </div>

      {canAct && !rec && (
        <div className="suggest cc-quick" role="group" aria-label={t.status}>
          {active?.status === 'dispatched' && (
            <button type="button" className="sg cc-q" disabled={Boolean(busy)} onClick={() => void run({ action: 'ack' })}>
              <span>{t.onWay}</span>
            </button>
          )}
          <button type="button" className={`sg cc-q main${suggest ? ' hint' : ''}`} disabled={Boolean(busy)} onClick={() => setSheet(true)}>
            <span><Icon name="check" size={15} />{t.done}</span>
          </button>
        </div>
      )}

      <form className={rec ? 'composer recording' : 'composer'} onSubmit={say}>
        {rec ? (
          <>
            <button type="button" className="icon-btn cancel" onClick={recorder.cancel} aria-label="Cancel the recording"><Icon name="x" /></button>
            <div className="rec-line" role="status">
              <span className="rec-dot" aria-hidden="true" />
              <span className="rec-time">{clock(recSecs)}</span>
              <span className="rec-hint">{rec.mode === 'hold' ? t.release : t.tapSend}</span>
            </div>
          </>
        ) : (
          <div className="field cc-field">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t.reply(name)} aria-label={t.reply(name)}
              enterKeyHint="send" autoComplete="off" maxLength={400} lang={ui === 'hi' ? 'hi' : undefined} />
          </div>
        )}
        <div className="talk">
          {text.trim() && !rec ? (
            <button type="submit" className="round-btn" disabled={Boolean(busy)} aria-label={t.send}><Icon name="plane" size={22} /></button>
          ) : (
            <button type="button" className={rec ? 'round-btn mic live' : 'round-btn mic'} disabled={Boolean(busy) && !rec}
              aria-label={rec ? t.send : t.hold}
              onPointerDown={micDown} onPointerUp={micUp} onPointerCancel={micUp} onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); recorder.press(); recorder.release(0) }
              }}>
              <Icon name={rec ? 'send' : 'mic'} size={24} />
            </button>
          )}
          <span className="talk-label" aria-hidden="true">{rec ? t.recording : text.trim() ? t.send : t.hold}</span>
        </div>
      </form>

      {sheet && (
        <div className="drawer" role="dialog" aria-modal="true" aria-label={t.sheetTitle}>
          <button type="button" className="drawer-scrim" aria-label={t.cancel} onClick={() => setSheet(false)} />
          <div className="drawer-sheet cc-sheet">
            <div className="drawer-head">
              <b>{t.sheetTitle}</b>
              <button type="button" className="icon-btn" onClick={() => setSheet(false)} aria-label={t.cancel}><Icon name="close" /></button>
            </div>
            <p className="cc-sheet-help">{t.sheetHelp}</p>
            <div className="cc-samples">
              {(['overflowing', 'cleared'] as const).map((s) => (
                <button key={s} type="button" className={`cc-sample${suggest === s ? ' hint' : ''}`} onClick={() => sendSample(s)}>
                  <Photo src={SAMPLE_PHOTOS[s]} alt={`${t.sample}: ${s === 'cleared' ? t.cleared : t.overflowing}`} label={t.sample} />
                  <span className="cc-sample-name">{s === 'cleared' ? t.cleared : t.overflowing}</span>
                  {suggest === s && <span className="cc-try">{t.tryThis}</span>}
                </button>
              ))}
            </div>
            <button type="button" className="btn ghost cc-upload" onClick={() => fileRef.current?.click()}>
              <Icon name="file" size={18} />{t.upload}
            </button>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden
              onChange={(e) => { void sendFile(e.target.files?.[0]); e.target.value = '' }} />
          </div>
        </div>
      )}
    </div>
  )
}
