// Beat 3, step 1: "What we put in" (0 to 8,000 ms). In front of the dark wall of nights the six ingredients of the
// simulation arrive one by one, each a small thing with its own small action, drawn in light with no outlines: Indore's
// places light as pins drop; a festival string lights bulb by bulb; rain falls from a cloud; a crowd gathers at a venue; a
// bin fills as people pass (how a city behaves); an electrician carries his ladder in as a woman points out the fault. Step 2 pours each into
// the arch on its own arc, at its own speed (pourAt).
import { Bin, Pin, Citizen, Electrician, CarriedLadder, carryLadder, pointAt } from '../../cast'
import { NightTile } from '../../cast'
import { BRASS, CLAY, LABEL, LAMP, PAPER, alpha } from '../../art'
import { figs } from '../../figs'
import { phase } from '../../kit'
import { Label } from '../b2/props'
import { POUR, UNIT } from './history'
import { U, dayOf } from './row'
/** The venue's name for its pin: the summit's place, its first word. */
const BCC = (figs.history.rows.find((r) => r.place.startsWith('BCC'))?.place ?? '').split(' ')[0]
import { cellDx } from '../b2/model'

/** The six, in the order they arrive (STUDY 11's group offsets over 2,400 ms from 1,700). Three over three. */
/** On one Indore street under the arch: pins on the left roofs, festival lights strung across the street, the monsoon
 *  cloud overhead, the venue at the street's end, a bin filling as people pass at the kerb, people and crews in front.
 *  (x, y) the thing; (lx, ly) its name, once. */
export const INGREDIENTS = [
  { key: 'places_real', at: 900, x: 450, y: 420, lx: 450, ly: 548 },
  { key: 'festivals', at: 2900, x: 800, y: 404, lx: 800, ly: 330 },
  { key: 'monsoon', at: 4300, x: 1150, y: 270, lx: 1150, ly: 418 },
  { key: 'events', at: 4500, x: 800, y: 548, lx: 800, ly: 640 },
  { key: 'behaves', at: 4700, x: 560, y: 640, lx: 520, ly: 742 },
  { key: 'people', at: 4900, x: 1080, y: 600, lx: 1220, ly: 742 },
] as const

/** The street: a road running back to the venue, roofs on both sides with a few lit windows (one static path each). */
const STREET = (() => {
  const roofs: string[] = [], wins: string[] = []
  const side = (x0: number, x1: number, dir: number) => {
    let x = x0, i = 0
    while (dir > 0 ? x < x1 : x > x1) {
      const w = 62 + ((i * 37) % 30), h = 70 + ((i * 53) % 46)
      const xa = dir > 0 ? x : x - w
      roofs.push(`M${xa} 520V${520 - h}l${w / 2} -18l${w / 2} 18V520Z`)
      if (i % 2 === 0) wins.push(`M${xa + w * 0.3} ${520 - h * 0.55}h10v12h-10Z`)
      if (i % 3 === 1) wins.push(`M${xa + w * 0.6} ${520 - h * 0.4}h10v12h-10Z`)
      x += dir * (w + 6); i++
    }
  }
  side(300, 640, 1); side(1300, 960, -1)
  return { roofs: roofs.join(''), wins: wins.join('') }
})()
function Street({ o, rise = 1 }: { o: number; rise?: number }) {
  if (o <= 0) return null
  return (
    <g opacity={o}>
      <path d="M330 720L700 520H900L1270 720Z" fill="#1A1430" />
      <path d="M800 528V716" stroke="#3A2F55" strokeWidth={4} strokeDasharray="18 16" />
      {/* the houses rise during the push (list 8: no dead frame) */}
      <g transform={rise < 1 ? `translate(0 ${(60 * (1 - rise)).toFixed(1)})` : undefined} opacity={rise}>
        <path d={STREET.roofs} fill="#241B3C" />
        <path d={STREET.wins} fill={LAMP.glass} opacity={0.55} />
      </g>
    </g>
  )
}

/** Step 2's pour: each into the arch's opening on its own arc and at its own speed. */
export const POUR_END = 9700
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const fall = (p: number) => 0.4 * p + 0.6 * p * p * p

/** The 56 real places (list 8): a fast left-to-right cascade of small pins across the rooftops, each dropping with a
 *  bounce; BCC's, at the street's end, named. Relative to the ingredient's anchor (450, 420). */
