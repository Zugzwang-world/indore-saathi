// Plate: how the model is configured, as the loop it runs (MODEL-SPEC.md, sections 1 to 6): simulated days → the
// chapter 4 parameters → the per-agent models (the real feature list and objectives) → the chief's score → decisions →
// outcomes → retrain. A pulse runs the ring; every count is read from eval.json and cards.json.
import { CHECKPOINTS } from '../../../../shared/types'
import { CARDS, EVAL, int } from '../../model/files'
import { GLYPH, type GlyphName } from '../glyphs'
import { reducedMotion, usePhoneWidth } from './reveal'
import { Plate } from './Plate'
import { featWord } from './words'
import { Hood } from './Plate'

/** The demand features in families (names are the contract's; anything MODEL appends lands in "place type"). */
const FAMILY: { name: string; test: (f: string) => boolean }[] = [
  { name: 'Recent counts', test: (f) => /^c\d+$/.test(f) },
  { name: 'Place and neighbours', test: (f) => f === 'c7_place' || f === 'neigh_c7' },
  { name: 'Calendar', test: (f) => ['hour', 'dow', 'weekend', 'festival', 'event', 'crowd', 'monsoon', 'rain_1d', 'rain_7d'].includes(f) },
  { name: 'The city now', test: (f) => f === 'backlog' || f === 'verified_28d' || f === 'lights_out' },
]

/** A station's glow as the pulse passes it (f: its place round the ring, 0 to 1). */
function flash(f: number) {
  if (f === 0) return { values: '0.9;0;0;0.9', keyTimes: '0;0.07;0.97;1' }
  return { values: '0;0;0.9;0;0', keyTimes: `0;${(f - 0.03).toFixed(3)};${f.toFixed(3)};${Math.min(0.999, f + 0.07).toFixed(3)};1` }
}

const R = 196
const C = 280
const PERIOD = 14

