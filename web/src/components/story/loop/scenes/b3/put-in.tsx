// Beat 3, step 1: "What we put in" (0 to 8,000 ms). In front of the dark wall of nights the six ingredients of the
// simulation arrive one by one, each a small thing with its own small action, drawn in light with no outlines: Indore's
// places light as pins drop; a festival string lights bulb by bulb; rain falls from a cloud; a crowd gathers at a venue; a
// bin fills as people pass (how a city behaves); a crew walks its round past a woman with her phone. Step 2 pours each into
// the arch on its own arc, at its own speed (pourAt).
import { Pin, SanitationCrew, Citizen, walk } from '../../cast'
import { NightTile } from '../../cast'
import { BRASS, CLAY, LAMP, alpha } from '../../art'
import { hash, phase } from '../../kit'
import { Label } from '../b2/props'
import { UNIT } from './history'

/** The six, in the order they arrive (STUDY 11's group offsets over 2,400 ms from 1,700). Three over three. */
export const INGREDIENTS = [
  { key: 'places_real', at: 1700, x: 470, y: 300 },
  { key: 'festivals', at: 2470, x: 800, y: 300 },
  { key: 'monsoon', at: 2710, x: 1130, y: 300 },
  { key: 'events', at: 2900, x: 470, y: 560 },
  { key: 'behaves', at: 3070, x: 800, y: 560 },
  { key: 'people', at: 4100, x: 1130, y: 560 },
] as const

/** Step 2's pour: each into the arch's opening on its own arc and at its own speed. */
const POUR = [
  { at: 8100, dur: 700, lift: 0.3 }, { at: 8260, dur: 900, lift: 0.18 }, { at: 8340, dur: 600, lift: 0.36 },
  { at: 8420, dur: 820, lift: 0.24 }, { at: 8480, dur: 1000, lift: 0.14 }, { at: 8700, dur: 760, lift: 0.3 },
]
export const POUR_END = 9700
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const fall = (p: number) => 0.4 * p + 0.6 * p * p * p

function Places({ k, life }: { k: number; life: number }) {
  const dots = [[-110, 30], [-70, -20], [80, 20], [120, -30], [-20, 50], [40, -50], [150, 40], [-140, -40]]
  return (
    <g>
      {dots.map(([dx, dy], i) => {
        const on = c01((k - 0.1 - i * 0.07) * 4)
        return <circle key={i} cx={dx} cy={dy} r={5} fill={LAMP.amber} opacity={on * (0.6 + 0.3 * Math.sin(life / 500 + i))} />
      })}
      {[-50, 0, 50].map((dx, j) => {
        const d = c01((k - j * 0.12) * 2.4)
        const sq = d >= 1 ? 1 : d > 0.8 ? 1 - 0.12 * Math.sin(Math.PI * (d - 0.8) / 0.2) : 1
        return <g key={j} transform={`translate(${dx} ${lerp(-90, j === 1 ? -14 : 0, fall(Math.min(1, d / 0.8)))}) scale(${1 / sq} ${sq})`} opacity={c01(d * 3)}><Pin x={0} y={0} s={0.9} /></g>
      })}
    </g>
  )
}

function Festival({ k }: { k: number }) {
  // a string of festival lights, sagging between two posts, lit bulb by bulb (no religious symbol: lights only)
  const n = 9
  const pts = Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [-150 + 300 * u, -40 + 46 * Math.sin(Math.PI * u)] })
  return (
    <g>
      <path d={`M-160 -46 Q0 ${-40 + 92} 160 -46`} fill="none" stroke={BRASS.shade} strokeWidth={2.5} />
      {pts.map(([x, y], i) => {
        const on = c01((k - i * 0.08) * 5)
        return <g key={i}><circle cx={x} cy={y + 8} r={14} fill={LAMP.amber} opacity={0.25 * on} /><circle cx={x} cy={y + 8} r={6} fill={on > 0.5 ? '#FFE7B8' : '#4A3A5A'} /></g>
      })}
      {[-40, 0, 40].map((dx, j) => <NightTile key={j} x={dx} y={40} s={0.9} kind={j === 1 ? 'festival' : 'plain'} lit={j === 1 ? k : 0.3} />)}
    </g>
  )
}

function Monsoon({ k, t }: { k: number; t: number }) {
  const streaks = Array.from({ length: 16 }, (_, i) => {
    const x = -110 + ((i * 37) % 220)
    const y = ((t * 0.5 + i * 53) % 90) - 10
    return `M${x} ${y}l-4 16`
  }).join('')
  return (
    <g>
      <g fill="#5C6A9A" opacity={0.9}>
        <ellipse cx={-50} cy={-40} rx={60} ry={34} /><ellipse cx={20} cy={-56} rx={66} ry={42} /><ellipse cx={80} cy={-36} rx={52} ry={30} />
      </g>
      <path d={streaks} stroke="#9FB4FF" strokeWidth={3} strokeLinecap="round" opacity={0.75 * k} />
      {[-40, 0, 40].map((dx, j) => <NightTile key={j} x={dx} y={90} s={0.9} kind="rain" lit={k} />)}
    </g>
  )
}

