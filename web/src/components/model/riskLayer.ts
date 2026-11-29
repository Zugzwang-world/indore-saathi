// B8 MODEL: tonight's risk layer on a maplibre map. Called by RoomMap whenever its `risk` prop changes, after the style
// has loaded. It owns the source and layers it adds (ids start with `risk-`) and clears them when `slots` is empty. No
// complaint pins: a soft glow by place, its size and strength by the chance of at least one report (p_any), in the
// kind's colour (traffic in the crowd and traffic colour). Labelled "simulated history" by the panel beside it.
import type { GeoJSONSource, Map as MlMap } from 'maplibre-gl'
import type { RiskSlot } from '../../../shared/types'
import { KIND } from '../../lib/look'

const SRC = 'risk-src'
const LAYERS = ['risk-glow', 'risk-core'] as const
/** Slots below this chance are left off the map (the panel still lists them). */
const MIN_P = 0.12

const colorOf = (s: RiskSlot) => (s.kind === 'road' && s.signals?.includes('congestion') ? KIND.crowd : KIND[s.kind] ?? KIND.other)

function clear(map: MlMap) {
  for (const id of LAYERS) if (map.getLayer(id)) map.removeLayer(id)
  if (map.getSource(SRC)) map.removeSource(SRC)
}

/** The first label layer, so the glow sits under the map's names. */
function beforeLabels(map: MlMap): string | undefined {
  return map.getStyle()?.layers?.find((l) => l.type === 'symbol')?.id
}

export function drawRisk(map: MlMap, slots: RiskSlot[]): void {
  const shown = slots.filter((s) => s.p_any >= MIN_P)
  if (!shown.length) return clear(map)
  // One glow per place and kind: the stronger band of the evening wins.
  const best = new Map<string, RiskSlot>()
  for (const s of shown) {
    const k = `${s.place_id}|${s.kind}`
    const cur = best.get(k)
    if (!cur || s.p_any > cur.p_any) best.set(k, s)
  }
  // Kinds at one place sit a few metres apart, so their glows read as separate colours.
  const perPlace = new Map<string, number>()
  type Data = Parameters<GeoJSONSource['setData']>[0]
  const data = {
    type: 'FeatureCollection' as const,
    features: [...best.values()]
      .sort((a, b) => a.p_any - b.p_any)
      .map((s) => {
        const i = perPlace.get(s.place_id) ?? 0
        perPlace.set(s.place_id, i + 1)
        const a = (i * 2 * Math.PI) / 3
        const d = i ? 0.00018 : 0
        return {
          type: 'Feature' as const,
          properties: { p: s.p_any, color: colorOf(s), key: s.key },
          geometry: { type: 'Point' as const, coordinates: [s.lon + d * Math.cos(a), s.lat + d * Math.sin(a)] },
        }
      }),
  } as Data
  const src = map.getSource(SRC) as GeoJSONSource | undefined
  if (src) {
    src.setData(data)
    return
  }
  map.addSource(SRC, { type: 'geojson', data })
  const before = beforeLabels(map)
  map.addLayer(
    {
      id: 'risk-glow',
      type: 'circle',
      source: SRC,
      paint: {
        'circle-color': ['get', 'color'],
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, ['*', 26, ['+', 0.4, ['get', 'p']]], 15, ['*', 70, ['+', 0.4, ['get', 'p']]]],
        'circle-blur': 1,
        'circle-opacity': ['*', 0.62, ['+', 0.25, ['get', 'p']]],
      },
    },
    before,
  )
  map.addLayer(
    {
      id: 'risk-core',
      type: 'circle',
      source: SRC,
      paint: {
        'circle-color': ['get', 'color'],
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, ['*', 7, ['+', 0.3, ['get', 'p']]], 15, ['*', 18, ['+', 0.3, ['get', 'p']]]],
        'circle-blur': 0.85,
        'circle-opacity': ['*', 0.7, ['get', 'p']],
      },
    },
    before,
  )
}
