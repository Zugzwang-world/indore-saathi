// B9: the shared motion cards (contract/README.md, B9). One system for the story's phones, /chat, /ops and /crew: the
// chat is not a plain chatbot, its moments are small infographic cards that arrive in motion (the pin, the voice note,
// the photo verified, the category with the primary agent first, the parameter card, routed, merged, assigned, fixed,
// rejected, tracked). Build the cards with web/src/lib/cards.ts; draw them here. Calm motion, no bounce; reduced
// motion turns it off.
import { useState, type ReactNode } from 'react'
import './cards.css'
import type { AgentId, MotionCard, MotionCardKind, ReportParams } from '../../../shared/types'
import { agentLook, byLine, KIND_WORD, LANG_WORD } from '../../lib/cards'

// ---- Glyphs (24x24, stroked) ----

const GLYPH: Record<MotionCardKind, string> = {
  understood: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z',
  placed: 'M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13.2a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4z',
  pin: 'M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11zM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z',
  voice: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
  photo_verified: 'M4 8h3l1.6-2.4h6.8L17 8h3v11H4zM9.2 13.4l2 2 3.8-4',
  category: 'M4 4h7l9 9-7 7-9-9zM8 8h.1',
  params: 'M4 5h16v14H4zM4 10h16M10 10v9M4 14.5h16',
  routed: 'M4 12h9M13 12l-3-3M13 12l-3 3M16 6.5h4v4h-4zM16 13.5h4v4h-4zM13 12l3-3.5M13 12l3 3.5',
  merged: 'M4 5l6 7-6 7M20 12H10M14 5l4 7-4 7',
  assigned: 'M8.5 7.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0zM5 20c.4-3.7 2.9-6 6-6 1.6 0 3 .6 4 1.6M15.5 17.5h6M18.5 14.5l3 3-3 3',
  fixed: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM7.8 12.3l2.9 2.9 5.5-5.7',
  rejected: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6',
  tracked: 'M3 12h4l2.5-6 4 12 2.5-6H21',
}

export function CardGlyph({ kind, size = 18 }: { kind: MotionCardKind; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={GLYPH[kind]} />
    </svg>
  )
}

/** An agent's own icon (agents.json, a 16x16 path), stroked in its colour by the parent. */
export function AgentGlyph({ id, size = 16 }: { id: AgentId | 'chief'; size?: number }) {
  const a = agentLook(id)
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={a.icon} />
    </svg>
  )
}

// ---- B12 (R21): one category tag, class `tag`: amber, dark ink, the category's own icon ----

