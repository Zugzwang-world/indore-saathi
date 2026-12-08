// Frame 3 (B12 LEARN, R36): how it learns. Today's ring of seven parts; the pointer moves from part to part, by the
// next key or by itself (about 20 seconds round). On each landing the space beside the ring shows that part's own small
// picture in motion: the calendar filling, a report becoming its nine fields, eight agents' models, the chief's bars
// sorting, a decision being written, a pin closing with its hours, the curve stepping up at each retrain. Every number
// is read from eval.json, cards.json, decisions.json, the live forecast or his own report.
import type { CSSProperties } from 'react'
import type { AgentId, ForecastResponse } from '../../../../shared/types'
import { AGENT_BY_ID } from '../../../lib/ops'
import type { OwnReport } from '../../../lib/story'
import { CARDS, DECISIONS, EVAL, fix1, int, lastPoint } from '../../model/files'
import { GLYPH, type GlyphName } from '../glyphs'
import { CountUp, Frame, useBuild, useFrame } from './Frame'
import { AGENT_SHORT, hoursOf } from './words'

const R = 200
const C = 260
const PER = 2600

interface Part { glyph: GlyphName; title: string }

export function RingFrame(p: { forecast?: ForecastResponse; mine?: OwnReport[] }) {
  const h = EVAL.history
  // Never "it retrains as you use it": the retrains are the checkpoints on simulated history (B12, Leave alone).
  const cps = EVAL.curve.map((p) => p.checkpoint)
  const ck = cps.length > 1 ? `${cps.slice(0, -1).join(', ')} and ${cps[cps.length - 1]}` : String(cps[0] ?? '')
  const parts: Part[] = [
    { glyph: 'history', title: `${h.days} simulated days` },
    { glyph: 'cards', title: 'Each report, nine fields' },
    { glyph: 'agents', title: `${CARDS.length || h.agents} agent models` },
    { glyph: 'chief', title: 'The chief ranks' },
    { glyph: 'task', title: 'A decision' },
    { glyph: 'fixed', title: 'The fix, timed' },
    { glyph: 'loop', title: 'Retrain' },
  ]
  return (
    <Frame id="ring" title="How it learns" line={`Seven parts in a loop; on simulated history the models were retrained at day ${ck}.`} sim steps={parts.length} auto={PER}>
      <RingBody parts={parts} forecast={p.forecast} mine={p.mine} />
    </Frame>
  )
}

function RingBody({ parts, forecast, mine }: { parts: Part[]; forecast?: ForecastResponse; mine?: OwnReport[] }) {
  const { step } = useFrame()
  const n = parts.length
  const at = (i: number) => {
    const a = (-90 + (360 * i) / n) * (Math.PI / 180)
    return { x: C + R * Math.cos(a), y: C + R * Math.sin(a), a }
  }
  const pics = [<Calendar key="0" />, <Fields key="1" mine={mine} />, <Models key="2" />, <Sorting key="3" forecast={forecast} mine={mine} />, <Writing key="4" />, <Closing key="5" />, <Steps key="6" />]
  return (
    <div className="lf3">
      <svg className="lf3-ring" viewBox="0 0 520 520" role="img" aria-label={`The loop: ${parts.map((x) => x.title).join(', then ')}, and round again. Now: ${parts[step].title}.`}>
        <circle className="lf3-track" cx={C} cy={C} r={R} />
        <circle className="lf3-done" cx={C} cy={C} r={R} pathLength={100} strokeDasharray={`${(step / n) * 100} 100`} transform={`rotate(-90 ${C} ${C})`} />
        {parts.map((s, i) => {
          const q = at(i)
          return (
            <g key={s.title} className={`lf3-st${i === step ? ' on' : i < step ? ' past' : ''}`}>
              <circle cx={q.x} cy={q.y} r={i === step ? 36 : 28} />
              <g transform={`translate(${q.x - 12} ${q.y - 12})`}><path d={GLYPH[s.glyph]} /></g>
            </g>
          )
        })}
        <g className="lf3-ptr" style={{ transform: `rotate(${(360 * step) / n}deg)`, transformOrigin: `${C}px ${C}px` } as CSSProperties}>
          <circle cx={C} cy={C - R} r={46} className="lf3-halo" />
        </g>
        <text x={C} y={C - 6} textAnchor="middle" className="lf3-core-n">{step + 1}</text>
        <text x={C} y={C + 26} textAnchor="middle" className="lf3-core-l">of {n}</text>
      </svg>
      <div className="lf3-side" key={step}>
        <p className="lf3-t">{parts[step].title}</p>
        <div className="lf3-pic">{pics[step]}</div>
      </div>
    </div>
  )
}

