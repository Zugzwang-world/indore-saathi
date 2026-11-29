// B9 (CITIZEN): the issue's conversation (contract/README.md, B9: IssueResponse.owner; B8's issue chat). A merged issue
// is one conversation, owned by one agent on the corporation's side (the primary of route()): its status updates come
// in that agent's name, anyone who reported it (or a neighbour) can post, every post is checked first, and it locks
// once the pin is fixed. Used inside the issue sheet and, on its own, on chapter 4's phone. Polls getIssue every 3 s
// unless the parent passes the issue it already polls.
import { useEffect, useRef, useState, type FormEvent } from 'react'
import './issue.css'
import type { AgentId, IssueChatMessage, IssueResponse } from '../../../shared/types'
import { fetchJSON, getIssue } from '../../lib/api'
import { agentLook } from '../../lib/cards'
import { pollVisible } from '../../lib/poll'
import { getUserId } from '../../lib/store'
import { AgentGlyph } from '../cards'
import { hhmm } from './photo'

export interface IssueChatProps {
  room: string
  pinId: string
  /** The issue as the parent already polls it (the sheet); without it the chat polls by itself. */
  issue?: IssueResponse
  /** After a post: the new chat (the parent folds it into its issue). */
  onChat?: (chat: IssueChatMessage[], locked: boolean) => void
  /** The phone's version: a full-height conversation with its own header. */
  phone?: boolean
  /** Posts go as this user (the story's own visitor by default). */
  user?: string
}

const LOCK = <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 11h11v9h-11zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></svg>

export function IssueChat({ room, pinId, issue, onChat, phone, user }: IssueChatProps) {
  const [own, setOwn] = useState<IssueResponse>()
  const [failed, setFailed] = useState<string | null>(null)
  const data = issue ?? own
  const [draft, setDraft] = useState('')
  const [posting, setPosting] = useState(false)
  const [postErr, setPostErr] = useState<string | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (issue) return
    setOwn(undefined)
    return pollVisible(async () => {
      try { setOwn((await getIssue(room, pinId)).data); setFailed(null) } catch (e) { setFailed(e instanceof Error ? e.message : 'The conversation could not be loaded.') }
    }, 3000)
  }, [room, pinId, issue])

  const chat = data?.chat ?? []
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [chat.length])

  const owner: AgentId | undefined = data?.owner
  const look = owner ? agentLook(owner) : undefined
  const locked = Boolean(data?.chat_locked)

  const post = async (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text || posting) return
    setPosting(true)
    setPostErr(null)
    try {
      const r = await fetchJSON<{ chat: IssueChatMessage[]; chat_locked: boolean }>('issue-chat', '/api/issue/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room, pin_id: pinId, text, user: user ?? getUserId() }),
      })
      setDraft('')
      setOwn((d) => (d ? { ...d, chat: r.chat, chat_locked: r.chat_locked } : d))
      onChat?.(r.chat, r.chat_locked)
    } catch (err) {
      setPostErr(err instanceof Error && !/^issue-chat$/.test(err.message) ? err.message : 'The conversation is not available here.')
    } finally {
      setPosting(false)
    }
  }

  return (
    <section className={`ic${phone ? ' phone' : ''}${locked ? ' locked' : ''}`} aria-label="The issue's conversation" style={look ? { ['--a' as string]: look.color } : undefined}>
      <header className="ic-head">
        <span className="ic-owner-ic" aria-hidden="true">{owner ? <AgentGlyph id={owner} size={phone ? 20 : 17} /> : null}</span>
        <span className="ic-owner">
          <b>{look ? look.name : 'City team'}</b>
          <span>{look ? 'owns this issue, for the city' : 'owns this issue'}</span>
        </span>
        <span className={`ic-state${locked ? ' shut' : ''}`}>{locked ? <>{LOCK}Locked</> : 'Open'}</span>
      </header>
      {phone && data && (
        <p className="ic-topic">
          <b>{data.pin.summary}</b>
          <span>{data.pin.place_name} · {data.people} {data.people === 1 ? 'person' : 'people'} · {data.pin.count} {data.pin.count === 1 ? 'report' : 'reports'}</span>
        </p>
      )}
      {!data && !failed && <p className="ic-wait">Opening the conversation…</p>}
      {failed && !data && <p className="is-err" role="alert">{failed}</p>}
      {data && (
        <>
          {chat.length === 0 && !locked && <p className="ic-empty">No messages yet. Seen it too? Say so here.</p>}
          {chat.length > 0 && (
            <ul className="ic-list" ref={listRef}>
              {chat.map((m) => {
                const official = m.from === 'official' || m.from === 'system'
                return (
                  <li key={m.id} className={`ic-msg from-${m.from}`}>
                    {official && <span className="ic-av" aria-hidden="true">{owner ? <AgentGlyph id={owner} size={13} /> : null}</span>}
                    <span className="ic-bub">
                      <span className="ic-who">{m.who ?? (official ? (look?.name ?? 'City team') : 'Citizen')}{official && <small>City</small>}<time>{hhmm(m.at)}</time></span>
                      <span className="ic-text">{m.text}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
          {locked ? (
            <p className="ic-locked">{LOCK}Fixed, so this conversation is closed.</p>
          ) : (
            <form className="ic-form" onSubmit={(e) => void post(e)}>
              <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={280} placeholder="Add to this issue" aria-label="Your message about this issue" enterKeyHint="send" />
              <button type="submit" className="btn primary" disabled={posting || !draft.trim()}>{posting ? 'Checking…' : 'Post'}</button>
            </form>
          )}
          {postErr && <p className="is-err" role="alert">{postErr}</p>}
          <p className="ic-note">Every message is checked first: no names, numbers or abuse.</p>
        </>
      )}
    </section>
  )
}
