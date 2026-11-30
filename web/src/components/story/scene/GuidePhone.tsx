// Chapter 2: the hero's phone, Saathi as a tour guide at Rajwada (B9 SCENE lane; contract/README.md, "The guide").
// Ask anything by voice or text, or tap one of the five questions. A tappable question shows its stored answer at once
// (no AI, no network; it works at the cap too) and fetches only its voice; a free question goes to /api/guide, which
// answers from the checked fact sheet, the in-game stall and tonight's simulated events, or says it doesn't know.
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import type { GuideAnswer, GuideQuestion, Lang } from '../../../../shared/types'
import { enqueue, stopAll, unlockAudio } from '../../../lib/audio'
import { G } from '../glyphs'
import { GUIDE, answerText, askGuide, questionText, recorderMime, sourcesFor } from './guideContent'
import './guide.css'

interface Msg {
  id: string
  from: 'you' | 'saathi'
  text: string
  lang: Lang
  answer?: GuideAnswer
  /** The answer is still coming (a free question). */
  wait?: boolean
  /** The question was spoken (its words are what Saathi heard). */
  spoken?: boolean
  audio?: string
}

const MAX_REC_S = 20
const clips = new Map<string, string>() // question id + lang → the voice clip, kept for the visit
let seq = 0
const mid = () => `g${++seq}`