function Venue({ k }: { k: number }) {
  // a hall with a lit doorway, and a crowd gathering to it
  return (
    <g>
      <path d="M-70 40V-30L0 -70L70 -30V40Z" fill="#3A2A40" />
      <rect x={-18} y={0} width={36} height={40} rx={4} fill={LAMP.amber} opacity={0.5 + 0.5 * k} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = hash(i, 13) * Math.PI * 2, r0 = 150 + 40 * hash(i, 7)
        const tx = -70 + ((i * 29) % 140), ty = 56 + (i % 3) * 8
        const u = fall(c01((k - hash(i, 5) * 0.3) / 0.7))
        return <circle key={i} cx={lerp(Math.cos(a) * r0, tx, u)} cy={lerp(Math.sin(a) * r0 * 0.4 + 40, ty, u)} r={6} fill={['#E8A548', '#C4542C', '#B89CFF', '#7ED8B2'][i % 4]} opacity={c01(k * 3)} />
      })}
    </g>
  )
}

function Behaves({ k }: { k: number }) {
  // cause then effect: people pass, the bin fills
  const level = c01((k - 0.25) / 0.75)
  return (
    <g>
      <path d="M-40 -40H40L32 50H-32Z" fill={alpha(CLAY.shade, 0.9)} />
      <clipPath id="s2b3-bin"><path d="M-40 -40H40L32 50H-32Z" /></clipPath>
      <rect clipPath="url(#s2b3-bin)" x={-44} y={50 - 90 * level} width={88} height={90} fill={LAMP.amber} opacity={0.7} />
      {Array.from({ length: 5 }, (_, i) => {
        const p = c01(k * 1.4 - i * 0.12)
        return <circle key={i} cx={lerp(-170, 170, p)} cy={40 - Math.abs(Math.sin(p * 18)) * 4} r={7} fill="#E6DCFF" opacity={p > 0 && p < 1 ? 0.9 : 0} />
      })}
    </g>
  )
}

function People({ k, life }: { k: number; life: number }) {
  const x = lerp(-150, 40, k)
  return (
    <g>
      <Citizen who={1} x={110} y={60} s={0.42} />
      <SanitationCrew x={x} y={60} s={0.42} pose={walk(life / 140, k < 1 ? 1 : 0.2)} />
    </g>
  )
}

/** Staging by light: the newest ingredient leads (a little large, on its own warm light) while the earlier ones step
 *  back; once all six are in (ALL_IN) they come back together and the light gathers where they will pour. */
const ALL_IN = 5400
export function PutIn({ t, life, say }: { t: number; life: number; say: (k: string) => string }) {
  if (t > POUR_END) return null
  const gather = phase(t, ALL_IN + 200, 900, 'inOut') * (1 - phase(t, POUR_END - 600, 500, 'in'))
  return (
    <g>
      <defs>
        <radialGradient id="s2-lead"><stop offset="0" stopColor="#FFB547" stopOpacity={0.55} /><stop offset="1" stopColor="#FFB547" stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse cx={UNIT.x} cy={UNIT.y} rx={360} ry={170} fill="url(#s2-lead)" opacity={0.8 * gather} />
      {INGREDIENTS.map((g, i) => {
        const p = phase(t, g.at, 500, 'out')
        if (p <= 0) return null
        const next = INGREDIENTS[i + 1]?.at ?? ALL_IN
        const back = phase(t, next, 350, 'inOut') * (1 - phase(t, ALL_IN, 500, 'inOut'))
        const lead = phase(t, g.at, 250, 'out') * (1 - phase(t, next, 350, 'inOut'))
        const big = 1 + 0.16 * (1 - phase(t, g.at, 800, 'out'))
        const act = c01((t - g.at - 200) / 1300)
        const pr = POUR[i]
        const pu = c01((t - pr.at) / pr.dur)
        // the pour: the thing gathers into a drop of light and arcs into the one row that forms from them
        const to = { x: UNIT.x + (i - 2.5) * 96, y: UNIT.y }
        const u = fall(pu)
        const cx = (g.x + to.x) / 2, cy = Math.min(g.y, to.y) - pr.lift * Math.hypot(to.x - g.x, to.y - g.y)
        const v = 1 - u
        const px = v * v * g.x + 2 * v * u * cx + u * u * to.x, py = v * v * g.y + 2 * v * u * cy + u * u * to.y
        const shrink = lerp(1, 0.08, c01(pu * 1.6))
        const drop = c01((pu - 0.3) * 3) * (pu < 1 ? 1 : 0)
        const rise = (1 - p) * 30
        const draw = () => {
          switch (g.key) {
            case 'places_real': return <Places k={act} life={life} />
            case 'festivals': return <Festival k={act} />
            case 'monsoon': return <Monsoon k={act} t={t} />
            case 'events': return <Venue k={act} />
            case 'behaves': return <Behaves k={act} />
            default: return <People k={act} life={life} />
          }
        }
        return (
          <g key={g.key} opacity={1 - 0.5 * back}>
            {lead > 0 && <ellipse cx={g.x} cy={g.y + 20} rx={190} ry={130} fill="url(#s2-lead)" opacity={lead} />}
            <g opacity={p * (1 - c01(pu * 2))} transform={`translate(${pu > 0 ? px : g.x} ${(pu > 0 ? py : g.y) + rise}) scale(${shrink * big})`}>{draw()}</g>
            {drop > 0 && <circle cx={px} cy={py} r={10} fill={LAMP.amber} opacity={drop} />}
            <Label x={g.x} y={g.y + 130} text={say(g.key)} size={32} o={p * (1 - phase(t, 8000, 300, 'in'))} />
          </g>
        )
      })}
    </g>
  )
}
