// B16 cleanup (lead, 11 Dec 2026): the two map pieces press 7 draws, moved here from round 3's beat 5 step 1
// (scenes/b5/forecast.tsx, retired with the 17-models era). The code is unchanged: CityNight, the dark city's blocks; BccOnMap,
// BCC's hall with Gate 2.
import { LAMP, MOON, STAGE, mixLab, nightStage } from '../../../art'
import { Glow } from '../../../kit'
import { cityPoint } from '../../../sets'

/** ART round 4 (02:03): 5.1 is a cool dark night city (STAGE.city), its light the forecast's warm pools, a faint MOON rim. */
const NIGHT_CITY = { ...STAGE.city, ...nightStage('city', LAMP.pool, LAMP.core) }

/** The city's ground: drawn blocks on the city's own tilted grid (cityPoint), one path per tone, a faint MOON edge on each
 * block's far side. Fixed geometry, built once; no speckle, no violet (it replaces the violet city set on this screen). */
function buildBlocks() {
  const tones = ['', '', '']
  const DU = 0.042, DV = 0.05
  for (let u = -1.1; u < 2.1; u += DU) {
    for (let v = -0.9; v < 2.0; v += DV) {
      const h = Math.abs(Math.sin(u * 127.1 + v * 311.7) * 43758.5453) % 1
      if (h < 0.16) continue
      const g = 0.006 + 0.004 * h
      const a = cityPoint(u + g, v + g), b = cityPoint(u + DU - g, v + g)
      const c = cityPoint(u + DU - g, v + DV - g), d = cityPoint(u + g, v + DV - g)
      const q = (P: { x: number; y: number }) => `${P.x.toFixed(1)} ${P.y.toFixed(1)}`
      tones[h < 0.55 ? 0 : 1] += `M${q(a)}L${q(b)}L${q(c)}L${q(d)}Z`
      tones[2] += `M${q(a)}L${q(b)}`
    }
  }
  return tones
}
const BLOCKS = buildBlocks()

export function CityNight() {
  return (
    <g>
      <rect x={-4000} y={-4000} width={10000} height={10000} fill={NIGHT_CITY.bg} />
      <path d={BLOCKS[0]} fill={mixLab(NIGHT_CITY.block, NIGHT_CITY.bg, 0.55)} />
      <path d={BLOCKS[1]} fill={mixLab(mixLab(NIGHT_CITY.block, NIGHT_CITY.road, 0.12), NIGHT_CITY.bg, 0.5)} />
      <path d={BLOCKS[2]} fill="none" stroke={NIGHT_CITY.rim} strokeWidth={0.6} opacity={0.07} />
    </g>
  )
}

/** BCC on the map: its long hall with lit glass and a roof that catches the light, large enough to be the landmark. */
export function BccOnMap({ x, y, z, lit = 1 }: { x: number; y: number; z: number; lit?: number }) {
  const k = 2.6 / z
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-62 8 L-40 -6 L46 -6 L64 8 Z" fill={STAGE.city.road} />
      <path d="M-40 -6 L-40 -22 Q3 -36 46 -22 L46 -6 Z" fill={mixLab(STAGE.city.road, MOON, 0.12)} />
      <path d="M-40 -22 Q3 -36 46 -22" stroke={LAMP.warm} strokeWidth={1.4} fill="none" opacity={0.4 + 0.5 * lit} />
      <path d="M-36 -9 L-36 -18 Q3 -29 42 -18 L42 -9 Z" fill="#FFE2B0" opacity={0.35 + 0.55 * lit} />
      {/* list 10: Gate 2 itself, as in beats 1 and 2: two stone pillars with a lamp each, the iron arch between */}
      <path d="M-30 -30 Q-18 -44 -9 -38 Q3 -52 15 -38 Q24 -44 36 -30" stroke="#2A1E18" strokeWidth={3.2} fill="none" />
      <path d="M-30 -30 Q-18 -44 -9 -38 Q3 -52 15 -38 Q24 -44 36 -30" stroke={LAMP.warm} strokeWidth={1.1} fill="none" opacity={0.35 + 0.4 * lit} />
      {[-30, 36].map((px) => (
        <g key={px}>
          <rect x={px - 6} y={-30} width={12} height={42} fill={mixLab('#B9A588', STAGE.city.road, 0.35)} />
          <rect x={px - 7.5} y={-31} width={15} height={4} fill={mixLab('#D8C6A6', STAGE.city.road, 0.3)} />
          <Glow x={px} y={-37} r={16} color={LAMP.warm} k={0.4 + 0.5 * lit} />
          <path d={`M${px - 3.5} -40 H${px + 3.5} L${px + 2.5} -33 H${px - 2.5} Z`} fill={LAMP.core} opacity={0.5 + 0.5 * lit} />
        </g>
      ))}
    </g>
  )
}
