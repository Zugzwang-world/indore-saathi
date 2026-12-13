// `/presenter` the Demo Day run-sheet (B3 item 2e; docs/DEMO-DAY.md). Three lights from /api/health (spend, the store,
// the last keep-alive), then the steps in order, each with its button or links: reset the demo room, the room
// WhatsApp reports land in, the auto crew (B7, simulated), the QR code full screen, the tour or the scripted path, and
// the fallback video's path. B8: step 5 opens the story at `/` in the demo room, with a link per chapter; step 6 is the
// scripted path through the tools if the story misbehaves. B9: step 5's run-sheet follows the final build's chapters. Under them, the last 20 WhatsApp outbox entries (hidden while /api/wa-outbox does not exist).
// B10: WhatsApp is the next channel, not live, so the room switch (step 2) and the outbox show, and fetch, only with `?wa=1` on the address.
// B18 (COST): the live check under the lights: one button sends one committed test note through POST /api/turn in a
// fresh bench- room and lights four steps with their times (heard, understood, replied, spoken). Client only, never a fixture.
import { useCallback, useEffect, useRef, useState } from 'react'
import './presenter.css'
import type { HealthResponse, OutboxResponse, ResetResponse, TurnEvent, WaOutboxEntry } from '../../shared/types'
import { fetchJSON, forceMock, getHealth, getWhatsappRoom, Missing, readNdjson, resetRoom, setWhatsappRoom, type Source } from '../lib/api'
import liveNoteUrl from '../../content/test-notes/audio/n03.mp3?url'
import { getOpsState, setAutoCrew } from '../lib/ops'
import { pollVisible } from '../lib/poll'
import { withRoom } from '../lib/router'
import { Icon, Mark } from '../components/bits'
import { Qr } from '../components/Qr'
import { CHAPTERS } from '../lib/story'

/** B9: what the presenter shows in each chapter of the final build (docs/briefs/B9-final-build.md; gate F in
 *  docs/story/DEMO-F.md). */
const STORY_SAY: Record<number, string> = {
  1: 'The one-minute pitch plays on its own: the portal and the menu bot redrawn, the bold line, then the reel; tap for sound',
  2: 'Rajwada in 3D: Space opens the guide, ask it anything; the stall’s offer; the four-card slider; the mission marker',
  3: 'Report the bins: the map mirrors the phone (pin, voice badge, photo pin); the steps around the phone; the time callout',
  4: 'The others join; the dark lane splits into Streetlights and Women safety; the parameter card, routing, the priority list, the issue’s conversation',
  5: 'Tap any agent for its chat; run a flow: the tree blinks, the checklist ticks, the overflowing photo is turned down, then Fixed',
  6: 'The learning model: its loop, the curve, day 1 against day 90, the scorecards, the chief’s replay, updated from your issue',
}

type Tone = 'green' | 'amber' | 'red' | 'grey'
interface Light { tone: Tone; word: string; detail: string }

