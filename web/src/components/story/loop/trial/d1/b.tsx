// Frame b: beat 2 step 1, deep night inside the machine. The dark-road report hangs in the air as light; a piece of it
// lights red, lifts off on an arc and breaks into beads of light that fall into one of five glass vessels on the
// counter (Recent reports, Time, The city's calendar, Weather, The city right now). What the city gives comes in
// through the arched window on the right. The room is lit only by what is in it.
import { memo } from 'react'
import { C, FONT, Halo, clamp, in2, io, lerp, out3, quad, rng, seg, softOut } from './kit'

type Kind = 'recent' | 'time' | 'calendar' | 'weather' | 'now'
interface Vessel { id: Kind; x: number; name: string; mouth: number; n: number }
const BASE = 652
const V: Vessel[] = [
  { id: 'recent', x: 200, name: 'Recent reports', mouth: 410, n: 6 },
  { id: 'time', x: 490, name: 'Time', mouth: 470, n: 3 },
  { id: 'calendar', x: 790, name: "The city's calendar", mouth: 500, n: 3 },
  { id: 'weather', x: 1085, name: 'Weather', mouth: 470, n: 3 },
  { id: 'now', x: 1380, name: 'The city right now', mouth: 430, n: 3 },
]

/** Where a vessel's k-th bead rests. */
function rest(v: Vessel, k: number): [number, number] {
  const row = Math.floor(k / 3)
  const col = k % 3
  const r = rng(31 + k * 7 + v.x)
  return [v.x + (col - 1) * 27 + (row % 2) * 12 + (r() - 0.5) * 5, BASE - 26 - row * 24 - (col === 1 ? 3 : 0)]
}

/** Each bead: which vessel, which slot, when it starts to fall, from where, and whether this report moved it (amber). */
interface Drop { v: number; k: number; t0: number; from: [number, number]; amber: boolean }
const P1 = { mark: [300, 620], lift: [700, 860], fly: [860, 1650] }
const P2 = { mark: [2050, 2350], lift: [2400, 2540], fly: [2540, 3250] }
const P3 = { mark: [3450, 3750], lift: [3800, 3940], fly: [3940, 4850] }
// A group arrives as a group: the first quickly, the rest in a rush, the last one late.
const rush = [0, 70, 120, 160, 210, 380]
const DROPS: Drop[] = [
  ...[0, 1, 2, 3, 4, 5].map((k) => ({ v: 0, k, t0: P1.fly[1] + rush[k], from: [200, 392] as [number, number], amber: k === 0 })),
  ...[0, 1, 2].map((k) => ({ v: 1, k, t0: P2.fly[1] + [0, 90, 300][k], from: [490, 452] as [number, number], amber: false })),
  { v: 4, k: 0, t0: P3.fly[1], from: [1380, 412], amber: true },
  ...[0, 1, 2].map((k) => ({ v: 2, k, t0: 5150 + [0, 110, 330][k], from: [1262, 214] as [number, number], amber: false })),
  ...[0, 1, 2].map((k) => ({ v: 3, k, t0: 5400 + [0, 90, 280][k], from: [1428, 150] as [number, number], amber: false })),
  { v: 4, k: 1, t0: 5850, from: [1330, 300], amber: true },
  { v: 4, k: 2, t0: 6000, from: [1300, 300], amber: false },
]
const FALL = 520

function beadAt(d: Drop, t: number): { p: [number, number]; s: number; o: number } | null {
  if (t < d.t0) return null
  const v = V[d.v]
  const end = rest(v, d.k)
  const u = seg(t, d.t0, d.t0 + FALL)
  // Through the vessel's mouth, then down under gravity.
  const mouth: [number, number] = [v.x + (end[0] - v.x) * 0.3, v.mouth]
  const ctrl: [number, number] = [lerp(d.from[0], mouth[0], 0.5), Math.min(d.from[1], mouth[1]) - 60]
  const p = u < 0.55 ? quad(d.from, ctrl, mouth, io(u / 0.55)) : ([lerp(mouth[0], end[0], (u - 0.55) / 0.45), lerp(mouth[1], end[1], in2((u - 0.55) / 0.45))] as [number, number])
  // Hard things land with a small squash.
  const land = seg(t, d.t0 + FALL, d.t0 + FALL + 220)
  const s = land > 0 && land < 1 ? 1 - Math.sin(land * Math.PI) * 0.22 : 1
  return { p, s, o: out3(seg(t, d.t0, d.t0 + 120)) }
}

