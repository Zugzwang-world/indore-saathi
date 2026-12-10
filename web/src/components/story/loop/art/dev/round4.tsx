// B14 ART, chapter colour round 4 (02:03): a mock of the five drifting screens (4.1, 4.2, 4.3, 5.1, 6.1) in the colours
// proposed in docs/loop2/ART.md ("Chapter colour, round 4"), drawn from art/ only. Not the scenes: their colour and light.
import { Label, Sky } from '../parts'
import { BARK, Branch, GroundPool, Marble, NightStage, NightWindow, Rail, limb } from '../things'
import { BRASS, C, LABEL, LAMP, MODEL, MOON, SHADOW, STAGE, TIME, mixLab } from '../tokens'

const TREE: [number, number, number, number, number, number, number, number][] = [
  [0, 0, 4, -60, 2, -118, 34, 16],
  [2, -70, -30, -90, -68, -150, 16, 6],
  [3, -96, 40, -110, 70, -168, 15, 6],
  [2, -112, 0, -150, 8, -200, 13, 5],
  [-40, -116, -60, -150, -40, -190, 8, 4],
  [45, -132, 70, -150, 100, -140, 8, 4],
]
const LEAVES: [number, number][] = [[-68, -150], [-40, -190], [8, -200], [70, -168], [100, -140]]

function Tree({ x, y, s = 1, lit = LAMP.warm, far = 0, leaves = true, bg = STAGE.machine.bg }: { x: number; y: number; s?: number; lit?: string; far?: number; leaves?: boolean; bg?: string }) {
  const edge = mixLab(lit, bg, far * 0.85)
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1}>
      <ellipse cx={0} cy={3} rx={50} ry={9} fill={SHADOW} opacity={0.55 * (1 - far)} />
      <g style={{ filter: far > 0 ? undefined : undefined }}>
        {TREE.map(([x0, y0, cx, cy, x1, y1, w0, w1], i) => <Branch key={i} d={limb(x0, y0, cx, cy, x1, y1, w0, w1)} lit={edge} light={200} w={i === 0 ? 4 : 2.6} />)}
      </g>
      {far > 0 && TREE.map(([x0, y0, cx, cy, x1, y1, w0, w1], i) => <path key={`f${i}`} d={limb(x0, y0, cx, cy, x1, y1, w0, w1)} fill={bg} opacity={far * 0.7} />)}
      {leaves && LEAVES.map(([lx, ly], i) => <Marble key={i} x={lx} y={ly - 6} r={9} kind="violet" k={1 - far * 0.8} glow={far < 0.3} />)}
    </g>
  )
}

function Lantern({ x, y, s = 1, k = 1 }: { x: number; y: number; s?: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={70} rx={46} ry={8} fill={MODEL.glow} opacity={0.16 * k} />
      <circle cx={0} cy={0} r={42} fill={MODEL.glow} opacity={0.1 * k} />
      <rect x={-16} y={-24} width={32} height={46} rx={4} fill={mixLab(MODEL.dim, MODEL.core, 0.25 + 0.55 * k)} />
      <rect x={-16} y={-24} width={6} height={46} fill={MODEL.core} opacity={0.5 * k} />
      <rect x={-20} y={-32} width={40} height={9} rx={2} fill={BRASS.base} />
      <rect x={-20} y={-32} width={40} height={3} fill={BRASS.lit} />
      <rect x={-18} y={22} width={36} height={7} rx={2} fill={BRASS.shade} />
      <line x1={0} y1={-32} x2={0} y2={-60} stroke={BRASS.shade} strokeWidth={2} />
    </g>
  )
}

