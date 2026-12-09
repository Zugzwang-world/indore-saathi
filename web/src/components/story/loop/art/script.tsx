// B14 ART: the colour script, drawn. Sixteen small frames (the arrival, the fourteen steps, the closing page), each the
// light of that screen's end frame, with a ribbon under it from the step's first horizon to its last. Not a storyboard:
// it fixes the sky, the key light, the brightness and the one light that leads the eye, so every lane lights its step
// in step with the chapter. Data in ./script-data.ts. ENGINE's ?board mounts the default export.
import type { ReactNode } from 'react'
import { C } from '../engine/kit'
import { Edge, Haze, Sky } from './parts'
import { COLOUR_SCRIPT, type Screen } from './script-data'
import {
  AGENT, BEAD, BRASS, CANE, CHIEF, CLAY, GLASS, HALL, LABEL, LAMP, MODEL, RED, ROAD, SHADOW, TIME, WOOD,
  alpha, inLight, mixLab, skyBetween, stopAt, uniform, type AgentId, type TimeOfDay,
} from './tokens'

function rng(seed: number) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let r = Math.imul(s ^ (s >>> 15), 1 | s)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

// ---- small pieces, in 1600 x 900 units ----------------------------------------------------------------------------

function G({ x, y, r, c, o = 1 }: { x: number; y: number; r: number; c: string; o?: number }) {
  return <circle cx={x} cy={y} r={r} fill={`url(#cs-glow-${c.replace('#', '')})`} opacity={o} />
}
/** One radial glow gradient per colour, declared once in the strip. */
function glowDefs(colors: string[]) {
  return [...new Set(colors)].map((c) => (
    <radialGradient key={c} id={`cs-glow-${c.replace('#', '')}`}>
      <stop offset="0" stopColor={mixLab(c, '#FFFFFF', 0.55)} stopOpacity="0.95" />
      <stop offset="0.18" stopColor={c} stopOpacity="0.6" />
      <stop offset="0.5" stopColor={c} stopOpacity="0.16" />
      <stop offset="1" stopColor={c} stopOpacity="0" />
    </radialGradient>
  ))
}

/** A person, cut shapes with a rim on the lit side; feet at (x, y), h tall. */
function Person({ x, y, h, cloth, time, rimSide = 1, phone = false, skin = '#8A5636' }: { x: number; y: number; h: number; cloth: string; time: TimeOfDay; rimSide?: 1 | -1; phone?: boolean; skin?: string }) {
  const T = TIME[time]
  const hr = h * 0.135
  const body = `M${x - h * 0.13} ${y - h * 0.7} Q${x} ${y - h * 0.76} ${x + h * 0.13} ${y - h * 0.7} L${x + h * 0.17} ${y - h * 0.28} L${x - h * 0.17} ${y - h * 0.28} Z`
  const legs = `M${x - h * 0.1} ${y - h * 0.3} L${x - h * 0.07} ${y} L${x - h * 0.01} ${y} L${x} ${y - h * 0.22} L${x + h * 0.01} ${y} L${x + h * 0.07} ${y} L${x + h * 0.1} ${y - h * 0.3} Z`
  const c = inLight(cloth, time, 0.35)
  const s = inLight(skin, time, 0.4)
  const rx = rimSide * h * 0.012
  return (
    <g>
      <ellipse cx={x} cy={y} rx={h * 0.22} ry={h * 0.035} fill={SHADOW} opacity={0.5} />
      <path d={legs} fill={inLight('#2A2234', time, 0.3)} />
      <path d={body} fill={T.rim} opacity={0.8} transform={`translate(${rx} 0)`} />
      <path d={body} fill={c} />
      <circle cx={x + rx} cy={y - h * 0.83} r={hr} fill={T.rim} opacity={0.8} />
      <circle cx={x} cy={y - h * 0.83} r={hr} fill={s} />
      <path d={`M${x - hr} ${y - h * 0.84} A${hr} ${hr} 0 0 1 ${x + hr} ${y - h * 0.84} Q${x} ${y - h * 0.9} ${x - hr} ${y - h * 0.84} Z`} fill="#140D19" />
      {phone && (
        <>
          <rect x={x - rimSide * h * 0.2} y={y - h * 0.72} width={h * 0.07} height={h * 0.11} rx={h * 0.015} fill={LAMP.core} />
          <circle cx={x - rimSide * h * 0.17} cy={y - h * 0.68} r={h * 0.35} fill="url(#cs-glow-FFE7B8)" opacity={0.6} />
        </>
      )}
    </g>
  )
}

