// The story's infographics, one per chapter, in look A's tokens. Glyph tiles joined by a line, laid out in HTML so
// the words stay readable at 360 px (a container query turns a row into a column). The warm side is the citizen,
// the cool side the city, mauve the learning model; sand marks an AI step, mauve a code step. Every number comes
// from web/content/numbers.json (NUM) or from the live room through props. Never typed.
import type { ReactNode } from 'react'
import type { LearnedDelta } from '../../../shared/types'
import { FACTS, NUM, secs } from '../../lib/story'
import { G, type GlyphName } from './glyphs'

export type NodeState = 'todo' | 'now' | 'done' | 'bad' | 'idle'
export type Side = 'citizen' | 'city' | 'model' | 'ai' | 'code' | 'ok' | 'today'
export interface FlowNode { id: string; glyph: GlyphName; label: string; sub?: ReactNode; side: Side; state?: NodeState; metric?: ReactNode }

export function Flow({ nodes, label, className }: { nodes: FlowNode[]; label: string; className?: string }) {
  return (
    <ol className={`sg-flow${className ? ` ${className}` : ''}`} aria-label={label}>
      {nodes.map((n) => (
        <li key={n.id} className={`sg-node ${n.side} ${n.state ?? 'idle'}`}>
          <span className="sg-tile" aria-hidden="true">
            <G name={n.state === 'done' && n.side !== 'today' ? 'check' : n.glyph} size={22} />
          </span>
          <span className="sg-words">
            <b>{n.label}</b>
            {n.sub && <span className="sg-sub">{n.sub}</span>}
            {n.metric && <span className="sg-metric">{n.metric}</span>}
          </span>
          {n.state && n.state !== 'idle' && <span className="sr-only">{STATE_WORD[n.state]}</span>}
        </li>
      ))}
    </ol>
  )
}
const STATE_WORD: Record<NodeState, string> = { todo: ', not yet', now: ', happening now', done: ', done', bad: ', turned down', idle: '' }

/** AI or code, as a small legend under a flow. */
export function AiCodeKey({ extra }: { extra?: ReactNode }) {
  return (
    <p className="sg-key">
      <span className="k ai">AI step</span>
      <span className="k code">Code step</span>
      {extra}
    </p>
  )
}

// ---- Chapter 1: Today vs Saathi ----

const TODAY: { glyph: GlyphName; label: string }[] = [
  { glyph: 'choose', label: 'Choose an option' },
  { glyph: 'menu', label: 'Complaint or suggestion' },
  { glyph: 'locate', label: 'Share location' },
  { glyph: 'keyboard', label: 'Type it' },
  { glyph: 'lock', label: 'A private chat' },
]

export function TodayVsSaathi() {
  return (
    <figure className="sg-versus" aria-label="Today versus Saathi">
      <div className="sv-lane today">
        <p className="sv-name"><b>Today</b><span>the city’s helpline bot, redrawn</span></p>
        <ol className="sv-steps">
          {TODAY.map((s, i) => (
            <li key={s.label} className={i === TODAY.length - 1 ? 'end' : undefined}>
              <span className="sv-chip"><G name={s.glyph} size={18} />{s.label}</span>
            </li>
          ))}
        </ol>
        <ul className="sv-outcome bad">
          <li><G name="eyeOff" size={18} />Nobody sees the city’s picture</li>
          <li><G name="noLearn" size={18} />Nothing is learned</li>
        </ul>
      </div>
      <div className="sv-lane saathi">
        <p className="sv-name"><b>Saathi</b><span>one message, in your own words</span></p>
        <ol className="sv-line">
          <li className="first">
            <span className="sv-dot"><G name="mic" size={22} /><G name="camera" size={18} /></span>
            <b>Say it once</b><span>Hindi, Hinglish or English, with a live photo</span>
          </li>
          <li><span className="sv-dot"><G name="map" size={22} /></span><b>A shared map</b><span>everyone sees one pin</span></li>
          <li><span className="sv-dot city"><G name="crew" size={22} /></span><b>The city acts</b><span>a crew, checked by photo</span></li>
          <li><span className="sv-dot model"><G name="loop" size={22} /></span><b>The city learns</b><span>before the next complaint</span></li>
        </ol>
      </div>
    </figure>
  )
}

