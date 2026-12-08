// B9 (CITIZEN): the steps around the phone. Each moment appears in the empty space beside the phone as it happens
// ("Understood: garbage", "Placed: Rajwada food stalls", "Photo verified"), the newest lit and pointing at the phone,
// the earlier ones stepping back. Read from the same motion cards the chat shows, so the two never disagree. Loaded
// with its chapter (it brings the cards' agents file), never in chapter 1's download.
// B12 (REPORT, stretch): for a presenter. At most five steps, larger, headed by the report they describe ("Your
// traffic report"), no model line; where the report went shows as the amber category tags, primary first.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './citizen.css'
import type { AgentId, Kind, MotionCard, MotionCardKind, Signal } from '../../../../shared/types'
import { agentLook, KIND_WORD, routeOf, SIGNAL_WORD } from '../../../lib/cards'
import { CardGlyph, Tag } from '../../cards'

export interface TrailItem {
  id: string; kind: MotionCardKind; text: string; sub?: string; color?: string
  /** The caption names the agent that owns a pin of this kind ("owned by Sanitation, for the city"). */
  ownerOf?: Kind
  /** B12: the categories it went to, primary first, shown as amber tags. */
  agents?: AgentId[]
}

/** Plain words: "Rajwada · first to report" reads "Rajwada, first to report". */
const plain = (s?: string) => s?.replace(/\s+·\s+/g, ', ')

/** The captions a list of cards makes, in the order the chat shows them. */
export function trailFrom(cards: MotionCard[], keep: MotionCardKind[]): TrailItem[] {
  return cards.filter((c) => keep.includes(c.kind)).map((c) => {
    const tagged = (c.kind === 'routed' || c.kind === 'category') && c.agents?.length
    return {
      id: c.id,
      kind: c.kind,
      text: tagged ? (c.kind === 'routed' ? 'Sent to' : 'Category') : c.title,
      sub: tagged ? undefined : plain(c.detail),
      agents: tagged ? c.agents!.slice(0, 2) : undefined,
    }
  })
}

/** The report the steps describe, in its category's own word: "Your traffic report". */
export function reportHead(cards: MotionCard[]): string | undefined {
  const a = cards.find((c) => (c.kind === 'routed' || c.kind === 'category') && c.agents?.length)?.agents?.[0]
  if (a) return `Your ${agentLook(a).name.toLowerCase()} report`
  // No routed card yet: the category the understood kind goes to ("Understood: road" is a roads report).
  const u = cards.find((c) => c.kind === 'understood')
  const word = u?.title.replace(/^Understood:\s*/, '')
  const kind = word ? (Object.keys(KIND_WORD) as Kind[]).find((k) => KIND_WORD[k] === word) : undefined
  const said = (u?.detail ?? '').split(/,\s*/)
  const signals = (Object.keys(SIGNAL_WORD) as Signal[]).filter((g) => said.includes(SIGNAL_WORD[g]))
  const first = kind ? routeOf(kind, signals)[0] : undefined
  if (first) return `Your ${agentLook(first).name.toLowerCase()} report`
  return cards.some((c) => c.kind === 'understood' || c.kind === 'pin') ? 'Your report' : undefined
}

/** At most this many steps beside the phone: the newest. */
const MAX_STEPS = 5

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
    return { ...t, sub: `owned by ${a.name}, for the city` }
  }
  const all = [...lead.filter((l) => !fromCards.some((c) => c.kind === l.kind)), ...fromCards, ...tail.map(owned)].slice(-MAX_STEPS)
  // B12 (lead's fix): the list always fits its chapter's screen: when the newest steps would run past the bottom, the
  // oldest leave, one at a time, until the rest fit (1440x900 and 1280x720 keep fewer than five).
  const boxRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(MAX_STEPS)
  useEffect(() => {
    const on = () => setFit(MAX_STEPS)
    addEventListener('resize', on)
    return () => removeEventListener('resize', on)
  }, [])
  const key = all.map((i) => i.id).join('|')
  const lastKey = useRef(key)
  useLayoutEffect(() => {
    if (lastKey.current !== key) {
      lastKey.current = key
      if (fit !== MAX_STEPS) { setFit(MAX_STEPS); return }
    }
    const box = boxRef.current
    const ch = box?.closest<HTMLElement>('.s-ch')
    if (!box || !ch || innerWidth < 768) return
    const b = box.getBoundingClientRect()
    const c = ch.getBoundingClientRect()
    if (b.bottom - c.top > Math.min(c.height, innerHeight) - 36 && fit > 1) setFit(fit - 1)
  })
  const items = all.slice(-fit)
  if (!items.length) return empty ? <p className="cz-trail-empty">{empty}</p> : null
  const head = reportHead(cards)
  return (
    <div className="cz-trail-box" ref={boxRef}>
      {head && <p className="cz-trail-head" key={head}>{head}</p>}
      <ol className="cz-trail" aria-label={head ? `${label}: ${head}` : label} aria-live="polite">
        {items.map((it, i) => (
          <li key={it.id} className={`k-${it.kind}${i === items.length - 1 ? ' now' : i < items.length - 3 ? ' old' : ''}`}>
            <span className="cz-ic"><CardGlyph kind={it.kind} size={22} /></span>
            <span className="cz-tx">
              <b>{it.text}</b>
              {it.agents && <span className="cz-trail-tags">{it.agents.map((a) => <Tag key={a} agent={a} />)}</span>}
              {it.sub && <small>{it.sub}</small>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
