// B8 (REPORT lane): the issue page as a sheet that opens from any pin, on the story's map and on /map. Kind, place,
// summary, the count of people, the public photos with their "taken live" badges, the verified or unconfirmed label,
// and the status timeline (reported → confirmed → assigned → on the way → done → verified → Fixed, with the Fixed photo
// last). Data: lib/api getIssue(room, pinId), polled every 3 seconds while open. Public: no reporters, no raw text.
// Drop order 6: the chat on the issue (POST /api/issue/chat), checked before it posts, locked once it is fixed.
import { useEffect, useState, type FormEvent } from 'react'
import './issue.css'
import type { IssueChatMessage, IssuePhoto, IssueResponse, IssueStage } from '../../../shared/types'
import { fetchJSON, getIssue } from '../../lib/api'
import { getUserId } from '../../lib/store'
import { KIND_NAME, kindVar, STATUS_NAME, timeAgo } from '../../lib/look'
import { pollVisible } from '../../lib/poll'
import { KindIcon } from '../bits'
import { hhmm } from './photo'

export interface IssueSheetProps {
  room: string
  pinId: string
  onClose: () => void
  /** Inside the story, the sheet sits in its panel instead of covering the page. */
  inline?: boolean
}

const STAGE_NAME: Record<IssueStage, string> = {
  reported: 'Reported', confirmed: 'Confirmed', assigned: 'Assigned', on_the_way: 'On the way', done: 'Done', verified: 'Verified', fixed: 'Fixed',
}
const BY_NAME = { photo: 'a matching live photo', reporters: '2 or more people', crew: 'the crew’s photo' } as const

const CHECK = <svg viewBox="0 0 16 16" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.6" /></svg>
const QUESTION = <svg viewBox="0 0 16 16" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6" /><path d="M6.3 6.2a1.8 1.8 0 1 1 2.5 1.7c-.5.2-.8.6-.8 1.1v.4M8 11.6v.1" /></svg>

