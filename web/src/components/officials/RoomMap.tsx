// A small MapLibre map of one room's pins, for the officials' dashboard and the memory's replay (and the tour's
// chapters 4 and 5, which embed those views). OpenFreeMap at dusk (lib/duskMap.ts); pins in kind colours,
// simulated pins hollow, the merged count in a white badge, the selected pin raised and ringed. Pins that would sit on
// top of each other are spread onto rings around their spot, so a busy venue stays readable.
// B7 (OPS-UI): with `tasks`, each task shows as its agent's icon in a small badge in the status colour (proposed and
// approved lighter): on its pin's corner when the pin is on the map, else as its own marker at the task's place.
import { useEffect, useRef, useState } from 'react'
import { drawRisk } from '../model/riskLayer'
import { Map as MlMap, Marker, NavigationControl, setWorkerUrl, type LngLatBoundsLike, type PaddingOptions } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import './roommap.css'
import type { Kind, PinStatus, RiskSlot, Task } from '../../../shared/types'
import { esc, glyphSvg, KIND_NAME, kindVar, MAP_STYLE, STATUS_NAME } from '../../lib/look'
import { addHaze, duskStyle } from '../../lib/duskMap'
import { AGENT_BY_ID, agentName, TASK_TONE, TASK_WORD } from '../../lib/ops'

setWorkerUrl(workerUrl)

export interface MapMark {
  id: string
  kind: Kind
  lat: number
  lon: number
  count: number
  status?: PinStatus
  simulated: boolean
  /** Read aloud by screen readers and shown on hover. */
  label: string
}

export interface MapView { center: [number, number]; zoom: number; pitch?: number; bearing?: number }

interface Props {
  marks: MapMark[]
  selectedId?: string | null
  onSelect?: (id: string) => void
  /** The camera to start from; without it the map frames the marks the first time they arrive. */
  view?: MapView
  /** Frame these bounds once the map has loaded (the venue, for the replay). */
  bounds?: LngLatBoundsLike
  /** The part of the map covered by panels, so framing and flying keep pins in the clear part. */
  padding?: Partial<PaddingOptions>
  /** New marks drop in (the replay), and a changed count pulses. */
  drop?: boolean
  /** Pins grow a little with their count (the replay, so the food court's pile reads at a glance). */
  grow?: boolean
  /** Zoom to use when flying to the selected pin. */
  focusZoom?: number
  className?: string
  label: string
  /** Called once the style and first tiles have loaded. */
  onReady?: () => void
  /** B7: tasks to draw (the agent's icon and the status colour), at their pin or, without one, at their place. The OPS-UI lane draws them. */
  tasks?: Task[]
  /** B8: tonight's risk layer (the MODEL lane draws it in components/model/riskLayer.ts). */
  risk?: RiskSlot[]
}

const CHECK = '<svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.3l2.2 2.2 4.8-5"/></svg>'
const CLOCK = '<svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="6" r="4.3"/><path d="M6 3.6V6l1.7 1.1"/></svg>'

interface Entry { marker: Marker; el: HTMLDivElement; inner: HTMLDivElement; mark: MapMark; sig: string }
const sigOf = (m: MapMark, tasks: Task[] = []) => [m.count, m.status, m.kind, m.simulated, m.lat, m.lon, m.label, ...tasks.map(taskSig)].join('|')
const RANK = { open: 3, assigned: 2, closed: 1 } as const

// ---- B7: the task layer ----
interface TaskEntry { marker: Marker; el: HTMLDivElement; inner: HTMLDivElement; task: Task; sig: string }
const taskSig = (t: Task) => [t.id, t.status, t.agent, t.lat, t.lon, t.crew_size].join(':')
const QUIET_TASK = new Set<Task['status']>(['proposed', 'approved'])
const agentGlyph = (d: string, size: number) =>
  `<svg viewBox="0 0 16 16" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${esc(d)}"/></svg>`
