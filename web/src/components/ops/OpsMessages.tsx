// The City Ops message types, drawn like a group chat (contract/README.md, City Ops; OpsMessage in shared/types.ts):
// text and voice (a voice message shows its transcript), the proposal card (Approve, and Edit on each number, with the
// counted number kept in view once the official changes it), the task card (agent, place, crew, status), a crew photo
// with the AI photo check's verdict, and system lines ("Sanitation: on it."). /ops and the tour's chapter 4 use these
// through OpsChat; /crew can use them too.
import { useState, type CSSProperties, type ReactNode } from 'react'
import type { AgentId, DecideResponse, ForecastResponse, OpsMessage, Proposal, Task } from '../../../shared/types'
import { DecisionCards } from '../model'
import { MotionCardView } from '../cards'
import { cardsFromOps, cardsFromTask } from '../../lib/cards'
import { AGENT_BY_ID } from '../../lib/ops'
import { Icon } from '../bits'
import { Avatar, CrewName, Glyph, hhmm, isAgent, isSamplePhoto, StatusChip, whoColor, whoName, type Who } from './bits'
import { tr, type UiLang } from './strings'

export interface MsgCtx {
  lang: UiLang
  tasks: Map<string, Task>
  proposals: Map<string, Proposal>
  /** Writes are refused here (the city room): no Approve, no Edit. */
  readOnly: boolean
  /** Spoken replies by message id (audio is streamed, never stored). */
  audio: Record<string, string>
  /** The official's own recordings, by the id of the message the server stored for them. */
  voiceUrls: Record<string, string>
  playing: string | null
  /** A message whose voice could not start on its own (no tap on the page yet): its play button asks for one. */
  needTap: string | null
  onPlay: (id: string, src: string) => void
  /** The proposal being approved or edited right now. */
  acting: string | null
  onApprove: (p: Proposal) => void
  onEdit: (t: Task, size: number) => Promise<void>
  /** A task card's crew link: the agent's chat with its crew. */
  onCrew?: (agent: AgentId) => void
  /** Which side the crew sits on: in an agent's chat the crew's lines are on the right. */
  view: 'group' | AgentId
  /** B8 MODEL: tonight's forecast, for the "Tonight's risk" post's decision cards (loaded once that post is there). */
  forecast?: ForecastResponse | null
  room?: string
  onDecided?: (r: DecideResponse) => void
  /** B12 (R32): the story's chief chat: a plan card shows here as one line that opens its agent's chat. */
  chief?: boolean
}

const txt = (m: OpsMessage, lang: UiLang) => (lang === 'hi' && m.text_hi ? m.text_hi : m.text)
const isHi = (m: OpsMessage, lang: UiLang) => (lang === 'hi' && Boolean(m.text_hi)) || m.lang === 'hi'
const what = (t: Task, lang: UiLang) => (lang === 'hi' && t.what_hi ? t.what_hi : t.what_en)
const unit = (t: Task, lang: UiLang) => (lang === 'hi' && t.unit_hi ? t.unit_hi : t.unit_en)
const sender = (m: OpsMessage) => (m.type === 'system' ? `sys:${m.id}` : `${m.from}:${m.crew_name ?? ''}`)

export function MessageList({ messages, ctx }: { messages: OpsMessage[]; ctx: MsgCtx }) {
  return (
    <>
      {messages.map((m, i) => {
        const prev = messages[i - 1]
        const first = !prev || sender(prev) !== sender(m) || Date.parse(m.at) - Date.parse(prev.at) > 5 * 60_000
        return <MessageRow key={m.id} m={m} first={first} ctx={ctx} />
      })}
    </>
  )
}

