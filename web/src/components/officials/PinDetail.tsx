// One pin for an official: what it is, every report in its own words (language, channel, time, the citizen's photo),
// then Assign (the team prefilled from DEFAULT_TEAM) and Close (a photo, required, and a note). The photo is resized in
// the browser to 1280 px and at most 1.5 MB before it is sent.
import { useEffect, useRef, useState } from 'react'
import { DEFAULT_TEAM, TEAMS, type ActionResponse, type Pin, type QueueResponse, type Team } from '../../../shared/types'
import type { Source } from '../../lib/api'
import { CHANNEL_NAME, istWhen, LANG_NAME, postAction, resizePhoto, sampleFor, samplePhoto } from '../../lib/officials'
import { KIND_COLOR, KIND_NAME, timeAgo } from '../../lib/look'
import { Link, withRoom } from '../../lib/router'
import { Icon, KindIcon } from '../bits'
import { Photo } from './Photo'

export type QPin = QueueResponse['pins'][number]

interface Props {
  room: string
  pin: QPin
  mode?: Source
  readOnly: boolean
  onAction: (pin: Pin, result: ActionResult) => void
  /** The last action's outcome on this pin. Kept by the view, so it survives the card moving to the closed list. */
  result?: ActionResult
  onBack?: () => void
  backLabel?: string
}

export interface ActionResult { action: 'assign' | 'close'; notified: number; sample: boolean }

interface Picked { dataUrl: string; bytes: number; w: number; h: number; sample: boolean; drawn?: boolean }

const told = (n: number) => (n === 0 ? 'No live reporters to tell: these reports are simulated.' : n === 1 ? 'Told the 1 person who reported it, in their language.' : `Told the ${n} people who reported it, each in their language.`)

