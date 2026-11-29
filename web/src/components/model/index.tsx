// B8 MODEL: the learning model's pieces (the SITE lane's chapter 6, /memory's model view and City Ops' "Tonight's risk"
// post use them). Each takes the parts of ForecastResponse it shows: every number comes from the response (counted in
// code over SIMULATED history plus the room's own reports), never typed here. Look A tokens; few words; the
// simulated label always in view.
import { useMemo, useState, type CSSProperties } from 'react'
import type { AgentId, BacktestSummary, DecideResponse, Decision, HourBand, Kind, LearnedDelta, LiveUpdate, RiskSlot, Signal, TtfRow } from '../../../shared/types'
import { decide } from '../../lib/api'
import { KIND_GLYPH, kindVar } from '../../lib/look'
import { AGENT_BY_ID } from '../../lib/ops'
import { Icon } from '../bits'
import './model.css'

export const MODEL_LABEL = "Simulated history, a real model: it proves the method, not the city's numbers"

const pct = (p: number) => `${Math.round(p * 100)}%`
const num = (x: number) => (Math.round(x * 10) / 10).toFixed(1)
const hrs = (x: number | null | undefined) => (x === null || x === undefined ? '–' : `${num(x)} h`)
const bandWords = (b: HourBand) => `${b.slice(0, 2)}:00 to ${b.slice(3, 5)}:00`
const when = (d: Decision, hi = false) => (hi ? (d.by ? `${d.from_time} से पहले` : `${d.from_time} से`) : d.by ? `before ${d.from_time}` : `from ${d.from_time}`)

/** The cards' own words in English and Hindi (the official's language switch on /ops). */
const W = {
  similar: ['From similar events', 'मिलते-जुलते आयोजनों से'],
  chance: ['chance tonight', 'आज रात संभावना'],
  yours: ['Includes your issue', 'आपकी शिकायत भी इसमें'],
  approve: ['Approve', 'मंज़ूर करें'],
  approving: ['Approving…', 'मंज़ूर हो रहा है…'],
  approved: ['Approved', 'मंज़ूर'],
  readOnly: ['Use the demo room to act', 'काम करने के लिए डेमो रूम खोलें'],
  failed: ['Could not approve', 'मंज़ूरी नहीं हो सकी'],
  because: ['Because', 'क्योंकि'],
  extra: ['added from similar events', 'मिलते-जुलते आयोजनों से'],
  sub: ['Proposed from tonight’s risk, not the top of the list: approve one to send it to City Ops.', 'आज रात के जोखिम से प्रस्तावित, सूची के सबसे ऊपर वाले नहीं: मंज़ूर करने पर City Ops को जाता है।'],
} as const
const w = (k: keyof typeof W, hi: boolean) => W[k][hi ? 1 : 0]
const COUNT_EN = ['', 'One action', 'Two actions', 'Three actions', 'Four actions']
const tasksIn = (n: number, hi: boolean) => (hi ? `City Ops में ${n} काम` : `${n} ${n === 1 ? 'task' : 'tasks'} in City Ops`)

/** The display word for a slot's kind (traffic is road with congestion; the lane's dark spot and women's safety). */
export function riskKindWord(kind: Kind, signals?: Signal[]): string {
  if (kind === 'road' && signals?.includes('congestion')) return 'Traffic'
  if (kind === 'safety' && signals?.includes('women_safety')) return 'Women safety'
  if (kind === 'safety') return 'Streetlights'
  return { garbage: 'Garbage', crowd: 'Event crowd', water: 'Water', road: 'Roads' }[kind as string] ?? kind
}
function riskKindHi(kind: Kind, signals?: Signal[]): string {
  if (kind === 'road' && signals?.includes('congestion')) return 'ट्रैफ़िक'
  if (kind === 'safety' && signals?.includes('women_safety')) return 'महिला सुरक्षा'
  if (kind === 'safety') return 'स्ट्रीटलाइट'
  return { garbage: 'कचरा', crowd: 'भीड़', water: 'पानी', road: 'सड़क' }[kind as string] ?? kind
}

function Glyph({ kind, size = 16 }: { kind: Kind; size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={KIND_GLYPH[kind]} />
    </svg>
  )
}