function MessageRow({ m, first, ctx }: { m: OpsMessage; first: boolean; ctx: MsgCtx }) {
  const { lang } = ctx
  if (m.type === 'system') return <SystemLine m={m} lang={lang} />
  if (m.from === 'official') {
    return (
      <div className="row oc-row mine">
        <div className="bubble citizen oc-bubble">
          {m.type === 'voice' && <VoiceLine id={m.id} src={ctx.voiceUrls[m.id]} ctx={ctx} />}
          <p className={m.type === 'voice' ? 'heard' : undefined} lang={isHi(m, lang) ? 'hi' : undefined}>{txt(m, lang)}</p>
          <time>{hhmm(m.at)}</time>
        </div>
      </div>
    )
  }
  if (ctx.chief && ctx.view === 'group' && m.type === 'proposal') return <WaitingLine m={m} ctx={ctx} />
  const crewSide = m.from === 'crew'
  const who: Who | null = m.from === 'chief' ? 'chief' : isAgent(m.from) ? m.from : null
  // In an agent's chat the crew is on the right; in the group the crew never posts.
  const right = crewSide && ctx.view !== 'group'
  const color = who ? whoColor(who) : crewSide && ctx.view !== 'group' ? whoColor(ctx.view) : 'var(--muted)'
  let body: ReactNode
  if (m.type === 'proposal') body = <ProposalCard m={m} ctx={ctx} />
  else if (m.type === 'task') body = <TaskCard m={m} ctx={ctx} />
  else if (m.type === 'photo') body = <PhotoCard m={m} ctx={ctx} />
  else body = <TextBubble m={m} ctx={ctx} />
  return (
    <div className={`row oc-row ${right ? 'crew' : 'theirs'}${first ? ' first' : ''}`} style={{ '--a': color } as CSSProperties}>
      {!right && <span className="oc-avslot">{first && (who ? <Avatar who={who} size={30} /> : <CrewAvatar name={m.crew_name} />)}</span>}
      <div className="oc-col">
        {first && m.type !== 'task' && (
          <span className="oc-name">
            {who ? whoName(who, lang) : <CrewName name={m.crew_name ?? tr(lang, 'crew')} />}
          </span>
        )}
        {body}
      </div>
    </div>
  )
}

function CrewAvatar({ name }: { name?: string }) {
  const n = (name ?? '?').trim().charAt(0).toUpperCase() || '?'
  return <span className="oc-av crew" aria-hidden="true" style={{ width: 30, height: 30 }}>{n}</span>
}

function partKicker(m: OpsMessage, lang: UiLang) {
  if (m.part === 'brief') return tr(lang, 'brief')
  if (m.part === 'lessons') return tr(lang, 'lessons')
  if (m.part === 'flag') return tr(lang, 'flag')
  if (m.part === 'risk') return tr(lang, 'risk')
  return null
}

/** B8 MODEL: the chief's "Tonight's risk" post: its heading line, then its decision cards with Approve (the post's own
 *  lines when the forecast is not loaded, or the night has turned and its cards are gone). */
function RiskBody({ m, ctx }: { m: OpsMessage; ctx: MsgCtx }) {
  const { lang } = ctx
  const ids = m.decision_ids ?? []
  const decisions = (ctx.forecast?.decisions ?? []).filter((d) => ids.includes(d.id))
  const text = txt(m, lang)
  if (!decisions.length || !ctx.room) return <p className="oc-text" lang={isHi(m, lang) ? 'hi' : undefined}>{text}</p>
  return (
    <>
      <p className="oc-text" lang={isHi(m, lang) ? 'hi' : undefined}>{text.split('\n')[0]}</p>
      <div className="oc-risk">
        <DecisionCards room={ctx.room} decisions={decisions} slots={ctx.forecast?.slots} readOnly={ctx.readOnly} onApproved={ctx.onDecided} compact lang={lang} />
      </div>
    </>
  )
}

/** B12: the chief's answer reaches the page on one line (the server joins its whitespace), so in the story's chief chat
 *  a list it wrote ("- a - b", "1. a 2. b") is set one item per line again. Only when there are two items or more. */
function listLines(t: string): string {
  // A list: three items or more, or two after a colon (so a dash in a sentence stays where it is).
  const isList = (n: number, afterColon: RegExp) => n >= 3 || (n >= 2 && afterColon.test(t))
  const dashes = (t.match(/(^|\s)[-•]\s+\S/g) ?? []).length
  if (isList(dashes, /(^|:)\s*[-•]\s/)) return t.replace(/\s+([-•])\s+(?=\S)/g, '\n$1 ')
  const numbers = (t.match(/(^|\s)\d{1,2}[.)]\s+\S/g) ?? []).length
  if (isList(numbers, /(^|:)\s*\d{1,2}[.)]\s/)) return t.replace(/\s+(\d{1,2}[.)])\s+(?=\S)/g, '\n$1 ')
  return t
}

function TextBubble({ m, ctx }: { m: OpsMessage; ctx: MsgCtx }) {
  const { lang } = ctx
  // The story's chief chat (rule 4): no capitals label over the brief.
  const kicker = ctx.chief && m.part === 'brief' ? null : partKicker(m, lang)
  const src = ctx.audio[m.id] ?? m.audio_url
  return (
    <div className={`bubble saathi oc-bubble${m.part ? ` part-${m.part}` : ''}`}>
      {kicker && <p className="oc-kicker" lang={lang === 'hi' ? 'hi' : undefined}>{m.part === 'flag' && <Icon name="close" size={13} />}{kicker}</p>}
      {m.type === 'voice' && <VoiceLine id={m.id} ctx={ctx} />}
      {m.part === 'risk' && m.decision_ids?.length ? <RiskBody m={m} ctx={ctx} /> : <p className={`oc-text${m.type === 'voice' ? ' heard' : ''}`} lang={isHi(m, lang) ? 'hi' : undefined}>{ctx.chief && m.from === 'chief' && !m.part ? listLines(txt(m, lang)) : txt(m, lang)}</p>}
      {m.type === 'photo' || !src ? null : <PlayButton id={m.id} src={src} ctx={ctx} brief={m.part === 'brief'} />}
      <time>{hhmm(m.at)}</time>
    </div>
  )
}