/** An old-city lantern on its post: feet at (x, y), h tall. on: 0 dead, 1 lit. */
function Lamp({ x, y, h, on }: { x: number; y: number; h: number; on: number }) {
  return (
    <g>
      {on > 0 && <ellipse cx={x + h * 0.18} cy={y} rx={h * 1.1} ry={h * 0.2} fill="url(#cs-glow-FFB45E)" opacity={0.55 * on} />}
      <rect x={x - h * 0.02} y={y - h} width={h * 0.04} height={h} fill="#1A1424" />
      <path d={`M${x} ${y - h} Q${x + h * 0.12} ${y - h * 1.08} ${x + h * 0.2} ${y - h * 0.98}`} stroke="#1A1424" strokeWidth={h * 0.03} fill="none" />
      <rect x={x + h * 0.15} y={y - h * 0.98} width={h * 0.11} height={h * 0.16} rx={h * 0.02} fill={on > 0 ? LAMP.glass : LAMP.dead} />
      {on > 0 && <circle cx={x + h * 0.2} cy={y - h * 0.9} r={h * 0.32} fill="url(#cs-glow-FFD98A)" opacity={0.8 * on} />}
    </g>
  )
}

/** BCC's hall, a long lit slab receding to the right, with the road running to it. */
function Bcc({ time, lamps, dead, crews, sun }: { time: TimeOfDay; lamps: number; dead: boolean; crews?: AgentId[]; sun?: boolean }) {
  const T = TIME[time]
  const r = rng(5)
  const sky = (
    <>
      {Array.from({ length: 34 }, (_, i) => {
        const x = i * 50 - 20 + r() * 20
        const hh = 20 + r() * 60
        return <rect key={i} x={x} y={560 - hh} width={44} height={hh + 4} fill={T.far} />
      })}
    </>
  )
  const hallLit = time === 'gold' ? 0.55 : 1
  return (
    <g>
      {sun && <G x={380} y={600} r={520} c="#FFD99A" o={0.85} />}
      {sky}
      <Haze time={time} y={540} h={200} />
      {/* the hall */}
      <path d="M760 560 L1600 520 L1600 660 L760 600 Z" fill={`url(#cs-hall)`} opacity={hallLit} />
      <path d="M740 556 L1600 512 L1600 524 L760 562 Z" fill={HALL.roof} />
      <G x={1200} y={580} r={420} c={LAMP.pool} o={0.35 * hallLit} />
      {/* the road */}
      <path d="M-100 900 L700 600 L900 600 L1700 900 Z" fill={inLight(ROAD.asphalt, time, 0.5)} />
      <path d="M-200 900 L700 600 L-200 640 Z" fill={inLight(ROAD.pavement, time, 0.4)} />
      {/* lamps receding, one dead near the lens */}
      {Array.from({ length: lamps }, (_, i) => {
        const k = i / lamps
        const x = 300 + (1 - Math.pow(1 - k, 1.6)) * 420
        const y = 860 - k * 250
        const h = 420 * (1 - k * 0.82)
        return <Lamp key={i} x={x} y={y} h={h} on={dead && i === 0 ? 0 : time === 'gold' ? 0.35 : 1} />
      })}
      {crews && crews.map((a, i) => <Person key={`${a}${i}`} x={620 + i * 150} y={760 + (i % 2) * 30} h={150} cloth={uniform(a).vest.base} time={time} rimSide={-1} />)}
    </g>
  )
}