/** The small "simulated history" tag every model piece wears. */
export function SimTag({ long = false }: { long?: boolean }) {
  return <span className="md-sim" title={MODEL_LABEL}>{long ? MODEL_LABEL : 'simulated history'}</span>
}

const agentLabel = (id: AgentId, hi = false) => (hi ? AGENT_BY_ID.get(id)?.name_hi : undefined) ?? AGENT_BY_ID.get(id)?.name_en ?? id

// ---- decision cards ----

type CardState = { phase: 'idle' | 'busy' | 'done' | 'error'; tasks?: number; error?: string }

/** The decision cards: tonight's chosen actions (fixed by design, not the top of the ranked list), each with its
 *  "because" line and Approve (POST /api/model/decide via lib/api decide()). `slots` (optional) adds each card's chance
 *  tonight as a meter; the heading shows unless `compact` (City Ops' post has its own line) or `heading={false}`. */
export function DecisionCards(props: { room: string; decisions: Decision[]; readOnly?: boolean; onApproved?: (r: DecideResponse) => void; slots?: RiskSlot[]; compact?: boolean; lang?: 'en' | 'hi'; heading?: boolean }) {
  const { room, decisions, readOnly = false, onApproved, slots, compact = false, lang = 'en' } = props
  const showHead = props.heading ?? !compact
  const hi = lang === 'hi'
  const [state, setState] = useState<Record<string, CardState>>({})
  const bySlot = useMemo(() => new Map((slots ?? []).map((s) => [s.key, s])), [slots])

  const approve = async (d: Decision) => {
    setState((s) => ({ ...s, [d.id]: { phase: 'busy' } }))
    try {
      const r = await decide(room, d.id, lang)
      const n = r.data.decision.task_ids?.length ?? r.data.tasks.filter((t) => t.decision_id === d.id).length
      setState((s) => ({ ...s, [d.id]: { phase: 'done', tasks: n } }))
      onApproved?.(r.data)
    } catch (e) {
      setState((s) => ({ ...s, [d.id]: { phase: 'error', error: e instanceof Error ? e.message : w('failed', hi) } }))
    }
  }

  const n = decisions.length
  const title = hi ? `आज रात के लिए ${n} कदम` : `${COUNT_EN[n] ?? `${n} actions`} for tonight`
  return (
    <div className="md-decisions">
    {showHead && (
      <header className="md-dec-head">
        <h3 lang={hi ? 'hi' : undefined}>{title}</h3>
        <SimTag />
        <p className="md-note" lang={hi ? 'hi' : undefined}>{w('sub', hi)}</p>
      </header>
    )}
    <ul className={`md-cards${compact ? ' compact' : ''}`} aria-label={title}>
      {decisions.map((d) => {
        const st = state[d.id] ?? { phase: 'idle' }
        const approved = d.status === 'approved' || st.phase === 'done'
        const slot = bySlot.get(d.slot_key)
        const agents = [d.agent, ...(d.with ?? [])].filter((a, i, all) => all.indexOf(a) === i)
        const nTasks = st.tasks ?? d.task_ids?.length
        return (
          <li key={d.id} className={`md-card${approved ? ' approved' : ''}`} style={{ '--k': kindVar(d.kind) } as CSSProperties}>
            <div className="md-card-head">
              <span className="md-glyph"><Glyph kind={d.kind} /></span>
              <span className="md-card-kicker">
                {d.source === 'similar_events' ? w('similar', hi) : hi ? riskKindHi(d.kind, slot?.signals) : riskKindWord(d.kind, slot?.signals)}
                {hi ? '' : ` · ${d.place_name}`} · {when(d, hi)}
              </span>
              {d.includes_your_issue && <span className="md-yours">{w('yours', hi)}</span>}
            </div>
            {(() => {
              // The event card's wording is "<plan>: <item>; <item>; plus <item> (similar events)": a title and a short list.
              const what = hi && d.what_hi ? d.what_hi : d.what_en
              const at = d.source === 'similar_events' ? what.indexOf(': ') : -1
              if (at < 0) return <p className="md-what" lang={hi && d.what_hi ? 'hi' : undefined}>{what}</p>
              const items = what.slice(at + 2).split('; ')
              return (
                <>
                  <p className="md-what" lang={hi && d.what_hi ? 'hi' : undefined}>{what.slice(0, at)}</p>
                  <ul className="md-items">
                    {items.map((it) => {
                      const ext = /^(plus |साथ में )/.test(it)
                      const text = it.replace(/^(plus |साथ में )/, '').replace(/ \((similar events|मिलते-जुलते आयोजनों से)\)$/, '')
                      return <li key={it} className={ext ? 'ext' : undefined}>{text.charAt(0).toUpperCase() + text.slice(1)}{ext && <span className="md-ext">{w('extra', hi)}</span>}</li>
                    })}
                  </ul>
                </>
              )
            })()}
            {slot && d.source === 'risk' && (
              <div className="md-meter" role="img" aria-label={`${pct(slot.p_any)} ${w('chance', hi)}`}>
                <span className="md-meter-bar"><span style={{ width: pct(slot.p_any) }} /></span>
                <span className="md-meter-num">{pct(slot.p_any)}</span>
                <span className="md-meter-cap" lang={hi ? 'hi' : undefined}>{w('chance', hi)}</span>
              </div>
            )}
            <p className="md-because" lang={hi && d.because_hi ? 'hi' : undefined}><b>{w('because', hi)}</b> {hi && d.because_hi ? d.because_hi : d.because_en}</p>
            <div className="md-card-foot">
              <span className="md-agents">
                {agents.map((a) => (
                  <span key={a} className="md-agent" style={{ '--a': AGENT_BY_ID.get(a)?.color ?? 'var(--off)' } as CSSProperties} lang={hi ? 'hi' : undefined}>{agentLabel(a, hi)}</span>
                ))}
              </span>
              {approved ? (
                <span className="md-done" lang={hi ? 'hi' : undefined}><Icon name="check" size={15} /> {w('approved', hi)}{nTasks ? `: ${tasksIn(nTasks, hi)}` : ''}</span>
              ) : readOnly ? (
                <span className="md-ro" lang={hi ? 'hi' : undefined}>{w('readOnly', hi)}</span>
              ) : (
                <button type="button" className="btn primary md-approve" disabled={st.phase === 'busy'} onClick={() => void approve(d)} lang={hi ? 'hi' : undefined}>
                  {st.phase === 'busy' ? w('approving', hi) : w('approve', hi)}
                </button>
              )}
            </div>
            {st.phase === 'error' && <p className="md-error" role="alert">{st.error}</p>}
          </li>
        )
      })}
    </ul>
    </div>
  )
}