/** Chapter 1's two Indore facts, each with its source line. */
export function Facts() {
  if (!FACTS.length) return null
  return (
    <ul className="sg-facts" aria-label="Two facts about Indore">
      {FACTS.slice(0, 2).map((f) => (
        <li key={f.id}>
          <b>{f.text_en}</b>
          <span className="sg-src">
            {f.url ? <a href={f.url} target="_blank" rel="noopener">{f.source}</a> : f.source}
            {f.checked && f.checked !== 'unverified' && !f.source.includes(f.checked) ? `, read ${f.checked}` : ''}
          </span>
        </li>
      ))}
    </ul>
  )
}

// ---- Chapter 2: the Rajwada circle from above (stylised, not to scale) ----

export function RajwadaPlan({ reached }: { reached?: boolean }) {
  return (
    <figure className="sg-plan" aria-label="The Rajwada circle from above: arrive by auto, hear the palace's story, talk to the stall owner, step into the mission marker. Stylised, not to scale.">
      <svg viewBox="0 0 420 260" role="presentation">
        <defs>
          <radialGradient id="sg-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0.55" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="210" cy="140" rx="168" ry="104" className="pl-ground" />
        <ellipse cx="210" cy="140" rx="116" ry="66" className="pl-square" />
        {[[70, 92], [52, 150], [96, 214], [340, 84], [366, 150], [318, 214], [150, 238], [270, 240]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="9" className="pl-tree" />
        ))}
        <rect x="140" y="26" width="140" height="44" rx="6" className="pl-palace" />
        <rect x="196" y="48" width="28" height="22" rx="3" className="pl-gate" />
        {[[118, 182], [158, 200], [204, 206], [250, 200], [292, 182]].map(([x, y], i) => (
          <rect key={x} x={x - 14} y={y - 10} width="28" height="20" rx="4" className={i === 2 ? 'pl-stall ours' : 'pl-stall'} />
        ))}
        <path d="M30 128 C 90 120, 150 104, 210 82 C 250 100, 236 160, 204 188 C 236 178, 268 166, 284 150" className="pl-walk" />
        <g className="pl-auto" transform="translate(14 116)"><rect width="30" height="20" rx="6" /><circle cx="8" cy="22" r="3.4" /><circle cx="23" cy="22" r="3.4" /></g>
        <circle cx="300" cy="142" r="34" fill="url(#sg-glow)" className={reached ? 'pl-glow on' : 'pl-glow'} />
        <ellipse cx="300" cy="148" rx="14" ry="5" className="pl-marker" />
        <rect x="286" y="122" width="28" height="26" rx="3" className="pl-marker-col" />
        <g className="pl-stop"><circle cx="30" cy="100" r="11" /><text x="30" y="104">1</text></g>
        <g className="pl-stop"><circle cx="210" cy="96" r="11" /><text x="210" y="100">2</text></g>
        <g className="pl-stop"><circle cx="178" cy="182" r="11" /><text x="178" y="186">3</text></g>
        <g className="pl-stop amber"><circle cx="300" cy="104" r="11" /><text x="300" y="108">4</text></g>
      </svg>
      <ol className="pl-legend">
        <li><G name="auto" size={17} />Arrive by auto</li>
        <li><G name="palace" size={17} />Hear Rajwada’s story</li>
        <li><G name="stall" size={17} />Talk to the stall owner</li>
        <li className="amber"><G name="marker" size={17} />Step into the mission</li>
      </ol>
      <figcaption className="honest-tag">Stylised 3D, not to scale</figcaption>
    </figure>
  )
}

// ---- Chapter 3: the report's path, lit live by your own turn's steps ----

export interface PathLive { steps: { step: string; ms: number }[]; pinned: boolean; photo?: 'yes' | 'no' | 'unsure'; voice: boolean; pinMs?: number }