export function GuidePhone({ room, onClose, onAsk, tapNow, quiet }: {
  room: string
  onClose: () => void
  onAsk?: () => void
  /** The recorder's reel taps this question (no network: its stored answer shows, no voice). */
  tapNow?: string
  quiet?: boolean
}) {
  const [lang, setLang] = useState<'en' | 'hi'>('en')
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ id: 'hello', from: 'saathi', lang: 'en', text: 'Namaste! Ask me anything about Rajwada.' }])
  const [text, setText] = useState('')
  const [rec, setRec] = useState<{ t0: number; secs: number } | null>(null)
  const [playing, setPlaying] = useState<string | null>(null)
  const [voiceOn, setVoiceOn] = useState(true)
  const log = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const recorder = useRef<{ rec: MediaRecorder; stream: MediaStream; chunks: Blob[]; timer: number } | null>(null)
  const ctl = useRef<AbortController | null>(null)
  const voiceRef = useRef(voiceOn)
  voiceRef.current = voiceOn && !quiet

  useEffect(() => { if (!quiet) input.current?.focus({ preventScroll: true }) }, [quiet])
  useEffect(() => { const el = log.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }) }, [msgs])
  // Leaving the phone: the voice stops, a recording is dropped, a pending answer is cancelled.
  useEffect(() => () => { stopAll(); ctl.current?.abort(); stopRec(true) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // Warm the function (and the spend cache) while the visitor reads the questions.
  useEffect(() => { if (!quiet) fetch('/api/guide', { method: 'GET' }).catch(() => {}) }, [quiet])

  const patch = (id: string, p: Partial<Msg>) => setMsgs((m) => m.map((x) => (x.id === id ? { ...x, ...p } : x)))

  const play = useCallback((id: string, src: string) => {
    if (!voiceRef.current) return
    stopAll()
    enqueue(src, { onStart: () => setPlaying(id), onEnd: () => setPlaying((p) => (p === id ? null : p)) })
  }, [])

  /** A tappable question: the stored answer now, its voice when it arrives (or from this visit's clips). */
  const tap = (q: GuideQuestion) => {
    unlockAudio()
    onAsk?.()
    ctl.current?.abort()
    const l: Lang = lang
    const aid = mid()
    const a: GuideAnswer = { text: answerText(q, l), lang: l, known: true, fact_ids: q.fact_ids, from: q.from }
    const key = `${q.id}:${l}`
    const have = clips.get(key)
    setMsgs((m) => [...m, { id: mid(), from: 'you', text: questionText(q, l), lang: l }, { id: aid, from: 'saathi', text: a.text, lang: l, answer: a, audio: have }])
    if (have) { play(aid, have); return }
    if (!voiceRef.current) return
    const c = new AbortController()
    ctl.current = c
    askGuide({ room, question_id: q.id, lang: l, voice: true }, (ev) => {
      if (ev.type === 'audio') { clips.set(key, ev.audio_url); patch(aid, { audio: ev.audio_url }); play(aid, ev.audio_url) }
    }, c.signal).catch(() => {}) // no voice (offline, the cap): the answer is already on screen
  }

  /** A free question, typed or spoken. */
  const ask = (body: { text?: string; audio?: Blob }) => {
    unlockAudio()
    onAsk?.()
    stopAll()
    ctl.current?.abort()
    const c = new AbortController()
    ctl.current = c
    const qid = mid(), aid = mid()
    setMsgs((m) => [...m,
      { id: qid, from: 'you', text: body.text ?? 'Listening to your question…', lang: 'en', spoken: !!body.audio, wait: !!body.audio },
      { id: aid, from: 'saathi', text: '', lang: 'en', wait: true }])
    askGuide({ room, ...body, voice: voiceRef.current }, (ev) => {
      if (ev.type === 'heard') patch(qid, { text: ev.text, lang: ev.lang, wait: false })
      else if (ev.type === 'answer') { patch(aid, { text: ev.answer.text, lang: ev.answer.lang, answer: ev.answer, wait: false }); if (body.audio) patch(qid, { wait: false }) }
      else if (ev.type === 'audio') { patch(aid, { audio: ev.audio_url }); play(aid, ev.audio_url) }
      else if (ev.type === 'error') patch(aid, { text: 'Saathi could not answer just now. Try one of the questions below.', wait: false })
    }, c.signal).then(() => {
      setMsgs((m) => m.map((x) => (x.id === aid && x.wait ? { ...x, wait: false, text: x.text || 'Saathi could not answer just now. Try one of the questions below.' } : x.id === qid && x.wait ? { ...x, wait: false, text: '(not heard)' } : x)))
    }).catch((e) => {
      if ((e as Error).name === 'AbortError') return
      patch(qid, { wait: false })
      patch(aid, { text: 'Saathi cannot reach the guide right now. The questions below still answer.', wait: false })
    })
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    setText('')
    ask({ text: t })
    // Keep the keyboard in the guide: the send button is disabled while it answers, which would drop focus to the page
    // (gate F, F2: the scene's "Click to play" came back and Esc stopped closing the guide).
    input.current?.focus({ preventScroll: true })
  }
  // Esc closes the guide wherever focus is, while it is open.
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [onClose])

  // ---- the mic: tap to start, tap again to send (at most 20 s)
  const stopRec = (drop = false) => {
    const r = recorder.current
    if (!r) return
    recorder.current = null
    clearInterval(r.timer)
    setRec(null)
    if (drop) r.rec.onstop = null
    try { r.rec.stop() } catch { /* already stopped */ }
    r.stream.getTracks().forEach((t) => t.stop())
  }
  const startRec = async () => {
    unlockAudio()
    stopAll()
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMsgs((m) => [...m, { id: mid(), from: 'saathi', lang: 'en', text: 'This browser cannot record here. Type your question instead.' }])
      return
    }
    let stream: MediaStream
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }) } catch {
      setMsgs((m) => [...m, { id: mid(), from: 'saathi', lang: 'en', text: 'The microphone is blocked. Type your question instead.' }])
      return
    }
    const mime = recorderMime()
    let r: MediaRecorder
    try { r = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined) } catch { r = new MediaRecorder(stream) }
    const chunks: Blob[] = []
    r.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }
    r.onstop = () => {
      const blob = new Blob(chunks, { type: r.mimeType || chunks[0]?.type || 'audio/webm' })
      if (blob.size > 1200) ask({ audio: blob })
    }
    const t0 = performance.now()
    const timer = window.setInterval(() => {
      const secs = (performance.now() - t0) / 1000
      setRec({ t0, secs })
      if (secs >= MAX_REC_S) stopRec()
    }, 200)
    recorder.current = { rec: r, stream, chunks, timer }
    r.start()
    setRec({ t0, secs: 0 })
  }

  useEffect(() => {
    const q = tapNow ? GUIDE.questions.find((x) => x.id === tapNow) : undefined
    if (q) tap(q)
  }, [tapNow]) // eslint-disable-line react-hooks/exhaustive-deps

  const busy = msgs.some((m) => m.wait)
  return (
    <section className="gp" role="dialog" aria-label="Saathi, your tour guide at Rajwada" onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }}>
      <div className="gp-screen">
        <header className="gp-top">
          <span className="gp-av" aria-hidden="true"><G name="palace" size={20} stroke={1.6} /></span>
          <div className="gp-who"><b>Saathi</b><span>Tour guide · Rajwada</span></div>
          <button type="button" className="gp-ic" aria-pressed={lang === 'hi'} onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))} title="Language of the questions">
            {lang === 'en' ? 'हिं' : 'EN'}
          </button>
          <button type="button" className={`gp-ic${voiceOn ? ' on' : ''}`} aria-pressed={voiceOn} aria-label={voiceOn ? 'Voice on' : 'Voice off'}
            onClick={() => { if (voiceOn) stopAll(); setVoiceOn(!voiceOn) }}>
            <G name="sound" size={16} />
          </button>
          <button type="button" className="gp-ic" aria-label="Close the phone" onClick={onClose}>×</button>
        </header>

        <div className="gp-log" ref={log} aria-live="polite">
          {msgs.map((m) => <Bubble key={m.id} m={m} playing={playing === m.id} onPlay={() => m.audio && play(m.id, m.audio)} />)}
        </div>

        <div className="gp-chips" role="group" aria-label="Questions to tap">
          {GUIDE.questions.map((q) => (
            <button key={q.id} type="button" className="gp-chip" lang={lang === 'hi' ? 'hi' : undefined} onClick={() => tap(q)}>{questionText(q, lang)}</button>
          ))}
        </div>

        <form className="gp-ask" onSubmit={submit}>
          {rec ? (
            <div className="gp-rec" role="status"><i aria-hidden="true" />Listening… {Math.floor(rec.secs)}s</div>
          ) : (
            <input ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={400} placeholder="Ask anything about Rajwada" aria-label="Ask Saathi anything about Rajwada" />
          )}
          <button type="button" className={`gp-mic${rec ? ' on' : ''}`} aria-label={rec ? 'Stop and send' : 'Ask by voice'} onClick={() => (rec ? stopRec() : void startRec())} disabled={busy && !rec}>
            <G name="mic" size={18} />
          </button>
          {!rec && <button type="submit" className="gp-send" aria-label="Send" disabled={!text.trim() || busy}>↑</button>}
        </form>
        <p className="gp-foot">Answers only from checked facts. Synthetic voice.</p>
      </div>
    </section>
  )
}

