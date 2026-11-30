// B9 (CITIZEN): the agents' priority list, read live from the officials' queue (GET /api/official/queue), in the order
// the queue itself uses (web/server/officials/data.ts byPriority): urgency first, then the count of people, then age.
// Public fields only: the summary, the place, the count of people and how long it has waited; never the reports' words.
import { useEffect, useState } from 'react'
import type { QueueResponse } from '../../../../shared/types'
import { agentLook, routeOf } from '../../../lib/cards'
import { getQueue } from '../../../lib/officials'
import { pollVisible } from '../../../lib/poll'
import { KIND_NAME, timeAgo } from '../../../lib/look'
import { AgentGlyph } from '../../cards'

export interface PriorityListProps {
  room: string
  /** Your pin and the dark lane, marked. */
  ours?: string
  dark?: string
  /** Changes when the list should refresh at once (a report landed). */
  bump?: string | number
  max?: number
}

type Row = QueueResponse['pins'][number]

export function PriorityList({ room, ours, dark, bump, max = 4 }: PriorityListProps) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => pollVisible(async () => {
    try {
      const r = await getQueue(room)
      setRows(r.data.pins.filter((p) => p.status !== 'closed' && p.kind !== 'emergency'))
      setErr(null)
    } catch (e) { setErr(e instanceof Error ? e.message : 'The queue did not load.') }
  }, 5000), [room, bump])

  return (
    <section className="cz-prio" aria-label="The agents' priority list">
      <p className="cz-prio-h"><b>The agents’ queue</b><span>urgency, then people, then age</span></p>
      {!rows && !err && <p className="cz-wait">Reading the queue…</p>}
      {err && !rows && <p className="cz-wait">{err}</p>}
      {rows && (() => {
        // The queue puts live reports before the simulated background; each group keeps the same order. The list
        // shows the live ones, then the background's top under its own label, so the order reads true in each.
        const live = rows.filter((p) => !p.simulated).slice(0, max)
        const bg = rows.filter((p) => p.simulated).slice(0, Math.max(0, Math.min(2, max - live.length)))
        return (<>
          <ol>{live.map((p, i) => row(p, i))}</ol>
          {bg.length > 0 && <p className="cz-prio-sub">Simulated background, same order</p>}
          {bg.length > 0 && <ol start={live.length + 1}>{bg.map((p, i) => row(p, live.length + i))}</ol>}
        </>)
      })()}
    </section>
  )

  function row(p: Row, i: number) {
    const agent = routeOf(p.kind, p.signals ?? [])[0]
    const a = agentLook(agent)
    const people = p.reporters ?? p.count
    const cls = [p.urgency === 'high' ? 'urgent' : '', p.id === ours ? 'ours' : ''].filter(Boolean).join(' ')
    return (
      <li key={p.id} className={cls || undefined} style={{ ['--a' as string]: a.color, ['--i' as string]: i }}>
        <span className="n">{i + 1}</span>
        <span className="ag" title={a.name}><AgentGlyph id={agent} size={14} /></span>
        <span className="w">
          <b>{p.id === ours ? 'Your bins: ' : p.id === dark ? 'The dark lane: ' : ''}{p.summary || KIND_NAME[p.kind]}</b>
          <small>{a.name} · {people} {people === 1 ? 'person' : 'people'} · {timeAgo(p.first_at)}{p.simulated ? ' · simulated' : ''}</small>
        </span>
        <span className="u">{p.urgency === 'high' ? 'Urgent' : p.urgency === 'low' ? 'Low' : 'Normal'}</span>
      </li>
    )
  }
}
