// `/` the live city map: MapLibre on OpenFreeMap's liberty style, tilted, raised buildings; pins from /api/map
// (polled every 2 s while visible) by kind, merged counts, simulated pins hollow and labelled, a Rajwada-to-venue
// fly-over, the QR code to the chat on a desktop and a Talk to Saathi button on a phone.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Map as MlMap, Marker, NavigationControl, Popup, setWorkerUrl, type Offset } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import './map.css'
import { KINDS, type CityEvent, type Kind, type PublicPin } from '../../shared/types'
import { getMap, type Source } from '../lib/api'
import { pollVisible } from '../lib/poll'
import { Link, useLocation, useRoom, withRoom } from '../lib/router'
import { placeById } from '../lib/content'
import {
  esc, glyphSvg, KIND_CHIP, KIND_COLOR, KIND_NAME, MAP_CENTER, MAP_PITCH, MAP_STYLE, MAP_ZOOM, peopleReported,
  STATUS_NAME, timeAgo,
} from '../lib/look'
import { Icon, Mark, SourceNote } from '../components/bits'
import { Qr } from '../components/Qr'

setWorkerUrl(workerUrl)

interface Entry { marker: Marker; el: HTMLDivElement; inner: HTMLDivElement; popup: Popup; sig: string; pin: PublicPin }

const sigOf = (p: PublicPin) => [p.count, p.status, p.kind, p.summary, p.summary_hi, p.lat, p.lon, p.simulated, p.place_name].join('|')

const CHECK = '<svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.3l2.2 2.2 4.8-5"/></svg>'
const CLOCK = '<svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="6" r="4.3"/><path d="M6 3.6V6l1.7 1.1"/></svg>'

function paint(inner: HTMLDivElement, p: PublicPin) {
  inner.className = `pin s-${p.status}${p.simulated ? ' sim' : ' live'}`
  inner.style.setProperty('--k', KIND_COLOR[p.kind])
  const label = `${KIND_NAME[p.kind]} at ${p.place_name}: ${p.summary}. ${peopleReported(p.count)}. ${STATUS_NAME[p.status]}.${p.simulated ? ' Simulated.' : ''}`
  inner.innerHTML =
    `<button type="button" class="pin-dot" aria-label="${esc(label)}">${glyphSvg(p.kind, 14, 1.8)}</button>` +
    (p.count > 1 ? `<span class="pin-count">${p.count}</span>` : '') +
    (p.status === 'assigned' ? `<span class="pin-state">${CLOCK}</span>` : p.status === 'closed' ? `<span class="pin-state">${CHECK}</span>` : '') +
    (p.simulated ? '<span class="pin-sim">simulated</span>' : '')
}

function popupHtml(p: PublicPin): string {
  return `<div class="pp" style="--k:${KIND_COLOR[p.kind]}">
    <p class="pp-kind"><span class="pp-sw"></span>${esc(KIND_NAME[p.kind])}<span class="pp-status s-${p.status}">${esc(STATUS_NAME[p.status])}</span></p>
    <p class="pp-sum">${esc(p.summary)}</p>
    ${p.summary_hi ? `<p class="pp-hi" lang="hi">${esc(p.summary_hi)}</p>` : ''}
    <p class="pp-place">${esc(p.place_name)}${p.area && p.area !== p.place_name ? `, ${esc(p.area)}` : ''}</p>
    <p class="pp-count"><b>${esc(peopleReported(p.count))}</b>${p.last_at ? `, latest ${esc(timeAgo(p.last_at))}` : ''}</p>
    ${p.simulated ? '<p class="pp-sim">Simulated: part of the seeded background, not a live report.</p>' : ''}
  </div>`
}

const STATUS_RANK = { open: 3, assigned: 2, closed: 1 } as const

/** Stacking: live above simulated, then open above assigned above closed, then the bigger count. */
function zOf(p: PublicPin): number {
  return (p.simulated ? 0 : 400) + STATUS_RANK[p.status] * 100 + Math.min(p.count, 99)
}