const Room = memo(function Room() {
  const r = rng(8)
  const wins: { x: number; y: number; o: number }[] = []
  for (let row = 0; row < 7; row++) for (let col = 0; col < 30; col++) wins.push({ x: 30 + col * 52 + (row % 2) * 8, y: 86 + row * 54, o: r() })
  return (
    <g>
      <defs>
        <radialGradient id="d1b-room" cx="0.5" cy="0.62" r="0.75">
          <stop offset="0" stopColor="#2A1D4A" />
          <stop offset="0.6" stopColor="#150F2B" />
          <stop offset="1" stopColor="#08060F" />
        </radialGradient>
        <linearGradient id="d1b-wallfade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#08060F" stopOpacity="0.4" />
          <stop offset="0.7" stopColor="#08060F" stopOpacity="0" />
          <stop offset="1" stopColor="#08060F" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id="d1b-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A2C1C" />
          <stop offset="0.12" stopColor="#3A2216" />
          <stop offset="1" stopColor="#140B08" />
        </linearGradient>
        <linearGradient id="d1b-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#C9B8FF" stopOpacity="0.16" />
          <stop offset="0.45" stopColor="#8E78D8" stopOpacity="0.05" />
          <stop offset="1" stopColor="#E9DFFF" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="d1b-arch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141A44" />
          <stop offset="0.75" stopColor="#3A2458" />
          <stop offset="1" stopColor="#7A3A5A" />
        </linearGradient>
      </defs>
      <rect x={-40} y={-40} width={1680} height={980} fill="url(#d1b-room)" />
      {/* The wall of nights, unlit for now: beat 3 lights it. */}
      {wins.map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width={40} height={42} rx={5} fill={w.o > 0.95 ? '#3A2A48' : '#18122C'} opacity={0.32} />
      ))}
      <rect x={-40} y={-40} width={1680} height={980} fill="url(#d1b-wallfade)" />
    </g>
  )
})

/** The arched window to the city: scalloped, as in the old city. Through it: tonight's sky and the lit city. */
const Arch = memo(function Arch() {
  const cx = 1340
  const top = 36
  const w = 330
  const bot = 330
  const lobes = 7
  let d = `M${cx - w / 2} ${bot} L${cx - w / 2} ${top + 120}`
  for (let i = 0; i < lobes; i++) {
    const a0 = Math.PI + (i / lobes) * Math.PI
    const a1 = Math.PI + ((i + 1) / lobes) * Math.PI
    const p1: [number, number] = [cx + Math.cos(a1) * (w / 2), top + 120 + Math.sin(a1) * 120]
    const am = (a0 + a1) / 2
    const pm: [number, number] = [cx + Math.cos(am) * (w / 2 - 22), top + 120 + Math.sin(am) * (120 - 22)]
    d += ` Q${pm[0].toFixed(1)} ${pm[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`
  }
  d += ` L${cx + w / 2} ${bot} Z`
  const r = rng(4)
  const stars = Array.from({ length: 40 }, () => ({ x: cx - w / 2 + r() * w, y: top + 20 + r() * 200, s: 0.6 + r() * 1.4 }))
  const city = Array.from({ length: 22 }, (_, i) => ({ x: cx - w / 2 + i * 15, h: 14 + r() * 40, lit: r() }))
  return (
    <g>
      <defs>
        <clipPath id="d1b-archclip">
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill="url(#d1b-arch)" />
      <g clipPath="url(#d1b-archclip)">
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#FFF3E6" opacity={0.75} />
        ))}
        {city.map((c, i) => (
          <g key={i}>
            <rect x={c.x} y={bot - c.h} width={14} height={c.h} fill="#1A1030" />
            {c.lit > 0.4 && <rect x={c.x + 5} y={bot - c.h + 8} width={4} height={5} fill="#FFC27A" />}
          </g>
        ))}
      </g>
      <path d={d} fill="none" stroke="url(#d1-brass)" strokeWidth={10} />
      <path d={d} fill="none" stroke="#FFE3A8" strokeWidth={1.5} opacity={0.35} transform="translate(-2 -2)" />
      <rect x={cx - w / 2 - 24} y={bot} width={w + 48} height={18} rx={4} fill="#3A2418" />
      <text x={cx} y={bot + 58} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.cream}>From the city</text>
    </g>
  )
})

