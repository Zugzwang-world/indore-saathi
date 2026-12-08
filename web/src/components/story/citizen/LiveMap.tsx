// B9 (CITIZEN): chapters 3 and 4's live 2D map, which mirrors the phone in real time. The city's other pins sit around
// your own; your pin is raised and ringed and grows as the phone moves: the pin appears when the place is set or said,
// a voice badge attaches when the voice note is heard, it becomes a photo pin with its thumbnail when the photo goes,
// the count rises as others join (each joining report flies in), and a pin can carry its agents' tags (the dark lane:
// Women safety, then Streetlights). One small callout by your pin holds the two measured times from numbers.json.
// MapLibre with the dusk style (lib/duskMap.ts); each pin's contents are React, portalled into its marker.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Map as MlMap, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { AgentId, Kind, PinStatus } from '../../../../shared/types'
import { KIND_GLYPH, KIND_NAME, MAP_STYLE } from '../../../lib/look'
import { addHaze, duskStyle } from '../../../lib/duskMap'
import { agentLook } from '../../../lib/cards'
import { AgentGlyph } from '../../cards'

setWorkerUrl(workerUrl)

export interface LivePin {
  id: string
  kind: Kind
  lat: number
  lon: number
  count: number
  simulated: boolean
  status?: PinStatus
  /** Read aloud and shown on hover. */
  label: string
  /** Your own pin (or the chapter's focus): raised, ringed, with its badges. */
  mine?: boolean
  /** A voice note is attached. */
  voice?: boolean
  /** A photo goes with it: the pin shows the thumbnail. */
  photo?: string
  photoState?: 'checking' | 'yes' | 'no' | 'unsure'
  /** Its agents, primary first (the dark lane's split). */
  tags?: AgentId[]
  urgent?: boolean
  /** Distinct reporters, for the "people" line. */
  people?: number
  verified?: boolean
  /** B12 (SEES): a small simulated pin that appears at its own spot, travels into the pin with this id in about
   *  900 ms, and goes. */
  mergeInto?: string
}

export interface LiveMapProps {
  pins: LivePin[]
  /** The pin to fly to when it first appears (your own, then the dark lane). */
  focusId?: string | null
  onSelect?: (id: string) => void
  /** A small callout beside this pin (the measured times). */
  callout?: { pinId: string; content: ReactNode }
  /** Frame on Rajwada (default) or a little wider. */
  zoom?: number
  label: string
  className?: string
  /** B11 (R7): a report's locate button was tapped: fly to this pin and pulse it (a new `n` flies again). */
  locate?: { pinId: string; n: number } | null
}

const RAJWADA_CENTER: [number, number] = [75.8551, 22.7183]

interface Entry { marker: Marker; el: HTMLDivElement }

export default function LiveMap({ pins, focusId, onSelect, callout, zoom = 15.7, label, className, locate }: LiveMapProps) {
  const boxRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MlMap | null>(null)
  const entries = useRef(new Map<string, Entry>())
  const [ready, setReady] = useState(false)
  const [, force] = useState(0)
  const flown = useRef<string | null>(null)
  const selectRef = useRef(onSelect)
  selectRef.current = onSelect

  useEffect(() => {
    const map = new MlMap({
      container: boxRef.current!, style: MAP_STYLE, transformStyle: duskStyle, center: RAJWADA_CENTER, zoom,
      pitch: 46, bearing: -12, maxPitch: 70, attributionControl: { compact: true }, cooperativeGestures: false,
    })
    addHaze(map, 'quiet')
    map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
    map.on('load', () => setReady(true))
    mapRef.current = map
    const all = entries.current
    return () => { map.remove(); all.clear(); mapRef.current = null; setReady(false) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // One marker per pin; its contents are portalled below.
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const seen = new Set<string>()
    let added = false
    for (const p of pins) {
      seen.add(p.id)
      const e = entries.current.get(p.id)
      if (!e) {
        const el = document.createElement('div')
        el.className = 'lm-wrap'
        el.addEventListener('click', (ev) => { ev.stopPropagation(); selectRef.current?.(p.id) })
        const marker = new Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lon, p.lat]).addTo(map)
        entries.current.set(p.id, { marker, el })
        added = true
      } else {
        const ll = e.marker.getLngLat()
        if (Math.abs(ll.lat - p.lat) > 1e-7 || Math.abs(ll.lng - p.lon) > 1e-7) e.marker.setLngLat([p.lon, p.lat])
      }
      const en = entries.current.get(p.id)!
      en.el.style.zIndex = String(p.mine ? 3000 + (p.urgent ? 100 : 0) : p.simulated ? 10 : 1000)
    }
    for (const [id, e] of entries.current) if (!seen.has(id)) { e.marker.remove(); entries.current.delete(id); added = true }
    if (added) force((n) => n + 1)
  }, [pins])

  // Fly to the focus pin the first time it is on the map.
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready || !focusId || flown.current === focusId) return
    const p = pins.find((x) => x.id === focusId)
    if (!p) return
    flown.current = focusId
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), zoom + 0.3), offset: [-30, 50], duration: reduce ? 0 : 1100, essential: true })
  }, [focusId, pins, ready, zoom])

  // B11 (R7): the locate button. Fly to the pin, close in, and pulse it, so it is plainly a real pin.
  const [pulse, setPulse] = useState<{ pinId: string; n: number } | null>(null)
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready || !locate) return
    const p = pins.find((x) => x.id === locate.pinId)
    if (!p) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    map.flyTo({ center: [p.lon, p.lat], zoom: Math.min(17.6, Math.max(map.getZoom() + 0.6, zoom + 1.2)), offset: [0, 50], duration: reduce ? 0 : 1300, essential: true })
    setPulse(locate)
    const t = setTimeout(() => setPulse((x) => (x && x.n === locate.n ? null : x)), 3600)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locate?.n, ready])

  const byId = useMemo(() => new Map(pins.map((p) => [p.id, p])), [pins])

  return (
    <div className={`lm${className ? ` ${className}` : ''}`}>
      <div ref={boxRef} className="lm-map" role="region" aria-label={label} />
      {[...entries.current.entries()].map(([id, e]) => {
        const p = byId.get(id)
        if (!p) return null
        return createPortal(<PinView pin={p} callout={callout?.pinId === id ? callout.content : undefined} pulse={pulse?.pinId === id ? pulse.n : undefined} />, e.el, id)
      })}
    </div>
  )
}