const PIN_D = 'M0 0C-5 -7 -10 -12 -10 -18A10 10 0 1 1 10 -18C10 -12 5 -7 0 0Z'
const PINS = (() => {
  const n = figs.history.places
  const out: { x: number; y: number; bcc: boolean }[] = []
  const half = Math.floor((n - 1) / 2)
  for (let i = 0; i < half; i++) out.push({ x: 296 + (350 * i) / (half - 1), y: 418 + (i % 2) * 30 + ((i * 7) % 3) * 5, bcc: false })
  out.push({ x: 800, y: 500, bcc: true })
  const rest = n - 1 - half
  for (let i = 0; i < rest; i++) out.push({ x: 956 + (350 * i) / (rest - 1), y: 418 + (i % 2) * 30 + ((i * 5) % 3) * 5, bcc: false })
  return out
})()
function Places({ k, bcc }: { k: number; life: number; bcc: string }) {
  const ms = k * 1300
  return (
    <g transform="translate(-450 -420)">
      {PINS.map((p, i) => {
        const u = c01((ms - i * 18) / 300)
        if (u <= 0) return null
        const drop = fall(Math.min(1, u / 0.7))
        const b = u > 0.7 ? Math.sin(Math.PI * (u - 0.7) / 0.3) : 0
        const s = p.bcc ? 1.5 : 0.8
        return (
          <g key={i} transform={`translate(${p.x} ${(p.y - 70 * (1 - drop)).toFixed(1)}) scale(${(s * (1 + 0.12 * b)).toFixed(3)} ${(s * (1 - 0.22 * b)).toFixed(3)})`}>
            <path d={PIN_D} fill={LAMP.amber} />
            <circle cx={0} cy={-18} r={3.6} fill="#FFF6DC" />
          </g>
        )
      })}
      {ms > PINS.length * 18 && <Label x={826} y={474} text={bcc} size={32} weight={900} anchor="start" o={c01((ms - PINS.length * 18) / 300)} />}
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
      {/* a date leaf hung from the string: the three festivals as text dates (list 8; no symbol) */}
      <g opacity={c01((k - 0.5) * 3)}>
        <path d="M-158 -44L-250 70" stroke={BRASS.shade} strokeWidth={2} />
        <rect x={-500} y={70} width={380} height={118} rx={5} fill={PAPER.base} />
        <text fontFamily={LABEL.font} fontWeight={800} fontSize={26} fill="#2A1D14" textAnchor="middle">
          {figs.history.festivals.map((f, i) => <tspan key={f.name} x={-310} y={106 + i * 34}>{`${f.name} · ${dayOf(f.from)}`}</tspan>)}
        </text>
      </g>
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
  // a hall with a lit doorway
  return (
    <g>
      <path d="M-70 40V-30L0 -70L70 -30V40Z" fill="#3A2A40" />
      <rect x={-18} y={0} width={36} height={40} rx={4} fill={LAMP.amber} opacity={0.5 + 0.5 * k} />
    </g>
  )
}

function Behaves({ k }: { k: number }) {
  // cause then effect: people pass, the bin fills
  const level = c01((k - 0.25) / 0.75)
  return (
    <g>
      <Bin x={0} y={50} s={0.62} full={level} />
      {Array.from({ length: 5 }, (_, i) => {
        const p = c01(k * 1.4 - i * 0.12)
        return <circle key={i} cx={lerp(-170, 170, p)} cy={40 - Math.abs(Math.sin(p * 18)) * 4} r={7} fill="#E6DCFF" opacity={p > 0 && p < 1 ? 0.9 : 0} />
      })}
    </g>
  )
}

/** People reporting and crews on shift, at twice their first size (CAST-P's acting): a woman turns and points
 *  out the fault up the street, then an electrician walks in with his ladder at the hip, one stride, and settles (his
 *  knees ease straight). Both breathe and blink on `life`, given to the acting (not again to the figure, so the ladder
 *  stays in his hand). */
const PEOPLE = { s: 0.84, y: 112, crewX: -110, walkAt: 300, walkFor: 1150, womanX: 250, pointAt: 150, angle: 125, ladder: 130 }
function People({ t, life }: { t: number; life: number }) {
  const w = t - PEOPLE.walkAt
  const lad = carryLadder(Math.min(Math.max(0, w), PEOPLE.walkFor), life)
  const settle = phase(w, PEOPLE.walkFor, 350, 'inOut')
  const pose = { ...lad.pose, kneeF: (lad.pose.kneeF ?? 0) * (1 - settle), kneeB: (lad.pose.kneeB ?? 0) * (1 - settle), y: (lad.pose.y ?? 0) * (1 - settle) }
  const ex = PEOPLE.crewX + lad.x * PEOPLE.s
  return (
    <g>
      <Citizen who={1} x={PEOPLE.womanX} y={PEOPLE.y} s={PEOPLE.s} flip pose={pointAt(t, PEOPLE.angle, life, PEOPLE.pointAt)} />
      <Electrician x={ex} y={PEOPLE.y} s={PEOPLE.s} pose={pose} ladder={0} />
      <CarriedLadder x={ex} y={PEOPLE.y} s={PEOPLE.s} pose={pose} h={PEOPLE.ladder} />
    </g>
  )
}

/** Staging by light: the newest ingredient leads (a little large, on its own warm light) while the earlier ones step
 *  back; once all six are in (ALL_IN) they come back together and the light gathers where they will pour. */
const ALL_IN = 6300
/** The three beats' captions (the lead's list 4): one large caption each; the one before dims as the next comes. */
const CAPTION: Record<string, number | undefined> = { places_real: 2900, festivals: 4300, behaves: undefined }
export function PutIn({ t, life, say }: { t: number; life: number; say: (k: string) => string }) {
  if (t > POUR_END) return null
  const gather = phase(t, ALL_IN + 200, 900, 'inOut') * (1 - phase(t, POUR_END - 600, 500, 'in'))
  return (
    <g>
      <defs>
        <radialGradient id="s2-lead"><stop offset="0" stopColor="#FFB547" stopOpacity={0.55} /><stop offset="1" stopColor="#FFB547" stopOpacity={0} /></radialGradient>
      </defs>
      <Street o={phase(t, 520, 380, 'out') * (1 - phase(t, 8000, 600, 'in'))} rise={phase(t, 450, 700, 'out')} />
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
        // the pour: the thing stays (it dims) and drops its dot of light into its slot of the one row, a quick cascade
        // straight into its slots of the one row (the row is built from them): its group's middle on the rail
        const to = { x: U.rx + U.rs * (cellDx(Math.floor(POUR[i].cell)) + (POUR[i].cell % 1) * 36), y: UNIT.y }
        const u = fall(pu)
        const cx = (g.x + to.x) / 2, cy = Math.min(g.y, to.y) - pr.lift * Math.hypot(to.x - g.x, to.y - g.y)
        const v = 1 - u
        const px = v * v * g.x + 2 * v * u * cx + u * u * to.x, py = v * v * g.y + 2 * v * u * cy + u * u * to.y
        const drop = pu > 0 && pu < 1 ? c01(pu * 6) : 0
        const rise = (1 - p) * 30
        const draw = () => {
          switch (g.key) {
            case 'places_real': return <Places k={act} life={life} bcc={BCC} />
            case 'festivals': return <Festival k={act} />
            case 'monsoon': return <Monsoon k={act} t={t} />
            case 'events': return <Venue k={act} />
            case 'behaves': return <Behaves k={act} />
            default: return <People t={t - g.at} life={life} />
          }
        }
        return (
          <g key={g.key} opacity={1 - 0.5 * back}>
            {lead > 0 && <ellipse cx={g.x} cy={g.y + 70} rx={170} ry={46} fill="url(#s2-lead)" opacity={lead} />}
            <g opacity={p * (1 - c01(pu * 1.3))} transform={`translate(${g.x} ${g.y + rise}) scale(${big})`}>{draw()}</g>
            {drop > 0 && <circle cx={px} cy={py} r={10} fill={LAMP.amber} opacity={drop} />}
            {g.key in CAPTION && (
              <Label x={g.lx} y={g.ly} text={say(g.key)} size={44} weight={900}
                o={p * (1 - phase(t, CAPTION[g.key] ?? Infinity, 400, 'inOut')) * (1 - phase(t, 8000, 300, 'in'))} />
            )}
          </g>
        )
      })}
    </g>
  )
}