function Icon({ id }: { id: Kind }) {
  const s = { stroke: '#FFF3E6', strokeWidth: 3, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  if (id === 'recent') return <g {...s}><path d="M0 18 C-4 10 -14 2 -14 -6 A14 14 0 0 1 14 -6 C14 2 4 10 0 18 Z" /><circle cx={0} cy={-6} r={5} /></g>
  if (id === 'time') return <g {...s}><circle r={16} /><path d="M0 -9 L0 0 L7 5" /></g>
  if (id === 'calendar') return <g {...s}><rect x={-15} y={-13} width={30} height={28} rx={4} /><path d="M-15 -4 L15 -4 M-7 -17 L-7 -9 M7 -17 L7 -9" /></g>
  if (id === 'weather') return <g {...s}><path d="M-14 10 Q-22 10 -20 2 Q-18 -5 -10 -4 Q-8 -14 2 -14 Q12 -14 13 -4 Q21 -4 20 4 Q19 10 12 10 Z" /></g>
  return <g {...s}><path d="M-6 18 L-6 -10 Q-6 -16 2 -16 L10 -16" /><path d="M6 -16 L14 -16 L12 -8 L8 -8 Z" /></g>
}

/** A glass vessel, each its own shape. */
function vesselPath(v: Vessel): string {
  const x = v.x
  const b = BASE
  switch (v.id) {
    case 'recent':
      return `M${x - 62} ${b} L${x - 62} ${b - 170} Q${x - 62} ${b - 200} ${x - 36} ${b - 208} L${x - 36} ${b - 226} L${x + 36} ${b - 226} L${x + 36} ${b - 208} Q${x + 62} ${b - 200} ${x + 62} ${b - 170} L${x + 62} ${b} Z`
    case 'time':
      return `M${x - 22} ${b - 172} L${x - 22} ${b - 140} A84 84 0 1 0 ${x + 22} ${b - 140} L${x + 22} ${b - 172} Z`
    case 'calendar':
      return `M${x - 78} ${b} L${x - 78} ${b - 132} Q${x - 78} ${b - 148} ${x - 60} ${b - 150} L${x + 60} ${b - 150} Q${x + 78} ${b - 148} ${x + 78} ${b - 132} L${x + 78} ${b} Z`
    case 'weather':
      return `M${x - 74} ${b - 14} L${x - 74} ${b - 110} A74 74 0 0 1 ${x + 74} ${b - 110} L${x + 74} ${b - 14} Z`
    default:
      return `M${x - 48} ${b - 10} L${x - 60} ${b - 150} L${x - 36} ${b - 196} L${x + 36} ${b - 196} L${x + 60} ${b - 150} L${x + 48} ${b - 10} Z`
  }
}

function Vessel({ v, fill, pulse }: { v: Vessel; fill: number; pulse: number }) {
  const d = vesselPath(v)
  const top = v.id === 'recent' ? BASE - 226 : v.id === 'time' ? BASE - 172 : v.id === 'calendar' ? BASE - 150 : v.id === 'weather' ? BASE - 184 : BASE - 196
  const glow = clamp(fill + pulse * 0.6)
  return (
    <g>
      <ellipse cx={v.x} cy={BASE + 4} rx={90} ry={10} fill="#05030A" opacity={0.7} filter="url(#d1-shadow)" />
      {/* Light it spills on the counter, in front of it. */}
      <ellipse cx={v.x} cy={BASE + 70} rx={70} ry={46} fill="url(#d1-glow-amber)" opacity={glow * 0.28} />
      <ellipse cx={v.x} cy={BASE + 16} rx={110} ry={18} fill="url(#d1-glow-amber)" opacity={glow * 0.55} />
      <path d={d} fill="url(#d1b-glass)" />
      <ellipse cx={v.x} cy={BASE - 50} rx={80} ry={70} fill="url(#d1-glow-amber)" opacity={glow * 0.5} />
      <g transform={`translate(${v.x} ${top + (v.id === 'weather' ? 70 : 62)}) scale(1.05)`} opacity={0.5}>
        <Icon id={v.id} />
      </g>
      <path d={d} fill="none" stroke="#FFF3E6" strokeWidth={2.5} opacity={0.42} />
      <path d={d} fill="none" stroke="#FFC27A" strokeWidth={2} opacity={0.35 + glow * 0.4} transform="translate(2.5 -1)" />
      <path d={`M${v.x - 40} ${top + 30} Q${v.x - 46} ${(top + BASE) / 2} ${v.x - 40} ${BASE - 30}`} stroke="#FFFFFF" strokeWidth={5} opacity={0.12} fill="none" strokeLinecap="round" />
      {v.id === 'weather' ? (
        <rect x={v.x - 92} y={BASE - 16} width={184} height={16} rx={4} fill="#3A2418" />
      ) : v.id === 'time' ? (
        <rect x={v.x - 27} y={top - 12} width={54} height={14} rx={4} fill="url(#d1-brass)" />
      ) : v.id === 'now' ? (
        <g>
          <path d={`M${v.x - 40} ${top} L${v.x} ${top - 34} L${v.x + 40} ${top} Z`} fill="url(#d1-brass)" />
          <circle cx={v.x} cy={top - 44} r={10} fill="none" stroke="url(#d1-brass)" strokeWidth={4} />
        </g>
      ) : (
        <rect x={v.x - (v.id === 'calendar' ? 70 : 40)} y={top - 14} width={v.id === 'calendar' ? 140 : 80} height={16} rx={5} fill="url(#d1-brass)" />
      )}
    </g>
  )
}

const Counter = memo(function Counter() {
  return (
    <g>
      <path d={`M-40 ${BASE - 4} L1640 ${BASE - 4} L1640 920 L-40 920 Z`} fill="url(#d1b-wood)" />
      <path d={`M-40 ${BASE - 4} L1640 ${BASE - 4}`} stroke="#B07A48" strokeWidth={3} opacity={0.7} />
      <path d={`M-40 ${BASE + 30} L1640 ${BASE + 30}`} stroke="#0A0605" strokeWidth={2} opacity={0.6} />
      {V.map((v) => (
        <text key={v.id} x={v.x} y={BASE + 86} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.cream} opacity={0.92}>
          {v.name}
        </text>
      ))}
    </g>
  )
})