export function IssueSheet({ room, pinId, onClose, inline }: IssueSheetProps) {
  const [data, setData] = useState<IssueResponse>()
  const [failed, setFailed] = useState<string | null>(null)
  const [big, setBig] = useState<IssuePhoto | null>(null)
  const [draft, setDraft] = useState('')
  const [posting, setPosting] = useState(false)
  const [postErr, setPostErr] = useState<string | null>(null)

  const post = async (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text || posting) return
    setPosting(true)
    setPostErr(null)
    try {
      const r = await fetchJSON<{ chat: IssueChatMessage[]; chat_locked: boolean }>('issue-chat', '/api/issue/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room, pin_id: pinId, text, user: getUserId() }),
      })
      setDraft('')
      setData((d) => (d ? { ...d, chat: r.chat, chat_locked: r.chat_locked } : d))
    } catch (err) {
      setPostErr(err instanceof Error && !/^issue-chat$/.test(err.message) ? err.message : 'The chat is not available here.')
    } finally {
      setPosting(false)
    }
  }

  useEffect(() => {
    setData(undefined)
    setFailed(null)
    return pollVisible(async () => {
      try {
        const r = await getIssue(room, pinId)
        setData(r.data)
        setFailed(null)
      } catch (e) {
        setFailed(e instanceof Error ? e.message : 'The issue could not be loaded.')
      }
    }, 3000)
  }, [room, pinId])

  // Escape closes the overlay (not the inline panel, which the story controls).
  useEffect(() => {
    if (inline) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (big) setBig(null); else onClose() } }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [inline, onClose, big])

  const p = data?.pin
  const body = (
    <section className={inline ? 'issue-sheet inline' : 'issue-sheet'} aria-label="The issue" style={p ? { ['--k' as string]: kindVar(p.kind) } : undefined}>
      <header className="is-head">
        {p ? (
          <span className="is-kind"><span className={p.simulated ? 'is-icon sim' : 'is-icon'}><KindIcon kind={p.kind} size={15} /></span>{KIND_NAME[p.kind]}</span>
        ) : <span className="is-kind">The issue</span>}
        {p && <span className={`is-status s-${p.status}`}>{p.status === 'closed' ? 'Fixed' : STATUS_NAME[p.status]}</span>}
        <button type="button" className="is-close" onClick={onClose} aria-label="Close the issue">
          <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>

      {!data && !failed && <p className="is-wait">Loading the issue…</p>}
      {failed && !data && <p className="is-err" role="alert">{failed}</p>}

      {data && p && (
        <>
          <h2 className="is-sum">{p.summary}</h2>
          {p.summary_hi && <p className="is-hi" lang="hi">{p.summary_hi}</p>}
          <p className="is-place">{p.place_name}{p.area && p.area !== p.place_name ? `, ${p.area}` : ''}</p>

          <div className="is-facts">
            {p.verified ? (
              <span className="is-badge ok" title={p.verified_by?.length ? `Verified by ${p.verified_by.map((b) => BY_NAME[b]).join(' and ')}` : 'Verified'}>{CHECK}Verified</span>
            ) : (
              <span className="is-badge unk" title="Waiting for a matching photo or a second person">{QUESTION}Unconfirmed</span>
            )}
            {/* "People" are distinct reporters: 2 reports from one device read "2 reports, 1 person". */}
            {data.people === p.count ? (
              <span className="is-fact"><b>{data.people}</b> {data.people === 1 ? 'person' : 'people'} reported this</span>
            ) : (
              <span className="is-fact"><b>{p.count}</b> {p.count === 1 ? 'report' : 'reports'}, <b>{data.people}</b> {data.people === 1 ? 'person' : 'people'}</span>
            )}
            {p.last_at && <span className="is-fact dim">latest {timeAgo(p.last_at)}</span>}
            {p.simulated && <span className="is-fact sim">simulated</span>}
          </div>
          {p.verified && p.verified_by?.length ? (
            <p className="is-why">Verified by {p.verified_by.map((b) => BY_NAME[b]).join(' and ')}.</p>
          ) : !p.verified ? (
            <p className="is-why">Unconfirmed until a matching live photo or a second person confirms it. It stays on the map either way.</p>
          ) : null}

          {data.photos.length > 0 && (
            <div className="is-photos" role="list" aria-label="Photos">
              {data.photos.map((ph, i) => {
                const fixed = ph.source === 'crew' && p.status === 'closed' && i === data.photos.length - 1
                return (
                  <figure key={ph.url} className={fixed ? 'is-photo fixed' : 'is-photo'} role="listitem">
                    <button type="button" className="is-ph-btn" onClick={() => setBig(ph)} aria-label={`Open the photo, ${ph.badge}`}>
                      <img src={ph.url} alt={ph.source === 'crew' ? 'The crew’s photo of the fix' : 'A citizen’s live photo of the problem'} loading="lazy" />
                      {fixed && <span className="is-ph-flag">Fixed</span>}
                    </button>
                    <figcaption>
                      <span className="is-ph-badge">{ph.source === 'crew' ? CHECK : null}{ph.badge}</span>
                      {ph.sample && <span className="is-ph-sample">sample photo</span>}
                    </figcaption>
                  </figure>
                )
              })}
            </div>
          )}

          <ol className="is-time" aria-label="What has happened">
            {data.timeline.map((s) => (
              <li key={s.stage} className={s.done ? 'done' : 'todo'}>
                <span className="is-dot" aria-hidden="true">{s.done ? CHECK : null}</span>
                <span className="is-st">
                  <b>{STAGE_NAME[s.stage]}</b>
                  {s.note && <small>{s.note}</small>}
                </span>
                <time>{s.at ? hhmm(s.at) : s.done ? '' : '…'}</time>
                <span className="sr-only">{s.done ? 'done' : 'not yet'}</span>
              </li>
            ))}
          </ol>
          <div className="is-chat">
            <h3>Talk about this issue</h3>
            {(data.chat ?? []).length === 0 && !data.chat_locked && <p className="is-chat-empty">No messages yet. Seen it too? Say so here.</p>}
            {(data.chat ?? []).length > 0 && (
              <ul className="is-chat-list">
                {(data.chat ?? []).map((m) => (
                  <li key={m.id} className={`from-${m.from}`}>
                    <span className="is-chat-who">{m.who ?? (m.from === 'official' ? 'City team' : 'Citizen')}<time>{hhmm(m.at)}</time></span>
                    <span className="is-chat-text">{m.text}</span>
                  </li>
                ))}
              </ul>
            )}
            {data.chat_locked ? (
              <p className="is-chat-locked">This issue is fixed, so its chat is closed.</p>
            ) : (
              <form className="is-chat-form" onSubmit={(e) => void post(e)}>
                <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={280} placeholder="Add a message" aria-label="Your message about this issue" enterKeyHint="send" />
                <button type="submit" className="btn primary" disabled={posting || !draft.trim()}>{posting ? 'Checking…' : 'Post'}</button>
              </form>
            )}
            {postErr && <p className="is-err" role="alert">{postErr}</p>}
            <p className="is-chat-note">Every message is checked first: no names, numbers or abuse.</p>
          </div>

          <p className="is-foot">Live from this room. No names, numbers or reporters are shown.{p.simulated ? ' This pin is simulated, part of the seeded background.' : ''}</p>
        </>
      )}

      {big && (
        <div className="is-big" role="dialog" aria-modal="true" aria-label="The photo">
          <button type="button" className="is-big-scrim" onClick={() => setBig(null)} aria-label="Close the photo" />
          <figure>
            <img src={big.url} alt="" />
            <figcaption>{big.badge}{big.sample ? ' · sample photo' : ''}</figcaption>
          </figure>
        </div>
      )}
    </section>
  )
  if (inline) return body
  return (
    <div className="issue-layer">
      <button type="button" className="issue-scrim" aria-label="Close the issue" onClick={onClose} />
      {body}
    </div>
  )
}