function Ring({ cx, cy, r, glow, nights = 0 }: { cx: number; cy: number; r: number; glow: number; nights?: number }) {
  const n = rng(9)
  const stops = [0, 1, 2, 3, 4].map((i) => {
    const a = -Math.PI / 2 + (i / 5) * Math.PI * 2
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  })
  const la = -Math.PI / 2 + glow * Math.PI * 2
  return (
    <g>
      {Array.from({ length: nights }, (_, i) => {
        const a = n() * Math.PI * 2
        const rr = r * (1.25 + n() * 0.5)
        const lit = n() < 0.7
        return <rect key={i} x={cx + Math.cos(a) * rr - 9} y={cy + Math.sin(a) * rr - 6} width={18} height={12} rx={2} fill={lit ? LAMP.glass : '#2A2148'} opacity={lit ? 0.75 : 1} />
      })}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={alpha('#C9AEDC', 0.35)} strokeWidth={r * 0.06} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={LAMP.amber} strokeWidth={r * 0.06} strokeDasharray={`${r * 1.2} ${r * 10}`} strokeDashoffset={-(glow * Math.PI * 2 * r) + r * 0.6} transform={`rotate(-90 ${cx} ${cy})`} opacity={0.9} />
      {stops.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r * 0.11} fill={mixLab('#C9AEDC', C.bg, 0.3)} />)}
      <G x={cx + Math.cos(la) * r} y={cy + Math.sin(la) * r} r={r * 0.5} c={LAMP.amber} />
      <G x={cx} y={cy} r={r * 0.45} c={CHIEF} o={0.6} />
      <circle cx={cx} cy={cy} r={r * 0.12} fill={CHIEF} />
    </g>
  )
}

/** The machine's room: the far wall of night windows, the counter, one hanging lantern. */
function Room({ windows = 0, lantern = 1, counter = true }: { windows?: number; lantern?: number; counter?: boolean }) {
  const r = rng(3)
  const cells: ReactNode[] = []
  for (let row = 0; row < 7; row++)
    for (let col = 0; col < 24; col++) {
      const lit = r() < windows
      cells.push(<rect key={`${row}-${col}`} x={30 + col * 66} y={40 + row * 74} width={52} height={60} rx={6} fill={lit ? LAMP.glass : '#140F28'} opacity={lit ? 0.55 + r() * 0.4 : 1} />)
    }
  return (
    <g>
      {cells}
      {lantern > 0 && (
        <>
          <path d={`M800 0 L800 60`} stroke="#2A2148" strokeWidth={3} />
          <path d="M800 70 L560 640 L1040 640 Z" fill={alpha(LAMP.glass, 0.06 * lantern)} />
          <G x={800} y={80} r={260} c={LAMP.glass} o={0.7 * lantern} />
          <rect x={786} y={60} width={28} height={36} rx={6} fill={LAMP.glass} opacity={lantern} />
        </>
      )}
      {counter && (
        <>
          <rect x={-100} y={640} width={1800} height={300} fill={inLight(WOOD.base, 'machine', 0.35)} />
          <rect x={-100} y={636} width={1800} height={8} fill={inLight(WOOD.lit, 'machine', 0.6)} />
        </>
      )}
    </g>
  )
}

function Vessels({ beads }: { beads: number }) {
  const xs = [200, 500, 800, 1100, 1400]
  const shapes = [
    { d: 'M-110 0 L-90 -150 L90 -150 L110 0 Z', c: CANE.base },
    { d: 'M-90 -10 Q-120 -110 -40 -150 L-30 -200 L30 -200 L40 -150 Q120 -110 90 -10 Z', c: BRASS.base },
    { d: 'M-100 0 L-100 -170 L100 -170 L100 0 Z', c: WOOD.lit },
    { d: 'M-80 0 Q-130 -100 -50 -160 L50 -160 Q130 -100 80 0 Z', c: CLAY.base },
    { d: 'M-80 0 L-80 -190 Q-80 -205 -60 -205 L60 -205 Q80 -205 80 -190 L80 0 Z', c: GLASS.clear },
  ]
  const counts = [6, 3, 3, 3, 3]
  return (
    <g>
      {xs.map((x, i) => (
        <g key={i} transform={`translate(${x} 640)`}>
          <ellipse cx={0} cy={4} rx={130} ry={14} fill={SHADOW} opacity={0.6} />
          <path d={shapes[i].d} fill={inLight(shapes[i].c, 'machine', i === 4 ? 0.9 : 0.45)} opacity={i === 4 ? 0.45 : 1} />
          {Array.from({ length: Math.min(beads, counts[i]) }, (_, j) => (
            <g key={j}>
              <G x={-40 + (j % 3) * 40} y={-30 - Math.floor(j / 3) * 34} r={40} c={i === 0 && j === 5 ? LAMP.amber : MODEL.glow} o={0.7} />
              <circle cx={-40 + (j % 3) * 40} cy={-30 - Math.floor(j / 3) * 34} r={13} fill={i === 0 && j === 5 ? BEAD.amber[1] : BEAD.pale[1]} />
            </g>
          ))}
        </g>
      ))}
    </g>
  )
}

