// B12 SEES: chapter 4, the city's picture (R29). A dashboard: the picture on the left two thirds, the live map on the
// right. Across the top the eight categories in chapter 5's order; those with his reports are lit with their count.
// Opening one shows his own report for it; then simulated neighbours join it one by one, a large count of people
// climbs to about ten, and on the map their small pins travel into his pin. When his cases have their neighbours, the
// hook: each category is an AI agent. Before the hook nothing here says agent.
import { useEffect, useMemo, useRef, useState } from 'react'
import './../citizen/citizen.css'
import './sees.css'
import type { AgentId, PublicPin } from '../../../../shared/types'
import { AGENT_IDS } from '../../../../shared/types'
import { agentLook } from '../../../lib/cards'
import { KIND_NAME } from '../../../lib/look'
import { AgentGlyph, Tag } from '../../cards'
import { useStageKeys } from '../stage'
import LiveMap, { type LivePin } from '../citizen/LiveMap'
import { closeTab, hurryJoins, openTab, runJoin, seesNow, showHook, useSees, type SeesState } from './store'
import type { OwnReport } from './types'

export interface SeesPanelProps {
  room: string
  user: string
  mine: OwnReport[]
  pins: PublicPin[]
  onStandIn(agent: AgentId): void
  onNext(): void
  /** Back to chapter 3 (the empty state's button). Without it the page scrolls to #ch-3. */
  onBack?: () => void
}

/** The categories with a stand-in report (STAGE's cases.json: the bins, the dark lane, traffic near Rajwada). */
const STAND_INS: AgentId[] = ['sanitation', 'women_safety', 'traffic']

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const people = (p: PublicPin) => p.reporters ?? p.count
const timeOf = (iso: string) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })
}

/** His reports, one per pin (a voice note and its photo on the same pin are one case), in the order he made them. */
function casesOf(mine: OwnReport[]): OwnReport[] {
  const out = new Map<string, OwnReport>()
  for (const r of mine) {
    const had = out.get(r.pin.id)
    if (!had) { out.set(r.pin.id, r); continue }
    out.set(r.pin.id, {
      ...had,
      agents: had.agents.length >= r.agents.length ? had.agents : r.agents,
      voice: had.voice || r.voice,
      photo: had.photo?.url ? had.photo : r.photo ?? had.photo,
      standIn: had.standIn && r.standIn,
    })
  }
  return [...out.values()]
}

/** The freshest copy of a pin: the join's answer, the map poll's, or the report's own. */
function freshPin(r: OwnReport, pins: PublicPin[], sees: SeesState): PublicPin {
  const all = [r.pin, pins.find((p) => p.id === r.pin.id), sees.pins[r.pin.id]].filter((p): p is PublicPin => !!p)
  return all.reduce((a, b) => (people(b) > people(a) || (people(b) === people(a) && b.count > a.count) ? b : a))
}

/** Where a neighbour's small pin starts: on a ring round his pin, about 70 to 110 m out. */
function spotOf(p: PublicPin, k: number, of: number): { lat: number; lon: number } {
  const a = (k / Math.max(of, 1)) * Math.PI * 2 + 0.6
  const m = 70 + ((k * 37) % 40)
  return { lat: p.lat + (Math.sin(a) * m) / 111_000, lon: p.lon + (Math.cos(a) * m) / (111_000 * Math.cos((p.lat * Math.PI) / 180)) }
}