export function Tag({ agent, size = 'md', className }: { agent: AgentId; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const a = agentLook(agent)
  return (
    <span className={`tag${size === 'md' ? '' : ` ${size}`}${className ? ` ${className}` : ''}`}>
      <AgentGlyph id={agent} size={size === 'lg' ? 20 : size === 'sm' ? 13 : 16} />{a.name}
    </span>
  )
}

// ---- Agent tags: the categories, primary first ----

export interface AgentTagsProps {
  agents: AgentId[]
  /** The first tag's mark: "leads" (default), "primary", or none. */
  lead?: string | null
  size?: 'sm' | 'md' | 'lg'
  /** Stagger the tags in (the dark lane's split). */
  animate?: boolean
}
export function AgentTags({ agents, lead = 'leads', size = 'md', animate = true }: AgentTagsProps) {
  return (
    <ul className={`mc-tags ${size}${animate ? ' anim' : ''}`} aria-label={`Agents: ${agents.map((a) => agentLook(a).name).join(', then ')}`}>
      {agents.map((id, i) => {
        const a = agentLook(id)
        return (
          <li key={id} className={i === 0 ? 'mc-tag first' : 'mc-tag'} style={{ ['--i' as string]: i }}>
            <span className="mc-tag-ic"><AgentGlyph id={id} size={size === 'lg' ? 20 : size === 'sm' ? 13 : 16} /></span>
            <span className="mc-tag-name">{a.name}</span>
            {i === 0 && lead && agents.length > 1 && <span className="mc-tag-lead">{lead}</span>}
            {i > 0 && <span className="mc-tag-lead quiet">joins</span>}
          </li>
        )
      })}
    </ul>
  )
}

// ---- The parameter card (ReportParams): what a report becomes ----

const DAY_WORD = { weekday: 'Weekday', weekend: 'Weekend', festival: 'Festival', event_night: 'Event night' } as const
const URGENCY_WORD = { low: 'Low', normal: 'Normal', high: 'High' } as const
const hour2 = (h: number) => `${String(h).padStart(2, '0')}:00`

export interface ParamsCardProps {
  params: ReportParams
  /** Four key fields and a "show all" toggle (the chat); the full card otherwise (chapter 4). */
  compact?: boolean
  /** The fields arrive one by one. */
  animate?: boolean
  /** A heading above the grid; default "What the city learns from it". */
  title?: string
}
export function ParamsCard({ params: p, compact = false, animate = true, title = 'What the city learns from it' }: ParamsCardProps) {
  const [all, setAll] = useState(!compact)
  const fields: { k: string; label: string; value: ReactNode; hot?: boolean; wide?: boolean }[] = [
    { k: 'kind', label: 'Kind and categories', wide: true, value: <span className="mc-pv-cats"><b>{cap(KIND_WORD[p.kind] ?? p.kind)}</b><AgentTags agents={p.categories} size="sm" animate={false} lead={null} /></span> },
    { k: 'place', label: 'Place', value: p.place_name },
    { k: 'hour', label: 'Hour', value: <>{hour2(p.hour)} <small>slot {p.slot}</small></> },
    { k: 'day', label: 'Day type', value: DAY_WORD[p.day_type] ?? p.day_type },
    { k: 'urgency', label: 'Urgency', value: URGENCY_WORD[p.urgency] ?? p.urgency, hot: p.urgency === 'high' },
    { k: 'lang', label: 'Language', value: LANG_WORD[p.lang] ?? p.lang },
    { k: 'people', label: 'People', value: <b className="mc-pv-num">{p.people}</b> },
    { k: 'photo', label: 'Photo verified', value: p.photo_verified ? <span className="mc-yes">Yes</span> : <span className="mc-no">Not yet</span> },
    { k: 'ttf', label: 'Time to fix', value: p.time_to_fix_h === null ? <span className="mc-no">Once fixed</span> : <b className="mc-pv-num">{p.time_to_fix_h} h</b> },
  ]
  const KEY = new Set(['kind', 'hour', 'urgency', 'people'])
  const shown = all ? fields : fields.filter((f) => KEY.has(f.k))
  return (
    <div className={`mc-params${animate ? ' anim' : ''}`} aria-label="The parameter card">
      <p className="mc-params-head">
        <span className="mc-params-title">{title}</span>
        {p.simulated && <span className="mc-sim">simulated</span>}
      </p>
      <dl className="mc-params-grid">
        {shown.map((f, i) => (
          <div key={f.k} className={`mc-pf${f.wide ? ' wide' : ''}${f.hot ? ' hot' : ''}`} style={{ ['--i' as string]: i }}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mc-params-foot">
        <span>{p.understood_by ? <>Understood by <b>{byLine(p.understood_by.model, p.understood_by.effort)}</b></> : 'Sorted by the keyword rules'}</span>
        {compact && (
          <button type="button" className="mc-more" onClick={() => setAll((v) => !v)} aria-expanded={all}>
            {all ? 'Fewer' : `All ${fields.length} fields`}
          </button>
        )}
      </p>
    </div>
  )
}
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)

// ---- One card ----

export interface MotionCardViewProps {
  card: MotionCard
  /** 'sm' in a busy list (City Ops), 'md' in a chat (default), 'lg' on the story's stage. */
  size?: 'sm' | 'md' | 'lg'
  /** The parameter card shows its four key fields with a toggle. Default true in 'sm' and 'md'. */
  compactParams?: boolean
  /** Tapping the card (a pin card opens the issue, say). */
  onOpen?: (card: MotionCard) => void
}

export function MotionCardView({ card: c, size = 'md', compactParams, onOpen }: MotionCardViewProps) {
  const tone = c.tone ?? 'info'
  const agentColor = c.agents?.[0] ? agentLook(c.agents[0]).color : undefined
  const by = byLine(c.model, c.effort)
  const body = (
    <>
      <span className={`mc-badge k-${c.kind}`} aria-hidden="true">
        <CardGlyph kind={c.kind} size={size === 'lg' ? 20 : size === 'sm' ? 15 : 17} />
        {c.kind === 'voice' && <span className="mc-wave"><i /><i /><i /><i /></span>}
      </span>
      <span className="mc-words">
        <b className="mc-title">{c.title}</b>
        {c.detail && <span className="mc-detail">{c.detail}</span>}
        {by && <span className="mc-by">{by}</span>}
      </span>
      {c.kind === 'merged' && c.count !== undefined && c.count > 1 && (
        <span className="mc-count" aria-label={`${c.count} reports`}><b key={c.count}>{c.count}</b><small>reports</small></span>
      )}
      {c.image_url && c.kind !== 'params' && (
        <span className="mc-thumb"><img src={c.image_url} alt={c.kind === 'fixed' ? 'The photo of the fix' : 'The photo'} loading="lazy" /></span>
      )}
    </>
  )
  const extra = c.kind === 'category' && c.agents && c.agents.length > 1
    ? <AgentTags agents={c.agents} size={size === 'lg' ? 'lg' : 'md'} lead="primary" />
    : c.kind === 'routed' && c.agents?.length
      ? <RouteFlow agents={c.agents} />
      : c.kind === 'merged' && c.count
        ? <MergeDots count={c.count} />
        : c.kind === 'params' && c.params
          ? <ParamsCard params={c.params} compact={compactParams ?? size !== 'lg'} />
          : null
  const cls = `mc-card k-${c.kind} t-${tone} ${size}${onOpen ? ' tap' : ''}`
  const style = agentColor ? { ['--a' as string]: agentColor } : undefined
  if (c.kind === 'params' && c.params) {
    return <div className={cls} style={style} data-card={c.kind}>{extra}</div>
  }
  const row = <span className="mc-row">{body}</span>
  return onOpen ? (
    <button type="button" className={cls} style={style} data-card={c.kind} onClick={() => onOpen(c)}>{row}{extra}</button>
  ) : (
    <div className={cls} style={style} data-card={c.kind}>{row}{extra}</div>
  )
}

/** Routed: a pulse runs from the report to each agent, primary first. */
function RouteFlow({ agents }: { agents: AgentId[] }) {
  return (
    <span className="mc-route" aria-hidden="true">
      <span className="mc-route-src" />
      {agents.map((id, i) => (
        <span key={id} className="mc-route-leg" style={{ ['--a' as string]: agentLook(id).color, ['--i' as string]: i }}>
          <span className="mc-route-line"><i /></span>
          <span className="mc-route-ag"><AgentGlyph id={id} size={13} />{agentLook(id).name}</span>
        </span>
      ))}
    </span>
  )
}

/** Merged: one dot per report, gathering into the pin. */
function MergeDots({ count }: { count: number }) {
  const n = Math.min(count, 8)
  return (
    <span className="mc-merge" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <i key={i} style={{ ['--i' as string]: i, ['--n' as string]: n }} />)}
      <b className="mc-merge-pin" />
    </span>
  )
}

// ---- A list of cards (a turn's moments, an agent's feed) ----

export interface CardStackProps {
  cards: MotionCard[]
  size?: 'sm' | 'md' | 'lg'
  /** Read aloud by screen readers. */
  label?: string
  onOpen?: (card: MotionCard) => void
  /** Hide these kinds (a view that draws them itself). */
  hide?: MotionCardKind[]
  className?: string
}
export function CardStack({ cards, size = 'md', label, onOpen, hide, className }: CardStackProps) {
  const shown = hide?.length ? cards.filter((c) => !hide.includes(c.kind)) : cards
  if (!shown.length) return null
  return (
    <ol className={`mc-stack ${size}${className ? ` ${className}` : ''}`} aria-label={label}>
      {shown.map((c) => (
        <li key={c.id}><MotionCardView card={c} size={size} onOpen={onOpen && (c.pin_id ? onOpen : undefined)} /></li>
      ))}
    </ol>
  )
}