function Tree({ x, y, s, o = 1 }: { x: number; y: number; s: number; o?: number }) {
  const lines: ReactNode[] = []
  const grow = (px: number, py: number, w: number, depth: number, share: number) => {
    if (depth > 4) {
      lines.push(<G key={`l${px}-${py}`} x={px} y={py + 20 * s} r={36 * s * (0.5 + share)} c={MODEL.glow} o={0.5 + share * 0.5} />)
      return
    }
    const dy = 110 * s
    const left = share * (0.62 + 0.1 * Math.sin(depth * 3 + px))
    for (const [dx, sh] of [[-w, left], [w, share - left]] as const) {
      lines.push(<path key={`${px}-${py}-${dx}`} d={`M${px} ${py} C${px} ${py + dy * 0.5} ${px + dx} ${py + dy * 0.5} ${px + dx} ${py + dy}`} stroke={MODEL.glow} strokeWidth={Math.max(1.5, 22 * s * sh)} fill="none" strokeLinecap="round" opacity={0.85} />)
      grow(px + dx, py + dy, w * 0.52, depth + 1, sh)
    }
  }
  grow(x, y, 280 * s, 0, 1)
  return (
    <g opacity={o}>
      <G x={x} y={y} r={80 * s} c={MODEL.glow} />
      {lines}
    </g>
  )
}

function Lantern({ x, y, h, cap }: { x: number; y: number; h: number; cap?: string }) {
  return (
    <g>
      <G x={x} y={y - h * 0.5} r={h * 1.6} c={MODEL.glow} o={0.55} />
      <path d={`M${x - h * 0.3} ${y - h * 0.85} L${x + h * 0.3} ${y - h * 0.85} L${x + h * 0.36} ${y - h * 0.1} L${x - h * 0.36} ${y - h * 0.1} Z`} fill={MODEL.core} opacity={0.9} />
      <rect x={x - h * 0.36} y={y - h * 1} width={h * 0.72} height={h * 0.16} rx={h * 0.04} fill={cap ?? MODEL.deep} />
      <rect x={x - h * 0.4} y={y - h * 0.12} width={h * 0.8} height={h * 0.12} rx={h * 0.03} fill={MODEL.deep} />
    </g>
  )
}

function City() {
  const r = rng(56)
  const dots = Array.from({ length: 56 }, () => {
    const a = r() * Math.PI * 2
    const d = Math.sqrt(r()) * 1
    return [800 + Math.cos(a) * d * 720, 450 + Math.sin(a) * d * 400]
  })
  const pools: [number, number, number][] = [[1000, 420, 0.9], [760, 520, 0.84], [700, 470, 0.79], [820, 560, 0.75], [600, 420, 0.72]]
  return (
    <g>
      <rect x={-100} y={-100} width={1800} height={1100} fill={C.map.land} />
      <path d="M0 640 C300 600 500 700 800 640 S1300 560 1600 620" stroke={C.map.water} strokeWidth={26} fill="none" />
      {[[100, 300, 1500, 640], [300, 840, 1300, 120], [0, 480, 1600, 470]].map(([a, b, c, d], i) => (
        <path key={i} d={`M${a} ${b} L${c} ${d}`} stroke={C.map.minor} strokeWidth={8} />
      ))}
      {dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={C.map.labelDim} />)}
      {pools.map(([x, y, c], i) => <G key={i} x={x} y={y} r={90 + c * c * 150 * (i === 0 ? 1.15 : 0.8)} c={MODEL.glow} o={0.55 + c * 0.4} />)}
      {pools.map(([x, y], i) => <circle key={`p${i}`} cx={x} cy={y} r={11} fill={MODEL.core} />)}
      {/* What the dark-road report changed, in amber, at BCC's parking road. */}
      <G x={1050} y={455} r={80} c={LAMP.amber} o={0.95} />
      <circle cx={1050} cy={455} r={9} fill={LAMP.core} />
    </g>
  )
}

