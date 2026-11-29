// B9 (CITIZEN): the steps around the phone. Each moment appears in the empty space beside the phone as it happens
// ("Understood: garbage", "Placed: Rajwada food stalls", "Photo verified"), the newest lit and pointing at the phone,
// the earlier ones stepping back. Read from the same motion cards the chat shows, so the two never disagree. Loaded
// with its chapter (it brings the cards' agents file), never in chapter 1's download.
import './citizen.css'
import type { Kind, MotionCard, MotionCardKind } from '../../../../shared/types'
import { agentLook, byLine, routeOf } from '../../../lib/cards'
import { CardGlyph } from '../../cards'

export interface TrailItem {
  id: string; kind: MotionCardKind; text: string; sub?: string; color?: string
  /** The caption names the agent that owns a pin of this kind ("owned by Sanitation, for the city"). */
  ownerOf?: Kind
}

/** The captions a list of cards makes, in the order the chat shows them. */
export function trailFrom(cards: MotionCard[], keep: MotionCardKind[]): TrailItem[] {
  return cards.filter((c) => keep.includes(c.kind)).map((c) => ({
    id: c.id,
    kind: c.kind,
    text: c.title,
    sub: c.kind === 'understood' ? (byLine(c.model, c.effort) ? `by ${byLine(c.model, c.effort)}` : c.detail) : c.kind === 'photo_verified' ? c.detail : c.detail,
    color: c.agents?.[0] ? agentLook(c.agents[0]).color : undefined,
  }))
}

export interface StepTrailProps {
  cards: MotionCard[]
  keep: MotionCardKind[]
  /** Captions before the cards (chapter 3: the place set from the mission). */
  lead?: TrailItem[]
  /** Captions after them (chapter 4: the queue, the conversation). */
  tail?: TrailItem[]
  empty?: string
  label: string
}

export default function StepTrail({ cards, keep, lead = [], tail = [], empty, label }: StepTrailProps) {
  const fromCards = trailFrom(cards, keep)
  // The place set from the mission gives way to the place step's own caption once the report is placed.
  const owned = (t: TrailItem): TrailItem => {
    if (!t.ownerOf) return t
    const a = agentLook(routeOf(t.ownerOf)[0])
    return { ...t, sub: `owned by ${a.name}, for the city`, color: a.color }
  }
  const items = [...lead.filter((l) => !fromCards.some((c) => c.kind === l.kind)), ...fromCards, ...tail.map(owned)]
  if (!items.length) return empty ? <p className="cz-trail-empty">{empty}</p> : null
  return (
    <ol className="cz-trail" aria-label={label} aria-live="polite">
      {items.map((it, i) => (
        <li key={it.id} className={`k-${it.kind}${i === items.length - 1 ? ' now' : i < items.length - 3 ? ' old' : ''}`} style={it.color ? { ['--a' as string]: it.color } : undefined}>
          <span className="cz-ic"><CardGlyph kind={it.kind} size={17} /></span>
          <span className="cz-tx"><b>{it.text}</b>{it.sub && <small>{it.sub}</small>}</span>
        </li>
      ))}
    </ol>
  )
}
