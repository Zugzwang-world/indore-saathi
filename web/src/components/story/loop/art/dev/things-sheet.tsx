// B14 ART list 3: the reference plate for "The machine's things are things" (docs/loop2/ART.md). Top row: the dot and
// line way the middle of the chapter draws today; bottom row: the same five things drawn as things, at the middle shot
// (with a 2.5x look at the bead). Dev only.
import { Label } from '../parts'
import { BARK, Branch, GroundPool, Marble, NightWindow, Rail, limb, type MarbleKind } from '../things'
import { C, LABEL, LAMP, MODEL, WOOD, alpha, mixLab } from '../tokens'

const F = LABEL.font
const COL = [170, 470, 790, 1110, 1420]

function Dot({ x, y, r = 8, c = LAMP.amber }: { x: number; y: number; r?: number; c?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.4} fill={c} opacity={0.18} />
      <circle cx={x} cy={y} r={r} fill={c} />
    </g>
  )
}

/** The tree's shape, shared by both rows: [x0, y0, cx, cy, x1, y1, w0, w1]. */
const TREE: [number, number, number, number, number, number, number, number][] = [
  [0, 0, 4, -60, 2, -118, 34, 16],
  [2, -70, -30, -90, -68, -150, 16, 6],
  [3, -96, 40, -110, 70, -168, 15, 6],
  [2, -112, 0, -150, 8, -200, 13, 5],
  [-40, -116, -60, -150, -40, -190, 8, 4],
  [45, -132, 70, -150, 100, -140, 8, 4],
]
const LEAVES: [number, number][] = [[-68, -150], [-40, -190], [8, -200], [70, -168], [100, -140], [-88, -128]]

