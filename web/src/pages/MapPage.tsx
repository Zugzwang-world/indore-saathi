// `/map` the live city map: MapLibre on OpenFreeMap's positron repainted at dusk (lib/duskMap.ts), tilted, raised buildings; pins from /api/map
// (polled every 2 s while visible) by kind, merged counts, simulated pins hollow and labelled, a Rajwada-to-venue
// fly-over, the QR code to the chat on a desktop and a Talk to Saathi button on a phone.
// The map itself is <CityMap>, which the story at `/` embeds with its own room, pins and camera moves.
// B8 (REPORT lane): every pin's card says verified or unconfirmed and opens the issue page (IssueSheet); `?issue=<pin>`
// opens it directly. The story's map can open the issue on the pin tap itself (`issueOnTap`).
import { useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react'
import { Map as MlMap, Marker, NavigationControl, Popup, setWorkerUrl, type Offset } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import './map.css'
import { KINDS, type CityEvent, type Kind, type MapResponse, type Place, type PublicPin } from '../../shared/types'
import { getMap, type Source } from '../lib/api'
import { pollVisible } from '../lib/poll'
import { Link, navigate, useLocation, useRoom, withRoom } from '../lib/router'
import { placeById, places } from '../lib/content'
import { storyAsk, storyLang } from '../components/tour/story'
import {
  esc, glyphSvg, KIND_CHIP, KIND_NAME, kindVar, LOOK, MAP_CENTER, MAP_PITCH, MAP_STYLE, MAP_ZOOM,
  STATUS_NAME, timeAgo,
} from '../lib/look'
import { addHaze, duskStyle } from '../lib/duskMap'
import { Icon, Mark, SourceNote } from '../components/bits'
import { Qr } from '../components/Qr'
import { IssueSheet } from '../components/issue/IssueSheet'
import { whoReported } from '../components/issue/counts'

setWorkerUrl(workerUrl)

interface Entry { marker: Marker; el: HTMLDivElement; inner: HTMLDivElement; popup: Popup; sig: string; pin: PublicPin }

const sigOf = (p: PublicPin) => [p.count, p.status, p.kind, p.summary, p.summary_hi, p.lat, p.lon, p.simulated, p.place_name, p.verified, p.reporters].join('|')

const CHECK = '<svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.3l2.2 2.2 4.8-5"/></svg>'
const CLOCK = '<svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="6" r="4.3"/><path d="M6 3.6V6l1.7 1.1"/></svg>'

function paint(inner: HTMLDivElement, p: PublicPin) {
  // Keep a running drop or bump while the pin is repainted.
  const motion = ['drop', 'bump'].filter((c) => inner.classList.contains(c)).map((c) => ` ${c}`).join('')
  inner.className = `pin s-${p.status}${p.simulated ? ' sim' : ' live'}${motion}`
  inner.style.setProperty('--k', kindVar(p.kind))
  const label = `${KIND_NAME[p.kind]} at ${p.place_name}: ${p.summary}. ${whoReported(p.count, p.reporters)}. ${STATUS_NAME[p.status]}.${p.simulated ? ' Simulated.' : ''}`
  inner.innerHTML =
    `<button type="button" class="pin-dot" aria-label="${esc(label)}">${glyphSvg(p.kind, p.simulated ? 14 : 17, p.simulated ? 1.8 : 2)}</button>` +
    (p.count > 1 ? `<span class="pin-count">${p.count}</span>` : '') +
    (p.status === 'assigned' ? `<span class="pin-state">${CLOCK}</span>` : p.status === 'closed' ? `<span class="pin-state">${CHECK}</span>` : '') +
    (p.simulated ? '<span class="pin-sim">simulated</span>'
      // A live report carries its name and count beside it, like the film's captions.
      : `<span class="pin-cap" aria-hidden="true"><b><span class="tag">${p.status === 'closed' ? 'Fixed' : 'Live'}</span>${esc(p.place_name)}</b><small>${esc(whoReported(p.count, p.reporters))}</small></span>`)
}

/** Places with a sourced story (places.json story_en): the voice guide's landmarks (B3 item 2a). */
const STORY_PLACES = places.filter((p) => p.story_en)
const storyAt = (p: PublicPin) => STORY_PLACES.find((s) => s.name_en === p.place_name)
const SPEAKER = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>'
const storyButton = (place: Place) => `<button type="button" class="pp-story" data-story="${esc(place.id)}">${SPEAKER}Hear its story</button>`

function storyPopupHtml(place: Place): string {
  return `<div class="pp" style="--k:${kindVar('place')}">
    <p class="pp-kind"><span class="pp-sw"></span>A place with a story</p>
    <p class="pp-sum">${esc(place.name_en)}</p>
    <p class="pp-hi" lang="hi">${esc(place.name_hi)}</p>
    <p class="pp-place">Saathi tells it from sourced lines, never made up.</p>
    ${storyButton(place)}
  </div>`
}

function popupHtml(p: PublicPin, story?: Place, issue = false): string {
  return `<div class="pp" style="--k:${kindVar(p.kind)}">
    <p class="pp-kind"><span class="pp-sw"></span>${esc(KIND_NAME[p.kind])}<span class="pp-status s-${p.status}">${esc(STATUS_NAME[p.status])}</span></p>
    <p class="pp-sum">${esc(p.summary)}</p>
    ${p.summary_hi ? `<p class="pp-hi" lang="hi">${esc(p.summary_hi)}</p>` : ''}
    <p class="pp-place">${esc(p.place_name)}${p.area && p.area !== p.place_name ? `, ${esc(p.area)}` : ''}</p>
    <p class="pp-count"><b>${esc(whoReported(p.count, p.reporters))}</b>${p.last_at ? `, latest ${esc(timeAgo(p.last_at))}` : ''}</p>
    ${p.verified === undefined ? '' : `<p class="pp-ver${p.verified ? ' ok' : ''}">${p.verified ? `${CHECK} Verified` : 'Unconfirmed'}</p>`}
    ${p.simulated ? '<p class="pp-sim">Simulated: part of the seeded background, not a live report.</p>' : ''}
    ${story ? storyButton(story) : ''}
    ${issue ? `<button type="button" class="pp-issue" data-issue="${esc(p.id)}">Open the issue</button>` : ''}
  </div>`
}

const STATUS_RANK = { open: 3, assigned: 2, closed: 1 } as const

/** Stacking: live above simulated, then open above assigned above closed, then the bigger count. */
function zOf(p: PublicPin): number {
  return (p.simulated ? 0 : 400) + STATUS_RANK[p.status] * 100 + Math.min(p.count, 99)
}

/** The popup's tip follows a marker that was moved off its spot to keep a shared spot readable. `lift` keeps a popup
 *  that opens above a live pin clear of its drop, which stands above the spot. */
function popupOffset(dx: number, dy: number, gap = 18, lift = 0): Offset {
  const d = gap * 0.7
  return {
    center: [dx, dy], top: [dx, dy + gap], bottom: [dx, dy - gap - lift], left: [dx + gap, dy - lift / 2], right: [dx - gap, dy - lift / 2],
    'top-left': [dx + d, dy + d], 'top-right': [dx - d, dy + d], 'bottom-left': [dx + d, dy - d - lift], 'bottom-right': [dx - d, dy - d - lift],
  }
}
const liftOf = (p: PublicPin) => (p.simulated ? 0 : 30)

/** Spreading pins that share a spot: the least gap between two pin centres, and ring k's radius and slot count. */
const MIN_GAP = 37
const RING_R = (k: number) => 26 + 14 * k
const RING_CAP = (k: number) => Math.max(6, Math.floor((2 * Math.PI * RING_R(k)) / 38))

/** A new pin drops in (`drop`); a pin a report joins, or whose status changes, bumps its count (`bump`). */
function flash(inner: HTMLDivElement, cls: 'drop' | 'bump') {
  inner.classList.remove('drop', 'bump')
  void inner.offsetWidth
  inner.classList.add(cls)
  setTimeout(() => inner.classList.remove(cls), 2600)
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const isPhone = () => matchMedia('(max-width: 767px)').matches

export type Pad = { top: number; bottom: number; left: number; right: number }

/** The page's own framing: clear of the panel on the left (desktop) or on top (phone). */
const PAGE_FRAME = (phone: boolean): Pad => (phone ? { top: 300, bottom: 120, left: 70, right: 70 } : { top: 90, bottom: 90, left: 430, right: 120 })
const PAGE_FOCUS = (phone: boolean): Pad => (phone ? { top: 380, bottom: 80, left: 0, right: 0 } : { top: 0, bottom: 0, left: 380, right: 0 })

/** Two copies of one pin (the poll's and a turn event's): the one further along wins, so a count never goes back. */
function newer(a: PublicPin, b: PublicPin): PublicPin {
  if (a.count !== b.count) return a.count > b.count ? a : b
  return a.last_at >= b.last_at ? a : b
}

export interface CityMapHandle {
  /** The Rajwada-to-venue fly-over, with its captions. */
  flyover: () => void
  stopFly: () => void
  /** Ease the camera to a spot, clear of what covers the map (focusPadding). */
  easeTo: (lat: number, lon: number, opts?: { zoom?: number; pitch?: number; bearing?: number; duration?: number }) => void
  /** Frame every shown pin again, as on the first load. */
  overview: () => void
}

export interface CityMapProps {
  room: string
  /** Fly to this pin once it is on the map (and open its card, unless openOnFocus is false); it also wins its spot. */
  focusPinId?: string | null
  openOnFocus?: boolean
  hiddenKinds?: ReadonlySet<Kind>
  /** Show the past event's pins (the memory's replay); hidden on the live map by default. */
  showPast?: boolean
  /** Pins known before the next poll lands (the tour's own turn events). */
  extraPins?: PublicPin[]
  /** Where the pins come from; defaults to /api/map with the fixture fallback. */
  load?: (room: string) => Promise<{ data: MapResponse; source: Source }>
  framePadding?: (phone: boolean) => Pad
  focusPadding?: (phone: boolean) => Pad
  /** The zoom and tilt buttons (desktop only). */
  controls?: boolean
  /** Framing makes the padding the map's own (MapLibre's absolutePadding), which holds under the tilt when a tall
   *  card covers one side; the home page keeps the default. */
  absolutePadding?: boolean
  onData?: (d: { pins: PublicPin[]; events: CityEvent[]; source: Source }) => void
  onFlying?: (flying: boolean) => void
  /** The voice guide: landmarks for the places with a sourced story, and "Hear its story" in their popups and in the
   *  popups of pins at those places. Without it, no landmarks and no story buttons. */
  onStory?: (place: Place) => void
  /** B8: the issue page behind a pin. With it, every pin's card has "Open the issue". */
  onIssue?: (pin: PublicPin) => void
  /** B8: the pin tap opens the issue at once instead of the card (the story's map). Read once, when the map starts. */
  issueOnTap?: boolean
  ref?: Ref<CityMapHandle>
}

/** The map canvas, its pins and the fly-over caption. Renders into its parent, which must be positioned. */
export function CityMap({
  room, focusPinId = null, openOnFocus = true, hiddenKinds, showPast = false, extraPins, load,
  framePadding = PAGE_FRAME, focusPadding = PAGE_FOCUS, controls = true, absolutePadding = false, onData, onFlying, onStory, onIssue, issueOnTap = false, ref,
}: CityMapProps) {
  const stories = Boolean(onStory)
  const issues = Boolean(onIssue)
  const tapIssue = useRef(issueOnTap && issues).current
  const focusId = focusPinId
  const boxRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MlMap | null>(null)
  const markers = useRef(new Map<string, Entry>())
  const firstSync = useRef(true)
  const focused = useRef<string | null>(null)
  const flyToken = useRef(0)
  const [polled, setPolled] = useState<PublicPin[] | null>(null)
  const [events, setEvents] = useState<CityEvent[]>([])
  const [caption, setCaption] = useState<{ en: string; hi: string; sub: string } | null>(null)
  const cb = useRef({ load, onData, onFlying, framePadding, focusPadding, onStory, onIssue })
  cb.current = { load, onData, onFlying, framePadding, focusPadding, onStory, onIssue }
  const off = useMemo(() => hiddenKinds ?? new Set<Kind>(), [hiddenKinds])

  const setFlying = (on: boolean) => cb.current.onFlying?.(on)

  // The polled pins, with any pin a turn event has already told us about.
  const pins = useMemo(() => {
    if (!polled) return extraPins?.length ? extraPins : null
    if (!extraPins?.length) return polled
    const byId = new Map(polled.map((p) => [p.id, p]))
    for (const x of extraPins) byId.set(x.id, byId.has(x.id) ? newer(byId.get(x.id)!, x) : x)
    return [...byId.values()]
  }, [polled, extraPins])

  // Pins that would sit on top of each other are spread out, in priority order (the pin a ?pin= link asks for, then
  // live before simulated, open before assigned before closed, then the bigger count): each keeps its true spot when
  // that is clear, or takes the nearest clear slot on rings around it. Runs after every camera move and pin update.
  const storyMarkers = useRef<Marker[]>([])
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
        e.popup.setOffset(popupOffset(dx, dy, 18, liftOf(e.pin)))
      }
    }
    // A crowded pin drops its "simulated" word, which would run into its neighbours; the hollow ring still says it.
    for (const e of all) {
      const me = at.get(e)
      const crowded = Boolean(me && (me.moved || [...at.values()].some((o) => o !== me && Math.hypot(o.x - me.x, o.y - me.y) < 52)))
      if (!me && (e.marker.getOffset().x || e.marker.getOffset().y)) e.marker.setOffset([0, 0])
      e.inner.classList.toggle('grouped', crowded)
    }
    captionsRef.current()
  }

  // A live pin's caption (its name and count, to its left) shows only when it runs into no other live pin and no
  // higher live pin's caption. Measured on the page after every camera move, and a few times a second while one runs.
  // Batched: clear every pin first, measure them all in one layout, then set; with one live pin there is nothing to
  // run into, so nothing is measured.
  const captionsRef = useRef<() => void>(() => {})
  captionsRef.current = () => {
    const live = [...markers.current.values()].filter((e) => !e.pin.simulated && !e.el.classList.contains('is-off'))
    for (const e of live) e.inner.classList.remove('no-cap')
    if (live.length < 2) return
    const prio = (e: Entry) => (e.pin.id === focusId ? 2000 : 0) + STATUS_RANK[e.pin.status] * 100 + Math.min(e.pin.count, 99)
    live.sort((a, b) => prio(b) - prio(a))
    const hit = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
    const rects = live.map((e) => ({
      e, drop: e.inner.querySelector('.pin-dot')?.getBoundingClientRect(), cap: e.inner.querySelector('.pin-cap')?.getBoundingClientRect(),
    }))
    const drops = rects.map((r) => r.drop).filter((r): r is DOMRect => Boolean(r))
    const kept: DOMRect[] = []
    const hide: Entry[] = []
    for (const { e, cap } of rects) {
      if (!cap) continue
      if (kept.some((k) => hit(k, cap)) || drops.some((d) => hit(d, cap))) hide.push(e)
      else kept.push(cap)
    }
    for (const e of hide) e.inner.classList.add('no-cap')
  }

  // The map, once.
  useEffect(() => {
    // The city at dusk (lib/duskMap.ts): positron repainted before it is drawn, raised buildings in a dusk tint, the haze.
    const map = new MlMap({
      container: boxRef.current!, style: MAP_STYLE, transformStyle: duskStyle,
      center: MAP_CENTER, zoom: isPhone() ? LOOK.map.zoomPhone : MAP_ZOOM, pitch: MAP_PITCH,
      bearing: -12, maxPitch: 75, attributionControl: { compact: true },
    })
    addHaze(map)
    if (controls && !isPhone()) map.addControl(new NavigationControl({ visualizePitch: true }), 'top-right')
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
    // While the camera moves: at most every 200 ms, in an animation frame (moveend runs it once more, through spread).
    let capFrame = 0
    let capAt = 0
    map.on('move', () => {
      if (capFrame || performance.now() - capAt < 200) return
      capFrame = requestAnimationFrame(() => { capFrame = 0; capAt = performance.now(); captionsRef.current() })
    })
    mapRef.current = map
    // "Hear its story" buttons live in popups, which MapLibre puts inside the map's container.
    const box = boxRef.current!
    const onClick = (e: MouseEvent) => {
      // B8: "Open the issue" in a pin's card, or (the story's map) the pin itself.
      const target = e.target as Element | null
      const ib = target?.closest<HTMLElement>('[data-issue]') ?? (tapIssue ? target?.closest<HTMLElement>('.pin-wrap[data-pin]') : null)
      const issueId = ib?.dataset.issue ?? ib?.dataset.pin
      const issuePin = issueId ? markers.current.get(issueId)?.pin : undefined
      if (issuePin && cb.current.onIssue) {
        e.preventDefault()
        for (const x of markers.current.values()) if (x.popup.isOpen()) x.marker.togglePopup()
        cb.current.onIssue(issuePin)
        return
      }
      const b = target?.closest<HTMLElement>('[data-story]')
      const place = b?.dataset.story ? placeById(b.dataset.story) : undefined
      if (!place) return
      e.preventDefault()
      for (const x of markers.current.values()) if (x.popup.isOpen()) x.marker.togglePopup()
      for (const m of storyMarkers.current) if (m.getPopup()?.isOpen()) m.togglePopup()
      cb.current.onStory?.(place)
    }
    box.addEventListener('click', onClick)
    const entries = markers.current
    return () => { box.removeEventListener('click', onClick); map.remove(); entries.clear(); mapRef.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The voice guide's landmarks: a small label under each place with a story; tapping it opens "Hear its story".
  useEffect(() => {
    const map = mapRef.current
    if (!map || !stories) return
    // Neighbouring story places (Rajwada and Sarafa are a few hundred metres apart) alternate: one label under its
    // spot, the next over it, so both stay tappable at the city's zoom.
    const made = STORY_PLACES.map((place, i) => {
      const el = document.createElement('div')
      el.className = 'story-mark'
      el.innerHTML = `<button type="button" class="sm-btn" aria-label="${esc(place.name_en)}: hear its story"><span class="sm-pill">${SPEAKER}<span class="sm-name">${esc(place.name_en)}</span></span></button>`
      const popup = new Popup({ offset: 14, closeButton: true, maxWidth: '280px', className: 'pin-popup story-popup' }).setHTML(storyPopupHtml(place))
      // Bring the place clear of what covers the map (the phone's card on top), so the popup is read whole.
      // The popup opens above its landmark, so the place also leaves room for the popup's own height.
      popup.on('open', () => {
        const pad = { ...cb.current.focusPadding(isPhone()) }
        pad.top += (popup.getElement()?.offsetHeight ?? 180) + 16
        mapRef.current?.easeTo({ center: [place.lon, place.lat], padding: pad, duration: 700, essential: true })
      })
      const below = i % 2 === 0
      return new Marker({ element: el, anchor: below ? 'top' : 'bottom', offset: [0, below ? 20 : -20] }).setLngLat([place.lon, place.lat]).setPopup(popup).addTo(map)
    })
    storyMarkers.current = made
    return () => { for (const m of made) m.remove(); storyMarkers.current = [] }
  }, [stories])

  // Pins, every 2 s while the tab is visible.
  useEffect(() => {
    firstSync.current = true
    setPolled(null)
    return pollVisible(async () => {
      const r = await (cb.current.load ?? getMap)(room)
      setEvents(r.data.events ?? [])
      setPolled(r.data.pins)
      cb.current.onData?.({ pins: r.data.pins, events: r.data.events ?? [], source: r.source })
    }, 2000)
  }, [room])

  // Pins of a past event belong to the memory's replay: hidden on the live map unless asked for.
  const pastIds = useMemo(() => new Set(events.filter((e) => e.status === 'past').map((e) => e.id)), [events])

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
        el.dataset.pin = p.id
        const inner = document.createElement('div')
        el.appendChild(inner)
        paint(inner, p)
        const popup = new Popup({ offset: popupOffset(0, 0, 18, liftOf(p)), closeButton: true, maxWidth: '300px', className: 'pin-popup' }).setHTML(popupHtml(p, stories ? storyAt(p) : undefined, issues))
        const marker = new Marker({ element: el, anchor: 'center' }).setLngLat([p.lon, p.lat])
        // On the story's map the tap opens the issue, so the card is not attached there.
        if (!tapIssue) marker.setPopup(popup)
        marker.addTo(map)
        e = { marker, el, inner, popup, sig, pin: p }
        markers.current.set(p.id, e)
        if (!firstSync.current) flash(inner, 'drop')
      } else if (e.sig !== sig) {
        const changed = e.pin.count !== p.count || e.pin.status !== p.status
        paint(e.inner, p)
        e.popup.setHTML(popupHtml(p, stories ? storyAt(p) : undefined, issues))
        e.marker.setLngLat([p.lon, p.lat])
        e.sig = sig
        e.pin = p
        if (changed) flash(e.inner, 'bump')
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
      map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], {
        padding: cb.current.framePadding(isPhone()),
        maxZoom: 14.2, pitch: MAP_PITCH, bearing: -12, duration: 1400, essential: true,
        ...(absolutePadding ? { absolutePadding: true } : {}),
      })
    }
    // An empty first answer (a room still being seeded) is not the first sync: the first pins to arrive get framed.
    if (pins.length > 0) firstSync.current = false

    // ?pin=<id>: fly to it once and open its card.
    if (focusId && focused.current !== focusId) {
      const f = markers.current.get(focusId)
      if (f) {
        focused.current = focusId
        // Centre the pin in the part of the map the panel does not cover, so the pin and its card both show.
        const padding = cb.current.focusPadding(isPhone())
        map.flyTo({ center: [f.pin.lon, f.pin.lat], zoom: 16.2, pitch: 58, padding, duration: 2200, essential: true })
        if (openOnFocus) map.once('moveend', () => { if (!f.popup.isOpen()) f.marker.togglePopup() })
      }
    }
    spreadRef.current()
  }, [pins, off, focusId, pastIds, showPast, openOnFocus, absolutePadding, stories, issues, tapIssue])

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

  useImperativeHandle(ref, () => ({
    flyover: () => void flyover(),
    stopFly,
    easeTo: (lat, lon, o = {}) => {
      const map = mapRef.current
      if (!map) return
      flyToken.current++
      setCaption(null)
      map.easeTo({
        center: [lon, lat], zoom: o.zoom ?? 16, pitch: o.pitch ?? 58, bearing: o.bearing ?? map.getBearing(),
        padding: cb.current.focusPadding(isPhone()), duration: o.duration ?? 1800, essential: true,
      })
    },
    overview: () => {
      const map = mapRef.current
      const list = [...markers.current.values()].filter((e) => !e.el.classList.contains('is-off')).map((e) => e.pin)
      if (!map || !list.length) return
      const lons = list.map((p) => p.lon), lats = list.map((p) => p.lat)
      map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], {
        padding: cb.current.framePadding(isPhone()), maxZoom: 14.2, pitch: MAP_PITCH, bearing: -12, duration: 1600, essential: true,
        ...(absolutePadding ? { absolutePadding: true } : {}),
      })
    },
  }))

  return (
    <>
      <div ref={boxRef} className="map-canvas" />
      {caption && (
        <div className="fly-caption" role="status">
          <span className="fc-hi" lang="hi">{caption.hi}</span>
          <b>{caption.en}</b>
          <span className="fc-sub">{caption.sub}</span>
        </div>
      )}
    </>
  )
}

