// The story's small map: the room's pins (from the page's one poll) on RoomMap, framed on the Rajwada stalls, with
// tonight's risk layer when chapter 6 passes it. Loads MapLibre only when a chapter that shows it comes near.
import { useMemo } from 'react'
import type { PublicPin, RiskSlot } from '../../../shared/types'
import { KIND_NAME } from '../../lib/look'
import { RoomMap, type MapMark, type MapView } from '../officials/RoomMap'

/** Rajwada, the story's one place, from the Old City's side. */
const RAJWADA: MapView = { center: [75.8549, 22.7183], zoom: 15.6, pitch: 48, bearing: -12 }
const CENTRAL: MapView = { center: [75.8655, 22.7265], zoom: 12.9, pitch: 38, bearing: 0 }
// Bounds keep RoomMap from framing the whole city background the first time the pins arrive.
const RAJWADA_BOUNDS: [[number, number], [number, number]] = [[75.8512, 22.7158], [75.8586, 22.7206]]
const CENTRAL_BOUNDS: [[number, number], [number, number]] = [[75.842, 22.705], [75.892, 22.768]]

export default function StoryMap({ pins, focusId, onSelect, risk, wide = false, label }: {
  pins: PublicPin[]
  focusId?: string | null
  onSelect?: (id: string) => void
  risk?: RiskSlot[]
  /** Central Indore (chapter 6's risk), else close on Rajwada. */
  wide?: boolean
  label: string
}) {
  const marks: MapMark[] = useMemo(() => pins.map((p) => ({
    id: p.id, kind: p.kind, lat: p.lat, lon: p.lon, count: p.count, status: p.status, simulated: p.simulated,
    label: `${p.summary || KIND_NAME[p.kind]} at ${p.place_name}${p.verified ? ', verified' : p.simulated ? '' : ', unconfirmed'}`,
  })), [pins])
  return (
    <RoomMap marks={marks} selectedId={focusId ?? null} onSelect={onSelect} view={wide ? CENTRAL : RAJWADA} risk={risk}
      bounds={wide ? CENTRAL_BOUNDS : RAJWADA_BOUNDS}
      focusZoom={wide ? 13.4 : 16} className="s-map" label={label} />
  )
}
