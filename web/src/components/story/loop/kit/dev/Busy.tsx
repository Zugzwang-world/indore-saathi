// B14 KIT: a busy scene for the frame budget, heavier than any step should be: a still skyline of a few hundred blocks,
// 24 people each with their own pose and breath, 14 lamps with pools, cones and bloom, a few hundred motes, cards in
// flight, and a camera that never stops. `light`: 'bloom' (Lights, one blurred layer), 'glow' (Glow pools only) or 'none'.
import { memo } from 'react'
import { C, GROUND, type View } from '../../engine/kit'
import { seeded } from '../../engine/motion'
import { Camera, Glow, Layer, Lights, along, burst, pose, sway, type Shot } from '..'
import { Her, LATE, LAMP, POSES, Railing, SKY, Skyline } from '../demo'

const SHOTS: Shot[] = [
  { at: 0, x: 700, y: 450, zoom: 1 },
  { at: 3000, x: 900, y: 520, zoom: 1.35 },
  { at: 6000, x: 760, y: 420, zoom: 1.1 },
  { at: 9000, x: 820, y: 480, zoom: 1.25 },
]

const LAMPS = Array.from({ length: 14 }, (_, i) => ({ x: -200 + i * 150, seed: 40 + i }))
const PEOPLE = (() => {
  const r = seeded(7)
  return Array.from({ length: 24 }, (_, i) => ({ x: -260 + i * 90 + r() * 40, s: 0.55 + r() * 0.35, off: r() * 3000, seed: 100 + i }))
})()
const ARCS = Array.from({ length: 6 }, (_, i) => `M ${100 + i * 220} 700 C ${200 + i * 220} 300, ${400 + i * 200} 200, ${600 + i * 160} 180`)

const Windows = memo(function Windows() {
  const r = seeded(3)
  const out = []
  for (let i = 0; i < 260; i++) out.push(<rect key={i} x={-400 + r() * 2400} y={420 + r() * 180} width={8} height={12} fill={LAMP} opacity={0.2 + r() * 0.5} />)
  return <g>{out}</g>
})

export function Busy(p: { t: number; life: number; view: View; light: 'bloom' | 'glow' | 'none' }) {
  const { t, life } = p
  const tt = t % 9000
  const motes = LAMPS.flatMap((l) => burst(l.seed, life, { x: l.x - 40, y: 380, at: 0, every: 180, life: 4000, angle: -95, spread: 80, speed: 26, vary: 0.6, size: 2.2, area: 30 }).map((m) => ({ ...m, key: l.seed * 100000 + m.i })))
  const cards = ARCS.map((d, i) => along(d, ((tt / 4000 + i * 0.17) % 1)))
  return (
    <g>
      <defs>
        <linearGradient id="kb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKY.top} />
          <stop offset="0.45" stopColor={SKY.mid} />
          <stop offset="0.8" stopColor={SKY.low} />
          <stop offset="1" stopColor={SKY.ember} />
        </linearGradient>
        <linearGradient id="kd-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKY.low} stopOpacity="0" />
          <stop offset="1" stopColor={SKY.low} stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <Camera t={tt} view={p.view} shots={SHOTS}>
        <Layer depth={0.95} still>
          <rect x={-500} y={-400} width={2600} height={1100} fill="url(#kb-sky)" />
          <Skyline />
          <Windows />
        </Layer>
        <Layer depth={0.5}>
          <rect x={-600} y={GROUND} width={2800} height={500} fill="#241830" />
          {LAMPS.map((l) => {
            const k = 0.85 + 0.15 * sway(l.seed, life, 2)
            return (
              <g key={l.x}>
                {p.light !== 'none' && <Glow x={l.x - 40} y={GROUND} r={220} color={LAMP} k={0.5 * k} />}
                <rect x={l.x - 6} y={360} width={12} height={400} rx={5} fill="#1A1424" />
                <rect x={l.x - 58} y={350} width={40} height={20} rx={6} fill="#1A1424" />
                <rect x={l.x - 54} y={368} width={32} height={10} rx={4} fill={LAMP} opacity={k} />
                {p.light === 'glow' && <Glow x={l.x - 38} y={373} r={70} color={LAMP} k={0.8 * k} />}
              </g>
            )
          })}
          {PEOPLE.map((h) => (
            <Her key={h.seed} x={h.x} y={GROUND} s={h.s} pose={pose((tt + h.off) % 3600, POSES, LATE)} life={life + h.off} screen={sway(h.seed, life) > 0.3 ? 1 : 0} />
          ))}
          {cards.map((c, i) => (
            <g key={i} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`}>
              <rect x={-60} y={-30} width={120} height={60} rx={12} fill="#FFF3E6" />
              <rect x={-60} y={-30} width={8} height={60} rx={4} fill={C.accent} />
            </g>
          ))}
          {motes.map((m) => <circle key={m.key} cx={m.x} cy={m.y} r={m.r} fill={LAMP} opacity={m.a * 0.8} />)}
        </Layer>
        <Layer depth={0.04} still>
          <Railing />
        </Layer>
        {p.light === 'bloom' && (
          <Lights blur={12} strength={0.95}>
            <Layer depth={0.5}>
              {LAMPS.map((l) => <rect key={l.x} x={l.x - 58} y={362} width={44} height={20} rx={8} fill={LAMP} />)}
              {cards.map((c, i) => <rect key={i} x={c.x - 60} y={c.y - 30} width={120} height={60} rx={12} fill={C.accent} opacity={0.5} />)}
              {motes.map((m) => <circle key={m.key} cx={m.x} cy={m.y} r={m.r * 2.2} fill={LAMP} opacity={m.a} />)}
            </Layer>
          </Lights>
        )}
      </Camera>
    </g>
  )
}
