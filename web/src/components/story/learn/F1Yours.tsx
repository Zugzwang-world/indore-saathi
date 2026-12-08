// Frame 1 (B12 LEARN): your report moved tonight's forecast. The live forecast for his own place, before and after his
// report (GET /api/model/forecast, `update`), as one gauge that fills from the first value to the second as the frame
// opens, with the chief's rank moving beside it, and the one decision it led to with its Approve. With no report of
// his: one line says so, and tonight's top spot from the same live forecast stands in, labelled as a sample.
import { useState } from 'react'
import type { DecideResponse, Decision, ForecastResponse } from '../../../../shared/types'
import { decide, type Source } from '../../../lib/api'
import type { OwnReport } from '../../../lib/story'
import { G } from '../glyphs'
import { CountUp, Frame, useBuild } from './Frame'
import { AGENT_SHORT, hoursOf } from './words'

interface Gauge { before: number; after: number; rankBefore: number | null; rankAfter: number | null; place: string; what: string; sample: boolean }

function gaugeOf(f: ForecastResponse | undefined, source: Source | undefined): Gauge | null {
  if (!f) return null
  const u = f.update
  if (u) return { before: u.p_any.before, after: u.p_any.after, rankBefore: u.rank.before, rankAfter: u.rank.after, place: u.place_name, what: `${AGENT_SHORT[u.agent]}, ${hoursOf(u.slot)}`, sample: source === 'fixture' }
  const l = f.learned
  if (l && source === 'fixture') return { before: l.before.p_any, after: l.after.p_any, rankBefore: null, rankAfter: null, place: l.place_name, what: `${l.kind}, tonight`, sample: true }
  const s = f.slots[0]
  if (!s) return null
  return { before: s.base_p_any, after: s.p_any, rankBefore: 1, rankAfter: 1, place: s.place_name, what: `${s.kind}, ${hoursOf(s.hour_band)}`, sample: true }
}

const R = 210
const ARC = `M ${-R} 0 A ${R} ${R} 0 0 1 ${R} 0`

function Dial({ g }: { g: Gauge }) {
  const k = useBuild(1800, { delay: 350 })
  const v = g.before + (g.after - g.before) * k
  const ang = (p: number) => Math.PI * (1 - p)
  const tick = (p: number, r0: number, r1: number) => `M ${Math.cos(ang(p)) * r0} ${-Math.sin(ang(p)) * r0} L ${Math.cos(ang(p)) * r1} ${-Math.sin(ang(p)) * r1}`
  return (
    <figure className="lf1-dial">
      <svg viewBox="-250 -240 500 270" role="img" aria-label={`Chance of at least one report tonight: ${Math.round(g.before * 100)}% before, ${Math.round(g.after * 100)}% after`}>
        <path className="lf1-track" d={ARC} pathLength={100} />
        <path className="lf1-before" d={ARC} pathLength={100} strokeDasharray={`${g.before * 100} 100`} />
        <path className="lf1-fill" d={ARC} pathLength={100} strokeDasharray={`${v * 100} 100`} />
        <path className="lf1-mark" d={tick(g.before, R - 34, R + 34)} />
      </svg>
      <figcaption>
        <b className="lf1-big"><CountUp from={g.before * 100} to={g.after * 100} ms={1800} delay={350} fmt={(n) => `${Math.round(n)}%`} /></b>
        <span>chance of a report tonight{g.after !== g.before ? `, from ${Math.round(g.before * 100)}%` : ''}</span>
      </figcaption>
    </figure>
  )
}

function Rank({ g }: { g: Gauge }) {
  if (g.rankBefore === null || g.rankAfter === null) return null
  return (
    <div className="lf1-rank">
      <span className="lf1-rank-l">The chief’s rank</span>
      <p><span className="lf1-rank-was">#{g.rankBefore}</span><svg className="lf1-arr" viewBox="0 0 48 16" aria-hidden="true"><path d="M2 8h40M36 2l7 6-7 6" /></svg><b>#<CountUp from={g.rankBefore} to={g.rankAfter} ms={1600} delay={900} /></b></p>
      <span className="lf1-rank-of">of every spot tonight</span>
    </div>
  )
}

function Act({ room, d, onApproved }: { room: string; d: Decision; onApproved: (r: DecideResponse) => void }) {
  const [st, setSt] = useState<'idle' | 'busy' | 'done' | 'error'>(d.status === 'approved' ? 'done' : 'idle')
  const go = async () => {
    setSt('busy')
    try { const r = await decide(room, d.id); setSt('done'); onApproved(r.data) } catch { setSt('error') }
  }
  return (
    <div className="lf1-act">
      <p><b>The decision:</b> {d.what_en.replace(/\.$/, '')}, {d.by ? 'before' : 'from'} {d.from_time}.</p>
      {st === 'done' ? <p className="lf1-ok"><G name="check" size={20} />Approved. Crews are on it.</p>
        : <button type="button" className="btn primary big" onClick={() => void go()} disabled={st === 'busy'}>{st === 'busy' ? 'Approving' : st === 'error' ? 'Try again' : 'Approve'}</button>}
    </div>
  )
}

export function YoursFrame(p: { room: string; forecast?: ForecastResponse; source?: Source; error?: string; mine?: OwnReport[]; onReport: () => void; onApproved: (r: DecideResponse) => void }) {
  const g = gaugeOf(p.forecast, p.source)
  const own = Boolean(p.forecast?.update) && p.source !== 'fixture'
  // His own decision; else, for the sample, the first risk card on his side of the city (R22: never the event plan at BCC).
  const decs = p.forecast?.decisions ?? []
  const d = decs.find((x) => x.includes_your_issue) ?? (own ? undefined : decs.find((x) => x.source === 'risk' && !/brilliant|bcc|vijay nagar/i.test(x.place_name)))
  const line = !p.forecast ? undefined : own && g ? `${g.place}, ${g.what}.` : 'No report of yours here yet, so this is a sample.'
  return (
    <Frame id="yours" title="Your report moved tonight’s forecast" line={line} sim>
      {!p.forecast || !g ? (
        <p className="lf-wait" role="status">{p.error ? `The forecast did not load (${p.error}).` : 'Running the model on this room…'}</p>
      ) : (
        <div className="lf1">
          {g.sample && <p className="lf1-sample">Sample: {g.place}</p>}
          <Dial g={g} />
          <div className="lf1-side">
            <Rank g={g} />
            {d && <Act room={p.room} d={d} onApproved={p.onApproved} />}
            {!own && <button type="button" className="btn ghost" onClick={p.onReport}><G name="mic" size={18} />Report in chapter 3</button>}
          </div>
        </div>
      )}
    </Frame>
  )
}
