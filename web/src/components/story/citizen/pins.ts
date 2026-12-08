// B9 (CITIZEN): the room's public pins as the live map draws them, with your own pin carrying what the phone did.
// B12 (REPORT, R27): every report the presenter made (`own`, the story's `mine`) is drawn as his own: raised, ringed,
// with the voice and photo marks of its own turns, and two amber tags when it went to two agents.
import type { AgentId, PublicPin } from '../../../../shared/types'
import { STORY_PLACE_ID, STORY_PLACE_LABEL } from '../../../../shared/types'
import { placeById } from '../../../lib/content'
import { KIND_NAME } from '../../../lib/look'
import type { OwnReport } from '../../../lib/story'
import type { LivePin } from './LiveMap'
import type { Mirror } from './mirror'

const STALLS = placeById(STORY_PLACE_ID) ?? { lat: 22.718506, lon: 75.855525 }

export interface Focus { pin: PublicPin; tags?: AgentId[]; urgent?: boolean }

const bgLabel = (p: PublicPin) => `${p.summary || KIND_NAME[p.kind]} at ${p.place_name}`

/** Every pin of the room; yours (and any focus pin, the dark lane) raised with their badges. Before your first
 *  report, while the place is set, a ghost pin marks your spot. */
export function toLivePins(pins: PublicPin[], ours: PublicPin | undefined, mirror: Mirror | undefined, opts: { ghost?: boolean; photoUrl?: string; focus?: Focus[]; own?: OwnReport[]; marks?: Map<string, Mirror> } = {}): LivePin[] {
  const focus = new Map((opts.focus ?? []).map((f) => [f.pin.id, f]))
  const own = (opts.own ?? []).filter((r) => r.pin?.id)
  const ownIds = new Set(own.map((r) => r.pin.id))
  const out: LivePin[] = []
  for (const p of pins) {
    if (p.kind === 'emergency') continue
    if (ours && p.id === ours.id) continue
    if (focus.has(p.id) || ownIds.has(p.id)) continue
    out.push({ id: p.id, kind: p.kind, lat: p.lat, lon: p.lon, count: p.count, simulated: p.simulated, status: p.status, label: bgLabel(p), people: p.reporters })
  }
  for (const f of focus.values()) {
    if (ownIds.has(f.pin.id)) continue
    const p = pins.find((x) => x.id === f.pin.id) ?? f.pin
    out.push({ id: p.id, kind: p.kind, lat: p.lat, lon: p.lon, count: Math.max(p.count, f.pin.count), simulated: false, status: p.status, label: bgLabel(p), mine: true, tags: f.tags, urgent: f.urgent, people: p.reporters })
  }
  // His reports, in order. Two reports on one pin (a photo after a voice note) are one pin with both marks.
  const done = new Set<string>()
  for (const r of own) {
    if (done.has(r.pin.id)) continue
    done.add(r.pin.id)
    const same = own.filter((x) => x.pin.id === r.pin.id)
    const live = pins.find((x) => x.id === r.pin.id)
    const p: PublicPin = live ? { ...r.pin, ...live, count: Math.max(live.count, r.pin.count) } : r.pin
    const photo = same.map((x) => x.photo).filter(Boolean).pop()
    const isOurs = ours && ours.id === p.id
    const agents = same.find((x) => x.agents?.length > 1)?.agents ?? r.agents ?? []
    // The chat's own cards for this pin's turns (strict: only turns that made or joined this pin); ours also has the
    // page's mirror (a photo sent after the voice note).
    const m = opts.marks?.get(p.id)
    const late = (st?: Mirror['photoState']) => st && st !== 'checking'
    const state = [photo?.state, m?.photoState, isOurs ? mirror?.photoState : undefined]
    const photoState = state.find(late) ?? state.find(Boolean)
    out.push({
      id: p.id, kind: p.kind, lat: p.lat, lon: p.lon, count: isOurs ? Math.max(p.count, ours.count) : p.count, simulated: false,
      status: isOurs ? ours.status : p.status, label: `Your report: ${bgLabel(p)}`, mine: true,
      voice: same.some((x) => x.voice) || m?.voice || (isOurs && mirror?.voice) || undefined,
      photo: photo?.url ?? m?.photo ?? (isOurs ? mirror?.photo ?? opts.photoUrl : undefined),
      photoState,
      tags: agents.length > 1 ? agents.slice(0, 2) : undefined, people: p.reporters, verified: p.verified,
    })
  }
  if (ours && !ownIds.has(ours.id)) {
    out.push({
      id: ours.id, kind: ours.kind, lat: ours.lat, lon: ours.lon, count: ours.count, simulated: false, status: ours.status,
      label: `Your report: ${ours.summary || KIND_NAME[ours.kind]} at ${ours.place_name}`, mine: true, voice: mirror?.voice,
      photo: mirror?.photo ?? opts.photoUrl, photoState: mirror?.photoState, people: ours.reporters, verified: ours.verified,
    })
  } else if (!ours && !own.length && opts.ghost) {
    out.push({ id: 'ghost-spot', kind: 'place', lat: STALLS.lat, lon: STALLS.lon, count: 0, simulated: false, label: `Your spot: ${STORY_PLACE_LABEL}`, mine: true, voice: mirror?.voice, photo: mirror?.photo, photoState: mirror?.photoState })
  }
  return out
}
