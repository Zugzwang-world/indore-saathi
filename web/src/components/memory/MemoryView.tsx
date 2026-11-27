// "The city remembers" (B2 item 2; the tour's chapter 5 embeds it). The replay: the map frames the venue, a clock runs
// through the past event in about 20 seconds, its reports drop in time order in their kind colours and the counts tick
// up (count_after); a strip under the map shows when they came, so the food court's pile after 22:00 shows twice.
// Then the plan for the next event, unasked, with Accept.
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { LngLatBoundsLike } from 'maplibre-gl'
import type { Kind, MemoryResponse, Plan } from '../../../shared/types'
import { getMemory, NoEvent } from '../../lib/memory'
import type { Source } from '../../lib/api'
import { isReadOnlyRoom, istDate } from '../../lib/officials'
import { KIND_NAME, kindVar } from '../../lib/look'
import { placeById, places } from '../../lib/content'
import { Link, withRoom } from '../../lib/router'
import { Icon, SourceNote } from '../bits'
import { RoomMap, type MapMark } from '../officials/RoomMap'
import { cleanName, PlanCard } from './PlanCard'
import './memory.css'

interface Props {
  room: string
  onAccepted?: (plan: Plan) => void
  compact?: boolean
  /** Start the replay as soon as the map is ready (default). */
  autoPlay?: boolean
  /** Seconds the evening takes on screen. */
  seconds?: number
}

type Entry = MemoryResponse['replay'][number]
type Phase = 'loading' | 'ready' | 'playing' | 'done'

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const toR = Math.PI / 180
const metres = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const x = (b.lon - a.lon) * toR * Math.cos(((a.lat + b.lat) / 2) * toR), y = (b.lat - a.lat) * toR
  return Math.hypot(x, y) * 6371000
}
/** The place a replay pin sits at: the nearest of our places within 80 m. */
function placeNear(lat: number, lon: number): string | undefined {
  let best: { name: string; d: number } | undefined
  for (const p of places) {
    const d = metres(p, { lat, lon })
    if (d <= Math.max(80, p.radius_m) && (!best || d < best.d)) best = { name: p.name_en, d }
  }
  return best?.name
}
const istClock = (ms: number) => new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })
const istHourOf = (ms: number) => new Date(ms + 330 * 60_000).getUTCHours()

