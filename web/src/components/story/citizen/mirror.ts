// B9 (CITIZEN): what chapters 3 and 4's map and step captions mirror: the chat's motion cards, turn by turn (live from
// the chat, and from this browser's saved chat after a reload), and the activity bus for chapter 5's tree.
import type { ActorId, AgentId, MotionCard, MotionCardKind, PublicPin } from '../../../../shared/types'
import { emitActivity } from '../../../lib/activity'
import { loadChat } from '../../../lib/store'
import type { OwnReport } from '../../../lib/story'

export type TurnCards = Record<string, MotionCard[]>

/** The cards of every turn this browser's chat keeps (its 'cards' items), in order. */
export function storedTurnCards(room: string, user: string): TurnCards {
  const out: TurnCards = {}
  for (const it of loadChat<{ t: string; turn?: string; cards?: MotionCard[] }>(room, user)) {
    if (it.t === 'cards' && it.turn && Array.isArray(it.cards)) out[it.turn] = it.cards
  }
  return out
}

export interface Mirror {
  /** The pin your turns made (the first one, as the story keeps it). */
  pinId?: string
  voice: boolean
  photo?: string
  photoState?: 'checking' | 'yes' | 'no' | 'unsure'
  /** "Placed: Rajwada food stalls" from the place step. */
  placed?: string
}

/** The map's mirror of the phone: for the turns on `pinId` (or all, before there is a pin), was a voice note heard,
 *  did a photo go (its thumbnail), and what did its check say. */
export function mirrorOf(turns: TurnCards, pinId?: string): Mirror {
  const m: Mirror = { voice: false, pinId }
  for (const cards of Object.values(turns)) {
    const pin = cards.find((c) => c.kind === 'pin')?.pin_id
    if (!m.pinId && pin) m.pinId = pin
    const mine = !pinId || !pin || pin === pinId
    if (!mine) continue
    if (cards.some((c) => c.kind === 'voice')) m.voice = true
    const ph = cards.find((c) => c.kind === 'photo_verified')
    if (ph) {
      if (ph.image_url) m.photo = ph.image_url
      m.photoState = photoStateOf(ph)
    }
    const placed = cards.find((c) => c.kind === 'placed')
    if (placed) m.placed = placed.title
  }
  return m
}

const photoStateOf = (ph: MotionCard): NonNullable<Mirror['photoState']> =>
  ph.tone === 'ok' ? 'yes' : ph.title.startsWith('Checking') ? 'checking' : ph.title.includes('did not') ? 'no' : 'unsure'

/** B12 (R27): his reports as the chat's cards tell them, for when the page has not passed its `mine`: one per turn that
 *  made or joined a pin, with that turn's agents (primary first), voice note and photo. A photo turn without a pin
 *  card belongs to the report before it. */
export function ownFromTurns(turns: TurnCards, pins: PublicPin[]): OwnReport[] {
  const out: OwnReport[] = []
  for (const cards of Object.values(turns)) {
    const pc = cards.find((c) => c.kind === 'pin' && c.pin_id)
    const ph = cards.find((c) => c.kind === 'photo_verified')
    const photo = ph ? { url: ph.image_url, state: photoStateOf(ph) } : undefined
    const pin = pc && pins.find((p) => p.id === pc.pin_id)
    if (!pin) {
      const to = (ph?.pin_id && out.find((r) => r.pin.id === ph.pin_id)) || out[out.length - 1]
      if (to && photo && !pc) to.photo = photo
      continue
    }
    const routed = cards.find((c) => c.kind === 'routed' && c.agents?.length)
    const params = cards.find((c) => c.kind === 'params' && c.params)?.params
    out.push({
      pin, at: pc!.at, agents: (params?.categories?.length ? params.categories : routed?.agents) ?? [], params,
      voice: cards.some((c) => c.kind === 'voice'), photo,
    })
  }
  return out
}

/** B12 (R27): each pin's own marks from the chat's cards, strictly: only the turns that made or joined that pin (a
 *  pin card, a merge card or a photo card naming it). */
export function marksByPin(turns: TurnCards): Map<string, Mirror> {
  const out = new Map<string, Mirror>()
  for (const cards of Object.values(turns)) {
    const id = cards.find((c) => (c.kind === 'pin' || c.kind === 'merged' || c.kind === 'photo_verified') && c.pin_id)?.pin_id
    if (!id) continue
    const m = out.get(id) ?? { pinId: id, voice: false }
    if (cards.some((c) => c.kind === 'voice')) m.voice = true
    const ph = cards.find((c) => c.kind === 'photo_verified')
    if (ph) {
      if (ph.image_url) m.photo = ph.image_url
      m.photoState = photoStateOf(ph)
    }
    out.set(id, m)
  }
  return out
}

/** The newest turn's cards (the one the captions follow). */
export function latestTurn(turns: TurnCards): MotionCard[] {
  const all = Object.values(turns)
  return all[all.length - 1] ?? []
}


// ---- The activity bus: the citizen's report moving through Saathi to its agents (chapter 5's tree listens) ----

const sent = new Set<string>()
/** Emit each card's act once (understood, placed, routed, merged, photo verified). */
export function emitCardActivity(cards: MotionCard[], pinId?: string) {
  for (const c of cards) {
    const key = `${c.id}:${c.title}`
    if (sent.has(key)) continue
    let a: { actor: ActorId; to?: ActorId[]; verb: Parameters<typeof emitActivity>[0]['verb']; agent?: AgentId } | null = null
    if (c.kind === 'voice') a = { actor: 'citizen', to: ['saathi'], verb: 'report' }
    else if (c.kind === 'understood') a = { actor: 'saathi', to: ['saathi'], verb: 'understand' }
    else if (c.kind === 'routed' && c.agents?.length) a = { actor: 'saathi', to: c.agents, verb: 'route', agent: c.agents[0] }
    else if (c.kind === 'merged') a = { actor: 'citizen', to: ['saathi'], verb: 'merge' }
    else if (c.kind === 'photo_verified' && c.tone === 'ok') a = { actor: 'saathi', verb: 'verify' }
    else if (c.kind === 'params') a = { actor: 'saathi', to: ['model'], verb: 'learn' }
    if (!a) continue
    sent.add(key)
    emitActivity({ ...a, label: c.title, pin_id: c.pin_id ?? pinId })
  }
}