/** The popup's tip follows a marker that was moved off its spot to keep a shared spot readable. */
function popupOffset(dx: number, dy: number, gap = 18): Offset {
  const d = gap * 0.7
  return {
    center: [dx, dy], top: [dx, dy + gap], bottom: [dx, dy - gap], left: [dx + gap, dy], right: [dx - gap, dy],
    'top-left': [dx + d, dy + d], 'top-right': [dx - d, dy + d], 'bottom-left': [dx + d, dy - d], 'bottom-right': [dx - d, dy - d],
  }
}

/** Spreading pins that share a spot: the least gap between two pin centres, and ring k's radius and slot count. */
const MIN_GAP = 37
const RING_R = (k: number) => 26 + 14 * k
const RING_CAP = (k: number) => Math.max(6, Math.floor((2 * Math.PI * RING_R(k)) / 38))

function pulse(inner: HTMLDivElement) {
  inner.classList.remove('pulse')
  void inner.offsetWidth
  inner.classList.add('pulse')
  setTimeout(() => inner.classList.remove('pulse'), 2600)
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const isPhone = () => matchMedia('(max-width: 767px)').matches

export default function MapPage() {
  const room = useRoom()
  const { search } = useLocation()
  const focusId = search.get('pin')
  const boxRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MlMap | null>(null)
  const markers = useRef(new Map<string, Entry>())
  const firstSync = useRef(true)
  const focused = useRef<string | null>(null)
  const flyToken = useRef(0)
  const [pins, setPins] = useState<PublicPin[] | null>(null)
  const [events, setEvents] = useState<CityEvent[]>([])
  const [showPast, setShowPast] = useState(false)
  const [source, setSource] = useState<Source>()
  const [off, setOff] = useState<Set<Kind>>(() => new Set())
  const [caption, setCaption] = useState<{ en: string; hi: string; sub: string } | null>(null)
  const [flying, setFlying] = useState(false)
  const [showKey, setShowKey] = useState(false)

  // Pins that would sit on top of each other are spread out, in priority order (the pin a ?pin= link asks for, then
  // live before simulated, open before assigned before closed, then the bigger count): each keeps its true spot when
  // that is clear, or takes the nearest clear slot on rings around it. Runs after every camera move and pin update.
  const spreadRef = useRef<() => void>(() => {})
  spreadRef.current = () => {
    const map = mapRef.current
    if (!map) return
    const all = [...markers.current.values()]
    const shown = all.filter((e) => !e.el.classList.contains('is-off'))
    const prio = (e: Entry) => (e.pin.id === focusId ? 2000 : 0) + (e.pin.simulated ? 0 : 1000) + STATUS_RANK[e.pin.status] * 100 + Math.min(e.pin.count, 99)
    shown.sort((a, b) => prio(b) - prio(a))
    const taken: { x: number; y: number }[] = []
    const clear = (x: number, y: number) => taken.every((t) => Math.hypot(t.x - x, t.y - y) >= MIN_GAP)
    const at = new Map<Entry, { x: number; y: number; moved: boolean }>()
    for (const e of shown) {
      const p = map.project([e.pin.lon, e.pin.lat])
      let spot = { x: p.x, y: p.y, moved: false }
      if (!clear(p.x, p.y)) {
        search: for (let k = 1; k <= 6; k++) {
          const cap = RING_CAP(k)
          for (let i = 0; i < cap; i++) {
            const a = Math.PI + (i / cap) * 2 * Math.PI + (k % 2 ? 0 : Math.PI / cap)
            const x = p.x + RING_R(k) * Math.cos(a), y = p.y + RING_R(k) * Math.sin(a)
            if (clear(x, y)) { spot = { x, y, moved: true }; break search }
          }
        }
      }
      taken.push(spot)
      at.set(e, spot)
      const dx = spot.moved ? spot.x - p.x : 0, dy = spot.moved ? spot.y - p.y : 0
      const cur = e.marker.getOffset()
      if (Math.abs(cur.x - dx) > 0.5 || Math.abs(cur.y - dy) > 0.5) {
        e.marker.setOffset([dx, dy])
        e.popup.setOffset(popupOffset(dx, dy))
      }
    }
    // A crowded pin drops its "simulated" word, which would run into its neighbours; the hollow ring still says it.
    for (const e of all) {
      const me = at.get(e)
      const crowded = Boolean(me && (me.moved || [...at.values()].some((o) => o !== me && Math.hypot(o.x - me.x, o.y - me.y) < 52)))
      if (!me && (e.marker.getOffset().x || e.marker.getOffset().y)) e.marker.setOffset([0, 0])
      e.inner.classList.toggle('grouped', crowded)
    }
  }

  // The map, once.
  useEffect(() => {
    const map = new MlMap({
      container: boxRef.current!, style: MAP_STYLE, center: MAP_CENTER, zoom: MAP_ZOOM, pitch: MAP_PITCH,
      bearing: -12, maxPitch: 75, attributionControl: { compact: true },
    })
    if (!isPhone()) map.addControl(new NavigationControl({ visualizePitch: true }), 'top-right')
    map.on('style.load', () => {
      // Raised buildings from zoom 13 (the tiles carry outlines from 13; the style starts them at 14), warmed to the paper.
      try {
        map.setLayerZoomRange('building-3d', 13, 24)
        map.setPaintProperty('building-3d', 'fill-extrusion-color', [
          'interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 0], 0, '#ece5d8', 30, '#e2d8c6', 80, '#d6c9b2',
        ])
        map.setPaintProperty('building-3d', 'fill-extrusion-opacity', 0.9)
      } catch { /* the style changed its layer names: keep its own buildings */ }
      // Quieter base: minor shops and clinics and the road shields would compete with the pins.
      for (const id of ['poi_r20', 'poi_r7', 'highway-shield-non-us', 'highway-shield-us-interstate', 'road_shield_us']) {
        if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none')
      }
    })
    const interrupt = (e: { originalEvent?: unknown }) => {
      if (!e.originalEvent) return
      flyToken.current++
      setFlying(false)
      setCaption(null)
    }
    map.on('mousedown', interrupt)
    map.on('touchstart', interrupt)
    map.on('wheel', interrupt)
    // Far out (the whole city), the hollow ring alone says simulated; the word comes back closer in.
    const far = () => boxRef.current?.parentElement?.classList.toggle('far', map.getZoom() < 13)
    map.on('load', far)
    map.on('moveend', () => { far(); spreadRef.current() })
    mapRef.current = map
    const entries = markers.current
    return () => { map.remove(); entries.clear(); mapRef.current = null }
  }, [])

  // Pins, every 2 s while the tab is visible.
  useEffect(() => {
    firstSync.current = true
    setPins(null)
    return pollVisible(async () => {
      const r = await getMap(room)
      setSource(r.source)
      setEvents(r.data.events ?? [])
      setPins(r.data.pins)
    }, 2000)
  }, [room])

  // Pins of a past event belong to the memory's replay: hidden on the live map unless asked for.
  const pastIds = useMemo(() => new Set(events.filter((e) => e.status === 'past').map((e) => e.id)), [events])
  const isPast = (p: PublicPin) => Boolean(p.event_id && pastIds.has(p.event_id))
  const shownPins = useMemo(() => (pins ?? []).filter((p) => showPast || !(p.event_id && pastIds.has(p.event_id))), [pins, pastIds, showPast])
  const pastCount = (pins ?? []).filter(isPast).length

  // Keep the markers in step with the pins; pulse the new and the changed.
  useEffect(() => {
    const map = mapRef.current
    if (!map || !pins) return
    const seen = new Set<string>()
    for (const p of pins) {
      seen.add(p.id)
      const sig = sigOf(p)
      let e = markers.current.get(p.id)
      if (!e) {
        const el = document.createElement('div')
        el.className = 'pin-wrap'
        const inner = document.createElement('div')
        el.appendChild(inner)
        paint(inner, p)
        const popup = new Popup({ offset: 18, closeButton: true, maxWidth: '300px', className: 'pin-popup' }).setHTML(popupHtml(p))
        const marker = new Marker({ element: el, anchor: 'center' }).setLngLat([p.lon, p.lat]).setPopup(popup).addTo(map)
        e = { marker, el, inner, popup, sig, pin: p }
        markers.current.set(p.id, e)
        if (!firstSync.current) pulse(inner)
      } else if (e.sig !== sig) {
        const changed = e.pin.count !== p.count || e.pin.status !== p.status
        paint(e.inner, p)
        e.popup.setHTML(popupHtml(p))
        e.marker.setLngLat([p.lon, p.lat])
        e.sig = sig
        e.pin = p
        if (changed) pulse(e.inner)
      }
      e.el.style.zIndex = String(zOf(p))
      e.el.classList.toggle('is-off', off.has(p.kind) || (!showPast && Boolean(p.event_id && pastIds.has(p.event_id))))
    }
    for (const [id, e] of markers.current) {
      if (!seen.has(id)) { e.marker.remove(); markers.current.delete(id) }
    }
    // The first time pins arrive, frame them all (clear of the panel), unless a pin was asked for.
    const frame = pins.filter((p) => showPast || !(p.event_id && pastIds.has(p.event_id)))
    if (firstSync.current && frame.length > 0 && !focusId) {
      const lons = frame.map((p) => p.lon), lats = frame.map((p) => p.lat)
      const phone = isPhone()
      map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], {
        padding: phone ? { top: 300, bottom: 120, left: 70, right: 70 } : { top: 90, bottom: 90, left: 430, right: 120 },
        maxZoom: 14.2, pitch: MAP_PITCH, bearing: -12, duration: 1400, essential: true,
      })
    }
    firstSync.current = false

    // ?pin=<id>: fly to it once and open its card.
    if (focusId && focused.current !== focusId) {
      const f = markers.current.get(focusId)
      if (f) {
        focused.current = focusId
        // Centre the pin in the part of the map the panel does not cover, so the pin and its card both show.
        const padding = isPhone() ? { top: 380, bottom: 80, left: 0, right: 0 } : { top: 0, bottom: 0, left: 380, right: 0 }
        map.flyTo({ center: [f.pin.lon, f.pin.lat], zoom: 16.2, pitch: 58, padding, duration: 2200, essential: true })
        map.once('moveend', () => { if (!f.popup.isOpen()) f.marker.togglePopup() })
      }
    }
    spreadRef.current()
  }, [pins, off, focusId, pastIds, showPast])

  const flyover = async () => {
    const map = mapRef.current
    if (!map) return
    const token = ++flyToken.current
    const a = placeById('rajwada') ?? { lat: 22.7186, lon: 75.8553, name_en: 'Rajwada', name_hi: 'राजवाड़ा' }
    const b = placeById('bcc') ?? { lat: 22.7536, lon: 75.8956, name_en: 'Brilliant Convention Centre', name_hi: 'ब्रिलियंट कन्वेंशन सेंटर' }
    setFlying(true)
    map.stop()
    for (const e of markers.current.values()) if (e.popup.isOpen()) e.marker.togglePopup()
    setCaption({ en: a.name_en, hi: a.name_hi, sub: 'The old city, where Indore began' })
    map.jumpTo({ center: [a.lon, a.lat], zoom: 16.9, pitch: 64, bearing: -48, padding: { top: 0, bottom: 0, left: 0, right: 0 } })
    map.easeTo({ bearing: -22, duration: 3200, easing: (t) => t, essential: true })
    await sleep(3300)
    if (token !== flyToken.current) return
    setCaption(null)
    map.flyTo({ center: [b.lon, b.lat], zoom: 16.6, pitch: 62, bearing: 28, duration: 9000, curve: 1.55, essential: true })
    await sleep(9100)
    if (token !== flyToken.current) return
    setCaption({ en: b.name_en, hi: b.name_hi, sub: 'The summit venue, and Demo Day' })
    map.easeTo({ bearing: 80, duration: 7000, easing: (t) => t, essential: true })
    await sleep(7100)
    if (token !== flyToken.current) return
    setFlying(false)
    await sleep(2500)
    if (token === flyToken.current) setCaption(null)
  }

  const stopFly = () => {
    flyToken.current++
    mapRef.current?.stop()
    setFlying(false)
    setCaption(null)
  }

  const stats = useMemo(() => {
    const list = shownPins
    const byKind = new Map<Kind, number>()
    for (const p of list) byKind.set(p.kind, (byKind.get(p.kind) ?? 0) + 1)
    return {
      pins: list.length,
      reports: list.reduce((n, p) => n + p.count, 0),
      open: list.filter((p) => p.status !== 'closed').length,
      kinds: KINDS.filter((k) => byKind.has(k)).map((k) => ({ kind: k, n: byKind.get(k)! })),
    }
  }, [shownPins])

  const toggle = (k: Kind) => setOff((s) => {
    const n = new Set(s)
    if (n.has(k)) n.delete(k); else n.add(k)
    return n
  })

  const chatPath = withRoom('/chat', room)
  const chatUrl = `${location.origin}/chat${room !== 'city' ? `?room=${room}` : ''}`

  return (
    <div className="map-page">
      <div ref={boxRef} className="map-canvas" />

      <section className="map-panel" aria-label="The live city map">
        <header className="map-head">
          <Mark size={40} />
          <div>
            <h1>Indore Saathi{room !== 'city' && <span className="room-tag">room {room}</span>}</h1>
            <p className="map-sub">What people across Indore are reporting, live</p>
          </div>
        </header>

        <p className="map-count" aria-live="polite">
          {pins === null ? 'Loading the city’s reports' : (
            <><b>{stats.pins}</b> {stats.pins === 1 ? 'pin' : 'pins'} from <b>{stats.reports}</b> {stats.reports === 1 ? 'report' : 'reports'}, {stats.open} still open</>
          )}
        </p>
        <p className="map-explain">Reports about the same thing in the same spot merge into one pin. The number on a pin is how many people reported it.</p>

        {stats.kinds.length > 0 && (
          <div className="chips" role="group" aria-label="Show kinds">
            {stats.kinds.map(({ kind, n }) => (
              <button key={kind} type="button" className="chip" aria-pressed={!off.has(kind)} onClick={() => toggle(kind)}
                style={{ ['--k' as string]: KIND_COLOR[kind] }}>
                <span className="chip-sw" />{KIND_CHIP[kind]}<span className="chip-n">{n}</span>
              </button>
            ))}
          </div>
        )}

        {pastCount > 0 && (
          <label className="past-toggle">
            <input type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} />
            Show last event (simulated)
          </label>
        )}

        <div className="map-actions">
          {flying ? (
            <button type="button" className="btn ghost" onClick={stopFly}>Stop the fly-over</button>
          ) : (
            <button type="button" className="btn ghost" onClick={flyover}>Fly from Rajwada to the venue</button>
          )}
          <button type="button" className="key-toggle" aria-expanded={showKey} onClick={() => setShowKey((v) => !v)}>
            {showKey ? 'Hide the key' : 'What the pins mean'}
          </button>
        </div>
        <ul className={showKey ? 'key open' : 'key'}>
          <li><span className="kp live" />A live report</li>
          <li><span className="kp sim" />Simulated, from the seeded background</li>
          <li><span className="kp live"><span className="kp-count">4</span></span>Reported by 4 people</li>
          <li><span className="kp live"><span className="kp-state" dangerouslySetInnerHTML={{ __html: CLOCK }} /></span>Assigned to a team</li>
          <li><span className="kp live closed"><span className="kp-state ok" dangerouslySetInnerHTML={{ __html: CHECK }} /></span>Closed</li>
        </ul>
        <SourceNote source={source} />
      </section>

      {caption && (
        <div className="fly-caption" role="status">
          <span className="fc-hi" lang="hi">{caption.hi}</span>
          <b>{caption.en}</b>
          <span className="fc-sub">{caption.sub}</span>
        </div>
      )}

      <aside className="qr-card" aria-label="Talk to Saathi on your phone">
        <Qr text={chatUrl} size={124} label="QR code that opens the Saathi chat" />
        <div>
          <b>Report something on your phone</b>
          <p>Scan to open the Saathi chat. Speak or type in Hindi, English or Hinglish, and watch your pin land here.</p>
          <a className="link" href={chatPath} target="_blank" rel="noopener">Try Saathi in this browser</a>
        </div>
      </aside>

      <div className="phone-cta">
        <Link className="btn primary big" href={chatPath}><Icon name="mic" size={20} />Talk to Saathi</Link>
      </div>
    </div>
  )
}