export default function MapPage() {
  const room = useRoom()
  const { search } = useLocation()
  const focusId = search.get('pin')
  const mapApi = useRef<CityMapHandle>(null)
  // B8: the issue page behind a pin (?issue=<pin id> opens it at once).
  const [issueId, setIssueId] = useState<string | null>(() => search.get('issue'))
  const [pins, setPins] = useState<PublicPin[] | null>(null)
  const [events, setEvents] = useState<CityEvent[]>([])
  const [showPast, setShowPast] = useState(false)
  const [source, setSource] = useState<Source>()
  const [off, setOff] = useState<Set<Kind>>(() => new Set())
  const [flying, setFlying] = useState(false)
  const [showKey, setShowKey] = useState(false)

  useEffect(() => { setPins(null) }, [room])

  // Pins of a past event belong to the memory's replay: hidden on the live map unless asked for.
  const pastIds = useMemo(() => new Set(events.filter((e) => e.status === 'past').map((e) => e.id)), [events])
  const isPast = (p: PublicPin) => Boolean(p.event_id && pastIds.has(p.event_id))
  const shownPins = useMemo(() => (pins ?? []).filter((p) => showPast || !(p.event_id && pastIds.has(p.event_id))), [pins, pastIds, showPast])
  const pastCount = (pins ?? []).filter(isPast).length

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
  const tourPath = withRoom('/', 'city')
  // "Hear its story": the chat asks Saathi about the place, in this browser's last language (a new tab on a desktop,
  // where the map stays open; the same tab on a phone).
  const hearStory = (place: Place) => {
    const href = withRoom('/chat', room, { ask: storyAsk(place, storyLang()) })
    if (matchMedia('(max-width: 767px)').matches) navigate(href)
    else window.open(href, '_blank', 'noopener')
  }

  return (
    <div className="map-page">
      <CityMap
        ref={mapApi} room={room} focusPinId={focusId} hiddenKinds={off} showPast={showPast} onFlying={setFlying} onStory={hearStory}
        onIssue={(p) => setIssueId(p.id)}
        onData={(d) => { setSource(d.source); setEvents(d.events); setPins(d.pins) }}
      />

      <section className="map-panel" aria-label="The live city map">
        <header className="map-head">
          <Mark size={40} />
          <div>
            <h1>Indore Saathi<span className="map-hi" lang="hi">इंदौर साथी</span>{room !== 'city' && <span className="room-tag">room {room}</span>}</h1>
            <p className="map-sub">What people across Indore are reporting, live</p>
          </div>
        </header>

        <p className={pins === null ? 'map-count wait' : 'map-count'} aria-live="polite">
          {pins === null ? 'Loading the city’s reports' : (
            <><b>{stats.pins}</b> {stats.pins === 1 ? 'pin' : 'pins'} from <b>{stats.reports}</b> {stats.reports === 1 ? 'report' : 'reports'}, {stats.open} still open</>
          )}
        </p>
        <p className="map-explain">Reports about the same thing in the same spot merge into one pin. The number on a pin is how many reports it holds.</p>

        {stats.kinds.length > 0 && (
          <div className="chips" role="group" aria-label="Show kinds">
            {stats.kinds.map(({ kind, n }) => (
              <button key={kind} type="button" className="chip" aria-pressed={!off.has(kind)} onClick={() => toggle(kind)}
                style={{ ['--k' as string]: kindVar(kind) }}>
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
          <Link className="btn primary tour-btn" href={tourPath}>See the story</Link>
          {flying ? (
            <button type="button" className="btn ghost" onClick={() => mapApi.current?.stopFly()}>Stop the fly-over</button>
          ) : (
            <button type="button" className="btn ghost" onClick={() => mapApi.current?.flyover()}>Fly from Rajwada to the venue</button>
          )}
          <button type="button" className="key-toggle" aria-expanded={showKey} onClick={() => setShowKey((v) => !v)}>
            {showKey ? 'Hide the key' : 'What the pins mean'}
          </button>
        </div>
        <ul className={showKey ? 'key open' : 'key'}>
          <li><span className="kp live" />A live report</li>
          <li><span className="kp sim" />Simulated, from the seeded background</li>
          <li><span className="kp live"><span className="kp-count">4</span></span>4 reports on one pin</li>
          <li><span className="kp live"><span className="kp-state" dangerouslySetInnerHTML={{ __html: CLOCK }} /></span>Assigned to a team</li>
          <li><span className="kp live closed"><span className="kp-state ok" dangerouslySetInnerHTML={{ __html: CHECK }} /></span>Closed</li>
        </ul>
        <SourceNote source={source} />
      </section>

      <aside className="qr-card" aria-label="Talk to Saathi on your phone">
        <Qr text={chatUrl} size={124} label="QR code that opens the Saathi chat" />
        <div>
          <b>Report something on your phone</b>
          <p>Scan to open the Saathi chat. Speak or type in Hindi, English or Hinglish, and watch your pin land here.</p>
          <a className="link" href={chatPath} target="_blank" rel="noopener">Try Saathi in this browser</a>
        </div>
      </aside>

      <div className="phone-cta">
        <Link className="btn ghost big tour-btn" href={tourPath}>See the story</Link>
        <Link className="btn primary big" href={chatPath}><Icon name="mic" size={20} />Talk to Saathi</Link>
      </div>

      {issueId && <IssueSheet room={room} pinId={issueId} onClose={() => setIssueId(null)} />}
    </div>
  )
}