export function LoopPlate() {
  const h = EVAL.history
  const feats = CARDS[0]?.features ?? []
  const fams = FAMILY.map((f) => ({ ...f, items: feats.filter(f.test) }))
  const rest = feats.filter((f) => !FAMILY.some((x) => x.test(f)))
  if (rest.length) fams.push({ name: 'Place type', test: () => false, items: rest })
  const ck = (EVAL.curve.length ? EVAL.curve.map((p) => p.checkpoint) : [...CHECKPOINTS]).join(', ')
  const stations: { glyph: GlyphName; title: string; sub: string }[] = [
    { glyph: 'history', title: `${h.days} simulated days`, sub: `${int(h.reports)} reports, ${h.places} places` },
    { glyph: 'cards', title: 'Each report as parameters', sub: 'the card from chapter 4' },
    { glyph: 'agents', title: `${CARDS.length || h.agents} agent models`, sub: 'demand and time to fix' },
    { glyph: 'chief', title: 'The chief ranks', sub: 'load × severity × open issues' },
    { glyph: 'task', title: 'Decisions', sub: 'playbooks, tonight’s cards' },
    { glyph: 'fixed', title: 'Outcomes', sub: 'fixes and their hours' },
    { glyph: 'loop', title: 'Retrain', sub: `at day ${ck}` },
  ]
  const at = (i: number) => {
    const a = (-90 + (360 * i) / stations.length) * (Math.PI / 180)
    return { x: C + R * Math.cos(a), y: C + R * Math.sin(a), a }
  }
  const motion = !reducedMotion()
  const phone = usePhoneWidth()
  const ring = `M ${C} ${C - R} A ${R} ${R} 0 1 1 ${C - 0.01} ${C - R} Z`
  return (
    <Plate id="loop" beat="c6-loop" title="How it learns">
      <div className="ln-loop">
        <svg className="ln-ring" viewBox={phone ? '40 40 480 480' : '-190 -24 940 620'} role="img" aria-label={`The loop: ${stations.map((s) => s.title).join(', then ')}, and round again.`}>
          <defs>
            <radialGradient id="ln-comet" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#B89CFF" stopOpacity="0.95" />
              <stop offset="1" stopColor="#B89CFF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle className="ln-ring-track" cx={C} cy={C} r={R} />
          <circle className="ln-ring-draw" cx={C} cy={C} r={R} pathLength={1} />
          {stations.map((s, i) => {
            const p = at(i)
            const out = { x: C + (R + 64) * Math.cos(p.a), y: C + (R + 64) * Math.sin(p.a) }
            const anchor = Math.abs(Math.cos(p.a)) < 0.2 ? 'middle' : Math.cos(p.a) > 0 ? 'start' : 'end'
            const lx = anchor === 'middle' ? out.x : out.x + (Math.cos(p.a) > 0 ? -26 : 26)
            const ly = out.y + (Math.sin(p.a) < -0.9 ? -10 : Math.sin(p.a) > 0.6 ? 8 : 0)
            return (
              <g key={s.title} className="ln-station" style={{ ['--i' as string]: i }}>
                <circle className="ln-st-halo" cx={p.x} cy={p.y} r={34} opacity={motion ? 0 : 0.5}>
                  {motion && <animate attributeName="opacity" {...flash(i / stations.length)} dur={`${PERIOD}s`} begin="0s" repeatCount="indefinite" />}
                </circle>
                <circle className="ln-st-dot" cx={p.x} cy={p.y} r={27} />
                <g transform={`translate(${p.x - 12} ${p.y - 12})`} className="ln-st-glyph"><path d={GLYPH[s.glyph]} /></g>
                {phone ? (
                  <text x={p.x + 25} y={p.y - 22} textAnchor="middle" className="ln-st-n">{i + 1}</text>
                ) : (
                  <>
                    <text x={lx} y={ly} textAnchor={anchor} className="ln-st-title">{s.title}</text>
                    <text x={lx} y={ly + 24} textAnchor={anchor} className="ln-st-sub">{s.sub}</text>
                  </>
                )}
              </g>
            )
          })}
          {motion && (
            <g className="ln-comet">
              <circle r={16} fill="url(#ln-comet)" />
              <circle r={5} fill="#F4EEFF" />
              <animateMotion id="ln-pulse" dur={`${PERIOD}s`} repeatCount="indefinite" path={ring} rotate="auto" />
            </g>
          )}
          <text x={C} y={C - 4} textAnchor="middle" className="ln-core-n">{CARDS.length || h.agents}</text>
          <text x={C} y={C + 24} textAnchor="middle" className="ln-core-l">agents, each learning</text>
        </svg>
        {phone && (
          <ol className="ln-stations">
            {stations.map((s) => <li key={s.title}><b>{s.title}</b><span>{s.sub}</span></li>)}
          </ol>
        )}

        <div className="ln-config" data-beat="c6-models">
          <p className="ln-config-t">What each agent’s model looks at</p>
          <div className="ln-feats" aria-label="What the demand models look at">
            {fams.filter((f) => f.items.length).map((f) => (
              <div key={f.name} className="ln-fam">
                <span className="ln-fam-n">{f.name}</span>
                <ul>{f.items.map((x) => <li key={x} title={x}>{featWord(x)}</li>)}</ul>
              </div>
            ))}
          </div>
          <Hood>
            <div className="ln-obj">
              <p><b>Demand</b><span>Poisson, per agent, place, slot and day</span></p>
              <p><b>Time to fix</b><span>regression on log hours, per agent</span></p>
              <p><b>Doubt</b><span>binary, on single unverified reports</span></p>
            </div>
            <p className="ln-hood-codes">Feature names: {feats.map((x) => <code key={x}>{x} </code>)}</p>
            <p className="ln-engine">LightGBM trees, run live in TypeScript</p>
          </Hood>
        </div>
      </div>
    </Plate>
  )
}