function PlayButton({ id, src, ctx, brief }: { id: string; src: string; ctx: MsgCtx; brief?: boolean }) {
  const on = ctx.playing === id
  const ask = ctx.needTap === id
  return (
    <button type="button" className={`say-btn${on ? ' on' : ''}${ask ? ' ask' : ''}`} onClick={() => ctx.onPlay(id, src)}>
      <Icon name="play" size={14} />{on ? tr(ctx.lang, 'playing') : brief ? tr(ctx.lang, 'playBrief') : tr(ctx.lang, 'play')}
    </button>
  )
}

/** A voice message's play line; its words are the transcript under it. */
function VoiceLine({ id, src, ctx }: { id: string; src?: string; ctx: MsgCtx }) {
  const on = ctx.playing === id
  return (
    <div className="voice-note">
      {src ? (
        <button type="button" className="vn-play" onClick={() => ctx.onPlay(id, src)} aria-label={tr(ctx.lang, 'play')}>
          <Icon name="play" size={16} />
        </button>
      ) : <span className="vn-play idle"><Icon name="mic" size={16} /></span>}
      <span className={on ? 'vn-wave on' : 'vn-wave'} aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ height: `${30 + ((i * 37) % 70)}%` }} />)}
      </span>
    </div>
  )
}

/** An agent's `urgent` line (agents.json: "{agent}: urgent. ..." / "{agent}: ज़रूरी। ...") carries the alarm tone. */
const URGENT_LINE = /^[^:]{1,40}:\s*(urgent|(\u091C\u093C?|\u095B)\u0930\u0942\u0930\u0940)\s*[.\u0964]/i

export function SystemLine({ m, lang }: { m: OpsMessage; lang: UiLang }) {
  const who = m.from === 'chief' ? 'chief' : isAgent(m.from) ? m.from : null
  const urgent = URGENT_LINE.test(m.text) || URGENT_LINE.test(m.text_hi ?? '')
  return (
    <div className={`oc-sys${who ? ' agent' : ''}${urgent ? ' urgent' : ''}`} style={who ? ({ '--a': whoColor(who) } as CSSProperties) : undefined}>
      {who && <Avatar who={who} size={22} />}
      <span lang={isHi(m, lang) ? 'hi' : undefined}>{txt(m, lang)}</span>
      <time>{hhmm(m.at)}</time>
    </div>
  )
}

// ---- B12 (R32): in the chief's chat, a plan that waits is one line; Approve lives in its agent's own chat ----

function WaitingLine({ m, ctx }: { m: OpsMessage; ctx: MsgCtx }) {
  const { lang } = ctx
  const p = m.proposal_id ? ctx.proposals.get(m.proposal_id) : undefined
  const items = (p?.task_ids ?? (m.task_id ? [m.task_id] : [])).map((id) => ctx.tasks.get(id)).filter((t): t is Task => Boolean(t)).sort((a, b) => a.order - b.order)
  const agent: AgentId | undefined = items[0]?.agent ?? (isAgent(m.from) ? m.from : undefined)
  const waiting = p ? p.status !== 'dispatched' : items.some((t) => t.status === 'proposed' || t.status === 'approved')
  if (!agent || !waiting) return null
  const name = whoName(agent, lang)
  return (
    <div className="oc-sys agent oc-wait" style={{ '--a': whoColor(agent) } as CSSProperties}>
      <Avatar who={agent} size={22} />
      <button type="button" className="oc-wait-btn" onClick={() => ctx.onCrew?.(agent)} aria-label={tr(lang, 'openWaiting', { agent: name })}>
        <span lang={lang === 'hi' ? 'hi' : undefined}>{tr(lang, 'waiting', { agent: name })}</span>
      </button>
      <time>{hhmm(m.at)}</time>
    </div>
  )
}

// ---- The proposal card: the chief's plan, Approve and Edit ----

