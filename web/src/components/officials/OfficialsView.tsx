// The officials' dashboard (B2 item 1; the tour's chapter 4 embeds it). The queue on the left, with the plan for the
// next event on top, unasked; the room's map on the right with the selected pin raised. Wide, the selected pin's
// detail sits over the map's left edge; narrow (a phone, or a small tour panel), everything stacks and the detail
// opens under its card. The city room is read-only.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Pin, Plan, MemoryResponse, Task } from '../../../shared/types'
import type { Source } from '../../lib/api'
import { getQueue, isReadOnlyRoom } from '../../lib/officials'
import { getMemory } from '../../lib/memory'
import { agentName, AGENT_BY_ID, getOpsState, TASK_TONE, TASK_WORD } from '../../lib/ops'
import { pollVisible } from '../../lib/poll'
import { KIND_NAME, kindVar, timeAgo } from '../../lib/look'
import { Link, withRoom } from '../../lib/router'
import { KindIcon, SourceNote } from '../bits'
import { PlanCard } from '../memory/PlanCard'
import { AgentGlyph } from '../crew/CrewChat'
import { AskBox } from './AskBox'
import { PinDetail, type ActionResult, type QPin } from './PinDetail'
import { RoomMap, type MapMark } from './RoomMap'
import './officials.css'