export function PinDetail({ room, pin, mode, readOnly, onAction, result, onBack, backLabel = 'Back to the queue' }: Props) {
  const [team, setTeam] = useState<Team>((pin.assigned_to as Team) ?? DEFAULT_TEAM[pin.kind])
  const [photo, setPhoto] = useState<Picked>()
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState<'assign' | 'close' | 'photo'>()
  const [error, setError] = useState<string>()
  const fileRef = useRef<HTMLInputElement>(null)
  const done = result
  const sampleClosed = result?.action === 'close' && result.sample

  // A different pin starts clean.
  useEffect(() => {
    setTeam((pin.assigned_to as Team) ?? DEFAULT_TEAM[pin.kind])
    setPhoto(undefined); setNote(''); setError(undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin.id])

  const act = async (action: 'assign' | 'close') => {
    setBusy(action)
    setError(undefined)
    try {
      const r = await postAction(
        action === 'assign'
          ? { room, pin_id: pin.id, action, team }
          : { room, pin_id: pin.id, action, photo: photo!.dataUrl, note: note.trim() || undefined },
        mode,
      )
      const res: ActionResponse = r.data
      const sample = action === 'close' && Boolean(photo?.sample)
      if (action === 'close') { setPhoto(undefined); setNote('') }
      onAction(res.pin, { action, notified: res.notified, sample })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That did not go through. Try again.')
    } finally {
      setBusy(undefined)
    }
  }

  const pick = async (file: File | undefined) => {
    if (!file) return
    setBusy('photo')
    setError(undefined)
    try { setPhoto({ ...(await resizePhoto(file)), sample: false }) } catch (e) { setError(e instanceof Error ? e.message : 'That photo could not be read.') }
    finally { setBusy(undefined); if (fileRef.current) fileRef.current.value = '' }
  }
  const useSample = async () => {
    setBusy('photo')
    setError(undefined)
    try { const s = await samplePhoto(sampleFor(pin.kind)); setPhoto({ ...s, sample: true }) }
    catch { setError('The sample photo could not be made. Upload one instead.') }
    finally { setBusy(undefined) }
  }

  const closed = pin.status === 'closed'
  const reporters = new Set(pin.reports.map((r) => r.user)).size

  return (
    <article className="pd" style={{ ['--k' as string]: KIND_COLOR[pin.kind] }} aria-label={`${KIND_NAME[pin.kind]} at ${pin.place_name}`}>
      {onBack && (
        <button type="button" className="pd-back" onClick={onBack}><Icon name="x" size={16} />{backLabel}</button>
      )}
      <header className="pd-head">
        <p className="pd-kind">
          <span className="pd-glyph"><KindIcon kind={pin.kind} size={15} /></span>
          {KIND_NAME[pin.kind]}
          {pin.urgency === 'high' && <span className="tag urgent">Urgent</span>}
          {pin.simulated && <span className="tag sim">simulated</span>}
          <span className={`status s-${pin.status}`}>{pin.status === 'open' ? 'Open' : pin.status === 'assigned' ? 'Assigned' : 'Closed'}</span>
        </p>
        <h3 className="pd-sum">{pin.summary}</h3>
        {pin.summary_hi && <p className="pd-hi" lang="hi">{pin.summary_hi}</p>}
        <p className="pd-place">{pin.place_name}{pin.area && pin.area !== pin.place_name ? `, ${pin.area}` : ''}</p>
        <p className="pd-count">
          <b>{pin.count}</b> {pin.count === 1 ? 'report' : 'reports'} from {reporters} {reporters === 1 ? 'person' : 'people'}, first {timeAgo(pin.first_at)}, latest {timeAgo(pin.last_at)}
        </p>
      </header>

      {done && (
        <p className="pd-done" role="status">
          <Icon name="check" size={16} />
          <span>{done.action === 'close' ? 'Closed as fixed. ' : 'Assigned. '}{told(done.notified)}</span>
        </p>
      )}

      {(pin.assigned_to || closed) && (
        <div className="pd-state">
          {pin.assigned_to && <p><Icon name="check" size={15} />Assigned to <b>{pin.assigned_to}</b>{pin.assigned_at ? ` at ${istWhen(pin.assigned_at)}` : ''}</p>}
          {closed && (
            <div className="pd-closed">
              <p><Icon name="check" size={15} />Closed as fixed{pin.closed_at ? ` at ${istWhen(pin.closed_at)}` : ''}{pin.close_note ? `: ${pin.close_note}` : ''}</p>
              {pin.has_close_photo && <Photo room={room} id={`close:${pin.id}`} mode={mode} alt="The official’s close photo" className="pd-closephoto" version={pin.closed_at} />}
              {pin.has_close_photo && sampleClosed && <p className="pd-meta">Sample photo, AI-generated for the demo</p>}
            </div>
          )}
        </div>
      )}

      {readOnly ? (
        <div className="pd-ro">
          <p>This is the public city room, so it is read-only.</p>
          <Link className="link" href={withRoom('/official', 'demo')}>Use the demo room to act</Link>
        </div>
      ) : !closed && (
        <div className="pd-actions">
          <section className="pd-act" aria-label="Assign">
            <h4>Assign a team</h4>
            <div className="pd-row">
              <label className="sr-only" htmlFor={`team-${pin.id}`}>Team</label>
              <select id={`team-${pin.id}`} className="pd-select" value={team} onChange={(e) => setTeam(e.target.value as Team)}>
                {TEAMS.map((t) => <option key={t} value={t}>{t}{t === DEFAULT_TEAM[pin.kind] ? ' (usual for this kind)' : ''}</option>)}
              </select>
              <button type="button" className="btn pd-assign" onClick={() => act('assign')} disabled={Boolean(busy) || pin.assigned_to === team}>
                {busy === 'assign' ? 'Assigning…' : pin.assigned_to ? (pin.assigned_to === team ? 'Assigned' : 'Reassign') : 'Assign'}
              </button>
            </div>
          </section>

          <section className="pd-act" aria-label="Close">
            <h4>Close as fixed</h4>
            <p className="pd-help">A photo of the fix is required. The people who reported it see it in their chat as proof; it never goes on the public map.</p>
            {photo ? (
              <div className="pd-picked">
                <img src={photo.dataUrl} alt={photo.sample ? 'Sample close photo' : 'Your close photo'} />
                <div>
                  <p><b>{photo.sample ? 'Sample photo' : 'Your photo'}</b>{photo.drawn ? ', drawn here' : ''}</p>
                  <p className="pd-meta">{photo.w}×{photo.h}, {(photo.bytes / 1024).toFixed(0)} KB</p>
                  <button type="button" className="pd-link" onClick={() => setPhoto(undefined)}>Remove it</button>
                </div>
              </div>
            ) : (
              <div className="pd-row">
                <button type="button" className="btn ghost" onClick={() => fileRef.current?.click()} disabled={Boolean(busy)}>
                  <Icon name="file" size={18} />{busy === 'photo' ? 'Resizing…' : 'Upload a photo'}
                </button>
                <button type="button" className="btn ghost" onClick={useSample} disabled={Boolean(busy)}>Use sample photo</button>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => void pick(e.target.files?.[0])} />
              </div>
            )}
            <label className="pd-note">
              <span>Note to the reporters, optional</span>
              <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={160} placeholder="Bins emptied and the area swept" />
            </label>
            <button type="button" className="btn pd-close" onClick={() => act('close')} disabled={Boolean(busy) || !photo}>
              {busy === 'close' ? 'Closing…' : 'Close as fixed'}
            </button>
          </section>
        </div>
      )}
      {error && <p className="pd-error" role="alert">{error}</p>}

      <section className="pd-reports" aria-label="Reports">
        <h4>{pin.reports.length === 1 ? 'The report' : `The ${pin.reports.length} reports`}, in their own words</h4>
        <ol>
          {[...pin.reports].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).map((r) => (
            <li key={r.id} className="pd-report">
              <p className="pd-r-meta">
                <span className="pd-lang">{LANG_NAME[r.lang] ?? r.lang}</span>
                <span>{CHANNEL_NAME[r.channel] ?? r.channel}</span>
                <span>{istWhen(r.at)}</span>
              </p>
              <p className="pd-r-text" lang={r.lang === 'hi' ? 'hi' : 'en'}>{r.text}</p>
              {r.has_photo && <Photo room={room} id={r.id} mode={mode} alt="The citizen’s photo" className="pd-thumb" />}
            </li>
          ))}
        </ol>
      </section>
    </article>
  )
}