// ---- "Updated from your issue" ----

function Delta({ label, before, after, up }: { label: string; before: string; after: string; up?: boolean }) {
  return (
    <div className="md-delta">
      <span className="md-delta-label">{label}</span>
      <span className="md-delta-vals">
        <span className="md-before">{before}</span>
        <span className="md-arrow" aria-hidden="true">→</span>
        <span className={`md-after${up === undefined ? '' : up ? ' up' : ' down'}`}>{after}</span>
      </span>
    </div>
  )
}

/** "Updated from your issue": before → after of the slot's risk and of the area's time to fix. Pass `ttf` (the
 *  forecast's rows) to say, while the room has no fix there yet, that time to fix moves once the issue is fixed. */
export function LearnedCard(props: { learned?: LearnedDelta; ttf?: TtfRow[]; update?: LiveUpdate }) {
  if (!props.learned) return null
  const l = props.learned
  const row = props.ttf?.find((r) => r.area === l.area && r.kind === l.kind)
  const waiting = !!row && row.live_closes === 0
  const band = l.slot_key.split('|')[2] as HourBand | undefined
  const what = riskKindWord(l.kind).toLowerCase()
  return (
    <section className="md-learned" style={{ '--k': kindVar(l.kind) } as CSSProperties} aria-label="Updated from your issue">
      <header>
        <span className="md-glyph"><Glyph kind={l.kind} /></span>
        <h3>Updated from your issue</h3>
        <SimTag />
      </header>
      <Delta label={`Chance of a ${what} report at ${l.place_name}${band ? `, ${bandWords(band)}` : ''}`} before={pct(l.before.p_any)} after={pct(l.after.p_any)} up={l.after.p_any >= l.before.p_any} />
      <Delta label="Reports expected tonight" before={num(l.before.expected)} after={num(l.after.expected)} up={l.after.expected >= l.before.expected} />
      {l.ttf_before_h !== null && (
        <Delta label={`Time to fix ${what} in the ${l.area}${waiting ? ' (moves once your issue is fixed)' : ''}`} before={hrs(l.ttf_before_h)} after={hrs(l.ttf_after_h)} up={(l.ttf_after_h ?? 0) > (l.ttf_before_h ?? 0) ? true : (l.ttf_after_h ?? 0) < (l.ttf_before_h ?? 0) ? false : undefined} />
      )}
      {props.update && props.update.features.length > 0 && (
        <ul className="md-feats" aria-label="The features this room's reports changed">
          {props.update.features.map((x) => <li key={x.name}><code>{x.name}</code><span>{x.before} → <b>{x.after}</b></span></li>)}
          {props.update.rank.before !== props.update.rank.after && <li><code>rank</code><span>#{props.update.rank.before} → <b>#{props.update.rank.after}</b></span></li>}
        </ul>
      )}
      <p className="md-note">This room's reports and fixes change the model's features, and the same trees run again, live.</p>
    </section>
  )
}

// ---- time to fix by area ----

/** Time to fix by area, the slowest flagged: median (bar) and 80th percentile (whisker), in hours. */
export function TtfByArea(props: { rows: TtfRow[]; kind?: Kind }) {
  const kinds = useMemo(() => [...new Set(props.rows.map((r) => r.kind))], [props.rows])
  const [kind, setKind] = useState<Kind>(props.kind ?? (kinds.includes('garbage') ? 'garbage' : kinds[0]))
  const rows = props.rows.filter((r) => r.kind === kind).sort((a, b) => b.median_h - a.median_h)
  const max = Math.max(1, ...rows.map((r) => r.p80_h))
  return (
    <section className="md-ttf" aria-label="Time to fix by area">
      <header>
        <h3>Time to fix by area</h3>
        <SimTag />
      </header>
      {kinds.length > 1 && (
        <div className="md-tabs" role="tablist" aria-label="Kind">
          {kinds.map((k) => (
            <button key={k} type="button" role="tab" aria-selected={k === kind} className={k === kind ? 'on' : ''} onClick={() => setKind(k)} style={{ '--k': kindVar(k) } as CSSProperties}>
              {riskKindWord(k)}
            </button>
          ))}
        </div>
      )}
      <ul className="md-ttf-rows" style={{ '--k': kindVar(kind) } as CSSProperties}>
        {rows.map((r) => (
          <li key={r.area} className={r.slow ? 'slow' : undefined} title={`${r.area}: median ${num(r.median_h)} h, 80% within ${num(r.p80_h)} h, ${r.n} closes${r.live_closes ? ` (${r.live_closes} from this room)` : ''}`}>
            <span className="md-ttf-area">{r.area}{r.slow && <span className="md-slow">slow</span>}</span>
            <span className="md-ttf-track" aria-hidden="true">
              <span className="md-ttf-p80" style={{ width: `${(100 * r.p80_h) / max}%` }} />
              <span className="md-ttf-med" style={{ width: `${(100 * r.median_h) / max}%` }} />
            </span>
            <span className="md-ttf-num">{num(r.median_h)} h</span>
          </li>
        ))}
      </ul>
      <p className="md-note">The time-to-fix model's hours for a new issue now. Bar: the area's middle place. Line: its slower places. Every fix updates it.</p>
    </section>
  )
}

// ---- the backtest ----

type Growth = BacktestSummary['growth'][number] & { skill_pct?: number }
type Backtest = Omit<BacktestSummary, 'growth'> & { skill_pct?: number; growth: Growth[] }

/** One small line chart: one or two series over history days, one y-axis (percent), direct labels, a hover title per
 *  point. */
function MiniChart(props: { title: string; xs: number[]; series: { name: string; ys: number[]; tone: 'main' | 'base' }[]; unit: string; lo: number; hi: number }) {
  const W = 260, H = 120, L = 34, R = 74, T = 12, B = 24
  const { xs, series, lo, hi } = props
  const x = (v: number) => L + ((v - xs[0]) / Math.max(1, xs[xs.length - 1] - xs[0])) * (W - L - R)
  const y = (v: number) => T + (1 - (v - lo) / Math.max(1e-9, hi - lo)) * (H - T - B)
  const ticks = [lo, (lo + hi) / 2, hi]
  return (
    <figure className="md-chart">
      <figcaption>{props.title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${props.title}: ${series.map((s) => `${s.name} ${s.ys.map((v) => `${Math.round(v * 10) / 10}${props.unit}`).join(', ')}`).join('; ')}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="md-grid" />
            <text x={L - 6} y={y(t) + 3.5} className="md-axis" textAnchor="end">{Math.round(t)}{props.unit}</text>
          </g>
        ))}
        {xs.map((v) => <text key={v} x={x(v)} y={H - 7} className="md-axis" textAnchor="middle">{v} d</text>)}
        {series.map((s) => {
          const d = s.ys.map((v, i) => `${i ? 'L' : 'M'}${x(xs[i]).toFixed(1)},${y(v).toFixed(1)}`).join('')
          const last = s.ys[s.ys.length - 1]
          return (
            <g key={s.name} className={`md-series ${s.tone}`}>
              <path d={d} />
              {s.ys.map((v, i) => (
                <circle key={i} cx={x(xs[i])} cy={y(v)} r={s.tone === 'main' ? 4 : 3}>
                  <title>{`${s.name}, ${xs[i]} days of history: ${Math.round(v * 10) / 10}${props.unit}`}</title>
                </circle>
              ))}
              <text x={W - R + 8} y={y(last) + 4} className="md-label">{Math.round(last * 10) / 10}{props.unit} {s.name}</text>
            </g>
          )
        })}
      </svg>
    </figure>
  )
}

