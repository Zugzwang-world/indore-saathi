// The city at dusk, for both maps (the live map and the tour's, and the officials' and the replay's): OpenFreeMap's
// positron style repainted in the look's map tokens before MapLibre commits it (as design/look.html does layer by
// layer), raised buildings added in a dusk tint, and the film's haze laid over the land, under the pins.
import type { LayerSpecification, Map as MlMap, StyleSpecification } from 'maplibre-gl'
import { LOOK } from './look'

const M = LOOK.map
type Props = Record<string, unknown>

/** Labels that would compete with the pins: shields, small street names, the airport, the city's own name. */
const HIDDEN_SYMBOLS = /shield|highway-name-path|highway-name-minor|airport|waterway_line|label_city/

function repaint(l: LayerSpecification): LayerSpecification | null {
  const id = l.id
  const paint: Props = { ...((l as { paint?: Props }).paint ?? {}) }
  const layout: Props = { ...((l as { layout?: Props }).layout ?? {}) }
  switch (l.type) {
    case 'background':
      paint['background-color'] = M.land
      break
    case 'fill': {
      let c: string = M.land2
      if (id === 'water') c = M.water
      else if (/park|wood|glacier|ice/.test(id)) c = M.park
      else if (/building/.test(id)) c = M.building
      else if (/aeroway|pier/.test(id)) c = M.minor
      paint['fill-color'] = c
      paint['fill-outline-color'] = c
      break
    }
    case 'line': {
      if (/boundary/.test(id)) return null
      let c: string = M.minor
      let o = 1
      if (id === 'waterway') c = M.water
      else if (/casing/.test(id)) c = M.land
      else if (/motorway/.test(id)) c = M.lit // the arterials carry the film's street-light warmth
      else if (/major/.test(id)) c = M.major
      else if (/rail/.test(id)) { c = M.rail; o = 0.8 } else if (/path|pier/.test(id)) o = 0.5
      paint['line-color'] = c
      paint['line-opacity'] = o
      break
    }
    case 'symbol': {
      if (HIDDEN_SYMBOLS.test(id)) return null
      paint['text-color'] = /^label_/.test(id) ? M.label : M.labelDim
      paint['text-halo-color'] = M.land
      paint['text-halo-width'] = 1.4
      paint['text-halo-blur'] = 0.5
      // The villages around the city would crowd the brand and the key at the city's overview: they come in closer.
      if (id === 'label_village') return { ...l, paint, layout, minzoom: Math.max(l.minzoom ?? 0, 12.5) } as LayerSpecification
      break
    }
    case 'raster':
      return null
  }
  return { ...l, paint, layout } as LayerSpecification
}

/** Raised buildings from zoom 13 (the tiles carry heights; positron draws them flat), taller ones a step lighter. */
const BUILDINGS_3D = {
  id: 'building-3d',
  type: 'fill-extrusion',
  source: 'openmaptiles',
  'source-layer': 'building',
  minzoom: 13,
  filter: ['!', ['has', 'hide_3d']],
  paint: {
    'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
    'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 0],
    'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 0], 0, M.building, 30, M.minor, 90, M.major],
    // Opaque: see-through extrusions cost about a third of the frames in the fly-over (software rendering, 27 Nov).
    'fill-extrusion-opacity': 1,
  },
} as LayerSpecification

/** MapOptions.transformStyle: positron in, the dusk city out. */
export function duskStyle(_prev: StyleSpecification | undefined, next: StyleSpecification): StyleSpecification {
  const layers: LayerSpecification[] = []
  const raised = 'openmaptiles' in next.sources
  for (const l of next.layers) {
    let r = repaint(l)
    if (!r) continue
    // Where the raised buildings draw (zoom 13 up), the flat ones under them only cost frames: they stop at 13.
    if (raised && l.id === 'building') r = { ...r, maxzoom: 13 } as LayerSpecification
    layers.push(r)
    if (raised && l.id === 'building') layers.push(BUILDINGS_3D)
  }
  return { ...next, layers }
}

/** The film's haze over the land and buildings, under the pins and popups (which MapLibre adds after the canvas). */
export function addHaze(map: MlMap, kind: 'city' | 'quiet' = 'city') {
  const haze = document.createElement('div')
  haze.className = `map-haze ${kind}`
  haze.setAttribute('aria-hidden', 'true')
  const canvas = map.getCanvas()
  canvas.parentElement?.insertBefore(haze, canvas.nextSibling)
}