export function ThingsSheet() {
  const ROW = [300, 690]
  const beads: (MarbleKind | null)[] = ['amber', 'amber', 'violet', 'violet', null, 'amber', 'dark', 'violet']
  return (
    <svg viewBox="0 0 1600 900" style={{ width: '100%', display: 'block' }}>
      <defs>
        <linearGradient id="ts-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E0A1A" />
          <stop offset="1" stopColor="#1A1228" />
        </linearGradient>
      </defs>
      <rect width={1600} height={900} fill="url(#ts-bg)" />
      {/* The counter the drawn things stand on: the machine's warm dark wood. */}
      <rect x={0} y={ROW[1] + 40} width={1600} height={170} fill={mixLab(WOOD.shade, '#140C1C', 0.4)} />
      <rect x={0} y={ROW[1] + 40} width={1600} height={4} fill={alpha(WOOD.lit, 0.35)} />
      <text x={40} y={70} fontFamily={F} fontWeight={800} fontSize={34} fill={C.fg}>The machine's things are things</text>
      <text x={40} y={110} fontFamily={F} fontWeight={700} fontSize={22} fill={C.muted}>Top: the dots and lines of today. Bottom: the same things drawn, at the middle shot.</text>
      <text x={40} y={ROW[0] - 130} fontFamily={F} fontWeight={800} fontSize={22} fill={C.haze}>Now</text>
      <text x={40} y={ROW[1] - 230} fontFamily={F} fontWeight={800} fontSize={22} fill={LAMP.amber}>Drawn</text>

      {/* 1. A bead. */}
      <Dot x={COL[0] - 40} y={ROW[0]} r={11} />
      <Dot x={COL[0] + 40} y={ROW[0]} r={28} />
      <Marble x={COL[0] - 50} y={ROW[1]} r={11} kind="amber" rest />
      <Marble x={COL[0] + 40} y={ROW[1] - 18} r={28} kind="amber" rest />

      {/* 2. A row with its time. */}
      <g>
        <rect x={COL[1] - 135} y={ROW[0] - 14} width={66} height={28} rx={14} fill={PILL} />
        <text x={COL[1] - 102} y={ROW[0] + 7} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={17} fill="#1A1228">19:10</text>
        {beads.map((b, i) => <Dot key={i} x={COL[1] - 50 + i * 26} y={ROW[0]} r={7} c={b === 'violet' ? MODEL.glow : b === 'amber' ? LAMP.amber : '#3A2F55'} />)}
      </g>
      <Rail x={COL[1] - 165} y={ROW[1] + 4} beads={beads} pitch={29} r={12} plate="19:10" />

      {/* 3. A tree's branch. */}
      <g transform={`translate(${COL[2]} ${ROW[0] + 90})`}>
        {TREE.map(([x0, y0, , , x1, y1], i) => <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={MODEL.glow} strokeWidth={1.2} opacity={0.7} />)}
        {TREE.map(([x0, y0], i) => <circle key={`n${i}`} cx={x0} cy={y0} r={4} fill={MODEL.glow} />)}
        {LEAVES.map(([x, y], i) => <Dot key={`l${i}`} x={x} y={y} r={6} c={i % 2 ? LAMP.amber : MODEL.glow} />)}
      </g>
      <g transform={`translate(${COL[2]} ${ROW[1] + 40})`}>
        <ellipse cx={0} cy={2} rx={46} ry={8} fill="#07040D" opacity={0.6} />
        {TREE.map(([x0, y0, cx, cy, x1, y1, w0, w1], i) => <Branch key={i} d={limb(x0, y0, cx, cy, x1, y1, w0, w1)} light={200} w={i === 0 ? 3.5 : 2.2} />)}
        {LEAVES.map(([x, y], i) => <Marble key={i} x={x} y={y - 6} r={9} kind="violet" />)}
      </g>

      {/* 4. A night. */}
      <g>
        <Dot x={COL[3] - 40} y={ROW[0]} r={9} c="#F58BD0" />
        <circle cx={COL[3] + 40} cy={ROW[0]} r={22} fill="none" stroke={MODEL.glow} strokeWidth={2} opacity={0.7} />
        <circle cx={COL[3] + 40} cy={ROW[0]} r={6} fill={LAMP.amber} />
      </g>
      <g>
        <rect x={COL[3] - 110} y={ROW[1] - 150} width={220} height={190} fill="#2A1E30" />
        <rect x={COL[3] - 110} y={ROW[1] - 150} width={220} height={4} fill={alpha(BARK.lit, 0.3)} />
        <NightWindow x={COL[3] - 80} y={ROW[1] - 110} w={44} h={58} k={1} />
        <NightWindow x={COL[3] + 30} y={ROW[1] - 110} w={44} h={58} k={0} />
      </g>

      {/* 5. A pool on the map. */}
      <g>
        {Array.from({ length: 90 }, (_, i) => {
          const h = Math.abs(Math.sin(i * 91.7) * 4371.3) % 1
          const g = Math.abs(Math.sin(i * 17.3) * 9113.1) % 1
          return <circle key={i} cx={COL[4] - 130 + h * 260} cy={ROW[0] - 80 + g * 160} r={2} fill="#6A5A88" opacity={0.7} />
        })}
        <ellipse cx={COL[4]} cy={ROW[0]} rx={80} ry={50} fill={MODEL.glow} opacity={0.35} />
        <ellipse cx={COL[4]} cy={ROW[0]} rx={24} ry={14} fill={MODEL.core} opacity={0.9} />
      </g>
      <g>
        <rect x={COL[4] - 150} y={ROW[1] - 150} width={300} height={190} fill="#2A2340" />
        <GroundPool x={COL[4]} y={ROW[1] - 55} r={95} cell={24} />
      </g>

      {[['A bead', 'Marble'], ['A row', 'Rail'], ['A tree', 'Branch, limb'], ['A night', 'NightWindow'], ['A pool on the map', 'GroundPool']].map(([t, p], i) => (
        <g key={t}>
          <Label x={COL[i]} y={ROW[1] + 110} text={t} size={30} anchor="middle" />
          <text x={COL[i]} y={ROW[1] + 150} textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize={18} fill={C.muted}>{p}</text>
        </g>
      ))}
    </svg>
  )
}

const PILL = '#E6DCFF'