function Panel({ x, y, title, children }: { x: number; y: number; title: string; children: React.ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(0.36)`}>
      <clipPath id={`p${title.replace(/\W/g, '')}`}><rect width={1600} height={900} /></clipPath>
      <g clipPath={`url(#p${title.replace(/\W/g, '')})`}>{children}</g>
      <text x={0} y={970} fontFamily={LABEL.font} fontWeight={800} fontSize={56} fill={C.fg}>{title}</text>
    </g>
  )
}

export function Round4Sheet() {
  const P = [[40, 150], [640, 150], [1240, 150], [40, 560], [640, 560]]
  return (
    <svg viewBox="0 0 1840 1000" style={{ width: '100%', display: 'block', background: '#0D0919' }}>
      <text x={40} y={60} fontFamily={LABEL.font} fontWeight={800} fontSize={34} fill={C.fg}>Chapter colour, round 4: a mock</text>
      <text x={40} y={100} fontFamily={LABEL.font} fontWeight={700} fontSize={20} fill={C.muted}>Each screen: one stage value, one key light that is a thing, one warm accent, one rim. No violet glow mass.</text>

      <Panel x={P[0][0]} y={P[0][1]} title="4.1 One tree: the lantern">
        <NightStage stage="machine" light={LAMP.warm} at={[0.36, 0.06]} floor={0.8} />
        <Tree x={760} y={720} s={2.3} />
        <Rail x={120} y={700} beads={['amber', 'amber', 'amber', 'amber', null, null]} pitch={34} r={13} />
        <Label x={1080} y={380} text="Ten reports this week?" size={40} to={[930, 470]} />
      </Panel>

      <Panel x={P[1][0]} y={P[1][1]} title="4.2 The grove: lantern and moon">
        <NightStage stage="grove" light={LAMP.warm} at={[0.5, 0.04]} floor={0.74} />
        <rect x={1180} y={120} width={300} height={300} fill={mixLab(STAGE.grove.far, MOON, 0.12)} />
        {[0, 1, 2].map((row) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
          const far = 1 - row * 0.4
          return <Tree key={`${row}${i}`} x={180 + i * 210 + row * 60} y={640 + row * 70} s={0.9 + row * 0.25} far={Math.max(0, far - 0.2)} lit={row === 2 && i === 3 ? LAMP.warm : mixLab(MOON, LAMP.warm, row * 0.35)} bg={STAGE.grove.bg} leaves={row === 2} />
        }))}
        {Array.from({ length: 9 }, (_, i) => <Marble key={i} x={1320 + (i % 5) * 22 + (i > 4 ? 11 : 0)} y={840 - (i > 4 ? 18 : 0)} r={11} kind="amber" rest />)}
        <Label x={1300} y={780} text="Still wrong" size={40} />
      </Panel>

      <Panel x={P[2][0]} y={P[2][1]} title="4.3 Seventeen lanterns">
        <NightStage stage="machine" light={LAMP.warm} at={[0.08, 0.04]} floor={0.74} k={0.5} />
        {Array.from({ length: 17 }, (_, i) => {
          const row = i < 8 ? 0 : i < 16 ? 1 : 2
          const col = row === 2 ? 0 : i % 8
          const x = row === 2 ? 1450 : 260 + col * 140 + (row ? 40 : 0)
          const y = row === 0 ? 360 : row === 1 ? 560 : 440
          return <Lantern key={i} x={x} y={y} s={row === 1 ? 1.15 : 1} k={0.85} />
        })}
        <Rail x={70} y={760} beads={['amber']} pitch={34} r={13} plate="Tonight" />
      </Panel>

      <Panel x={P[3][0]} y={P[3][1]} title="5.1 The night city: warm pools">
        <rect width={1600} height={900} fill={STAGE.city.bg} />
        <GroundPool x={800} y={450} r={760} cell={34} k={0} ground={STAGE.city.block} />
        <path d="M-20 640 C300 600 500 700 800 640 S1300 560 1620 620" stroke={STAGE.city.river} strokeWidth={30} fill="none" />
        <path d="M100 300 L1500 640 M300 900 L1300 100" stroke={STAGE.city.road} strokeWidth={12} />
        {([[1000, 400, 180, 1], [700, 520, 120, 0.8], [560, 380, 100, 0.7], [1200, 640, 90, 0.6], [400, 620, 80, 0.55]] as const).map(([x, y, r, k], i) => (
          <GroundPool key={i} x={x} y={y} r={r} cell={22} k={k} ground={STAGE.city.block} />
        ))}
        <Label x={1060} y={250} text="BCC tonight" size={44} to={[1000, 380]} />
      </Panel>

      <Panel x={P[4][0]} y={P[4][1]} title="6.1 Blue hour: the nights as windows">
        <Sky time="firstLight" x={0} y={0} w={1600} h={760} />
        <path d="M0 700 L120 700 L120 660 L260 660 L260 690 L420 690 L420 640 L560 640 L560 680 L760 680 L760 650 L980 650 L980 690 L1200 690 L1200 660 L1400 660 L1400 700 L1600 700 L1600 900 L0 900 Z" fill={TIME.firstLight.far} />
        <rect x={0} y={760} width={1600} height={140} fill={TIME.firstLight.ground} />
        {Array.from({ length: 28 }, (_, i) => {
          const a = Math.PI * 2 * (i / 28) + Math.PI / 2
          const tonight = i === 0
          return <NightWindow key={i} x={800 + Math.cos(a) * 560 - 13} y={430 + Math.sin(a) * 250 - 17} w={26} h={34} k={tonight ? 1 : i % 3 === 0 ? 0.15 : 0.6} warm={tonight ? LAMP.amber : LAMP.warm} />
        })}
        <Label x={860} y={760} text="Tonight" size={40} tone="amber" />
      </Panel>

      <g transform="translate(1240 560)">
        <text x={0} y={30} fontFamily={LABEL.font} fontWeight={800} fontSize={22} fill={C.fg}>The parts (loop/art)</text>
        {['NightStage stage light at', 'nightStage(stage, key, accent)', 'litEdge(light, base)', 'STAGE.machine / grove / city', 'BARK (warm dark wood)', 'MOON, the cool rim', 'GroundPool (warm by default)', 'TIME.firstLight (blue hour)'].map((t, i) => (
          <text key={t} x={0} y={70 + i * 34} fontFamily="ui-monospace, Menlo, monospace" fontSize={19} fill={C.muted}>{t}</text>
        ))}
        <rect x={0} y={350} width={36} height={24} fill={STAGE.machine.bg} stroke={BARK.lit} strokeWidth={0.5} />
        <rect x={44} y={350} width={36} height={24} fill={STAGE.grove.bg} />
        <rect x={88} y={350} width={36} height={24} fill={STAGE.city.bg} />
        <rect x={132} y={350} width={36} height={24} fill={BARK.base} />
        <rect x={176} y={350} width={36} height={24} fill={LAMP.warm} />
        <rect x={220} y={350} width={36} height={24} fill={MOON} />
      </g>
    </svg>
  )
}