export function ReportPath({ live }: { live?: PathLive }) {
  const has = (s: string) => live?.steps.find((x) => x.step === s)
  const ms = (s: string) => { const x = has(s); return x ? `${x.ms < 1000 ? `${Math.round(x.ms)} ms` : `${(x.ms / 1000).toFixed(1)} s`}` : undefined }
  const st = (s: string, before?: boolean): NodeState => (!live ? 'idle' : has(s) ? 'done' : before ? 'now' : 'todo')
  const started = Boolean(live)
  const nodes: FlowNode[] = [
    { id: 'voice', glyph: 'mic', label: 'Voice', sub: 'or typed', side: 'citizen', state: started ? 'done' : 'idle' },
    { id: 'text', glyph: 'text', label: 'Text', sub: live && !live.voice ? 'typed, so skipped' : 'transcribe', side: 'ai', state: live && !live.voice ? 'done' : st('transcribe', started), metric: ms('transcribe') },
    { id: 'understand', glyph: 'spark', label: 'Understand', sub: 'kind, place words', side: 'ai', state: st('understand', started && (!live?.voice || Boolean(has('transcribe')))), metric: ms('understand') },
    { id: 'place', glyph: 'locate', label: 'Place', sub: 'our Indore list', side: 'code', state: st('place'), metric: ms('place') },
    { id: 'merge', glyph: 'merge', label: 'Merge', sub: 'same bins nearby?', side: 'code', state: st('merge'), metric: ms('merge') },
    { id: 'pin', glyph: 'pin', label: 'Pin', sub: live?.pinned && live.pinMs ? 'yours, on the shared map' : 'on the shared map', side: 'citizen', state: !live ? 'idle' : live.pinned ? 'done' : 'todo',
      metric: live?.pinned && live.pinMs ? `${(live.pinMs / 1000).toFixed(1)} s` : secs('TIME_TO_PIN_MEDIAN_S') ? `${secs('TIME_TO_PIN_MEDIAN_S')} median` : undefined },
  ]
  const photo = live?.photo
  return (
    <figure className="sg-path">
      <Flow nodes={nodes} label="The report's path: voice, text, understand, place, merge, pin" />
      <div className={`sg-side ${photo === 'yes' ? 'done' : photo === 'no' ? 'bad' : photo ? 'now' : 'idle'}`}>
        <span className="sg-tile ai" aria-hidden="true"><G name="photoCheck" size={20} /></span>
        <span className="sg-words">
          <b>Photo check, beside it</b>
          <span className="sg-sub">{photo === 'yes' ? 'The photo matches: verified' : photo === 'no' ? 'Not a match: kept for officials only' : photo === 'unsure' ? 'Could not tell: the report still counts' : 'Runs after the pin, never delays it'}</span>
        </span>
      </div>
      <p className="sg-measured">
        {NUM.TIME_TO_PIN_MEDIAN_S && <span><b>{NUM.TIME_TO_PIN_MEDIAN_S} s</b> to the pin</span>}
        {NUM.TIME_TO_FIRST_AUDIO_MEDIAN_S && <span><b>{NUM.TIME_TO_FIRST_AUDIO_MEDIAN_S} s</b> to the spoken reply</span>}
        {NUM.BENCH_N && <span className="sg-n">medians of {NUM.BENCH_N} test voice notes{NUM.BENCH_DATE ? `, ${NUM.BENCH_DATE}` : ''}</span>}
      </p>
      <AiCodeKey />
    </figure>
  )
}

// ---- Chapter 4: four reports become one pin ----

const VOICES = [
  { who: 'You', lang: 'Hinglish' },
  { who: 'Someone', lang: 'Hindi' },
  { who: 'Someone', lang: 'English' },
  { who: 'Someone', lang: 'Hinglish' },
]