function Frame({ s, uid }: { s: Screen; uid: string }) {
  const T = TIME[s.time]
  const stops = skyBetween(s.from, s.time, 1)
  const high = s.motif === 'chief' || s.motif === 'ring' || s.motif === 'ring-nights' || s.motif === 'closing' || s.motif === 'compare'
  let body: ReactNode = null
  switch (s.motif) {
    case 'ring':
      body = <Ring cx={1060} cy={430} r={230} glow={0.32} />
      break
    case 'bcc':
      body = (
        <>
          <Bcc time={s.time} lamps={6} dead />
          <Person x={330} y={820} h={300} cloth="#2F8580" time={s.time} rimSide={1} phone />
          {([[1180, 300, AGENT.sanitation], [940, 250, AGENT.traffic], [430, 330, AGENT.women_safety]] as const).map(([x, y, c], i) => (
            <g key={i}>
              <G x={x} y={y} r={110} c={c} />
              <circle cx={x} cy={y} r={14} fill="#FFFFFF" />
            </g>
          ))}
        </>
      )
      break
    case 'chief':
      body = (
        <>
          <g transform="translate(0 260) scale(1 0.7)"><Bcc time={s.time} lamps={4} dead /></g>
          <G x={800} y={360} r={260} c={CHIEF} o={0.8} />
          <circle cx={800} cy={360} r={34} fill={CHIEF} />
          {(['sanitation', 'women_safety', 'traffic', 'streetlights', 'emergency', 'roads', 'water', 'event_ops'] as AgentId[]).map((a, i) => {
            const ang = Math.PI * (1.08 + (i / 7) * 0.84)
            const x = 800 + Math.cos(ang) * 420
            const y = 420 + Math.sin(ang) * 220
            const lit = i < 4
            return (
              <g key={a}>
                {lit && <G x={x} y={y} r={120} c={AGENT[a]} />}
                <circle cx={x} cy={y} r={22} fill={lit ? AGENT[a] : mixLab(AGENT[a], C.bg, 0.75)} />
              </g>
            )
          })}
        </>
      )
      break
    case 'vessels':
      body = (
        <>
          <Room />
          {/* the arch, the night city through it */}
          <path d="M1240 380 L1240 170 Q1240 110 1290 100 Q1330 50 1380 60 Q1420 20 1460 60 Q1510 50 1550 100 Q1600 110 1600 170 L1600 380 Z" fill={stopAt(TIME.late.sky, 0.7)} stroke={BRASS.base} strokeWidth={10} />
          {/* the report card, its red piece lifting */}
          <rect x={120} y={120} width={520} height={190} rx={10} fill={inLight('#FFF3E6', 'machine', 0.55)} opacity={0.5} />
          <G x={660} y={200} r={220} c={RED.mark} o={0.7} />
          <rect x={540} y={170} width={260} height={44} rx={10} fill={RED.mark} transform="rotate(-8 670 192)" />
          <Vessels beads={4} />
        </>
      )
      break
    case 'rows':
      body = (
        <>
          <Room lantern={0.5} />
          {[0, 1, 2].map((row) =>
            Array.from({ length: 18 }, (_, i) => {
              const amber = (row === 0 && [0, 1, 15].includes(i)) || (row === 1 && [0, 2, 15].includes(i)) || (row === 2 && [0, 1, 15, 16].includes(i))
              const x = 180 + i * 72 + Math.floor(i / 6) * 24
              const y = 300 + row * 110
              return (
                <g key={`${row}-${i}`}>
                  <G x={x} y={y} r={44} c={amber ? LAMP.amber : MODEL.glow} o={0.6} />
                  <circle cx={x} cy={y} r={16} fill={amber ? BEAD.amber[1] : BEAD.pale[1]} />
                </g>
              )
            }),
          )}
        </>
      )
      break
    case 'ingredients':
      body = (
        <>
          <Room lantern={0.4} />
          {[LAMP.glass, LAMP.amber, '#5EC4F2', C.kind.event, LAMP.glass, CHIEF].map((c, i) => (
            <g key={i}>
              <G x={230 + i * 228} y={300} r={130} c={c} o={0.75} />
              <rect x={190 + i * 228} y={260} width={80} height={80} rx={14} fill={mixLab(c, '#FFFFFF', 0.3)} opacity={0.9} />
            </g>
          ))}
          <rect x={200} y={470} width={1200} height={160} rx={8} fill="#120D24" stroke={alpha('#C9AEDC', 0.2)} strokeWidth={3} />
        </>
      )
      break
    case 'wall':
      body = (
        <>
          <Room windows={0.62} lantern={0} counter={false} />
          {[0, 1, 2].map((i) => <rect key={i} x={260} y={600 + i * 56} width={1080} height={40} rx={8} fill={LAMP.amber} opacity={0.95} />)}
          <G x={800} y={680} r={600} c={LAMP.amber} o={0.35} />
        </>
      )
      break
    case 'tree':
      body = (
        <>
          <Room windows={0.08} lantern={0} counter={false} />
          <rect x={-100} y={-100} width={1800} height={1100} fill={NIGHT_VEIL} />
          <Tree x={800} y={150} s={1} />
        </>
      )
      break
    case 'grove':
      body = (
        <>
          <rect x={-100} y={-100} width={1800} height={1100} fill="#0B0818" opacity={0.3} />
          {[[300, 260, 0.45], [560, 220, 0.55], [800, 180, 0.62], [1040, 220, 0.55], [1300, 260, 0.45]].map(([x, y, s], i) => <Tree key={i} x={x} y={y} s={s} o={0.6 + s * 0.4} />)}
          <ellipse cx={800} cy={800} rx={220} ry={40} fill={SHADOW} stroke={alpha(MODEL.glow, 0.6)} strokeWidth={4} />
        </>
      )
      break
    case 'lanterns': {
      const ids: AgentId[] = ['sanitation', 'women_safety', 'traffic', 'emergency', 'roads', 'water', 'streetlights', 'event_ops']
      body = (
        <>
          {ids.map((a, i) => <Lantern key={`d${a}`} x={150 + (i % 4) * 130} y={420 + Math.floor(i / 4) * 230} h={110} cap={AGENT[a]} />)}
          {ids.map((a, i) => <Lantern key={`t${a}`} x={970 + (i % 4) * 130} y={420 + Math.floor(i / 4) * 230} h={110} cap={AGENT[a]} />)}
          <Lantern x={800} y={760} h={150} />
        </>
      )
      break
    }
    case 'city':
      body = <City />
      break
    case 'bcc-calm':
      body = (
        <>
          <Bcc time={s.time} lamps={6} dead={false} crews={['sanitation', 'traffic', 'women_safety', 'streetlights']} />
          {[[560, 400], [860, 380], [1160, 400]].map(([x, y], i) => (
            <path key={i} d={`M${x - 30} ${y} L${x - 8} ${y + 24} L${x + 34} ${y - 26}`} stroke={LABEL.cream} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </>
      )
      break
    case 'ring-nights':
      body = <Ring cx={800} cy={450} r={250} glow={0.8} nights={90} />
      break
    case 'compare':
      body = (
        <>
          <rect x={-100} y={-100} width={900} height={1100} fill="#0B0818" opacity={0.45} />
          <G x={1200} y={500} r={520} c={MODEL.glow} o={0.45} />
          <Person x={400} y={720} h={220} cloth={mixLab(C.kind.event, C.bg, 0.5)} time={s.time} />
          {Array.from({ length: 19 }, (_, i) => (
            <Person key={i} x={950 + (i % 7) * 85 + (Math.floor(i / 7) % 2) * 40} y={560 + Math.floor(i / 7) * 100} h={110} cloth={C.kind.event} time="gold" rimSide={-1} />
          ))}
        </>
      )
      break
    case 'bcc-dawn':
      body = <Bcc time={s.time} lamps={6} dead={false} crews={['event_ops', 'event_ops', 'sanitation', 'streetlights', 'women_safety', 'traffic'] as AgentId[]} sun />
      break
    case 'closing':
      body = (
        <>
          <G x={800} y={900} r={700} c="#FFC27A" o={0.6} />
          <circle cx={800} cy={300} r={170} fill="none" stroke={alpha(LAMP.amber, 0.5)} strokeWidth={12} />
          <text x={800} y={660} textAnchor="middle" fontFamily={LABEL.font} fontWeight={900} fontSize={150} fill={LABEL.cream}>Indore Saathi</text>
        </>
      )
      break
  }
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', width: '100%', height: '100%' }} aria-label={s.title}>
      <defs>
        {glowDefs([LAMP.amber, LAMP.glass, LAMP.pool, LAMP.core, '#FFE7B8', '#FFD99A', '#FFC27A', '#5EC4F2', CHIEF, RED.mark, MODEL.glow, C.kind.event, ...Object.values(AGENT)])}
        <linearGradient id="cs-hall" x1="0" y1="0" x2="0" y2="1">
          {LAMP.hall.map((c, i) => <stop key={i} offset={i / 2} stopColor={c} />)}
        </linearGradient>
      </defs>
      <Sky stops={stops} x={-100} y={-100} w={1800} h={high ? 1100 : 700} />
      {!high && <rect x={-100} y={600} width={1800} height={400} fill={T.ground} />}
      {T.stars > 0 && <Stars n={Math.round(60 * T.stars)} />}
      {body}
      <Edge vx={0} vy={0} vw={1600} vh={900} k={s.at === 0 || s.at === 7 ? 1 : 0.35} />
      <title>{`${uid} ${s.title}`}</title>
    </svg>
  )
}
const NIGHT_VEIL = 'rgba(11, 8, 24, 0.55)'

function Stars({ n }: { n: number }) {
  const r = rng(11)
  return (
    <g>
      {Array.from({ length: n }, (_, i) => <circle key={i} cx={r() * 1600} cy={r() * 380} r={1.5 + r() * 2.5} fill="#FFF3E6" opacity={0.25 + r() * 0.5} />)}
    </g>
  )
}

/** One screen of the colour script, filling its box at 16:9. */
export function ScreenFrame({ screen }: { screen: Screen }) {
  return <Frame s={screen} uid={screen.id} />
}

/**
 * The strip: sixteen frames in the presenter's order, `cols` to a row, each with a ribbon under it (its horizon at the
 * step's start, then at its end) and its number and title. `w` is a tile's largest width in px: tiles shrink to fit
 * their box, so the strip is always `cols` to a row.
 */
export default function ColourScript({ cols = 8, w = 220, captions = true }: { cols?: number; w?: number; captions?: boolean }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, ${w}px))`, gap: 14, padding: 18, background: C.bg, fontFamily: LABEL.font }}>
      {COLOUR_SCRIPT.map((s, i) => {
        const a = stopAt(TIME[s.from].sky, 0.95)
        const b = stopAt(TIME[s.time].sky, 0.95)
        return (
          <figure key={s.id} style={{ margin: 0 }}>
            <div style={{ width: '100%', aspectRatio: '16 / 9', borderRadius: 4, overflow: 'hidden' }}>
              <ScreenFrame screen={s} />
            </div>
            <div style={{ height: 6, marginTop: 4, borderRadius: 3, background: `linear-gradient(90deg, ${a}, ${b})` }} />
            {captions && (
              <figcaption style={{ marginTop: 6, color: C.fg, fontSize: 13, fontWeight: 700, lineHeight: 1.25 }}>
                <span style={{ color: s.lead.color, fontVariantNumeric: 'tabular-nums' }}>{String(i).padStart(2, '0')}</span> {s.title}
              </figcaption>
            )}
          </figure>
        )
      })}
    </div>
  )
}
