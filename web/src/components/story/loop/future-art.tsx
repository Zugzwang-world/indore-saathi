// The closing page's three drawings (B14 LOOP), one above each step, drawn from the cast (loop/cast/) so they match the
// chapter: 2026, the chief and the summit's four agents at work (built and working); 2027, the next summit at BCC with the
// crews walking into place under a lamp that warms up, before the crowd (ready); 2036, a street of the city whose windows
// and lamps light one after another, as far as the eye goes (every ward, every night). Each returns an <svg> that fills its
// box. `u` is ms since the drawing arrived on the page (large when the page shows built): its arrival is a picture of u.
// `life` (the life clock) gives the small life of the hold: breath, a lamp's flicker. Nothing random: every seed is fixed.
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../shared/types'
import { Cone, POSE, StreetLamp, TrafficPolice, Volunteer, walk } from './cast'
import { Glow, phase, sway, warmUp } from './kit'
import { AgentFigure, ChiefFigure, blink } from './ring/council'
import { RC } from './ring/palette'

export interface ArtProps { life: number; u: number; id: string }

const VB = '0 0 300 120'
const Svg = ({ children, id }: { children: ReactElement | ReactElement[]; id: string }) => (
  <svg className="lp-f-svg" id={id} viewBox={VB} preserveAspectRatio="xMinYMax meet">{children}</svg>
)
const GROUND = 116

/** 2026: built and working. The chief, and the four agents the summit's reports went to, lighting one after another. */
function Built({ life, u, id }: ArtProps) {
  const four: AgentId[] = ['sanitation', 'traffic', 'women_safety', 'streetlights']
  const b = sway(11, life, 0.25)
  const chief = phase(u, 0, 700, 'out')
  return (
    <Svg id={id}>
      <g>
        <g transform={`translate(130 ${GROUND - 2}) scale(1 0.12)`}><Glow x={0} y={0} r={150} color={RC.floor} k={0.95} /></g>
        <Glow x={130} y={GROUND - 66} r={110} color={RC.chief} k={(0.34 + 0.06 * b) * chief} />
        {four.map((a, i) => {
          const x = [28, 74, 186, 232][i]
          const on = phase(u, 250 + i * 170 + (i === 3 ? 90 : 0), 520, 'out')
          // each agent lifts its arm as it lights, then lets it settle
          const arm = 14 + 56 * phase(u, 250 + i * 170, 380, 'back') - 30 * phase(u, 900 + i * 170, 700, 'inOut')
          const look = (x < 130 ? 0.7 : -0.7) * (0.8 + 0.2 * sway(i + 7, life, 0.2))
          return (
            <AgentFigure key={a} id={a} x={x} y={GROUND - (i === 1 || i === 2 ? 5 : 0)} s={0.42} look={look} lean={look * 3} arm={arm}
              lit={on * (0.85 + 0.15 * sway(i + 3, life, 0.3))} rimDx={x < 130 ? 3 : -3} rimDy={-2} eyes={blink(life, i + 2)} dark={0.55 * (1 - on)} />
          )
        })}
        <g opacity={0.35 + 0.65 * chief}><ChiefFigure x={130} y={GROUND} s={0.4} look={0.15 * b} breathe={b} eyes={blink(life, 0)} /></g>
      </g>
    </Svg>
  )
}

/** 2027: ready for the next summit at BCC. A volunteer and the traffic police walk into place under a lamp that warms up. */
function Ready({ life, u, id }: ArtProps) {
  const lamp = Math.min(1, warmUp(u, 150, 900, 7)) * (0.94 + 0.06 * sway(21, life, 1.4))
  const inV = phase(u, 300, 1100, 'out')
  const inP = phase(u, 520, 1100, 'out')
  const stride = (p: number) => (p < 1 ? walk((1 - p) * 9, 1 - p) : {})
  return (
    <Svg id={id}>
      <g>
        <ellipse cx={140} cy={GROUND - 1} rx={140} ry={8} fill={RC.floor} opacity={0.7} />
        <Glow x={204} y={GROUND - 22} r={120} color={RC.amber} k={0.55 * lamp} />
        <StreetLamp x={204} y={GROUND} s={0.24} on={lamp} pool={false} />
        <Cone x={254} y={GROUND} s={0.42} o={phase(u, 1300, 300, 'out')} />
        <Cone x={280} y={GROUND} s={0.36} o={phase(u, 1420, 300, 'out')} />
        <Volunteer x={84 - 40 * (1 - inV)} y={GROUND} s={0.42} o={phase(u, 300, 250)} pose={{ ...POSE.ready, ...stride(inV), breath: 0.5 + 0.5 * sway(4, life, 0.25) }} />
        <TrafficPolice x={146 + 40 * (1 - inP)} y={GROUND} s={0.42} o={phase(u, 520, 250)} pose={{ ...POSE.ready, ...stride(inP), breath: 0.5 + 0.5 * sway(5, life, 0.25) }} flip />
      </g>
    </Svg>
  )
}

/** A row of the city's houses: x, width, height. */
const HOUSES = [
  [6, 58, 46], [50, 44, 62], [96, 54, 40], [146, 40, 56], [188, 50, 36], [232, 44, 50], [270, 30, 40],
] as const
const LAMPS = [24, 112, 200, 284]

/** 2036: every ward, every night. A street of the city; its windows and lamps light in a wave, left to right. */
function Every({ life, u, id }: ArtProps) {
  const at = (x: number) => 150 + x * 4.2
  return (
    <Svg id={id}>
      <g>
        <ellipse cx={150} cy={GROUND - 1} rx={150} ry={7} fill={RC.floor} opacity={0.7} />
        {HOUSES.map(([x, w, h], i) => (
          <g key={i}>
            <rect x={x} y={GROUND - h} width={w} height={h} rx={3} fill={i % 2 ? RC.wall : RC.metalDark} />
            <path d={`M${x - 3} ${GROUND - h} L${x + w / 2} ${GROUND - h - 14} L${x + w + 3} ${GROUND - h} Z`} fill={RC.inkSoft} />
            {Array.from({ length: Math.floor(w / 14) * Math.floor(h / 18) }, (_, j) => {
              const cols = Math.floor(w / 14)
              const cx = x + 6 + (j % cols) * 14, cy = GROUND - h + 8 + Math.floor(j / cols) * 18
              const on = phase(u, at(cx) + ((j * 53) % 7) * 18, 240, 'out')
              return <rect key={j} x={cx} y={cy} width={7} height={9} rx={1.5} fill={RC.window} opacity={0.12 + on * (0.58 + 0.3 * sway(i * 9 + j, life, 0.2))} />
            })}
          </g>
        ))}
        {LAMPS.map((x, i) => {
          const on = Math.min(1, warmUp(u, at(x) + 60, 700, 30 + i)) * (0.95 + 0.05 * sway(30 + i, life, 1.2))
          return (
            <g key={x}>
              <Glow x={x} y={GROUND - 64} r={62} color={RC.amber} k={0.6 * on} />
              <StreetLamp x={x} y={GROUND} s={0.15} on={on} pool={false} />
            </g>
          )
        })}
      </g>
    </Svg>
  )
}

export const ARTS: ((p: ArtProps) => ReactElement)[] = [Built, Ready, Every]