/** The pictures build at every step the pointer lands on. */
function useStepBuild(ms: number, o: { delay?: number; ease?: boolean } = {}) {
  const { step } = useFrame()
  return useBuild(ms, { ...o, at: step })
}

/** 1. The calendar filling: one square a simulated day. */
function Calendar() {
  const h = EVAL.history
  const { step } = useFrame()
  const k = useStepBuild(1600, { ease: false })
  const on = Math.round(k * h.days)
  return (
    <div className="lf3-cal" role="img" aria-label={`${h.days} simulated days`}>
      <div className="lf3-cal-g">{Array.from({ length: h.days }, (_, i) => <i key={i} className={i < on ? 'on' : ''} />)}</div>
      <p className="lf3-n"><b>{on}</b> days, <CountUp to={h.reports} ms={1600} at={step} /> reports</p>
    </div>
  )
}

/** 2. A report becoming its nine fields: his own, else a sample, labelled. */
function Fields({ mine }: { mine?: OwnReport[] }) {
  const r = mine?.find((x) => x.params) ?? null
  const pr = r?.params
  const rows: [string, string][] = pr
    ? [['Category', pr.categories.map((a) => AGENT_SHORT[a]).join(', ')], ['Place', pr.place_name], ['Area', pr.area ?? 'Indore'], ['Hour', `${pr.hour}:00`], ['Slot', hoursOf(pr.slot)], ['Day', pr.day_type], ['Urgency', pr.urgency], ['People', String(pr.people)], ['Photo verified', pr.photo_verified ? 'yes' : 'no']]
    : [['Category', 'garbage'], ['Place', 'Rajwada'], ['Area', 'Old City'], ['Hour', '22:00'], ['Slot', '21:00 to 24:00'], ['Day', 'weekend'], ['Urgency', 'normal'], ['People', '1'], ['Photo verified', 'yes']]
  const k = useStepBuild(1800, { ease: false, delay: 200 })
  const shown = Math.round(k * rows.length)
  return (
    <div className="lf3-fields">
      <p className="lf3-src">{pr ? 'Your report' : 'A sample report'}</p>
      <dl>{rows.map(([a, b], i) => <div key={a} className={i < shown ? 'on' : ''}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
    </div>
  )
}

/** 3. Eight agents' models: each one's hits grow from day 1 to its last checkpoint. */
function Models() {
  const k = useStepBuild(1600)
  const hi = Math.max(1, ...CARDS.map((c) => lastPoint(c.curve).model.hits))
  return (
    <ul className="lf3-models">
      {CARDS.map((c) => {
        const a = AGENT_BY_ID.get(c.agent)
        const v = c.curve[0].model.hits + (lastPoint(c.curve).model.hits - c.curve[0].model.hits) * k
        return (
          <li key={c.agent}>
            <svg viewBox="0 0 16 16" aria-hidden="true" style={{ color: a?.color }}><path d={a?.icon ?? ''} /></svg>
            <span>{a?.name_en ?? c.agent}</span>
            <i style={{ width: `${(v / hi) * 100}%` }} />
          </li>
        )
      })}
    </ul>
  )
}

/** 4. The chief's bars sorting: tonight's top spots from the live forecast, shuffled, then in the chief's order. */
function Sorting({ forecast, mine }: { forecast?: ForecastResponse; mine?: OwnReport[] }) {
  const k = useStepBuild(1200, { delay: 500 })
  // His own part of the city first (R22: nothing unrelated on his path, so no event-night or Vijay Nagar slots).
  const area = mine?.find((x) => x.params?.area)?.params?.area ?? 'Old City'
  const ok = (forecast?.slots ?? []).filter((s) => s.day_type !== 'event_night' && !/vijay nagar/i.test(s.area) && !/brilliant|bcc/i.test(s.place_name))
  const near = ok.filter((s) => s.area === area)
  const slots = (near.length >= 3 ? near : ok).slice(0, 6)
  const rows: { id: string; label: string; v: number }[] = slots.length >= 2
    ? slots.map((s) => ({ id: s.key, label: `${s.place_name}, ${s.kind}`, v: s.p_any }))
    : CARDS.map((c) => ({ id: c.agent, label: AGENT_BY_ID.get(c.agent)?.name_en ?? c.agent, v: lastPoint(c.curve).model.hits / Math.max(1, lastPoint(c.curve).model.of) })).slice(0, 6)
  const sorted = rows.slice().sort((a, b) => b.v - a.v)
  const mixed = [2, 5, 0, 4, 1, 3].map((i) => sorted[i]).filter(Boolean)
  for (const r of sorted) if (!mixed.includes(r)) mixed.push(r)
  const hi = Math.max(...rows.map((r) => r.v), 0.01)
  const pos = (id: string) => (k > 0.5 ? sorted : mixed).findIndex((r) => r.id === id)
  return (
    <div className="lf3-sort" style={{ height: rows.length * 52 }}>
      {rows.map((r) => (
        <div key={r.id} className="lf3-sort-r" style={{ transform: `translateY(${pos(r.id) * 52}px)` }}>
          <span>{r.label}</span><i style={{ width: `${(r.v / hi) * 100}%` }} />
        </div>
      ))}
    </div>
  )
}

/** 5. A decision being written: the chief's stored day-90 answer, its first sentence. */
function Writing() {
  const t = (DECISIONS.chief?.day90?.text_en ?? '').split(/(?<=\.)\s/)[0] ?? ''
  const k = useStepBuild(2200, { ease: false })
  return <p className="lf3-write">{t.slice(0, Math.round(k * t.length))}<i className="lf3-caret" aria-hidden="true" /></p>
}

/** 6. A pin closing with its hours: the chief's average time to fix at the last checkpoint (eval.json's replay). */
function Closing() {
  const r = EVAL.replay[EVAL.replay.length - 1]
  const { step } = useFrame()
  const k = useStepBuild(1600)
  return (
    <div className={`lf3-pin${k >= 1 ? ' closed' : ''}`}>
      <svg viewBox="0 0 64 80" aria-hidden="true"><path d="M32 4C17 4 6 15 6 30c0 19 26 44 26 44s26-25 26-44C58 15 47 4 32 4z" /><path className="lf3-tick" d="M20 30l8 8 16-16" pathLength={1} style={{ strokeDashoffset: 1 - k }} /></svg>
      <p className="lf3-n"><b>{r ? <CountUp to={r.chief.avg_ttf_h} ms={1600} fmt={(n) => `${fix1(n)} h`} at={step} /> : ''}</b> to fix, on average</p>
    </div>
  )
}

/** 7. The curve stepping up at each retrain (the pooled hits at each checkpoint). */
function Steps() {
  const k = useStepBuild(2000, { ease: false })
  const c = EVAL.curve
  const hi = Math.max(...c.map((p) => p.model.hits), 1)
  const W = 420
  const H = 220
  const x = (i: number) => 20 + (i * (W - 40)) / Math.max(1, c.length - 1)
  const y = (v: number) => H - 20 - (v / hi) * (H - 50)
  const shown = Math.min(c.length, Math.floor(k * c.length) + 1)
  return (
    <div className="lf3-steps">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Busiest spots called right at each retrain: ${c.map((p) => `day ${p.checkpoint} ${p.model.hits}`).join(', ')}`}>
        {c.slice(0, shown).map((p, i) => (
          <g key={p.checkpoint}>
            {i > 0 && <path className="lf3-step" d={`M ${x(i - 1)} ${y(c[i - 1].model.hits)} H ${x(i)} V ${y(p.model.hits)}`} />}
            <circle cx={x(i)} cy={y(p.model.hits)} r={7} className="lf3-step-d" />
            <text x={x(i)} y={H - 2} textAnchor="middle" className="lf3-step-x">day {p.checkpoint}</text>
          </g>
        ))}
      </svg>
      <p className="lf3-n"><b>{int(c[shown - 1]?.model.hits ?? 0)}</b> of {c[0]?.model.of} busiest spots called right</p>
    </div>
  )
}

export type { AgentId }
