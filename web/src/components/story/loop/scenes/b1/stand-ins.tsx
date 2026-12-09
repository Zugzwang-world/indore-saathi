// S1's blocking stand-in for SETS's BCC (the hall), so the timing and the camera can be judged before BccSet lands. It is
// replaced by SETS's set at the storyboard (T+170) and does not ship.
import { C } from '../../engine/kit'

const ink = '#0D0919'

export function Hall(p: { x: number; y: number; lit: number }) {
  const win: [number, number][] = []
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) win.push([p.x - 260 + c * 64, p.y - 190 + r * 52])
  return (
    <g>
      <ellipse cx={p.x} cy={p.y - 120} rx={420} ry={190} fill="#FFB86B" opacity={0.08 * p.lit} />
      <path d={`M${p.x - 320} ${p.y} V${p.y - 210} Q${p.x} ${p.y - 300} ${p.x + 320} ${p.y - 210} V${p.y} Z`} fill="#3A2E58" stroke={ink} strokeWidth={4} />
      {win.map(([x, y], i) => <rect key={i} x={x} y={y} width={36} height={30} rx={4} fill="#FFD48A" opacity={0.35 + 0.55 * p.lit} />)}
      <rect x={p.x - 70} y={p.y - 70} width={140} height={70} fill="#FFD48A" opacity={0.7 * p.lit} />
      <rect x={p.x - 150} y={p.y - 260} width={300} height={34} rx={6} fill={C.kind.event} opacity={0.85} />
    </g>
  )
}