const taskWords = (t: Task) => `${agentName(t.agent)} task: ${t.what_en}, ${TASK_WORD[t.status]}`
function taskBadge(t: Task, cls: string, size: number): string {
  const a = AGENT_BY_ID.get(t.agent)
  return `<span class="${cls} ts-${t.status}${QUIET_TASK.has(t.status) ? ' quiet' : ''}" style="--t:${TASK_TONE[t.status]}" title="${esc(taskWords(t))}">${agentGlyph(a?.icon ?? '', size)}</span>`
}
function paintTask(inner: HTMLDivElement, t: Task) {
  inner.className = 'rm-tpin'
  inner.setAttribute('role', 'img')
  inner.setAttribute('aria-label', taskWords(t))
  inner.innerHTML = taskBadge(t, 'rm-tbadge', 15)
}

function paint(inner: HTMLDivElement, m: MapMark, grow: boolean, tasks: Task[] = []) {
  inner.className = `rm-pin s-${m.status ?? 'open'}${m.simulated ? ' sim' : ' live'}`
  inner.style.setProperty('--k', kindVar(m.kind))
  if (grow) inner.style.setProperty('--grow', String(1 + Math.min(Math.sqrt(Math.max(m.count - 1, 0)) / 5.5, 0.85)))
  const status = m.status ? `, ${STATUS_NAME[m.status]}` : ''
  const taskLine = tasks.map((t) => `, ${agentName(t.agent)} task ${TASK_WORD[t.status].toLowerCase()}`).join('')
  inner.innerHTML =
    `<button type="button" class="rm-dot" aria-label="${esc(`${KIND_NAME[m.kind]}: ${m.label}${status}${m.simulated ? ', simulated' : ''}${taskLine}`)}" title="${esc(m.label)}">${glyphSvg(m.kind, 14, 1.8)}</button>` +
    (m.count > 1 ? `<span class="rm-count">${m.count}</span>` : '') +
    (m.status === 'assigned' ? `<span class="rm-state">${CLOCK}</span>` : m.status === 'closed' ? `<span class="rm-state">${CHECK}</span>` : '') +
    (m.simulated ? '<span class="rm-sim">simulated</span>' : '') +
    (tasks.length ? `<span class="rm-tasks">${tasks.slice(0, 2).map((t) => taskBadge(t, 'rm-task', 12)).join('')}</span>` : '')
}

function restart(inner: HTMLDivElement, cls: string, ms: number) {
  inner.classList.remove(cls)
  void inner.offsetWidth
  inner.classList.add(cls)
  setTimeout(() => inner.classList.remove(cls), ms)
}

const MIN_GAP = 34
const RING_R = (k: number) => 24 + 13 * k
const RING_CAP = (k: number) => Math.max(6, Math.floor((2 * Math.PI * RING_R(k)) / 36))

