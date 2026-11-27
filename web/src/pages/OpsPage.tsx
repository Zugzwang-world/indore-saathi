// /ops: City Ops, the official's chat with the chief agent and the department agents (B7). On a phone the chat is the
// whole screen, with a Map button that opens the room's map as a sheet; on a desktop the chat sits in the phone frame
// (as the citizen chat does) beside the map. The map shows the room's pins (the officials' queue, as /official draws
// them) and every task as its agent's icon in its status colour. A small link goes to /official, the desktop control
// room. Every page takes ?room= (and ?lang=hi starts in Hindi); the city room is read-only.
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import type { LngLatBoundsLike } from 'maplibre-gl'
import type { OpsStateResponse, Task } from '../../shared/types'
import type { QPin } from '../components/officials/PinDetail'
import { RoomMap, type MapMark } from '../components/officials/RoomMap'
import { Icon } from '../components/bits'
import { OpsChat } from '../components/ops/OpsChat'
import { statusWord } from '../components/ops/bits'
import { tr, uiLang, type UiLang } from '../components/ops/strings'
import { getQueue } from '../lib/officials'
import { TASK_TONE } from '../lib/ops'
import { pollVisible } from '../lib/poll'
import { Link, useLocation, useRoom, withRoom } from '../lib/router'
import './ops.css'

const WIDE = '(min-width: 900px)'
function useWide(): boolean {
  const [wide, setWide] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(WIDE).matches)
  useEffect(() => {
    const mq = matchMedia(WIDE)
    const on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return wide
}

const LEGEND: Task['status'][] = ['proposed', 'dispatched', 'acknowledged', 'done', 'verified']

function Legend({ lang }: { lang: UiLang }) {
  return (
    <ul className="ops-legend" aria-label={tr(lang, 'mapTitle')}>
      {LEGEND.map((s) => (
        <li key={s} style={{ '--t': TASK_TONE[s] } as CSSProperties} className={s === 'proposed' ? 'quiet' : undefined}>
          <i aria-hidden="true" />{statusWord(s, lang)}
        </li>
      ))}
    </ul>
  )
}

export default function OpsPage() {
  const room = useRoom()
  const { search } = useLocation()
  const [lang, setLang] = useState<UiLang>(() => uiLang(search.get('lang')))
  const wide = useWide()
  const [ops, setOps] = useState<OpsStateResponse | null>(null)
  const [sheet, setSheet] = useState(false)
  const [pins, setPins] = useState<QPin[] | null>(null)
  const mapShown = wide || sheet

  // The room's pins, every 4 s while the map is on screen (the same queue /official polls).
  useEffect(() => {
    if (!mapShown) return
    return pollVisible(async () => {
      const r = await getQueue(room)
      setPins(r.data.pins)
    }, 4000)
  }, [room, mapShown])

  useEffect(() => {
    if (!sheet) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSheet(false) }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [sheet])

  const marks = useMemo<MapMark[]>(() => (pins ?? []).map((p) => ({
    id: p.id, kind: p.kind, lat: p.lat, lon: p.lon, count: p.count, status: p.status, simulated: p.simulated,
    label: `${p.summary}, ${p.place_name}, ${p.count} ${p.count === 1 ? 'report' : 'reports'}`,
  })), [pins])
  const tasks = useMemo(() => ops?.tasks ?? [], [ops])
  // Frame the tasks (the venue, in the demo) rather than the whole city; a new task's place widens the frame.
  const spots = tasks.filter((t) => Number.isFinite(t.lat) && Number.isFinite(t.lon)).map((t) => `${t.lat.toFixed(4)},${t.lon.toFixed(4)}`)
  const spotKey = [...new Set(spots)].sort().join(';')
  const bounds = useMemo<LngLatBoundsLike | undefined>(() => {
    if (!spotKey) return undefined
    const pts = spotKey.split(';').map((p) => p.split(',').map(Number))
    const lats = pts.map((p) => p[0]), lons = pts.map((p) => p[1])
    const pad = 0.0035
    return [[Math.min(...lons) - pad, Math.min(...lats) - pad], [Math.max(...lons) + pad, Math.max(...lats) + pad]]
  }, [spotKey])
  const live = tasks.filter((t) => t.status !== 'proposed' && t.status !== 'closed').length

  const control = (
    <Link className="ops-ctl" href={withRoom('/official', room)} title={tr(lang, 'controlRoomLong')}>
      {tr(lang, 'controlRoom')}<Icon name="arrowOut" size={15} />
    </Link>
  )
  const mapHead = (
    <div className="ops-maptitle">
      <b>{tr(lang, 'mapTitle')}</b>
      <span>{tr(lang, 'room', { r: room })}{live > 0 ? ` · ${tr(lang, 'liveTasks', { n: live })}` : ''}</span>
    </div>
  )
  const map = <RoomMap marks={marks} tasks={tasks} bounds={bounds} padding={wide ? { bottom: 70 } : { bottom: 90 }} label={`Map of room ${room} with the City Ops tasks`} />

  if (wide) {
    return (
      <div className="ops-page wide">
        <div className="phone ops-phone">
          <div className="phone-screen">
            <OpsChat room={room} lang={lang} onState={setOps} onLang={setLang} />
          </div>
        </div>
        <section className="ops-mapcard" aria-label={tr(lang, 'mapTitle')}>
          <header className="ops-maphead">{mapHead}{control}</header>
          <div className="ops-mapbox">{map}</div>
          <Legend lang={lang} />
        </section>
      </div>
    )
  }

  return (
    <div className="ops-page narrow">
      <OpsChat room={room} lang={lang} onState={setOps} onLang={setLang} className="ops-full" tools={
        <button type="button" className="icon-btn ops-mapbtn" onClick={() => setSheet(true)} aria-label={tr(lang, 'openMap')} title={tr(lang, 'openMap')}>
          <Icon name="map" />
          {live > 0 && <span className="ops-badge" aria-hidden="true">{live}</span>}
        </button>
      } />
      {sheet && (
        <div className="ops-sheet" role="dialog" aria-modal="true" aria-label={tr(lang, 'mapTitle')}>
          <button type="button" className="ops-scrim" aria-label={tr(lang, 'closeMap')} onClick={() => setSheet(false)} />
          <div className="ops-sheet-body">
            <header className="ops-maphead">
              {mapHead}
              {control}
              <button type="button" className="icon-btn" onClick={() => setSheet(false)} aria-label={tr(lang, 'closeMap')}><Icon name="close" /></button>
            </header>
            <div className="ops-mapbox">{map}</div>
            <Legend lang={lang} />
          </div>
        </div>
      )}
    </div>
  )
}