/** One piece of the report: lights red, lifts with an anticipation, flies on an arc, shrinks into its vessel's mouth. */
function Piece({ t, text, x, y, w, size, to, P: ph, color = C.cream }: { t: number; text: string; x: number; y: number; w: number; size: number; to: [number, number]; P: { mark: number[]; lift: number[]; fly: number[] }; color?: string }) {
  const mark = out3(seg(t, ph.mark[0], ph.mark[1]))
  const lift = seg(t, ph.lift[0], ph.lift[1])
  const fu = seg(t, ph.fly[0], ph.fly[1])
  const gone = t >= ph.fly[1]
  const hop = -Math.sin(lift * Math.PI) * 4 + out3(lift) * -16
  const fly = io(fu)
  const from: [number, number] = [x + w / 2, y - size * 0.35 + hop]
  const ctrl: [number, number] = [lerp(from[0], to[0], 0.45), Math.min(from[1], to[1]) - 180]
  const p = fu > 0 ? quad(from, ctrl, to, fly) : from
  const sc = lerp(1, 0.3, in2(fu)) * (1 + Math.sin(lift * Math.PI) * 0.04)
  const rot = Math.sin(fu * Math.PI) * -8
  return (
    <g>
      {/* What it leaves behind: its outline on the card. */}
      {mark > 0 && <rect x={x - 8} y={y - size * 0.86} width={w + 16} height={size * 1.12} rx={size * 0.3} fill="none" stroke={C.rose} strokeWidth={2} strokeDasharray="6 7" opacity={lift * 0.6} />}
      {!gone && (
        <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot}) scale(${sc}) translate(${-w / 2} ${size * 0.35})`}>
          {mark > 0 && <Halo x={w / 2} y={-size * 0.32} r={w * 0.8} id="d1-glow-red" o={mark * 0.8} sy={0.35} />}
          <rect x={-8} y={-size * 0.86} width={(w + 16) * mark} height={size * 1.12} rx={size * 0.3} fill={C.red} opacity={0.92 * mark} />
          <text x={0} y={0} fontFamily={FONT} fontWeight={800} fontSize={size} fill={mark > 0.3 ? '#FFFFFF' : color} textLength={w} lengthAdjust="spacingAndGlyphs">
            {text}
          </text>
        </g>
      )}
      {fu > 0 && !gone && Array.from({ length: 10 }, (_, i) => {
        const q = quad(from, ctrl, to, clamp(fly - i * 0.03))
        return <circle key={i} cx={q[0]} cy={q[1]} r={Math.max(0.6, 6 - i * 0.5)} fill={C.red} opacity={(1 - i / 10) * 0.5} />
      })}
    </g>
  )
}

export function FrameB({ t, life }: { t: number; life: number }) {
  const k = io(seg(t, 0, 7000))
  const cam = (depth: number) => `translate(800 470) scale(${1 + 0.03 * k * depth}) translate(-800 -470)`
  const fills = V.map((_, vi) => DROPS.filter((d) => d.v === vi && t >= d.t0 + FALL).length / 6)
  const pulses = V.map((_, vi) => Math.max(0, ...DROPS.filter((d) => d.v === vi).map((d) => (t >= d.t0 + FALL ? Math.exp(-(t - d.t0 - FALL) / 300) : 0))))
  const breathe = 1 + Math.sin(life / 650) * 0.06
  // The card: the report as light, large. Line starts are fixed so each piece knows where it sits.
  const X = 120
  const L1 = 184
  const L2 = 240
  const L3 = 296
  const S = 42
  const W1 = 392 // "Street lights are off"
  const W2 = 336 // "BCC parking road"
  const W3 = 112 // "22:05"
  const g1 = t >= P1.fly[0]
  const g2 = t >= P2.fly[0]
  const g3 = t >= P3.fly[0]
  const caption = (vi: number, t0: number, lines: string[]) => {
    const o = out3(seg(t, t0, t0 + 400))
    if (o <= 0) return null
    const v = V[vi]
    const top = v.id === 'recent' ? BASE - 226 : v.id === 'time' ? BASE - 186 : BASE - 240
    return (
      <g opacity={o}>
        {lines.map((l, i) => (
          <text key={i} x={v.x} y={top - 34 - (lines.length - 1 - i) * 34} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill={C.amber}>{l}</text>
        ))}
      </g>
    )
  }
  // From the city: the calendar page for 14 Dec swings in the window; the clear sky gives its three.
  const page = out3(seg(t, 3500, 3950))
  const pageSwing = Math.sin(life / 900) * 2 + (1 - softOut(seg(t, 3500, 4300))) * 12
  return (
    <g>
      <g transform={cam(0.3)}>
        <Room />
      </g>
      <g transform={cam(0.6)}>
        <Arch />
        {page > 0 && (
          <g transform={`translate(1262 ${172 + (1 - page) * -60}) rotate(${pageSwing})`} opacity={page}>
            <path d="M0 -58 L0 -30" stroke="#C9AEDC" strokeWidth={1.5} />
            <rect x={-46} y={-30} width={92} height={104} rx={6} fill="#F6E7D2" />
            <rect x={-46} y={-30} width={92} height={26} rx={6} fill="#C8436A" />
            <text x={0} y={-11} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={18} fill="#FFF3E6">Dec</text>
            <text x={0} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#2A1A30">14</text>
            <Halo x={0} y={20} r={120} o={0.35} />
          </g>
        )}
        {/* Brass pendants, dim: the room's own light is what it holds. */}
        {[700, 900].map((x, i) => (
          <g key={x}>
            <path d={`M${x} -20 L${x} ${150 + i * 30}`} stroke="#2A2036" strokeWidth={2} />
            <path d={`M${x - 26} ${170 + i * 30} Q${x} ${136 + i * 30} ${x + 26} ${170 + i * 30} Z`} fill="url(#d1-brass)" />
            <Halo x={x} y={176 + i * 30} r={60} o={0.35 * breathe} />
          </g>
        ))}
        <Counter />
        {V.map((v, i) => (
          <Vessel key={v.id} v={v} fill={fills[i]} pulse={pulses[i]} />
        ))}
        {DROPS.map((d, i) => {
          const b = beadAt(d, t)
          if (!b) return null
          return (
            <g key={i} transform={`translate(${b.p[0]} ${b.p[1]}) scale(${1 / b.s} ${b.s})`} opacity={b.o}>
              <circle r={30} fill={d.amber ? 'url(#d1-glow-amber)' : 'url(#d1-glow-cool)'} opacity={0.6} />
              <circle r={11} fill={d.amber ? 'url(#d1-bead-amber)' : 'url(#d1-bead-pale)'} />
            </g>
          )
        })}
        {caption(0, P1.fly[1] + 250, ['this place’s counts'])}
        {caption(1, P2.fly[1] + 250, ['21:00 to 24:00', 'Monday'])}
        {caption(4, P3.fly[1] + 250, ['lights out nearby'])}
      </g>

      {/* The report, as light. */}
      <g>
        <ellipse cx={430} cy={236} rx={420} ry={150} fill="#07050E" opacity={0.6} filter="url(#d1-bloom)" />
        <text x={X} y={120} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.amber}>From the report</text>
        <Halo x={X - 40} y={L1 - 14} r={56 * breathe} id="d1-glow-rose" />
        <circle cx={X - 40} cy={L1 - 14} r={6.5} fill="#FFFFFF" />
        <text x={X} y={L1} fontFamily={FONT} fontWeight={700} fontSize={S} fill={C.cream}>
          <tspan textLength={W1} lengthAdjust="spacingAndGlyphs" fillOpacity={g3 ? 0 : 1}>Street lights are off</tspan>
          <tspan> on the</tspan>
        </text>
        <text x={X} y={L2} fontFamily={FONT} fontWeight={700} fontSize={S} fill={C.cream}>
          <tspan textLength={W2} lengthAdjust="spacingAndGlyphs" fillOpacity={g1 ? 0 : 1}>BCC parking road</tspan>
          <tspan>. It feels</tspan>
        </text>
        <text x={X} y={L3} fontFamily={FONT} fontWeight={700} fontSize={S} fill={C.cream}>unsafe to walk.</text>
        <Piece t={t} text="Street lights are off" x={X} y={L1} w={W1} size={S} to={[1380, 430]} P={P3} />
        <Piece t={t} text="BCC parking road" x={X} y={L2} w={W2} size={S} to={[200, 410]} P={P1} />
        <Piece t={t} text="22:05" x={X + 350} y={L3} w={W3} size={S} to={[490, 468]} P={P2} color={C.amber} />
        {!g2 && null}
      </g>
      {/* Near, out of focus: a jar on the near end of the counter, and beads drifting past the lens. */}
      <g transform={`translate(${-70 - k * 14} 0)`} filter="url(#d1-soft)" opacity={0.95}>
        <path d="M-60 930 L-60 690 Q-60 640 -10 628 L-10 600 L90 600 L90 628 Q140 640 140 690 L140 930 Z" fill="#0A0712" />
        <path d="M134 700 Q140 800 136 930" stroke="#FFC27A" strokeWidth={5} opacity={0.35} fill="none" />
        <rect x={-16} y={586} width={112} height={18} rx={6} fill="#5E431E" opacity={0.8} /></g>
      {[[60, 820, 70, 0.18], [1540, 780, 90, 0.14], [1460, 120, 40, 0.1]].map(([x, y, r, o], i) => (
        <circle key={i} cx={x + Math.sin(life / 2400 + i) * 8} cy={y} r={r} fill={i === 1 ? 'url(#d1-glow-amber)' : 'url(#d1-glow-cool)'} opacity={o} />
      ))}
    </g>
  )
}