function ProposalCard({ m, ctx }: { m: OpsMessage; ctx: MsgCtx }) {
  const { lang } = ctx
  const p = m.proposal_id ? ctx.proposals.get(m.proposal_id) : undefined
  const items = (p?.task_ids ?? []).map((id) => ctx.tasks.get(id)).filter((t): t is Task => Boolean(t)).sort((a, b) => a.order - b.order)
  const title = p ? (lang === 'hi' && p.title_hi ? p.title_hi : p.title_en) : txt(m, lang)
  const busy = ctx.acting === p?.id
  const editable = Boolean(p) && p!.status === 'proposed' && !ctx.readOnly
  return (
    <div className={`oc-card oc-prop${p?.urgent ? ' urgent' : ''}`} role="group" aria-label={title}>
      <p className="oc-kicker" lang={lang === 'hi' ? 'hi' : undefined}>{tr(lang, p?.source === 'model' || m.part === 'risk' ? 'risk' : p && p.source !== 'plan' ? 'proposal' : 'plan')}</p>
      <p className="op-title" lang={lang === 'hi' && p?.title_hi ? 'hi' : undefined}>{title}</p>
      {items.length > 0 ? (
        <ol className="op-items">
          {items.map((t) => <PlanItem key={t.id} t={t} ctx={ctx} editable={editable && !busy} />)}
        </ol>
      ) : <p className="op-empty">{txt(m, lang)}</p>}
      {p && (
        <div className="op-foot">
          {p.status === 'dispatched' ? (
            <p className="op-done"><Icon name="check" size={16} />{tr(lang, 'dispatchedAll')}{p.dispatched_at ? `, ${hhmm(p.dispatched_at)}` : ''}</p>
          ) : (
            <button type="button" className="btn primary op-approve" disabled={ctx.readOnly || busy || ctx.acting !== null}
              onClick={() => ctx.onApprove(p)}>
              {busy ? <span className="wait">{tr(lang, 'dispatching')}</span> : <><Icon name="check" size={18} />{p.status === 'approved' ? tr(lang, 'dispatch') : tr(lang, 'approve')}</>}
            </button>
          )}
          <time>{hhmm(m.at)}</time>
        </div>
      )}
    </div>
  )
}

function PlanItem({ t, ctx, editable }: { t: Task; ctx: MsgCtx; editable: boolean }) {
  const { lang } = ctx
  const [draft, setDraft] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const edited = Boolean(t.edited_by_official && t.counted_size !== undefined && t.counted_size !== t.crew_size)
  const save = async () => {
    if (draft === null) return
    if (draft === t.crew_size) { setDraft(null); return }
    setSaving(true)
    try { await ctx.onEdit(t, draft) } finally { setSaving(false); setDraft(null) }
  }
  const a = AGENT_BY_ID.get(t.agent)
  return (
    <li className={`op-item${edited ? ' edited' : ''}`} style={{ '--a': whoColor(t.agent) } as CSSProperties}>
      <Avatar who={t.agent} size={32} />
      <div className="op-main">
        <span className="op-agent">
          <b>{whoName(t.agent, lang)}</b>
          {t.with?.map((w) => <span key={w} className="tag sm op-with"><Glyph d={AGENT_BY_ID.get(w)?.icon ?? ''} size={12} />{whoName(w, lang)}</span>)}
          {t.urgent && <span className="oc-urgent">{tr(lang, 'urgent')}</span>}
        </span>
        <span className="op-what" lang={lang === 'hi' && t.what_hi ? 'hi' : undefined}>{what(t, lang)}</span>
        {t.from_time && <span className="op-from">{tr(lang, 'from', { t: t.from_time })}</span>}
        {t.status !== 'proposed' && <StatusChip status={t.status} lang={lang} />}
      </div>
      <div className="op-num">
        <b className="op-n" aria-label={`${t.crew_size} ${unit(t, lang)}`}>{t.crew_size}</b>
        <span className="op-unit">{unit(t, lang)}</span>
        {editable && draft === null && (
          <button type="button" className="op-edit" onClick={() => setDraft(t.crew_size)}
            aria-label={`${tr(lang, 'edit')}: ${what(t, lang)}`}>{tr(lang, 'edit')}</button>
        )}
      </div>
      {edited && (
        <p className="op-edited">
          <span>{tr(lang, 'edited')}</span>
          <span className="op-counted">{tr(lang, 'counted', { n: t.counted_size ?? '' })} {unit(t, lang)}</span>
        </p>
      )}
      {draft !== null && (
        <div className="op-stepper" role="group" aria-label={`${tr(lang, 'crewSize')}: ${a ? whoName(t.agent, lang) : ''}`}>
          <button type="button" className="op-step" onClick={() => setDraft((d) => Math.max(1, (d ?? 1) - 1))} disabled={saving || draft <= 1}
            aria-label={tr(lang, 'less')}>−</button>
          <output className="op-step-n" aria-live="polite">{draft}</output>
          <button type="button" className="op-step" onClick={() => setDraft((d) => Math.min(99, (d ?? 0) + 1))} disabled={saving || draft >= 99}
            aria-label={tr(lang, 'more')}>+</button>
          <button type="button" className="op-save" onClick={() => void save()} disabled={saving}>{tr(lang, 'save')}</button>
          <button type="button" className="op-cancel" onClick={() => setDraft(null)} disabled={saving} aria-label={tr(lang, 'cancel')} title={tr(lang, 'cancel')}>
            <Icon name="x" size={18} />
          </button>
        </div>
      )}
    </li>
  )
}

