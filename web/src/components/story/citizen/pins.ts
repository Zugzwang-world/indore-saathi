// B9 (CITIZEN): the room's public pins as the live map draws them, with your own pin carrying what the phone did.
import type { AgentId, PublicPin } from '../../../../shared/types'
import { STORY_PLACE_ID, STORY_PLACE_LABEL } from '../../../../shared/types'
import { placeById } from '../../../lib/content'
import { KIND_NAME } from '../../../lib/look'
import type { LivePin } from './LiveMap'
import type { Mirror } from './mirror'

const STALLS = placeById(STORY_PLACE_ID) ?? { lat: 22.718506, lon: 75.855525 }

export interface Focus { pin: PublicPin; tags?: AgentId[]; urgent?: boolean }

/** Every pin of the room; yours (and any focus pin, the dark lane) raised with their badges. Before your first
 *  report, while the place is set, a ghost pin marks your spot. */
export function toLivePins(pins: PublicPin[], ours: PublicPin | undefined, mirror: Mirror | undefined, opts: { ghost?: boolean; photoUrl?: string; focus?: Focus[] } = {}): LivePin[] {
  const focus = new Map((opts.focus ?? []).map((f) => [f.pin.id, f]))
  const out: LivePin[] = []
  for (const p of pins) {
    if (p.kind === 'emergency') continue
    if (ours && p.id === ours.id) continue
    if (focus.has(p.id)) continue
    out.push({ id: p.id, kind: p.kind, lat: p.lat, lon: p.lon, count: p.count, simulated: p.simulated, status: p.status, label: `${p.summary || KIND_NAME[p.kind]} at ${p.place_name}`, people: p.reporters })
  }
  for (const f of focus.values()) {
    const p = pins.find((x) => x.id === f.pin.id) ?? f.pin
    out.push({ id: p.id, kind: p.kind, lat: p.lat, lon: p.lon, count: Math.max(p.count, f.pin.count), simulated: false, status: p.status, label: `${p.summary || KIND_NAME[p.kind]} at ${p.place_name}`, mine: true, tags: f.tags, urgent: f.urgent, people: p.reporters })
  }
  if (ours) {
    out.push({
      id: ours.id, kind: ours.kind, lat: ours.lat, lon: ours.lon, count: ours.count, simulated: false, status: ours.status,
      label: `Your report: ${ours.summary || KIND_NAME[ours.kind]} at ${ours.place_name}`, mine: true, voice: mirror?.voice,
      photo: mirror?.photo ?? opts.photoUrl, photoState: mirror?.photoState, people: ours.reporters, verified: ours.verified,
    })
  } else if (opts.ghost) {
    out.push({ id: 'ghost-spot', kind: 'place', lat: STALLS.lat, lon: STALLS.lon, count: 0, simulated: false, label: `Your spot: ${STORY_PLACE_LABEL}`, mine: true, voice: mirror?.voice, photo: mirror?.photo, photoState: mirror?.photoState })
  }
  return out
}