export function FourToOne({ count, verified }: { count: number; verified?: boolean }) {
  const shown = Math.max(0, Math.min(count, 4))
  return (
    <figure className="sg-four" aria-label={`Four reports become one pin. ${shown} of 4 so far.`}>
      <div className="sf-row">
        <ol className="sf-reports">
          {VOICES.map((v, i) => (
            <li key={i} className={i < shown ? 'in' : undefined}>
              <span className="sf-wave" aria-hidden="true"><i /><i /><i /><i /><i /></span>
              <b>{v.who}</b><span>{v.lang}</span>
            </li>
          ))}
        </ol>
        <svg className="sf-lines" viewBox="0 0 80 200" preserveAspectRatio="none" aria-hidden="true">
          {[25, 75, 125, 175].map((y, i) => <path key={y} d={`M0 ${y} C 40 ${y}, 40 100, 80 100`} className={i < shown ? 'in' : undefined} />)}
        </svg>
        <div className={`sf-pin${shown ? ' on' : ''}${verified ? ' verified' : ''}`}>
          <span className="sf-pin-dot"><G name="pin" size={30} /></span>
          <b className="sf-pin-n">{shown}</b>
          <span className="sf-pin-label">{verified ? 'Verified' : shown ? 'Unconfirmed' : 'No pin yet'}</span>
        </div>
      </div>
      <ul className="sf-rule" aria-label="The merge rule, in code">
        <li>Same kind</li><li>Within 120 m</li><li>Within 12 hours</li>
      </ul>
      <dl className="sf-legend">
        <div className="v"><dt>Verified</dt><dd>a live photo that matches, 2 or more people, or the crew’s photo</dd></div>
        <div className="u"><dt>Unconfirmed</dt><dd>shown with its label, sorted lower, never deleted</dd></div>
      </dl>
    </figure>
  )
}

// ---- Chapter 5: chief → department agents → crew → photo check → Fixed ----

export function CityFlow({ states }: { states: Record<'chief' | 'agent' | 'crew' | 'check' | 'fixed', NodeState> }) {
  const nodes: FlowNode[] = [
    { id: 'chief', glyph: 'chief', label: 'Chief agent', sub: 'lists your pin', side: 'city', state: states.chief },
    { id: 'agent', glyph: 'agents', label: 'Sanitation', sub: 'proposes a crew', side: 'city', state: states.agent },
    { id: 'crew', glyph: 'crew', label: 'Crew', sub: 'on the way', side: 'city', state: states.crew },
    { id: 'check', glyph: 'photoCheck', label: 'Photo check', sub: states.check === 'bad' ? 'turned one down' : 'AI, on the crew’s photo', side: 'ai', state: states.check },
    { id: 'fixed', glyph: 'fixed', label: 'Fixed', sub: 'you are told, with the photo', side: 'ok', state: states.fixed },
  ]
  return (
    <figure className="sg-city">
      <Flow nodes={nodes} label="City Ops: chief agent, Sanitation, crew, photo check, Fixed" />
      <p className="sg-note">You decide. Routing is code; the chief and the photo check are AI.</p>
    </figure>
  )
}

// ---- Chapter 6: the learning loop ----

export function LearnFlow({ states, n }: { states: Record<'history' | 'issue' | 'risk' | 'decide' | 'tasks', NodeState>; n: { decisions?: number; approved?: number } }) {
  const nodes: FlowNode[] = [
    { id: 'history', glyph: 'history', label: 'History', sub: NUM.MODEL_HISTORY_DAYS ? `${NUM.MODEL_HISTORY_DAYS} days, simulated` : 'simulated', side: 'model', state: states.history },
    { id: 'issue', glyph: 'pin', label: 'Your issue', sub: 'counted in at once', side: 'citizen', state: states.issue },
    { id: 'risk', glyph: 'moon', label: 'Tonight’s risk', sub: 'the top risks, by place and hour', side: 'model', state: states.risk },
    { id: 'decide', glyph: 'cards', label: 'Decisions', sub: n.decisions ? `tonight’s ${n.decisions} chosen actions, each with its because` : 'tonight’s chosen actions, each with its because', side: 'model', state: states.decide },
    { id: 'tasks', glyph: 'task', label: 'City Ops tasks', sub: n.approved ? `${n.approved} approved` : 'when you approve', side: 'city', state: states.tasks },
  ]
  return (
    <figure className="sg-learn">
      <Flow nodes={nodes} label="The learning loop: history, your issue, tonight's risk, decisions, City Ops tasks" />
      <p className="sg-note">The model is code, with no AI and no cost: it counts, it never guesses.</p>
    </figure>
  )
}