export function MemoryView({ room, onAccepted, compact = false, autoPlay = true, seconds = 20 }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [wide, setWide] = useState(true)
  const [data, setData] = useState<MemoryResponse>()
  const [source, setSource] = useState<Source>()
  const [error, setError] = useState<string>()
  const [noEvent, setNoEvent] = useState(false)
  const [mapReady, setMapReady] = useState(false)
  const [phase, setPhase] = useState<Phase>('loading')
  const [t, setT] = useState(0) // 0..1 through the evening
  const raf = useRef(0)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 880))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    let live = true
    setData(undefined); setError(undefined); setNoEvent(false); setPhase('loading'); setT(0)
    getMemory(room).then(
      (r) => { if (!live) return; setData(r.data); setSource(r.source); setPhase('ready') },
      (e) => {
        if (!live) return
        if (e instanceof NoEvent) setNoEvent(true)
        else setError(e instanceof Error ? e.message : 'The memory could not be loaded.')
      },
    )
    return () => { live = false }
  }, [room])

  const replay = useMemo(() => [...(data?.replay ?? [])].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)), [data])
  const span = useMemo(() => {
    if (!data) return { t0: 0, t1: 1 }
    const first = replay[0] ? Date.parse(replay[0].at) : Date.parse(data.past.starts_at)
    const last = replay.length ? Date.parse(replay[replay.length - 1].at) : Date.parse(data.past.ends_at)
    // From the event's start (or the first report) to its end (or the last report), on whole quarter hours.
    const q = 15 * 60_000
    const t0 = Math.floor(Math.min(Date.parse(data.past.starts_at), first) / q) * q
    const t1 = Math.ceil(Math.max(Date.parse(data.past.ends_at), last) / q) * q
    return { t0, t1: Math.max(t1, t0 + q) }
  }, [data, replay])
  const now = span.t0 + t * (span.t1 - span.t0)
  const shown = useMemo(() => {
    let n = 0
    while (n < replay.length && Date.parse(replay[n].at) <= now) n++
    return n
  }, [replay, now])

  // A 30 ms timer rather than requestAnimationFrame: the clock and the pins move in steps anyway, and a timer keeps
  // going in a window the browser treats as hidden (a presenter's second screen, a headless check), where frames stop.
  const play = useCallback(() => {
    clearInterval(raf.current)
    if (reducedMotion()) { setT(1); setPhase('done'); return }
    setT(0)
    setPhase('playing')
    const start = performance.now()
    const total = seconds * 1000
    raf.current = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / total)
      setT(p)
      if (p >= 1) { clearInterval(raf.current); setPhase('done') }
    }, 30)
  }, [seconds])
  const skip = () => { clearInterval(raf.current); setT(1); setPhase('done') }
  useEffect(() => () => clearInterval(raf.current), [])

  // Autoplay once, when the data and the map are both there.
  const started = useRef(false)
  useEffect(() => {
    if (phase !== 'ready' || !mapReady || started.current) return
    started.current = true
    if (autoPlay) play()
  }, [phase, mapReady, autoPlay, play])
  useEffect(() => { started.current = false }, [room])

  // Stacked, the plan lands below the fold: bring it on screen when the replay ends (or is skipped).
  const lastPhase = useRef<Phase>('loading')
  useEffect(() => {
    const was = lastPhase.current
    lastPhase.current = phase
    if (phase !== 'done' || was !== 'playing' || wide) return
    requestAnimationFrame(() => rootRef.current?.querySelector('.mv-plan')?.scrollIntoView({
      behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start',
    }))
  }, [phase, wide])

  // Pins so far: one per pin_id, at its first report's spot, with the count after the latest report shown.
  const marks = useMemo<MapMark[]>(() => {
    const byPin = new Map<string, MapMark>()
    for (let i = 0; i < shown; i++) {
      const e = replay[i]
      const m = byPin.get(e.pin_id)
      if (m) m.count = e.count_after
      else {
        const where = placeNear(e.lat, e.lon)
        byPin.set(e.pin_id, { id: e.pin_id, kind: e.kind, lat: e.lat, lon: e.lon, count: e.count_after, simulated: true, label: `${KIND_NAME[e.kind]}${where ? ` at ${where}` : ''}` })
      }
    }
    return [...byPin.values()]
  }, [replay, shown])

  // The biggest signals, in their final order, with the count so far ticking up.
  const tally = useMemo(() => {
    const final = new Map<string, { id: string; kind: Kind; lat: number; lon: number; n: number }>()
    for (const e of replay) {
      const f = final.get(e.pin_id)
      if (f) f.n = Math.max(f.n, e.count_after)
      else final.set(e.pin_id, { id: e.pin_id, kind: e.kind, lat: e.lat, lon: e.lon, n: e.count_after })
    }
    const top = [...final.values()].sort((a, b) => b.n - a.n).slice(0, compact ? 3 : 4)
    const max = top[0]?.n ?? 1
    const now = new Map(marks.map((m) => [m.id, m.count]))
    return top.map((r) => ({ ...r, place: placeNear(r.lat, r.lon), so_far: now.get(r.id) ?? 0, max }))
  }, [replay, marks, compact])

  const bounds = useMemo<LngLatBoundsLike | undefined>(() => {
    if (!data) return undefined
    const venue = placeById(data.past.place_id)
    const near = venue ? replay.filter((e) => metres(venue, e) <= 400) : replay
    const pts = near.length ? near : replay
    if (!pts.length) return venue ? [[venue.lon - 0.003, venue.lat - 0.002], [venue.lon + 0.003, venue.lat + 0.002]] : undefined
    const lons = pts.map((p) => p.lon), lats = pts.map((p) => p.lat)
    const m = 0.0007
    return [[Math.min(...lons) - m, Math.min(...lats) - m], [Math.max(...lons) + m, Math.max(...lats) + m]]
  }, [data, replay])

  const garbageFrom = data?.plan.counts.find((c) => c.kind === 'garbage' && c.after_hour !== undefined)?.after_hour

  const onPlan = (p: Plan) => {
    setData((d) => (d ? { ...d, plan: p } : d))
    onAccepted?.(p)
  }

  const cls = `mv${wide ? ' wide' : ' narrow'}${compact ? ' compact' : ''}`
  if (noEvent) {
    return (
      <div ref={rootRef} className={cls}>
        <div className="mv-empty">
          <h2>No past event in this room</h2>
          <p>The memory replays an event that already happened here. This room has none yet.</p>
          {room !== 'demo' && <Link className="link" href={withRoom('/memory', 'demo')}>Open the demo room’s memory</Link>}
        </div>
      </div>
    )
  }
  if (error) {
    return (
      <div ref={rootRef} className={cls}>
        <div className="mv-empty">
          <h2>The memory did not load</h2>
          <p>{error}</p>
          <button type="button" className="btn ghost" onClick={() => location.reload()}>Load it again</button>
        </div>
      </div>
    )
  }

  const pastName = data ? cleanName(data.past.name) : ''
  const venueName = data ? placeById(data.past.place_id)?.name_en : undefined
  const pastDate = data ? new Date(data.past.starts_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }) : ''

  return (
    <div ref={rootRef} className={cls}>
      <div className="mv-stage">
        <RoomMap
          marks={marks} bounds={bounds} drop grow className="no-sim-word" focusZoom={17}
          view={{ center: [75.8826, 22.7626], zoom: 16.4, pitch: 48, bearing: -18 }}
          padding={wide ? { top: 120, bottom: 110, left: 40, right: 40 } : { top: 96, bottom: 96, left: 20, right: 20 }}
          label={`Replay of ${pastName || 'the last event'}`} onReady={() => setMapReady(true)}
        />
        {data && (
          <>
            <div className="mv-clock" aria-live="off">
              <span className="mv-time">{istClock(now)}</span>
              <span className="mv-date">{istDate(data.past.starts_at)}, {pastName}</span>
            </div>
            <p className="mv-sim">Simulated</p>
            <Timeline replay={replay} t0={span.t0} t1={span.t1} now={now} highlightFrom={garbageFrom} />
          </>
        )}
        {!data && <div className="mv-loading"><span className="wait">Loading the last event</span></div>}
      </div>

      <aside className="mv-side">
        <header className="mv-caption">
          <p className="mv-kicker">The city remembers</p>
          <h2>{data ? <>{pastName}, {pastDate}</> : 'The last event'}</h2>
          {data && (
            <p className="mv-sub">
              {replay.length} reports {venueName ? `at ${venueName}` : ''} through the evening, replayed in time order.
              This event is simulated: seeded reports, not live ones.
            </p>
          )}
        </header>

        {data && (
          <ul className="mv-tally" aria-label="The biggest signals so far">
            {tally.map((r) => (
              <li key={r.id} style={{ ['--k' as string]: kindVar(r.kind) }}>
                <span className="mv-t-name">{KIND_NAME[r.kind]}{r.place ? ` at ${r.place}` : ''}</span>
                <span className="mv-t-n">{r.so_far}</span>
                <span className="mv-t-bar" aria-hidden="true"><i style={{ width: `${(r.so_far / r.max) * 100}%` }} /></span>
              </li>
            ))}
          </ul>
        )}

        <div className="mv-controls">
          {phase === 'playing' ? (
            <>
              <button type="button" className="btn ghost" onClick={play}><Icon name="reset" size={18} />Start again</button>
              <button type="button" className="mv-skip" onClick={skip}>Skip to the plan</button>
            </>
          ) : (
            <button type="button" className={phase === 'done' ? 'btn ghost' : 'btn primary'} onClick={play} disabled={!data}>
              <Icon name={phase === 'done' ? 'reset' : 'play'} size={18} />{phase === 'done' ? 'Replay' : 'Replay the evening'}
            </button>
          )}
          {phase === 'ready' && <button type="button" className="mv-skip" onClick={skip}>Skip to the plan</button>}
        </div>

        {data && phase === 'done' ? (
          <div className="mv-plan">
            <PlanCard plan={data.plan} next={data.next} past={data.past} pastReports={replay.length} source={source ?? 'live'}
              readOnly={isReadOnlyRoom(room)} onAccepted={onPlan} />
          </div>
        ) : data ? (
          <p className="mv-wait">The plan for {cleanName(data.next.name)} appears when the replay ends.</p>
        ) : null}
        <SourceNote source={source} />
      </aside>
    </div>
  )
}