function PinView({ pin: p, callout, pulse }: { pin: LivePin; callout?: ReactNode; pulse?: number }) {
  // The count rises: each new report flies into the pin.
  const last = useRef(p.count)
  const [joins, setJoins] = useState<number[]>([])
  useEffect(() => {
    if (p.count > last.current && p.mine) {
      const n = p.count - last.current
      const stamp = Date.now()
      setJoins((j) => [...j, ...Array.from({ length: Math.min(n, 3) }, (_, i) => stamp + i)])
      setTimeout(() => setJoins((j) => j.filter((x) => x < stamp)), 1400)
    }
    last.current = p.count
  }, [p.count, p.mine])

  const glyph = (
    <svg viewBox="0 0 16 16" width={p.mine ? 18 : 12} height={p.mine ? 18 : 12} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={KIND_GLYPH[p.kind]} />
    </svg>
  )
  const cls = [
    'lm-pin', `k-${p.kind}`, p.mine ? 'mine' : 'bg', p.simulated ? 'sim' : 'live', p.photo ? 'photo' : '', p.voice ? 'voice' : '',
    p.status === 'closed' ? 'closed' : '', p.urgent ? 'urgent' : '', p.photoState ? `ph-${p.photoState}` : '',
  ].filter(Boolean).join(' ')
  const aria = `${KIND_NAME[p.kind]}: ${p.label}${p.count > 1 ? `, ${p.count} reports` : ''}${p.voice ? ', voice note attached' : ''}${p.photo ? ', with a photo' : ''}${p.simulated ? ', simulated' : ''}`
  return (
    <div className={cls} style={{ ['--k' as string]: `var(--kind-${p.kind})` }}>
      {p.mine && <span className="lm-ring" aria-hidden="true" />}
      {pulse !== undefined && <span key={pulse} className="lm-locate" aria-hidden="true"><i /><i /><i /></span>}
      <button type="button" className="lm-dot" aria-label={aria} title={p.label}>
        {p.photo ? <img src={p.photo} alt="" /> : glyph}
      </button>
      {p.mine && p.photo && <span className="lm-kind" aria-hidden="true">{glyph}</span>}
      {p.count > 1 && <span className="lm-count" key={p.count} aria-hidden="true">{p.count}</span>}
      {p.mine && p.voice && (
        <span className="lm-voice" aria-hidden="true">
          <svg viewBox="0 0 24 24" width={12} height={12} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
        </span>
      )}
      {p.mine && p.photoState === 'yes' && <span className="lm-ok" aria-hidden="true">✓</span>}
      {p.tags && p.tags.length > 0 && (
        <span className="lm-tags" aria-hidden="true">
          {p.tags.map((a, i) => (
            <span key={a} className={i === 0 ? 'lm-tag first' : 'lm-tag'} style={{ ['--a' as string]: agentLook(a).color, ['--i' as string]: i }}>
              <AgentGlyph id={a} size={11} />{agentLook(a).name}
            </span>
          ))}
        </span>
      )}
      {joins.map((j, i) => <span key={j} className="lm-join" style={{ ['--i' as string]: i }} aria-hidden="true" />)}
      {p.simulated && !p.mine && <span className="lm-sim" aria-hidden="true" />}
      {callout && <span className="lm-callout">{callout}</span>}
      {p.mine && <span className="lm-stem" aria-hidden="true" />}
    </div>
  )
}