/** The backtest: "N of M" against the baseline, and forecasts getting sharper as the history grows. */
export function BacktestCard(props: { backtest: BacktestSummary }) {
  const b = props.backtest as Backtest
  const xs = b.growth.map((g) => g.history_days)
  const hitPct = (n: number, m: number) => (100 * n) / Math.max(1, m)
  const skill = b.growth.every((g) => typeof g.skill_pct === 'number') ? b.growth.map((g) => g.skill_pct as number) : null
  const hitsModel = b.growth.map((g) => hitPct(g.hits_model, g.of))
  const hitsBase = b.growth.map((g) => hitPct(g.hits_baseline, g.of))
  const loHit = Math.floor(Math.min(...hitsModel, ...hitsBase) / 10) * 10
  const hiHit = Math.ceil(Math.max(...hitsModel, ...hitsBase) / 10) * 10
  return (
    <section className="md-backtest" aria-label="Backtest">
      <header>
        <h3>Tested on days it had not seen</h3>
        <SimTag />
      </header>
      <div className="md-bt-stats">
        <div className="md-bt-stat main">
          <span className="md-bt-big">{b.hits_model} <small>of {b.of}</small></span>
          <span className="md-bt-cap">top-{b.top_k} hotspot predictions a day that had a report, over {b.test_nights} test days</span>
        </div>
        <div className="md-bt-stat">
          <span className="md-bt-big">{b.hits_baseline} <small>of {b.of}</small></span>
          <span className="md-bt-cap">the best baseline</span>
        </div>
        <div className="md-bt-stat">
          <span className="md-bt-big">{num(b.ttf_mae_model_h)} <small>h</small></span>
          <span className="md-bt-cap">time-to-fix error, against {num(b.ttf_mae_baseline_h)} h for the average</span>
        </div>
      </div>
      <div className="md-bt-charts">
        <MiniChart title={`Top-${b.top_k} hit rate, by days of history`} xs={xs} unit="%" lo={loHit} hi={hiHit}
          series={[{ name: 'model', ys: hitsModel, tone: 'main' }, { name: 'baseline', ys: hitsBase, tone: 'base' }]} />
        {skill && (
          <MiniChart title="Skill against the best baseline" xs={xs} unit="%" lo={Math.floor(Math.min(...skill) - 1)} hi={Math.ceil(Math.max(...skill) + 1)}
            series={[{ name: 'model', ys: skill, tone: 'main' }]} />
        )}
      </div>
      <p className="md-label-long">Trained on {b.train_days} days, tested on the {b.test_nights} days after, never trained on. {b.label}</p>
    </section>
  )
}