/** When the reports came: 15-minute bars stacked by kind, lit up to the clock, with the hours below. */
const Timeline = memo(function Timeline({ replay, t0, t1, now, highlightFrom }: { replay: Entry[]; t0: number; t1: number; now: number; highlightFrom?: number }) {
  const W = 1000, H = 54
  const bin = 15 * 60_000
  const n = Math.max(1, Math.round((t1 - t0) / bin))
  const bins = useMemo(() => {
    const out: { kind: Kind; at: number }[][] = Array.from({ length: n }, () => [])
    for (const e of replay) {
      const at = Date.parse(e.at)
      const i = Math.min(n - 1, Math.max(0, Math.floor((at - t0) / bin)))
      out[i].push({ kind: e.kind, at })
    }
    for (const b of out) b.sort((a, c) => a.kind.localeCompare(c.kind))
    return out
  }, [replay, t0, n, bin])
  const max = Math.max(1, ...bins.map((b) => b.length))
  const bw = W / n
  const unit = (H - 4) / max
  const hours: { x: number; label: string }[] = []
  for (let h = Math.ceil(t0 / 3600_000) * 3600_000 - 30 * 60_000; h <= t1; h += 3600_000) {
    if (h >= t0) hours.push({ x: ((h - t0) / (t1 - t0)) * W, label: istClock(h) })
  }
  const x = ((now - t0) / (t1 - t0)) * W
  let band: { x0: number; x1: number } | undefined
  if (highlightFrom !== undefined) {
    // The garbage plan's busiest two hours, from its start hour in Indore's time.
    for (let ms = t0; ms < t1; ms += 15 * 60_000) {
      if (istHourOf(ms) === highlightFrom && new Date(ms + 330 * 60_000).getUTCMinutes() === 0) {
        band = { x0: ((ms - t0) / (t1 - t0)) * W, x1: Math.min(W, ((ms + 2 * 3600_000 - t0) / (t1 - t0)) * W) }
        break
      }
    }
  }
  return (
    <div className="mv-timeline">
      <svg viewBox={`0 0 ${W} ${H + 20}`} preserveAspectRatio="none" role="img" aria-label="Reports through the evening, in 15-minute steps">
        {band && <rect x={band.x0} y={0} width={band.x1 - band.x0} height={H} className="mv-band" />}
        {bins.map((b, i) => {
          let y = H
          return b.map((r, j) => {
            y -= unit
            const lit = r.at <= now
            return <rect key={`${i}-${j}`} x={i * bw + 1.5} y={y + 0.5} width={bw - 3} height={unit - 1} rx={1.5}
              className={lit ? undefined : 'mv-unlit'} style={lit ? { fill: kindVar(r.kind) } : undefined} />
          })
        })}
        <line x1={x} x2={x} y1={0} y2={H} className="mv-head" />
      </svg>
      <div className="mv-hours" aria-hidden="true">
        {hours.map((h) => <span key={h.label} style={{ left: `${(h.x / W) * 100}%` }}>{h.label}</span>)}
        {band && (
          <span className="mv-band-label" style={{ right: `${100 - (band.x1 / W) * 100}%` }}>
            <span className="mv-bl-long">busiest 2 hours for garbage</span><span className="mv-bl-short">busiest 2 h</span>
          </span>
        )}
      </div>
    </div>
  )
})
