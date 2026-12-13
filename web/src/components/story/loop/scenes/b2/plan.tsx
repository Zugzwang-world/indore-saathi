// Beat 2's small plan of the Brilliant Convention Centre (B18 TABLES, R91 [F]: "That bin on the map"). Drawn top-down, north
// up, from the set's own ground plan (loop/sets/bcc.data.json: OSM's roads, buildings and the hall's outline, in metres from
// the centre's point; read only, never edited), with one pin at the food court. A picture of k (its fade) and pin (its drop).
import GEO from '../../sets/bcc.data.json'
import { STAGE, alpha, mixLab } from '../../art'
import { C } from '../../engine/kit'
import { FONT_UI, PT, WEIGHT } from '../../kit/plain'
import { mw } from './lay'

type P2 = [number, number]
const ROADS = GEO.roads as unknown as { k: string; w: number; p: P2[] }[]
const BUILDINGS = GEO.buildings as unknown as { p: P2[]; h: number }[]
const OUTLINE = GEO.outline as unknown as P2[]
const LABELS = GEO.labels as unknown as Record<string, P2>
const FOOD = LABELS['bcc-food-court'] ?? [0, 0]

/** Units a metre, and the plan's middle in metres (the food court a little right of the hall's middle). */
const S = 0.95
const GROUND = mixLab(STAGE.machine.bg, C.fg, 0.07)
const MID: P2 = [36, 14]

export function Plan({ x, y, w, h, k, pin, uid, label }: { x: number; y: number; w: number; h: number; k: number; pin: number; uid: string; label: string }) {
  if (k <= 0) return null
  const at = ([mx, my]: P2): P2 => [x + w / 2 + (mx - MID[0]) * S, y + h / 2 - (my - MID[1]) * S]
  const path = (p: P2[], close = false) => p.map((q, i) => `${i ? 'L' : 'M'}${at(q)[0].toFixed(1)} ${at(q)[1].toFixed(1)}`).join(' ') + (close ? ' Z' : '')
  const [px, py] = at(FOOD)
  // the pin drops 26 units onto its spot, then its foot's ring shows
  const drop = (1 - pin) * 26
  const lw = mw(label, PT.min)
  const lx = px + 22 + lw <= x + w - 10 ? px + 22 : px - 22 - lw
  return (
    <g opacity={k}>
      <defs>
        <clipPath id={`${uid}-plan`}><rect x={x} y={y} width={w} height={h} rx={16} /></clipPath>
      </defs>
      <g clipPath={`url(#${uid}-plan)`}>
        <rect x={x} y={y} width={w} height={h} fill={GROUND} />
        {BUILDINGS.map((b, i) => <path key={`b${i}`} d={path(b.p, true)} fill={alpha(C.fg, 0.05)} />)}
        {ROADS.map((r, i) => <path key={`r${i}`} d={path(r.p)} fill="none" stroke={alpha(C.fg, r.k === 'service' ? 0.14 : 0.24)} strokeWidth={Math.max(3, r.w * S * 0.7)} strokeLinecap="round" strokeLinejoin="round" />)}
        <path d={path(OUTLINE, true)} fill={alpha(C.fg, 0.2)} stroke={alpha(C.fg, 0.62)} strokeWidth={2.5} strokeLinejoin="round" />
      </g>
      <rect x={x} y={y} width={w} height={h} rx={16} fill="none" stroke={alpha(C.fg, 0.34)} strokeWidth={2} />
      {pin > 0 && (
        <g opacity={Math.min(1, pin * 2)}>
          <ellipse cx={px} cy={py} rx={12 * pin} ry={4 * pin} fill={alpha(C.accent, 0.45)} />
          <path transform={`translate(${px} ${py - drop})`} d="M0 0 C-7 -10 -13 -16 -13 -25 a13 13 0 0 1 26 0 C13 -16 7 -10 0 0 Z" fill={C.accent} stroke={C.accentInk} strokeWidth={2} />
          <circle cx={px} cy={py - drop - 25} r={4.6} fill={C.accentInk} />
          {/* its name, on a halo of the plan's own ground so the roads never cut it */}
          {label && <text x={lx} y={py - 14} fontFamily={FONT_UI} fontSize={PT.min} fontWeight={WEIGHT.head} fill={C.accent} stroke={GROUND} strokeWidth={9} strokeLinejoin="round" paintOrder="stroke" opacity={pin}>{label}</text>}
        </g>
      )}
    </g>
  )
}