const VIDEO = '~/Desktop/indore-saathi-demo.mp4'
/** The story's chapters (lib/story.ts), each with what the presenter shows there. */
const STORY_CHAPTERS = CHAPTERS.map((c) => ({ n: c.n, name: c.name, say: STORY_SAY[c.n] ?? c.title }))
/** B10: the WhatsApp room switch and outbox are hidden unless the address carries ?wa=1 (the next channel is not live). */
function readShowWa(): boolean { try { return new URLSearchParams(location.search).get('wa') === '1' } catch { return false } }
const LAST_RESET = 'saathi.presenter.last_reset'
const KEEPALIVE_FRESH_H = 26

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
const pad = (n: number) => String(n).padStart(2, '0')
const hhmm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`
const dayMonth = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

function spendLight(h: HealthResponse | undefined): Light {
  if (!h || !Array.isArray(h.spend) || h.spend.length === 0) return { tone: 'grey', word: 'Unknown', detail: 'The budget could not be read.' }
  // B8 refinement C: production has no daily limit, so the light reads the totals (the hard stop) first.
  const name = (p: string) => (p === 'anthropic' ? 'Claude' : 'ElevenLabs')
  const parts = h.spend.map((s) => `${name(s.provider)} ${s.total_usd.toFixed(2)} of ${s.total_cap_usd} USD`)
  const fuses = h.spend.filter((s) => s.daily_cap_usd !== null).map((s) => `${name(s.provider)} ${s.today_usd.toFixed(2)} of ${s.daily_cap_usd} USD today`)
  const share = Math.max(...h.spend.map((s) => Math.max(
    s.total_usd / Math.max(s.total_cap_usd, 0.0001),
    s.daily_cap_usd !== null ? s.today_usd / Math.max(s.daily_cap_usd, 0.0001) : 0,
  )))
  const atCap = h.capped || h.spend.some((s) => s.total_usd >= s.total_cap_usd || (s.daily_cap_usd !== null && s.today_usd >= s.daily_cap_usd))
  const tail = fuses.length ? ` Daily fuse on this preview: ${fuses.join(', ')}.` : ''
  if (atCap) return { tone: 'red', word: 'At the cap', detail: `${parts.join(', ')} in all.${tail} Typed reports still pin; replies are short notices without voice.` }
  if (share >= 0.8) return { tone: 'amber', word: 'Near the cap', detail: `${parts.join(', ')} in all, over 80 percent of a cap.${tail}` }
  return { tone: 'green', word: 'Fine', detail: `${parts.join(', ')} in all.${tail}` }
}

function storeLight(h: HealthResponse | undefined): Light {
  if (!h || typeof h.store_ok !== 'boolean') return { tone: 'grey', word: 'Unknown', detail: 'Not reported yet.' }
  return h.store_ok
    ? { tone: 'green', word: 'Answers', detail: 'The shared store answered just now.' }
    : { tone: 'red', word: 'Not answering', detail: 'The shared store did not answer. Play the video if it stays red.' }
}

function keepaliveLight(h: HealthResponse | undefined): Light {
  const at = h?.last_keepalive_at ? new Date(h.last_keepalive_at) : undefined
  if (!at || Number.isNaN(at.getTime())) return { tone: 'grey', word: 'Unknown', detail: 'Not reported yet.' }
  const hours = (Date.now() - at.getTime()) / 3_600_000
  const when = `${dayMonth(at)}, ${hhmm(at)}`
  const ago = hours < 1 ? 'under an hour ago' : `${Math.round(hours)} h ago`
  return hours <= KEEPALIVE_FRESH_H
    ? { tone: 'green', word: 'Recent', detail: `Last run ${ago} (${when}).` }
    : { tone: 'red', word: 'Late', detail: `Last run ${ago} (${when}); it should run every morning at 09:00.` }
}

function readLastReset(): string | null {
  try { return localStorage.getItem(LAST_RESET) } catch { return null }
}
function writeLastReset(text: string) {
  try { localStorage.setItem(LAST_RESET, text) } catch { /* private mode */ }
}

const CopyIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 9h10v11H9zM5 15H4V4h11v1" />
  </svg>
)
const ExpandIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
)

// ---- B18: the live check ----

type CheckKey = 'heard' | 'understood' | 'replied' | 'spoken'
interface CheckLight { tone: Tone; word: string; detail: string }
/** The four lights, each lit by its step in the turn's trace. */
const CHECK_STEPS: { key: CheckKey; name: string; step: string }[] = [
  { key: 'heard', name: 'Heard', step: 'transcribe' },
  { key: 'understood', name: 'Understood', step: 'understand' },
  { key: 'replied', name: 'Replied', step: 'reply' },
  { key: 'spoken', name: 'Spoken', step: 'voice' },
]
/** Display names for the model ids /api/health and the trace report. */
const MODEL_NAME: Record<string, string> = {
  scribe_v2: 'Scribe v2', scribe_v3: 'Scribe v3', 'claude-sonnet-5-5': 'Claude Sonnet 5.5', eleven_v4_turbo: 'Eleven v4 Turbo', eleven_v4: 'Eleven v4',
}
const CHECK_TIMEOUT_MS = 45_000
const secs = (ms: number) => `${(ms / 1000).toFixed(1)}\u00a0s`
const randomId = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('')
/** A fresh bench room per press (ROOM_RE: bench- and up to 20 of [a-z0-9-]), so the note always makes a new pin. */
const checkRoom = (d: Date) => `bench-live-${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`

type CheckState = {
  s: 'idle' | 'busy' | 'done' | 'error'
  lights: Record<CheckKey, CheckLight>
  room?: string
  heard?: string
  pinAt?: number
  audioBytes?: number
  totalAt?: number
  message?: string
}
const checkLights = (tone: Tone, word: string): Record<CheckKey, CheckLight> =>
  Object.fromEntries(CHECK_STEPS.map((c) => [c.key, { tone, word, detail: '' }])) as Record<CheckKey, CheckLight>
const CHECK_IDLE: CheckState = { s: 'idle', lights: checkLights('grey', 'Not run') }

/** Bytes of a data: URL's payload, without decoding it. */
function dataUrlBytes(url: string): number | undefined {
  const i = url.indexOf('base64,')
  if (!url.startsWith('data:') || i < 0) return undefined
  const b64 = url.slice(i + 7)
  return Math.floor((b64.length * 3) / 4) - (b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0)
}

function LiveCheck({ onDone }: { onDone: () => void }) {
  const [check, setCheck] = useState<CheckState>(CHECK_IDLE)
  const abort = useRef<AbortController | null>(null)
  useEffect(() => () => abort.current?.abort(), [])

  const run = async () => {
    if (check.s === 'busy') return
    const ctl = new AbortController()
    abort.current = ctl
    const room = checkRoom(new Date())
    let state: CheckState = { s: 'busy', room, lights: checkLights('amber', 'Working…') }
    const put = (next: Partial<CheckState>) => { state = { ...state, ...next }; setCheck(state) }
    const light = (key: CheckKey, l: CheckLight) => put({ lights: { ...state.lights, [key]: l } })
    setCheck(state)
    const timer = setTimeout(() => ctl.abort(), CHECK_TIMEOUT_MS)
    const t0 = performance.now()
    const at = () => performance.now() - t0
    try {
      const audio = new Blob([await (await fetch(liveNoteUrl)).arrayBuffer()], { type: 'audio/mpeg' })
      const fd = new FormData()
      fd.set('room', room)
      fd.set('user', `u-${randomId(10)}`)
      fd.set('voice', '1')
      fd.set('audio', audio, 'n03.mp3')
      const r = await fetch('/api/turn', { method: 'POST', body: fd, signal: ctl.signal, cache: 'no-store' })
      const ct = r.headers.get('content-type') ?? ''
      if (!r.ok || !ct.includes('json')) {
        put({ s: 'error', lights: checkLights('red', 'Not reached'), message: `the live API answered ${r.status}${ct.includes('json') ? '' : ' without a turn (under plain vite /api does not run)'}.` })
        return
      }
      await readNdjson<TurnEvent>(r, (e) => {
        if (e.type === 'step') {
          const c = CHECK_STEPS.find((x) => x.step === e.step.step)
          if (!c) return
          const model = e.step.model ? MODEL_NAME[e.step.model] ?? e.step.model : ''
          const d = e.step.detail ?? {}
          const why = d.reason === 'cap' ? 'stopped at the spend cap' : String(d.error ?? d.reason ?? 'failed')
          light(c.key, e.step.ok
            ? { tone: 'green', word: `at ${secs(at())}`, detail: `${model}, took ${secs(e.step.ms)}` }
            : { tone: 'red', word: 'Failed', detail: `${model}: ${why}` })
        } else if (e.type === 'heard') put({ heard: e.text })
        else if (e.type === 'pin') put({ pinAt: at() })
        else if (e.type === 'audio') put({ audioBytes: dataUrlBytes(e.audio_url) })
        else if (e.type === 'cap') put({ message: e.message.text })
        else if (e.type === 'error') put({ message: e.message })
        else if (e.type === 'done') put({ totalAt: at() })
      })
      const lights = { ...state.lights }
      for (const c of CHECK_STEPS) if (lights[c.key].tone === 'amber') lights[c.key] = { tone: 'red', word: 'Did not run', detail: 'The turn ended without this step.' }
      const allGreen = CHECK_STEPS.every((c) => lights[c.key].tone === 'green')
      const red = CHECK_STEPS.filter((c) => lights[c.key].tone === 'red').map((c) => c.name.toLowerCase())
      const why = state.message ?? (!allGreen ? `${red.join(', ')} did not pass` : state.pinAt === undefined ? 'no pin was stored' : undefined)
      put({ s: allGreen && state.pinAt !== undefined ? 'done' : 'error', lights, message: why })
    } catch {
      const lights = { ...state.lights }
      for (const c of CHECK_STEPS) if (lights[c.key].tone === 'amber') lights[c.key] = { tone: 'red', word: 'No answer', detail: '' }
      put({ s: 'error', lights, message: ctl.signal.aborted ? `no answer in ${secs(CHECK_TIMEOUT_MS)}.` : 'Saathi could not be reached from this page.' })
    } finally {
      clearTimeout(timer)
      onDone()
    }
  }

  return (
    <section className="live-check" aria-labelledby="lc-h">
      <div className="lc-head">
        <div>
          <h2 id="lc-h">Live check</h2>
          <p className="pr-help">Sends one recorded test note (the bins at BCC Food Court) through the live AI, in a test room of its own, as a visitor’s voice note goes. One paid turn: run it once before going on stage.</p>
        </div>
        <button type="button" className="btn primary big" onClick={run} disabled={check.s === 'busy'}>
          <Icon name="mic" size={20} />{check.s === 'busy' ? 'Checking…' : check.s === 'idle' ? 'Run the live check' : 'Run it again'}
        </button>
      </div>
      <div className="lights four">
        {CHECK_STEPS.map((c) => {
          const l = check.lights[c.key]
          return (
            <div key={c.key} className={`light ${l.tone}`}>
              <span className="lamp" aria-hidden="true" />
              <div>
                <p className="light-head"><b>{c.name}</b><span>{l.word}</span></p>
                {l.detail && <p className="light-detail">{l.detail}</p>}
              </div>
            </div>
          )
        })}
      </div>
      <div role="status" aria-live="polite">
        {check.s === 'done' && (
          <p className="ok-line">
            All four answered. Pin stored at {secs(check.pinAt ?? 0)}, the whole turn {secs(check.totalAt ?? 0)}
            {check.audioBytes !== undefined && `, ${Math.round(check.audioBytes / 1024)} KB of voice`}.
          </p>
        )}
        {check.s === 'error' && <p className="err-line">The live check did not pass{check.message ? `: ${check.message.replace(/[.!?]?$/, '.')}` : '.'} Shift+F in the story plays the recorded run.</p>}
        {check.s === 'done' && check.message && <p className="pr-help small">{check.message}</p>}
        {check.heard && <p className="pr-help small">Heard: “{check.heard}” · room {check.room}</p>}
      </div>
    </section>
  )
}

type ResetState =
  | { s: 'idle' }
  | { s: 'busy' }
  | { s: 'done'; text: string; source: Source }
  | { s: 'error'; message: string }

export default function PresenterPage() {
  const [showWa] = useState(readShowWa)
  const [health, setHealth] = useState<HealthResponse | undefined>()
  const [healthRead, setHealthRead] = useState(false)
  const [reset, setReset] = useState<ResetState>({ s: 'idle' })
  const [lastReset] = useState(readLastReset)
  const [wa, setWa] = useState<{ room: 'city' | 'demo'; source: Source } | null>(null)
  const [waBusy, setWaBusy] = useState(false)
  const [waError, setWaError] = useState('')
  const [qrOpen, setQrOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [outbox, setOutbox] = useState<WaOutboxEntry[] | null>(null)
  const [outboxError, setOutboxError] = useState('')
  const [auto, setAuto] = useState<{ on: boolean; source: Source } | null>(null)
  const [autoBusy, setAutoBusy] = useState(false)
  const [autoError, setAutoError] = useState('')

  const chatUrl = `${location.origin}/chat?room=demo`
  const chatAddress = chatUrl.replace(/^https?:\/\//, '')

  const readHealth = useCallback(async () => {
    setHealth(await getHealth())
    setHealthRead(true)
  }, [])

  // The lights and the outbox, every 30 s while the tab is visible.
  useEffect(() => pollVisible(async () => {
    await readHealth()
    if (!showWa || forceMock()) { setOutbox(null); return }
    try {
      const r = await fetchJSON<OutboxResponse>('wa-outbox', '/api/wa-outbox?limit=20', { cache: 'no-store' })
      setOutbox(Array.isArray(r.entries) ? r.entries.slice(0, 20) : [])
      setOutboxError('')
    } catch (e) {
      if (e instanceof Missing || (e instanceof Error && /404/.test(e.message))) setOutbox(null)
      else setOutboxError('Could not read the WhatsApp outbox just now.')
    }
  }, 30_000), [readHealth, showWa])

  useEffect(() => {
    if (showWa) getWhatsappRoom().then(setWa).catch(() => setWaError('Could not read the setting. Try again in a moment.'))
    // The auto crew is global (_config), so any room's state carries it.
    getOpsState('demo').then((r) => setAuto({ on: r.data.auto_crew, source: r.source })).catch(() => setAutoError('Could not read the setting. Try again in a moment.'))
  }, [showWa])

  const pickAuto = async (on: boolean) => {
    if (autoBusy || auto?.on === on) return
    setAutoBusy(true)
    setAutoError('')
    try {
      setAuto({ on, source: await setAutoCrew(on) })
    } catch {
      setAutoError('Could not save the setting. Try again in a moment.')
    }
    setAutoBusy(false)
  }

  const doReset = async () => {
    setReset({ s: 'busy' })
    try {
      const r = await resetRoom('demo')
      const text = `Reset at ${hhmm(new Date())}: ${plural(r.data.pins, 'pin', 'pins')} from ${plural(r.data.reports, 'report', 'reports')}, all simulated.`
      writeLastReset(`${dayMonth(new Date())}, ${hhmm(new Date())}`)
      setReset({ s: 'done', text, source: r.source })
      void readHealth()
    } catch (e) {
      setReset({ s: 'error', message: e instanceof Error ? e.message : 'The reset failed.' })
    }
  }

  const pickWa = async (room: 'city' | 'demo') => {
    if (waBusy || wa?.room === room) return
    setWaBusy(true)
    setWaError('')
    try {
      setWa({ room, source: await setWhatsappRoom(room) })
    } catch {
      setWaError('Could not save the setting. Try again in a moment.')
    }
    setWaBusy(false)
  }

  const copyVideo = async () => {
    try {
      await navigator.clipboard.writeText(VIDEO)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const el = document.getElementById('video-path')
      if (el) { const range = document.createRange(); range.selectNodeContents(el); getSelection()?.removeAllRanges(); getSelection()?.addRange(range) }
    }
  }

  const lights: { name: string; light: Light }[] = [
    { name: 'Spend', light: healthRead ? spendLight(health) : { tone: 'grey', word: 'Reading…', detail: '' } },
    { name: 'The store', light: healthRead ? storeLight(health) : { tone: 'grey', word: 'Reading…', detail: '' } },
    { name: 'Last keep-alive', light: healthRead ? keepaliveLight(health) : { tone: 'grey', word: 'Reading…', detail: '' } },
  ]
  const anyRed = lights.some((l) => l.light.tone === 'red')

  const resetDone = reset.s === 'done'
  const waDemo = wa?.room === 'demo'
  /** The step's number: without the WhatsApp step (step 2) the later steps count up from 2. */
  const no = (n: number) => (showWa || n < 2 ? n : n - 1)

  return (
    <div className="presenter">
      <header className="pr-top">
        <Mark size={34} />
        <div>
          <h1>Presenter</h1>
          <p>The Demo Day run-sheet, top to bottom, before the judges arrive</p>
        </div>
      </header>

      <section className="lights" aria-label="Health from /api/health">
        {lights.map(({ name, light }) => (
          <div key={name} className={`light ${light.tone}`}>
            <span className="lamp" aria-hidden="true" />
            <div>
              <p className="light-head"><b>{name}</b><span>{light.word}</span></p>
              {light.detail && <p className="light-detail">{light.detail}</p>}
            </div>
          </div>
        ))}
      </section>
      {healthRead && !health && <p className="pr-note">/api/health did not answer from this page, so all three lights are unknown.</p>}
      {anyRed && <p className="pr-note warn">A light is red. Read “If something fails” in the runbook before anything else.</p>}

      <LiveCheck onDone={() => void readHealth()} />

      <ol className="steps">
        <li className={resetDone ? 'step done' : 'step'}>
          <span className="step-no" aria-hidden="true">{resetDone ? <Icon name="check" size={18} /> : '1'}</span>
          <div className="step-body">
            <h2>Reset the demo room</h2>
            <p className="pr-help">Puts the demo room back to its seeded reports. The public city map is not touched. Afterwards, open <a className="link" href={withRoom('/memory', 'demo')} target="_blank" rel="noopener">the memory</a> once so the plan is stored before the judges arrive.</p>
            <div className="step-act">
              <button type="button" className="btn primary big" onClick={doReset} disabled={reset.s === 'busy'}>
                <Icon name="reset" size={20} />{reset.s === 'busy' ? 'Resetting…' : 'Reset the demo room'}
              </button>
            </div>
            <div role="status" aria-live="polite">
              {reset.s === 'done' && (
                <p className="ok-line">
                  {reset.text}
                  {reset.source === 'fixture' && ' (Sample answer: the live API is not reachable from this page.)'}
                </p>
              )}
              {reset.s === 'error' && <p className="err-line">The reset did not go through: {reset.message}</p>}
              {reset.s === 'idle' && lastReset && <p className="pr-help small">Last reset from this browser: {lastReset}.</p>}
            </div>
          </div>
        </li>

        {showWa && (
          <li className={waDemo ? 'step done' : 'step'}>
            <span className="step-no" aria-hidden="true">{waDemo ? <Icon name="check" size={18} /> : '2'}</span>
            <div className="step-body">
              <h2 id="wa-h">WhatsApp reports land in</h2>
              <p className="pr-help">Pick the demo room only if WhatsApp is on for this demo, meaning a judge’s number was added by hand in Meta’s test recipients. Switch back to the city map at the end of the day.</p>
              <div className="step-act">
                <div className="seg" role="radiogroup" aria-labelledby="wa-h">
                  {(['city', 'demo'] as const).map((r) => (
                    <button key={r} type="button" role="radio" aria-checked={wa?.room === r} disabled={waBusy || !wa} onClick={() => pickWa(r)}>
                      {r === 'city' ? 'The city map' : 'The demo room'}
                    </button>
                  ))}
                </div>
              </div>
              <p className="pr-help small">
                {wa === null ? 'Reading the setting…' : wa.room === 'city'
                  ? 'Now: messages to the WhatsApp number go on the public city map.'
                  : 'Now: messages to the WhatsApp number go to the demo room.'}
                {wa?.source === 'fixture' && ' Saved in this browser only: /api/state is not reachable from this page.'}
              </p>
              {waError && <p className="err-line">{waError}</p>}
            </div>
          </li>
        )}

        <li className="step">
          <span className="step-no" aria-hidden="true">{no(3)}</span>
          <div className="step-body">
            <h2 id="auto-h">Auto crew (simulated)</h2>
            <p className="pr-help">When on, the crew of each task dispatched in the demo room acknowledges it and sends Done with the cleared sample photo by itself, so City Ops runs without a second phone. It never acts in a judge’s tour room.</p>
            <div className="step-act">
              <div className="seg" role="radiogroup" aria-labelledby="auto-h">
                {([false, true] as const).map((on) => (
                  <button key={String(on)} type="button" role="radio" aria-checked={auto?.on === on} disabled={autoBusy || !auto} onClick={() => pickAuto(on)}>
                    {on ? 'On, simulated' : 'Off'}
                  </button>
                ))}
              </div>
            </div>
            <p className="pr-help small">
              {auto === null ? 'Reading the setting…' : auto.on
                ? 'Now: crews in the demo room (and benchmark rooms) answer on their own. In a tour room the judge still sends the photos.'
                : 'Now: off. A crew answers only from /crew.'}
              {auto?.source === 'fixture' && ' Sample answer: /api/crew/auto is not reachable from this page.'}
            </p>
            {autoError && <p className="err-line">{autoError}</p>}
          </div>
        </li>

        <li className="step">
          <span className="step-no" aria-hidden="true">{no(4)}</span>
          <div className="step-body">
            <h2>Put the QR code on the screen</h2>
            <p className="pr-help">It opens the Saathi chat in the demo room on a judge’s own phone. The address under the code is for anyone who cannot scan.</p>
            <div className="step-act with-qr">
              <button type="button" className="btn primary big" onClick={() => setQrOpen(true)}>
                <ExpandIcon />Show the QR code full screen
              </button>
              <Qr text={chatUrl} size={92} label="QR code that opens the Saathi chat in the demo room" />
            </div>
          </div>
        </li>

        <li className="step">
          <span className="step-no" aria-hidden="true">{no(5)}</span>
          <div className="step-body">
            <h2>Open the story in a second tab</h2>
            <p className="pr-help">The story at <code>/</code>, in the demo room: one example, the bins by the Rajwada food stalls, from landing in Indore to a city that learns. Reset the demo room first (step 1). Chapter 1 opens with the one-minute pitch (tap it once for sound); it has Do it all for me, and each chapter has Do it for me. Keep the auto crew off (step {no(3)}), so chapter 5 shows the overflowing photo turned down.</p>
            <div className="step-act">
              <a className="btn primary big" href={withRoom('/', 'demo')} target="_blank" rel="noopener">Open the story<Icon name="arrowOut" size={18} /></a>
            </div>
            <ol className="script story-chapters">
              {STORY_CHAPTERS.map((c) => (
                <li key={c.n}>
                  <a className="link" href={withRoom('/', 'demo', { chapter: String(c.n) })} target="_blank" rel="noopener">{c.n}. {c.name}</a>
                  <span>{c.say}</span>
                </li>
              ))}
            </ol>
          </div>
        </li>

        <li className="step">
          <span className="step-no" aria-hidden="true">{no(6)}</span>
          <div className="step-body">
            <h2>If the story misbehaves, walk the tools</h2>
            <p className="pr-help">The same loop, page by page, all in the demo room.</p>
            <ol className="script">
              <li><a className="link" href={withRoom('/chat', 'demo')} target="_blank" rel="noopener">The chat</a><span>Report the bins by voice, with a photo</span></li>
              <li><a className="link" href={withRoom('/map', 'demo')} target="_blank" rel="noopener">The live map</a><span>Three more notes, the count goes up; tap the pin for its issue page</span></li>
              <li>
                <a className="link" href={withRoom('/ops', 'demo')} target="_blank" rel="noopener">City Ops</a>{' and '}
                <a className="link" href={withRoom('/crew', 'demo', { team: 'sanitation' })} target="_blank" rel="noopener">the crew’s phone</a>
                <span>Approve with one edit; the overflowing photo is rejected, the cleared one closes the pin. <a className="link" href={withRoom('/official', 'demo')} target="_blank" rel="noopener">The officials’ dashboard</a> shows the same tasks.</span>
              </li>
              <li><a className="link" href={withRoom('/memory', 'demo')} target="_blank" rel="noopener">The memory</a><span>Tonight’s risk and the decision cards</span></li>
              <li><a className="link" href={withRoom('/how', 'demo')} target="_blank" rel="noopener">Under the hood</a><span>The last turn’s trace and the architecture</span></li>
            </ol>
          </div>
        </li>

        <li className="step">
          <span className="step-no" aria-hidden="true">{no(7)}</span>
          <div className="step-body">
            <h2>Keep the video ready</h2>
            <p className="pr-help">If the network fails, play it full screen with sound. It is a local file and needs no network. Open it in its player on the first frame, in another window.</p>
            <div className="step-act">
              <code className="video-path" id="video-path">{VIDEO}</code>
              <button type="button" className="btn ghost" onClick={copyVideo}>
                {copied ? <><Icon name="check" size={18} />Copied</> : <><CopyIcon />Copy the path</>}
              </button>
            </div>
          </div>
        </li>
      </ol>

      {showWa && (outbox !== null || outboxError) && (
        <section className="outbox" aria-labelledby="ob-h">
          <h2 id="ob-h">WhatsApp outbox</h2>
          <p className="pr-help">The last 20 messages Saathi sent or would have sent on WhatsApp, newest first.</p>
          {outboxError && <p className="err-line">{outboxError}</p>}
          {outbox && outbox.length === 0 && <p className="pr-help small">Nothing sent yet.</p>}
          {outbox && outbox.length > 0 && (
            <ul className="ob-list">
              {outbox.map((e) => (
                <li key={e.id} className={e.ok ? 'ob' : 'ob failed'}>
                  <time dateTime={e.at}>{hhmm(new Date(e.at))}</time>
                  <span className="ob-type">{e.type.replace('_', ' ')}</span>
                  <span className="ob-sum">
                    {e.summary}
                    {e.audio && <em> ({e.audio.format}, {Math.round(e.audio.bytes / 1024)} KB)</em>}
                    {!e.ok && e.error && <em className="ob-err"> Failed: {e.error}</em>}
                  </span>
                  <span className="ob-tags">
                    {e.dry_run && <span className="tag">dry run</span>}
                    <span className="tag">{e.to_user}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {qrOpen && <QrOverlay url={chatUrl} address={chatAddress} onClose={() => setQrOpen(false)} />}
    </div>
  )
}

/** The QR code filling the screen (and the display, when the browser allows full screen). Esc or a tap closes it. */
function QrOverlay({ url, address, onClose }: { url: string; address: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  const [size, setSize] = useState(() => Math.floor(Math.min(innerWidth * 0.86, innerHeight * 0.62)))

  useEffect(() => {
    const el = ref.current
    el?.focus()
    el?.requestFullscreen?.().catch(() => { /* not allowed: the overlay still fills the window */ })
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current() }
    const onFs = () => { if (!document.fullscreenElement) close.current() }
    const onResize = () => setSize(Math.floor(Math.min(innerWidth * 0.86, innerHeight * 0.62)))
    addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFs)
    addEventListener('resize', onResize)
    return () => {
      removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFs)
      removeEventListener('resize', onResize)
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    }
  }, [])

  return (
    <div ref={ref} className="qr-full" role="dialog" aria-modal="true" aria-label="Scan to talk to Saathi" tabIndex={-1} onClick={onClose}>
      <h2>Scan to talk to Saathi</h2>
      <Qr text={url} size={size} label="QR code that opens the Saathi chat in the demo room" />
      <p className="qr-full-url">{address}</p>
      <p className="qr-full-hint">Esc or tap to close</p>
    </div>
  )
}
