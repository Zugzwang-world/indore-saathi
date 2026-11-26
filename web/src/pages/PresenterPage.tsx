// `/presenter` the founder's controls: one-tap reset of the demo room, the room WhatsApp reports land in, the QR
// code large, and links into the demo room.
import { useEffect, useState } from 'react'
import './presenter.css'
import type { HealthResponse, ResetResponse } from '../../shared/types'
import { getHealth, getWhatsappRoom, resetRoom, setWhatsappRoom, type Source } from '../lib/api'
import { Link, useLocation, withRoom } from '../lib/router'
import { Icon, Mark } from '../components/bits'
import { Qr } from '../components/Qr'

type ResetState =
  | { s: 'idle' }
  | { s: 'busy' }
  | { s: 'done'; res: ResetResponse; source: Source; at: Date }
  | { s: 'error'; message: string }

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export default function PresenterPage() {
  const { search } = useLocation()
  const asked = search.get('room')
  const [qrRoom, setQrRoom] = useState<'city' | 'demo'>(asked === 'city' ? 'city' : 'demo')
  const [reset, setReset] = useState<ResetState>({ s: 'idle' })
  const [wa, setWa] = useState<{ room: 'city' | 'demo'; source: Source } | null>(null)
  const [waBusy, setWaBusy] = useState(false)
  const [waError, setWaError] = useState('')
  const [health, setHealth] = useState<HealthResponse | undefined>()

  useEffect(() => {
    getWhatsappRoom().then(setWa).catch(() => setWaError('Could not read the setting. Try again in a moment.'))
    getHealth().then(setHealth)
  }, [])

  const doReset = async () => {
    setReset({ s: 'busy' })
    try {
      const r = await resetRoom('demo')
      setReset({ s: 'done', res: r.data, source: r.source, at: new Date() })
      getHealth().then(setHealth)
    } catch (e) {
      setReset({ s: 'error', message: e instanceof Error ? e.message : 'The reset failed.' })
    }
  }

  const pickWa = async (room: 'city' | 'demo') => {
    if (waBusy || wa?.room === room) return
    setWaBusy(true)
    setWaError('')
    try {
      const source = await setWhatsappRoom(room)
      setWa({ room, source })
    } catch {
      setWaError('Could not save the setting. Try again in a moment.')
    }
    setWaBusy(false)
  }

  const chatUrl = `${location.origin}/chat${qrRoom !== 'city' ? `?room=${qrRoom}` : ''}`

  return (
    <div className="presenter">
      <header className="pr-top">
        <Mark size={34} />
        <div>
          <h1>Presenter</h1>
          <p>Controls for showing Indore Saathi live</p>
        </div>
      </header>

      <main className="pr-grid">
        <div className="pr-controls">
          <section className="pr-card" aria-labelledby="reset-h">
            <h2 id="reset-h">Demo room</h2>
            <p className="pr-help">Puts the demo room back to its seeded reports, so the next run starts clean. The public city map is never touched.</p>
            <button type="button" className="btn primary big reset-btn" onClick={doReset} disabled={reset.s === 'busy'}>
              <Icon name="reset" size={20} />{reset.s === 'busy' ? 'Resetting the demo room…' : 'Reset the demo room'}
            </button>
            <div className="pr-result" role="status" aria-live="polite">
              {reset.s === 'done' && (
                <p className="ok-line">
                  <Icon name="check" size={18} />
                  <span>
                    Reset at {reset.at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}: {plural(reset.res.pins, 'pin', 'pins')} from {plural(reset.res.reports, 'report', 'reports')} and {plural(reset.res.events, 'event', 'events')}, all simulated.
                    {reset.source === 'fixture' && ' (Sample answer: the live API is not reachable from this page.)'}
                  </span>
                </p>
              )}
              {reset.s === 'error' && <p className="err-line">The reset did not go through: {reset.message}</p>}
            </div>
            <nav className="pr-links">
              <a className="link" href={withRoom('/', 'demo')} target="_blank" rel="noopener">Demo map</a>
              <a className="link" href={withRoom('/chat', 'demo')} target="_blank" rel="noopener">Demo chat</a>
              <a className="link" href={withRoom('/how', 'demo')} target="_blank" rel="noopener">Under the hood</a>
              <a className="link" href={withRoom('/', 'city')} target="_blank" rel="noopener">City map</a>
            </nav>
          </section>

          <section className="pr-card" aria-labelledby="wa-h">
            <h2 id="wa-h">WhatsApp reports land in</h2>
            <div className="seg" role="radiogroup" aria-labelledby="wa-h">
              {(['city', 'demo'] as const).map((r) => (
                <button key={r} type="button" role="radio" aria-checked={wa?.room === r} disabled={waBusy || !wa}
                  onClick={() => pickWa(r)}>
                  {r === 'city' ? 'The city map' : 'The demo room'}
                </button>
              ))}
            </div>
            <p className="pr-help">
              {wa === null ? 'Reading the setting…' : wa.room === 'city'
                ? 'Messages to the WhatsApp number go on the public city map.'
                : 'Messages to the WhatsApp number go to the demo room, next to the presenter’s reports.'}
              {wa?.source === 'fixture' && ' Saved in this browser only: /api/state is not reachable from this page.'}
            </p>
            {waError && <p className="err-line">{waError}</p>}
          </section>

          {health && (
            <section className="pr-card" aria-labelledby="spend-h">
              <h2 id="spend-h">Today’s budget</h2>
              <ul className="spend">
                {health.spend.map((s) => (
                  <li key={s.provider}>
                    <b>{s.provider === 'anthropic' ? 'Claude' : 'ElevenLabs'}</b>
                    <span>{s.today_usd.toFixed(2)} of {s.daily_cap_usd} USD today, {s.total_usd.toFixed(2)} of {s.total_cap_usd} in all</span>
                    <span className="meter" aria-hidden="true"><i style={{ width: `${Math.min(100, (s.today_usd / Math.max(s.daily_cap_usd, 0.01)) * 100)}%` }} /></span>
                  </li>
                ))}
              </ul>
              {health.capped && <p className="err-line">At the cap: replies are short notices and pins come from the rules sorter.</p>}
            </section>
          )}
        </div>

        <section className="pr-qr" aria-labelledby="qr-h">
          <h2 id="qr-h">Scan to talk to Saathi</h2>
          <Qr text={chatUrl} size={340} label={`QR code that opens the Saathi chat in the ${qrRoom} room`} />
          <p className="qr-url">{chatUrl.replace(/^https?:\/\//, '')}</p>
          <p className="qr-room" id="qr-room">Reports from this code go to</p>
          <div className="seg small" role="radiogroup" aria-labelledby="qr-room">
            {(['demo', 'city'] as const).map((r) => (
              <button key={r} type="button" role="radio" aria-checked={qrRoom === r} onClick={() => setQrRoom(r)}>
                {r === 'demo' ? 'The demo room' : 'The city map'}
              </button>
            ))}
          </div>
          <Link className="link" href={withRoom('/chat', qrRoom)}>Open this chat here</Link>
        </section>
      </main>
    </div>
  )
}