/** B7: City Ops' tasks in this room, compact (agent, what, status), with the way to City Ops. */
function TasksList({ room, tasks }: { room: string; tasks: Task[] }) {
  const open = tasks.filter((t) => t.status !== 'closed' && t.status !== 'verified').length
  return (
    <section className="ov-tasks" aria-labelledby="ov-tasks-h">
      <h2 className="queue-h" id="ov-tasks-h">City Ops tasks <span>{tasks.length ? `${open} open of ${tasks.length}` : 'none yet'}</span>
        <Link className="link ov-tasks-link" href={withRoom('/ops', room)}>City Ops</Link>
      </h2>
      {tasks.length > 0 && (
        <ol className="ovt-list">
          {tasks.map((t) => (
            <li key={t.id} style={{ ['--agent' as string]: AGENT_BY_ID.get(t.agent)?.color ?? 'var(--accent)', ['--tone' as string]: TASK_TONE[t.status] }}>
              <span className="ovt-agent" title={agentName(t.agent)}><AgentGlyph agent={t.agent} size={14} /><b>{agentName(t.agent)}</b></span>
              <span className="ovt-what">{t.what_en}{t.edited_by_official && t.counted_size !== undefined ? <em> (counted {t.counted_size})</em> : null}</span>
              <span className="ovt-status">{TASK_WORD[t.status]}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

interface Props {
  room: string
  /** Select this pin first (the tour passes the judge's merged pin). */
  focusPinId?: string
  /** After a close goes through, with the closed pin and how many reporters were told. */
  onClosed?: (pin: Pin, notified: number) => void
  /** Tighter, for the tour: one suggested question, the plan folded. */
  compact?: boolean
}

const DRAWER_W = 404

export function OfficialsView({ room, focusPinId, onClosed, compact = false }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [wide, setWide] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 960 : true))
  const [pins, setPins] = useState<QPin[] | null>(null)
  const [source, setSource] = useState<Source>()
  const [loadError, setLoadError] = useState<string>()
  const [selected, setSelected] = useState<string | null>(focusPinId ?? null)
  const [memory, setMemory] = useState<{ data: MemoryResponse; source: Source }>()
  const picked = useRef(Boolean(focusPinId))
  const readOnly = isReadOnlyRoom(room)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 960))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // The queue, every 4 s while visible.
  useEffect(() => {
    setPins(null)
    setLoadError(undefined)
    return pollVisible(async () => {
      try {
        const r = await getQueue(room)
        setSource(r.source)
        setPins(r.data.pins)
        setLoadError(undefined)
      } catch (e) {
        setLoadError(e instanceof Error ? e.message : 'The queue did not load.')
        throw e
      }
    }, 4000)
  }, [room])

  // B7: City Ops' tasks, every 4 s while visible (the same list City Ops shows; drawn on the map too).
  const [tasks, setTasks] = useState<Task[]>([])
  useEffect(() => {
    setTasks([])
    return pollVisible(async () => {
      const r = await getOpsState(room)
      setTasks([...r.data.tasks].sort((a, b) => (a.proposal_id ?? '').localeCompare(b.proposal_id ?? '') || a.order - b.order))
    }, 4000)
  }, [room])

  // The plan, once per room: shown unasked whenever the room has a next event.
  useEffect(() => {
    let live = true
    setMemory(undefined)
    getMemory(room).then((m) => { if (live) setMemory(m) }, () => { /* no next event here, or not reachable: no card */ })
    return () => { live = false }
  }, [room])

  useEffect(() => { if (focusPinId) { setSelected(focusPinId); picked.current = true } }, [focusPinId])

  // Wide, the top pin opens by itself so Assign is one press away; narrow, nothing opens until tapped.
  useEffect(() => {
    if (!pins || picked.current || !wide) return
    if (pins[0]) { setSelected(pins[0].id); picked.current = true }
  }, [pins, wide])

  const select = useCallback((id: string | null) => { picked.current = true; setSelected(id) }, [])

  // Each pin's last action outcome ("Told the N people..."), kept here so it survives the card moving lists.
  const [results, setResults] = useState<Record<string, ActionResult>>({})
  const followCard = useRef<string | null>(null)

  const onAction = (pin: Pin, result: ActionResult) => {
    setResults((r) => ({ ...r, [pin.id]: result }))
    setPins((list) => (list ?? []).map((p) => (p.id === pin.id ? { ...p, ...pin, reports: p.reports } : p)))
    // Stacked, a closed card moves down to "Closed in the last 24 hours": follow it, so the confirmation and the
    // photo stay in view. Wide, the detail stays in the drawer where it was.
    if (result.action === 'close' && !wide) followCard.current = pin.id
    if (result.action === 'close') onClosed?.(pin, result.notified)
    // Pick up the server's new order and counts.
    getQueue(room).then((r) => { setPins(r.data.pins); setSource(r.source) }, () => {})
  }

  useEffect(() => {
    const id = followCard.current
    if (!id || !pins) return
    const el = rootRef.current?.querySelector(`[data-pin="${id}"]`)
    if (!el) return
    followCard.current = null
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
    requestAnimationFrame(() => el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' }))
  }, [pins])

  const onPlan = (plan: Plan) => setMemory((m) => (m ? { ...m, data: { ...m.data, plan } } : m))

  const active = useMemo(() => (pins ?? []).filter((p) => p.status !== 'closed'), [pins])
  const closed = useMemo(() => (pins ?? []).filter((p) => p.status === 'closed'), [pins])
  const current = pins?.find((p) => p.id === selected)
  const marks = useMemo<MapMark[]>(() => (pins ?? []).map((p) => ({
    id: p.id, kind: p.kind, lat: p.lat, lon: p.lon, count: p.count, status: p.status, simulated: p.simulated,
    label: `${p.summary}, ${p.place_name}, ${p.count} ${p.count === 1 ? 'report' : 'reports'}`,
  })), [pins])

  const plan = memory?.data.plan && memory.data.next ? (
    <PlanCard plan={memory.data.plan} next={memory.data.next} past={memory.data.past} pastReports={memory.data.replay?.length}
      source={memory.source} readOnly={readOnly} compact folded={!wide || compact} onAccepted={onPlan} />
  ) : null

  const card = (p: QPin) => {
    const sel = p.id === selected
    return (
      <li key={p.id} className={`qc-li${sel ? ' sel' : ''}`} data-pin={p.id}>
        <button type="button" className="qc" aria-pressed={sel} onClick={() => select(sel && !wide ? null : p.id)}
          style={{ ['--k' as string]: kindVar(p.kind) }}>
          <span className={`qc-glyph${p.simulated ? ' sim' : ''}`}><KindIcon kind={p.kind} size={16} /></span>
          <span className="qc-main">
            <span className="qc-sum">{p.summary}</span>
            <span className="qc-place">{p.place_name}{p.area && p.area !== p.place_name ? `, ${p.area}` : ''}</span>
            <span className="qc-meta">
              <span className={`status s-${p.status}`}>{p.status === 'open' ? 'Open' : p.status === 'assigned' ? `Assigned${p.assigned_to ? `, ${p.assigned_to}` : ''}` : 'Closed'}</span>
              <span className="qc-age">{p.status === 'closed' ? `closed ${timeAgo(p.closed_at)}` : `first ${timeAgo(p.first_at)}`}</span>
              {p.urgency === 'high' && p.status !== 'closed' && <span className="tag urgent">Urgent</span>}
              {p.simulated && <span className="tag sim">simulated</span>}
            </span>
          </span>
          <span className="qc-count" aria-label={`${p.count} ${p.count === 1 ? 'report' : 'reports'}`}>
            <b>{p.count}</b><span>{p.count === 1 ? 'report' : 'reports'}</span>
          </span>
        </button>
        {sel && !wide && current && (
          <div className="qc-detail">
            <PinDetail room={room} pin={current} mode={source} readOnly={readOnly} onAction={onAction} result={results[current.id]} />
          </div>
        )}
      </li>
    )
  }

  const queue = (
    <section className="queue" aria-label="The queue">
      {pins === null && !loadError && <p className="queue-empty wait">Loading the queue</p>}
      {loadError && pins === null && <p className="queue-empty">The queue did not load: {loadError}. It tries again every few seconds.</p>}
      {pins && pins.length === 0 && (
        <p className="queue-empty">Nothing is open in this room. Reports sent from the Saathi chat land here within seconds.</p>
      )}
      {active.length > 0 && (
        <>
          <h2 className="queue-h">Open and assigned <span>{active.length}</span></h2>
          <ol className="queue-list">{active.map(card)}</ol>
        </>
      )}
      {closed.length > 0 && (
        <>
          <h2 className="queue-h">Closed in the last 24 hours <span>{closed.length}</span></h2>
          <ol className="queue-list">{closed.map(card)}</ol>
        </>
      )}
    </section>
  )

  const roNote = readOnly && (
    <p className="ov-ro">This is the public city room, so the dashboard is read-only. <Link className="link" href={withRoom('/official', 'demo')}>Use the demo room to act</Link></p>
  )
  const ask = <AskBox room={room} mode={source} compact={compact} onPin={(id) => select(id)} />
  const opsTasks = <TasksList room={room} tasks={tasks} />

  return (
    <div ref={rootRef} className={`ov${wide ? ' wide' : ' narrow'}${compact ? ' compact' : ''}`}>
      {wide ? (
        <>
          <div className="ov-side">
            {roNote}
            {ask}
            {plan}
            {opsTasks}
            {queue}
            <SourceNote source={source} />
          </div>
          <div className="ov-mapwrap">
            <RoomMap marks={marks} selectedId={selected} onSelect={select} label={`Map of room ${room}`} tasks={tasks}
              padding={current ? { left: DRAWER_W + 24, top: 40, bottom: 40, right: 40 } : undefined} />
            {current && (
              <aside className="ov-drawer" style={{ width: DRAWER_W }}>
                <PinDetail room={room} pin={current} mode={source} readOnly={readOnly} onAction={onAction}
                  result={results[current.id]} onBack={() => select(null)} backLabel="Close the details" />
              </aside>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="ov-mapwrap">
            <RoomMap marks={marks} selectedId={selected} onSelect={(id) => {
              select(id)
              requestAnimationFrame(() => rootRef.current?.querySelector('.qc-li.sel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
            }} label={`Map of room ${room}`} tasks={tasks} />
          </div>
          <div className="ov-side">
            {roNote}
            {plan}
            {ask}
            {opsTasks}
            {queue}
            <SourceNote source={source} />
          </div>
        </>
      )}
      {current && wide && <span className="sr-only" aria-live="polite">{KIND_NAME[current.kind]} at {current.place_name} selected</span>}
    </div>
  )
}