export function RoomMap(props: Props) {
  const { marks, selectedId, onSelect, view, bounds, padding, drop = false, grow = false, focusZoom = 15.8, className, label, tasks } = props
  const boxRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MlMap | null>(null)
  const entries = useRef(new Map<string, Entry>())
  const taskEntries = useRef(new Map<string, TaskEntry>())
  const framed = useRef(false)
  const flown = useRef<string | null>(null)
  const [ready, setReady] = useState(false)
  const selectRef = useRef(onSelect)
  selectRef.current = onSelect
  const readyRef = useRef(props.onReady)
  readyRef.current = props.onReady
  const padRef = useRef(padding)
  padRef.current = padding
  const selRef = useRef(selectedId)
  selRef.current = selectedId

  const spread = useRef(() => {})
  spread.current = () => {
    const map = mapRef.current
    if (!map) return
    type Spot = { marker: Marker; inner: HTMLDivElement; lat: number; lon: number; prio: number }
    const prio = (e: Entry) => (e.mark.id === selRef.current ? 5000 : 0) + (e.mark.simulated ? 0 : 1000) + RANK[e.mark.status ?? 'open'] * 100 + Math.min(e.mark.count, 99)
    const all: Spot[] = [
      ...[...entries.current.values()].map((e) => ({ marker: e.marker, inner: e.inner, lat: e.mark.lat, lon: e.mark.lon, prio: prio(e) })),
      // A task with no pin on the map takes the next clear spot after the live pins.
      ...[...taskEntries.current.values()].map((e) => ({ marker: e.marker, inner: e.inner, lat: e.task.lat, lon: e.task.lon, prio: 900 })),
    ]
    all.sort((a, b) => b.prio - a.prio)
    const taken: { x: number; y: number }[] = []
    const clear = (x: number, y: number) => taken.every((t) => Math.hypot(t.x - x, t.y - y) >= MIN_GAP)
    for (const e of all) {
      const p = map.project([e.lon, e.lat])
      let spot = { x: p.x, y: p.y }
      if (!clear(p.x, p.y)) {
        search: for (let k = 1; k <= 6; k++) {
          const cap = RING_CAP(k)
          for (let i = 0; i < cap; i++) {
            const a = -Math.PI / 2 + (i / cap) * 2 * Math.PI + (k % 2 ? 0 : Math.PI / cap)
            const x = p.x + RING_R(k) * Math.cos(a), y = p.y + RING_R(k) * Math.sin(a)
            if (clear(x, y)) { spot = { x, y }; break search }
          }
        }
      }
      taken.push(spot)
      const dx = spot.x - p.x, dy = spot.y - p.y
      const cur = e.marker.getOffset()
      if (Math.abs(cur.x - dx) > 0.5 || Math.abs(cur.y - dy) > 0.5) e.marker.setOffset([dx, dy])
      e.inner.classList.toggle('grouped', Math.abs(dx) + Math.abs(dy) > 1 || taken.some((t) => t !== spot && Math.hypot(t.x - spot.x, t.y - spot.y) < 50))
    }
  }

  // The map, once.
  useEffect(() => {
    const v = view ?? { center: [75.8822, 22.7628] as [number, number], zoom: 13 }
    // The city at dusk (lib/duskMap.ts), with a quieter haze than the live map's: this one is a working tool.
    const map = new MlMap({
      container: boxRef.current!, style: MAP_STYLE, transformStyle: duskStyle, center: v.center, zoom: v.zoom, pitch: v.pitch ?? 35,
      bearing: v.bearing ?? 0, maxPitch: 70, attributionControl: { compact: true }, cooperativeGestures: false,
    })
    addHaze(map, 'quiet')
    map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
    map.on('load', () => { setReady(true); readyRef.current?.() })
    map.on('moveend', () => spread.current())
    map.on('zoomend', () => boxRef.current?.classList.toggle('far', map.getZoom() < 14))
    mapRef.current = map
    const all = entries.current
    const allTasks = taskEntries.current
    return () => { map.remove(); all.clear(); allTasks.clear(); mapRef.current = null; framed.current = false; flown.current = null; setReady(false) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Frame the given bounds once loaded.
  // B8: the risk layer, redrawn when the slots change (riskLayer.ts owns the sources and layers it adds).
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    drawRisk(map, props.risk ?? [])
  }, [ready, props.risk])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready || !bounds) return
    map.fitBounds(bounds, { padding: { top: 40, bottom: 40, left: 40, right: 40, ...padRef.current }, pitch: view?.pitch ?? 35, bearing: view?.bearing ?? 0, duration: 0 })
    framed.current = true
    spread.current()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, bounds && JSON.stringify(bounds)])

  // Keep the markers in step with the marks.
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const seen = new Set<string>()
    const markIds = new Set(marks.map((m) => m.id))
    const byPin = new Map<string, Task[]>()
    const loose: Task[] = []
    for (const t of tasks ?? []) {
      if (t.pin_id && markIds.has(t.pin_id)) byPin.set(t.pin_id, [...(byPin.get(t.pin_id) ?? []), t])
      else if (Number.isFinite(t.lat) && Number.isFinite(t.lon)) loose.push(t)
    }
    for (const m of marks) {
      seen.add(m.id)
      const pinTasks = byPin.get(m.id) ?? []
      const sig = sigOf(m, pinTasks)
      let e = entries.current.get(m.id)
      if (!e) {
        const el = document.createElement('div')
        el.className = 'rm-wrap'
        const inner = document.createElement('div')
        el.appendChild(inner)
        paint(inner, m, grow, pinTasks)
        el.addEventListener('click', (ev) => { ev.stopPropagation(); selectRef.current?.(m.id) })
        const marker = new Marker({ element: el, anchor: 'center' }).setLngLat([m.lon, m.lat]).addTo(map)
        e = { marker, el, inner, mark: m, sig }
        entries.current.set(m.id, e)
        if (drop) restart(inner, 'drop', 900)
      } else if (e.sig !== sig) {
        const bumped = e.mark.count !== m.count || e.mark.status !== m.status
        paint(e.inner, m, grow, pinTasks)
        e.marker.setLngLat([m.lon, m.lat])
        e.mark = m
        e.sig = sig
        if (bumped) restart(e.inner, 'bump', 700)
      }
    }
    for (const [id, e] of entries.current) if (!seen.has(id)) { e.marker.remove(); entries.current.delete(id) }
    // Tasks with no pin on the map: their own marker at the task's place.
    const seenTasks = new Set<string>()
    for (const t of loose) {
      seenTasks.add(t.id)
      const sig = taskSig(t)
      const e = taskEntries.current.get(t.id)
      if (!e) {
        const el = document.createElement('div')
        el.className = 'rm-twrap'
        const inner = document.createElement('div')
        el.appendChild(inner)
        paintTask(inner, t)
        const marker = new Marker({ element: el, anchor: 'center' }).setLngLat([t.lon, t.lat]).addTo(map)
        taskEntries.current.set(t.id, { marker, el, inner, task: t, sig })
        restart(inner, 'drop', 900)
      } else if (e.sig !== sig) {
        const bumped = e.task.status !== t.status
        paintTask(e.inner, t)
        e.marker.setLngLat([t.lon, t.lat])
        e.task = t
        e.sig = sig
        if (bumped) restart(e.inner, 'bump', 700)
      }
    }
    for (const [id, e] of taskEntries.current) if (!seenTasks.has(id)) { e.marker.remove(); taskEntries.current.delete(id) }
    for (const e of entries.current.values()) {
      const sel = e.mark.id === selectedId
      e.inner.classList.toggle('sel', sel)
      e.inner.classList.toggle('dim', Boolean(selectedId) && !sel)
      e.el.style.zIndex = String(sel ? 5000 : (e.mark.simulated ? 0 : 1000) + RANK[e.mark.status ?? 'open'] * 100 + Math.min(e.mark.count, 99))
    }
    // The first time marks arrive (and no bounds or selection set the camera), frame them.
    if (ready && !framed.current && !bounds && marks.length > 0 && !selectedId) {
      framed.current = true
      const lons = marks.map((m) => m.lon), lats = marks.map((m) => m.lat)
      map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], {
        padding: { top: 50, bottom: 50, left: 50, right: 50, ...padRef.current }, maxZoom: 15.5, duration: 0,
      })
    }
    // Fly to the selected pin, once per selection (it may arrive before or after its mark).
    const target = selectedId ? entries.current.get(selectedId) : undefined
    if (ready && target && flown.current !== selectedId) {
      flown.current = selectedId ?? null
      framed.current = true
      map.easeTo({
        center: [target.mark.lon, target.mark.lat], zoom: Math.max(map.getZoom(), focusZoom),
        padding: { top: 0, bottom: 0, left: 0, right: 0, ...padRef.current }, duration: 900, essential: true,
      })
    }
    if (!selectedId) flown.current = null
    spread.current()
  }, [marks, selectedId, ready, drop, grow, bounds, focusZoom, tasks])

  return <div ref={boxRef} className={`rm-map${className ? ` ${className}` : ''}`} role="region" aria-label={label} />
}
