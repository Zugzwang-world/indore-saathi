// The closing page's three drawings (B14 LOOP), one above each step, drawn from the cast (loop/cast/) so they match the
// chapter: 2026, the chief and the summit's four agents at work (built and working); 2027, the next summit at BCC with the
// crews in place before the crowd (ready); 2036, a street of the city with every lamp lit (every ward, every night). Each
// returns an <svg> that fills its box; `life` (the life clock) gives the small life of a hold (breath, a lamp's flicker),
// `at` (ms from the press, 0 when the page shows built) is when it arrives.
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../shared/types'
import { Agent, Chief, Cone, POSE, StreetLamp, TrafficPolice, Volunteer } from './cast'
import { Glow, sway } from './kit'
import { RC } from './ring/palette'

export interface ArtProps { life: number; at: number; id: string }

const VB = '0 0 300 120'
const Svg = ({ children, id }: { children: ReactElement | ReactElement[]; id: string }) => (
  <svg className="lp-f-svg" id={id} viewBox={VB} preserveAspectRatio="xMinYMax meet">{children}</svg>
)
const GROUND = 116

/** 2026: built and working. The chief, and the four agents the summit's reports went to, lit. */
function Built({ life, id }: ArtProps) {
  const four: AgentId[] = ['sanitation', 'traffic', 'women_safety', 'streetlights']
  const b = sway(11, life, 0.25)
  return (
    <Svg id={id}>
      <g>
        <ellipse cx={120} cy={GROUND - 2} rx={118} ry={9} fill={RC.floor} opacity={0.7} />
        <Glow x={120} y={GROUND - 50} r={120} color={RC.violet} k={0.42 + 0.06 * b} />
        {four.map((a, i) => {
          const x = [38, 76, 164, 202][i]
          return <Agent key={a} id={a} x={x} y={GROUND - (i === 1 || i === 2 ? 4 : 0)} s={0.42} lit={0.85 + 0.15 * sway(i + 3, life, 0.3)} pose={{ look: x < 120 ? 0.7 : -0.7, armF: i % 2 ? 60 : 20 }} />
        })}
        <Chief x={120} y={GROUND} s={0.4} pose={{ glow: 0.8 + 0.15 * b, armF: 26, armB: 26 }} />
      </g>
    </Svg>
  )
}

/** 2027: ready for the next summit at BCC. A volunteer and the traffic police in place under a lit lamp, before the crowd. */
function Ready({ life, id }: ArtProps) {
  const f = 0.92 + 0.08 * sway(21, life, 1.4)
  return (
    <Svg id={id}>
      <g>
        <ellipse cx={130} cy={GROUND - 1} rx={130} ry={8} fill={RC.floor} opacity={0.7} />
        <Glow x={200} y={GROUND - 20} r={110} color={RC.amber} k={0.5 * f} />
        <StreetLamp x={200} y={GROUND} s={0.24} on={f} pool={false} />
        <Cone x={250} y={GROUND} s={0.42} />
        <Cone x={276} y={GROUND} s={0.36} />
        <Volunteer x={78} y={GROUND} s={0.42} pose={{ ...POSE.ready, breath: 0.5 + 0.5 * sway(4, life, 0.25) }} />
        <TrafficPolice x={138} y={GROUND} s={0.42} pose={{ ...POSE.ready, breath: 0.5 + 0.5 * sway(5, life, 0.25) }} flip />
      </g>
    </Svg>
  )
}

/** A row of the city's houses, and its lamps, every one lit. */
const HOUSES = [
  [6, 58, 46], [50, 44, 62], [96, 54, 40], [146, 40, 56], [188, 50, 36], [232, 44, 50], [270, 30, 40],
] as const

/** 2036: every ward, every night. A street of the city, every window and every lamp lit, as far as the eye goes. */
function Every({ life, id }: ArtProps) {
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
              return <rect key={j} x={cx} y={cy} width={7} height={9} rx={1.5} fill={RC.window} opacity={0.7 + 0.3 * sway(i * 9 + j, life, 0.2)} />
            })}
          </g>
        ))}
        {[24, 112, 200, 284].map((x, i) => (
          <g key={x}>
            <Glow x={x} y={GROUND - 64} r={60} color={RC.amber} k={0.55} />
            <StreetLamp x={x} y={GROUND} s={0.15} on={0.95 + 0.05 * sway(30 + i, life, 1.2)} pool={false} />
          </g>
        ))}
      </g>
    </Svg>
  )
}

export const ARTS: ((p: ArtProps) => ReactElement)[] = [Built, Ready, Every]