export function SeesPanel({ room, mine, pins, onStandIn, onNext, onBack }: SeesPanelProps) {
  const sees = useSees()
  const cases = useMemo(() => casesOf(mine), [mine])
  const byAgent = useMemo(() => {
    const m = new Map<AgentId, OwnReport[]>()
    for (const r of cases) for (const a of r.agents) m.set(a, [...(m.get(a) ?? []), r])
    return m
  }, [cases])
  const lit = AGENT_IDS.filter((a) => byAgent.has(a))
  const allDone = cases.length > 0 && cases.every((r) => sees.joins[r.pin.id]?.done)
  const tab = sees.tab
  const open = tab ? byAgent.get(tab) ?? [] : []

  // Opening a category (his click, his key, or a runner) runs its neighbours, one pin at a time.
  const openKey = open.map((r) => r.pin.id).join('|')
  useEffect(() => {
    if (!tab || !open.length) return
    let stop = false
    void (async () => {
      for (const r of open) {
        if (stop || seesNow().tab !== tab) return
        await runJoin(room, r)
      }
    })()
    return () => { stop = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, openKey, room])

  // A stand-in he asked for: the button waits until its report is in.
  const [asked, setAsked] = useState<AgentId[]>([])
  useEffect(() => { setAsked((a) => (a.some((x) => byAgent.has(x)) ? a.filter((x) => !byAgent.has(x)) : a)) }, [byAgent])
  // An example that came back sorted into another category (the sorter decides, not the button): show it there.
  const seenCases = useRef(cases.length)
  useEffect(() => {
    const was = seenCases.current
    seenCases.current = cases.length
    if (cases.length <= was) return
    const fresh = cases[cases.length - 1]
    const t = seesNow().tab
    if (fresh?.standIn && t && !fresh.agents.includes(t) && !byAgent.has(t)) {
      setAsked((a) => a.filter((x) => x !== t))
      openTab(fresh.agents[0])
    }
  }, [cases, byAgent])
  // A stand-in that never came: its button comes back after 15 s.
  useEffect(() => {
    if (!asked.length) return
    const t = setTimeout(() => setAsked([]), 15_000)
    return () => clearTimeout(t)
  }, [asked])
  const standIn = (a: AgentId) => { setAsked((x) => (x.includes(a) ? x : [...x, a])); openTab(a); onStandIn(a) }
  // "Add example reports": one at a time, the next when the one before is in (or after 15 s, if it never came).
  const [queue, setQueue] = useState<AgentId[]>([])
  const standInAll = () => {
    const todo = STAND_INS.filter((a) => !byAgent.has(a))
    setAsked((x) => [...new Set([...x, ...todo])])
    setQueue(todo)
  }
  const head = queue[0]
  const sentHead = useRef<{ a: AgentId; at: number } | null>(null)
  useEffect(() => {
    if (!head) { sentHead.current = null; return }
    // In: its category lit, or a new case came back (the sorter may file the example under another category).
    if (byAgent.has(head) || (sentHead.current?.a === head && cases.length > sentHead.current.at)) { setQueue((q) => q.slice(1)); return }
    if (sentHead.current?.a === head) return
    sentHead.current = { a: head, at: cases.length }
    onStandIn(head)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [head, byAgent, cases.length])
  useEffect(() => {
    if (!head) return
    const t = setTimeout(() => setQueue((q) => (q[0] === head ? q.slice(1) : q)), 15_000)
    return () => clearTimeout(t)
  }, [head])
  const back = () => {
    if (onBack) return onBack()
    document.getElementById('ch-3')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' })
  }

  // The presenter's keys: the next lit category (its neighbours join), then the hook, then chapter 5.
  useStageKeys(4, {
    next: () => {
      const s = seesNow()
      if (!lit.length) return false
      if (s.tab && (byAgent.get(s.tab) ?? []).some((r) => s.joins[r.pin.id]?.running)) { hurryJoins(); return true }
      if (s.hook) return false
      const i = s.tab ? lit.indexOf(s.tab) : -1
      if (i < lit.length - 1) { openTab(lit[i + 1]); return true }
      if (cases.every((r) => s.joins[r.pin.id]?.done)) { showHook(); return true }
      const todo = lit.find((a) => (byAgent.get(a) ?? []).some((r) => !s.joins[r.pin.id]?.done))
      if (todo) { openTab(todo); return true }
      return false
    },
    prev: () => {
      const s = seesNow()
      if (s.hook) { showHook(false); return true }
      const i = s.tab ? lit.indexOf(s.tab) : -1
      if (i > 0) { openTab(lit[i - 1]); return true }
      if (i === 0) { closeTab(); return true }
      return false
    },
  })

  // The map: the room's other pins quiet, his own raised with their tags and marks, the neighbours on their way in.
  const live = useMemo<LivePin[]>(() => {
    const own = new Set(cases.map((r) => r.pin.id))
    const out: LivePin[] = []
    for (const p of pins) {
      if (p.kind === 'emergency' || own.has(p.id)) continue
      out.push({ id: p.id, kind: p.kind, lat: p.lat, lon: p.lon, count: p.count, simulated: p.simulated, status: p.status, label: `${p.summary || KIND_NAME[p.kind]} at ${p.place_name}`, people: p.reporters })
    }
    for (const r of cases) {
      const p = freshPin(r, pins, sees)
      out.push({
        id: p.id, kind: p.kind, lat: p.lat, lon: p.lon, count: p.count, simulated: false, status: p.status, mine: true,
        label: `${r.standIn ? 'An example report' : 'Your report'}: ${p.summary || KIND_NAME[p.kind]} at ${p.place_name}`,
        tags: r.agents, voice: r.voice, photo: r.photo?.url, photoState: r.photo?.state, people: p.reporters, verified: p.verified,
      })
    }
    for (const f of sees.flights) {
      const base = cases.find((r) => r.pin.id === f.pinId)
      if (!base) continue
      const at = spotOf(base.pin, f.k, f.of)
      out.push({ id: f.id, kind: base.pin.kind, lat: at.lat, lon: at.lon, count: 1, simulated: true, label: 'A simulated neighbour reports the same thing', mergeInto: f.pinId })
    }
    return out
  }, [pins, cases, sees])
  const background = pins.some((p) => p.simulated && !cases.some((r) => r.pin.id === p.id))
  const focusPin = open[0]?.pin.id ?? cases[cases.length - 1]?.pin.id ?? null

  // The hook takes the report's place once every case has its neighbours: a short beat on the last count first, then
  // the hook, set large. A category opened after it shows its case again; the next key brings the hook back.
  const hookBig = allDone && (sees.hook || !tab)
  const wasDone = useRef(allDone)
  useEffect(() => {
    const was = wasDone.current
    wasDone.current = allDone
    if (!allDone || was) return
    const t = setTimeout(() => { if (seesNow().tab) showHook() }, reduced() ? 900 : 2200)
    return () => clearTimeout(t)
  }, [allDone])

  return (
    <div className={`sees${hookBig ? ' hooked' : ''}`} data-beat="c4-sees" data-cases={cases.map((r) => `${r.pin.id}:${sees.joins[r.pin.id]?.done ? 1 : 0}`).join(" ")} data-hook={sees.hook ? 1 : 0}>
      <div className="sees-pic">
        <div className="sees-cats" role="tablist" aria-label="Categories">
          {AGENT_IDS.map((a, i) => {
            const rs = byAgent.get(a) ?? []
            const n = rs.reduce((t, r) => t + people(freshPin(r, pins, sees)), 0)
            const can = rs.length > 0 || (STAND_INS.includes(a) && cases.length > 0)
            const look = agentLook(a)
            return (
              <button key={a} type="button" role="tab" aria-selected={tab === a} disabled={!can}
                className={`sees-cat${rs.length ? ' lit' : ' quiet'}${tab === a ? ' on' : ''}`} style={{ ['--i' as string]: i }}
                onClick={() => (tab === a ? closeTab() : openTab(a))}
                aria-label={rs.length ? `${look.name}: ${n} ${n === 1 ? 'person' : 'people'}` : `${look.name}: no report yet`}>
                <span className="sees-cat-ic"><AgentGlyph id={a} size={24} /></span>
                <span className="sees-cat-name">{look.name}</span>
                {rs.length > 0 && <span className="sees-cat-n" key={n}>{n}</span>}
              </button>
            )
          })}
        </div>

        <div className="sees-body">
          {cases.length === 0 ? (
            <div className="sees-empty">
              <p className="sees-lead">Report something in chapter 3, and it shows up here.</p>
              <div className="sees-acts">
                <button type="button" className="btn primary" onClick={back}>Back to chapter 3</button>
                <button type="button" className="btn ghost" onClick={standInAll} disabled={asked.length > 0}>{asked.length ? 'Adding example reports' : 'Add example reports'}</button>
              </div>
            </div>
          ) : hookBig ? (
            <Hook onNext={onNext} />
          ) : !tab ? (
            <div className="sees-empty">
              <p className="sees-lead">
                {cases.some((r) => r.standIn) ? (cases.length === 1 ? 'One report' : `${cases.length} reports`) : cases.length === 1 ? 'Your report' : `Your ${cases.length} reports`}, sorted into {lit.length === 1 ? 'one category' : `${lit.length} categories`}.
              </p>
              <p className="sees-sub">Open a category to see who else reported it.</p>
            </div>
          ) : open.length === 0 ? (
            <div className="sees-empty">
              <p className="sees-lead">No report in {agentLook(tab).name} yet.</p>
              {STAND_INS.includes(tab) && (
                <div className="sees-acts">
                  <button type="button" className="btn primary" onClick={() => standIn(tab)} disabled={asked.includes(tab)}>{asked.includes(tab) ? 'Adding the example report' : 'Add an example report'}</button>
                </div>
              )}
            </div>
          ) : (
            <div className={`sees-cases${open.length > 1 ? ' many' : ''}`}>
              {open.map((r) => <CaseView key={r.pin.id} r={r} pin={freshPin(r, pins, sees)} sees={sees} />)}
            </div>
          )}
        </div>
      </div>

      <div className="sees-map">
        <LiveMap pins={live} focusId={focusPin} label="The live map around Rajwada: your reports, and the neighbours joining them." />
        <div className="sees-map-foot">
          {background && <span className="honest-tag">Simulated background pins</span>}
        </div>
      </div>
    </div>
  )
}

/** One of his cases under the open category: his words and marks, the neighbours arriving, the count of people. */
function CaseView({ r, pin, sees }: { r: OwnReport; pin: PublicPin; sees: SeesState }) {
  const j = sees.joins[r.pin.id]
  const n = people(pin)
  const dots = j?.n ?? 0
  const words = (r as { text?: string }).text || pin.summary || `${KIND_NAME[pin.kind]} at ${pin.place_name}`
  const t = timeOf(r.at)
  // The count climbs: a short pop each time it rises.
  const prev = useRef(n)
  const [pop, setPop] = useState(0)
  useEffect(() => { if (n > prev.current) setPop((x) => x + 1); prev.current = n }, [n])
  return (
    <article className="sees-case" aria-label={r.standIn ? 'An example report' : 'Your report'}>
      <div className="sees-report">
        <p className="sees-who">
          <b>{r.standIn ? 'An example report' : 'Your report'}</b>
          {t && <span>{t}</span>}
          {r.voice && <span className="sees-mark" title="Voice note"><Mic />Voice</span>}
          {r.photo && r.photo.state !== 'no' && <span className="sees-mark" title={r.photo.sample ? 'Sample photo' : 'Photo'}><Cam />{r.photo.sample ? 'Sample photo' : 'Photo'}</span>}
        </p>
        <div className="sees-words">
          {r.photo?.url && <img className="sees-photo" src={r.photo.url} alt="" />}
          <p>{words}</p>
        </div>
        <p className="sees-place">{pin.place_name}</p>
        <div className="sees-tags">{r.agents.map((a) => <Tag key={a} agent={a} />)}</div>
      </div>
      <div className="sees-count">
        <span className={`sees-num${pop ? ' pop' : ''}`} key={pop} aria-live="polite">{n}</span>
        <span className="sees-unit">{n === 1 ? 'person' : 'people'}</span>
        <ol className="sees-dots" aria-label={`${dots} neighbours joined`}>
          <li className="me" />
          {Array.from({ length: dots }, (_, i) => <li key={i} />)}
        </ol>
        <span className="honest-tag sees-honest">Simulated neighbours</span>
        {sees.source === 'fixture' && (j?.n ?? 0) > 0 && <span className="honest-tag sees-honest">Counted in this browser</span>}
      </div>
    </article>
  )
}

function Hook({ onNext }: { onNext: () => void }) {
  return (
    <div className="sees-hook" data-beat="c4-hook">
      <p>These are more than categories. Each one is an AI agent.</p>
      <button type="button" className="btn primary" onClick={onNext}>Meet the agents</button>
    </div>
  )
}

function Mic() {
  return <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
}
function Cam() {
  return <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
}

export default SeesPanel