function Bubble({ m, playing, onPlay }: { m: Msg; playing: boolean; onPlay: () => void }) {
  const a = m.answer
  const hi = m.lang === 'hi'
  if (m.from === 'you') {
    return (
      <div className={`gp-b you${m.wait ? ' wait' : ''}`} lang={hi ? 'hi' : undefined}>
        {m.spoken && <G name="mic" size={13} />}{m.text}
      </div>
    )
  }
  if (m.wait) return <div className="gp-b saathi wait" aria-label="Saathi is answering"><span className="gp-dots"><i /><i /><i /></span></div>
  const sources = a?.from === 'facts' || a?.from === 'events' ? sourcesFor(a.fact_ids).slice(0, 2) : []
  return (
    <div className={`gp-b saathi${a && !a.known ? ' unknown' : ''}`} lang={hi ? 'hi' : undefined}>
      <p>{m.text}</p>
      {a && (
        <div className="gp-meta">
          {a.known && (a.from === 'stall' || a.from === 'events') && <span className="gp-tag sim">Simulated, in the game</span>}
          {sources.map((s) => <a key={s.id} className="gp-tag" href={s.url} target="_blank" rel="noopener noreferrer" title={`${s.full}, checked ${s.checked}`}>{s.source}</a>)}
          {a.model ? <span className="gp-by">{a.model === 'claude-sonnet-5-5' ? `Sonnet 5.5, ${a.effort ?? 'low'} effort` : a.model}</span> : a.from !== 'none' && <span className="gp-by">Stored answer</span>}
          {m.audio && <button type="button" className={`gp-play${playing ? ' on' : ''}`} onClick={onPlay} aria-label="Hear it again"><G name={playing ? 'sound' : 'play'} size={13} /></button>}
        </div>
      )}
    </div>
  )
}