/** "Updated from your issue", drawn: tonight's chance at the slot before and after this room's reports, on one honest
 *  0 to 100 scale, the part your issue added in amber; and the area's time to fix, before and after. */
export function LearnedBars({ learned }: { learned: LearnedDelta }) {
  const b = Math.round(learned.before.p_any * 100)
  const a = Math.round(learned.after.p_any * 100)
  const lo = Math.min(a, b), hi = Math.max(a, b)
  const what = learned.kind === 'garbage' ? 'garbage' : learned.kind
  const ttf = learned.ttf_before_h !== null && learned.ttf_after_h !== null
  const fmtH = (h: number) => `${Math.round(h * 10) / 10} h`
  return (
    <figure className="sg-learned" aria-label={`Updated from your issue: the chance of a ${what} report at ${learned.place_name} tonight went from ${b}% to ${a}%.`}>
      <figcaption><b>Updated from your issue</b><span>Chance of a {what} report at {learned.place_name} tonight</span></figcaption>
      <div className="sl-row">
        <span className="sl-k">Before</span>
        <span className="sl-track"><i className="sl-base" style={{ width: `${b}%` }} /></span>
        <b className="sl-v">{b}%</b>
      </div>
      <div className="sl-row after">
        <span className="sl-k">After</span>
        <span className="sl-track">
          <i className="sl-base" style={{ width: `${lo}%` }} />
          <i className={a >= b ? 'sl-gain' : 'sl-drop'} style={{ left: `${lo}%`, width: `${Math.max(hi - lo, 0.8)}%` }} />
        </span>
        <b className="sl-v">{a}%</b>
      </div>
      <p className="sl-delta"><span className="sl-sw" aria-hidden="true" />{a === b ? 'No change yet' : `${a > b ? '+' : '−'}${hi - lo} points from this room’s reports`}</p>
      {ttf && <p className="sl-ttf">Time to fix in {learned.area}: <b>{fmtH(learned.ttf_before_h!)}</b> before, <b>{fmtH(learned.ttf_after_h!)}</b> after{learned.ttf_after_h === learned.ttf_before_h ? ' (it moves once your issue is fixed)' : ''}</p>}
    </figure>
  )
}

// ---- Under the hood: the whole loop, AI and code, with the measured numbers ----