// ---- The task card ----

export function TaskCard({ m, ctx }: { m: OpsMessage; ctx: MsgCtx }) {
  const { lang } = ctx
  const t = m.task_id ? ctx.tasks.get(m.task_id) : undefined
  if (!t) return <TextBubble m={m} ctx={ctx} />
  const a = AGENT_BY_ID.get(t.agent)
  const rejected = t.verify && t.verify.result !== 'fixed' && t.status !== 'verified' && t.status !== 'closed'
  return (
    <div className="oc-card oc-task" style={{ '--a': whoColor(t.agent) } as CSSProperties}>
      <div className="ot-top">
        <Avatar who={t.agent} size={26} />
        <b>{whoName(t.agent, lang)}</b>
        {t.urgent && <span className="oc-urgent">{tr(lang, 'urgent')}</span>}
        <StatusChip status={t.status} lang={lang} />
      </div>
      <p className="ot-what" lang={lang === 'hi' && t.what_hi ? 'hi' : undefined}>{what(t, lang)}</p>
      <p className="ot-place"><Icon name="pin" size={15} />{t.place_name}{t.from_time ? `, ${tr(lang, 'from', { t: t.from_time })}` : ''}</p>
      <p className="ot-crew">
        <span><b>{t.crew_size}</b> {unit(t, lang)}</span>
        {a?.crew[0] && <span className="ot-lead">{tr(lang, 'crewLead')}: <CrewName name={a.crew[0].name} /></span>}
      </p>
      {rejected && t.verify && (
        <p className="ot-reject"><b>{tr(lang, t.verify.result === 'unsure' ? 'unsure' : 'not_fixed')}:</b> {lang === 'hi' && t.verify.reason_hi ? t.verify.reason_hi : t.verify.reason}</p>
      )}
      {(t.agent === 'emergency' || t.status === 'verified' || t.status === 'closed') && cardsFromTask(t).map((c) => (
        <MotionCardView key={c.id} card={{ ...c, at: m.at }} size="sm" />
      ))}
      {ctx.onCrew && ctx.view === 'group' && (
        <button type="button" className="ot-link" onClick={() => ctx.onCrew?.(t.agent)}>
          {tr(lang, 'crewChat')}<Icon name="arrowOut" size={14} />
        </button>
      )}
      <time>{hhmm(m.at)}</time>
    </div>
  )
}

// ---- A crew photo with the photo check's verdict ----

export function PhotoCard({ m, ctx }: { m: OpsMessage; ctx: MsgCtx }) {
  const { lang } = ctx
  const [broken, setBroken] = useState(false)
  const sample = isSamplePhoto(m.photo_url) || /\(sample photo\)/i.test(m.text)
  const v = m.verdict
  return (
    <div className={`oc-card oc-photo${v ? ` v-${v.result}` : ''}`}>
      <figure className="ph-fig">
        {m.photo_url && !broken ? (
          <a href={m.photo_url} target="_blank" rel="noopener" aria-label={tr(lang, 'openPhoto')}>
            <img src={m.photo_url} alt={sample ? 'Sample photo sent by the crew' : 'Photo sent by the crew'} loading="lazy" onError={() => setBroken(true)} />
          </a>
        ) : <span className="oc-ph-missing">{tr(lang, 'photoMissing')}</span>}
        {sample && <figcaption className="ph-sample">sample photo</figcaption>}
      </figure>
      {m.text && <p className="ph-text" lang={isHi(m, lang) ? 'hi' : undefined}>{txt(m, lang)}</p>}
      {v && cardsFromOps(m).map((c) => (
        <MotionCardView key={c.id} card={{ ...c, image_url: undefined, title: tr(lang, v.result), detail: v.reason }} size="sm" />
      ))}
      {v && <span className="ph-by">{tr(lang, 'photoCheck')}</span>}
      <time>{hhmm(m.at)}</time>
    </div>
  )
}