export function HoodLoop({ backtest: live }: { backtest?: { hits_model: number; hits_baseline: number; of: number; skill_pct?: number } }) {
  const n = (k: string) => NUM[k]
  // The backtest from the live forecast, else numbers.json's MODEL_* keys (the same file, written by the backtest).
  const num = (k: string) => (NUM[k] !== undefined ? Number(NUM[k]) : undefined)
  const backtest = live ?? (num('MODEL_TOP10_HITS_N') !== undefined && num('MODEL_TOP10_HITS_M') && num('MODEL_BASELINE_HITS_N') !== undefined
    ? { hits_model: num('MODEL_TOP10_HITS_N')!, of: num('MODEL_TOP10_HITS_M')!, hits_baseline: num('MODEL_BASELINE_HITS_N')!, skill_pct: num('MODEL_SKILL_PCT') }
    : undefined)
  return (
    <figure className="sg-hood" aria-label="How Indore Saathi is built, as one loop">
      <div className="hl-track">
        <div className="hl-box citizen">
          <span className="hl-head"><G name="channels" size={20} /><b>Channels</b></span>
          <p>The story’s chat today; WhatsApp is a thin adapter on the same core, later.</p>
        </div>
        <span className="hl-arrow" aria-hidden="true" />
        <div className="hl-box core">
          <span className="hl-head"><G name="gears" size={20} /><b>Assistant core</b></span>
          <div className="hl-split">
            <ul className="ai">
              <li><b>Transcribe</b><code>scribe_v3</code></li>
              <li><b>Understand</b><code>claude-sonnet-5-5</code></li>
              <li><b>Photo check</b><code>claude-sonnet-5-5</code></li>
              <li><b>Spoken reply</b><code>eleven_v4_turbo</code></li>
            </ul>
            <ul className="code">
              <li><b>Scrub</b>personal details out</li>
              <li><b>Place</b>our Indore list</li>
              <li><b>Merge</b>120 m, 12 hours</li>
              <li><b>Verify</b>photo or 2 people</li>
            </ul>
          </div>
        </div>
        <span className="hl-arrow" aria-hidden="true" />
        <div className="hl-box store">
          <span className="hl-head"><G name="store" size={20} /><b>Store</b></span>
          <p>Anonymous reports and pins; every number is counted from here.</p>
        </div>
      </div>
      <span className="hl-turn" aria-hidden="true" />
      <div className="hl-track back">
        <div className="hl-box city">
          <span className="hl-head"><G name="agents" size={20} /><b>City Ops agents</b></span>
          <p>Routing in code; the chief agent is AI; crews close with a checked photo.</p>
        </div>
        <span className="hl-arrow" aria-hidden="true" />
        <div className="hl-box model">
          <span className="hl-head"><G name="chart" size={20} /><b>Learning model</b></span>
          <p>Code, no AI: rates by place and hour, time to fix, similar events.</p>
        </div>
        <span className="hl-arrow" aria-hidden="true" />
        <div className="hl-box model">
          <span className="hl-head"><G name="cards" size={20} /><b>Decisions</b></span>
          <p>Proposed tasks with a because line; approved ones go back to City Ops.</p>
        </div>
      </div>
      <dl className="hl-numbers">
        {n('TIME_TO_PIN_MEDIAN_S') && <div><dt>to the pin, median</dt><dd>{n('TIME_TO_PIN_MEDIAN_S')} s</dd></div>}
        {n('TIME_TO_FIRST_AUDIO_MEDIAN_S') && <div><dt>to the spoken reply</dt><dd>{n('TIME_TO_FIRST_AUDIO_MEDIAN_S')} s</dd></div>}
        {n('SORT_RIGHT_N') && n('SORT_N') && <div><dt>sorted right</dt><dd>{n('SORT_RIGHT_N')} of {n('SORT_N')}</dd></div>}
        {n('PLACE_RIGHT_N') && n('PLACE_N') && <div><dt>placed right</dt><dd>{n('PLACE_RIGHT_N')} of {n('PLACE_N')}</dd></div>}
        {n('MERGE_RIGHT_N') && n('MERGE_N') && <div><dt>merged right</dt><dd>{n('MERGE_RIGHT_N')} of {n('MERGE_N')}</dd></div>}
        {n('COST_PER_REPORT_USD') && <div><dt>per report</dt><dd>{n('COST_PER_REPORT_USD')} USD</dd></div>}
        {backtest && <div className="model"><dt>top{n('MODEL_TOP_K') ? `-${n('MODEL_TOP_K')}` : ''} risk slots a night that had a report{n('MODEL_TEST_NIGHTS') ? `, over ${n('MODEL_TEST_NIGHTS')} nights` : ''}, simulated</dt><dd>{backtest.hits_model} of {backtest.of}<small>same slot last week: {backtest.hits_baseline}</small></dd></div>}
        {backtest?.skill_pct !== undefined && <div className="model"><dt>forecast skill over the city-wide rate, simulated</dt><dd>{Math.round(backtest.skill_pct * 10) / 10}%</dd></div>}
      </dl>
      <p className="sg-note">
        Measured{NUM.BENCH_DATE ? ` on ${NUM.BENCH_DATE}` : ''}{NUM.BENCH_N ? ` over ${NUM.BENCH_N} test voice notes` : ''}; the voices and the transcriber are the same vendor, so transcription is a best case.
      </p>
    </figure>
  )
}
