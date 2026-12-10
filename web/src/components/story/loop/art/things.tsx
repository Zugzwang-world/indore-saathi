// The machine's things are things (B14 ART, list 3; docs/loop2/ART.md, "The machine's things are things"). Beats 2 to
// 5 are the same world as the street: a bead is a glass or brass marble, a row is a wooden rail with its beads in it, a
// tree has a trunk and branches with thickness and a lit edge, a night is a lit window, a pool on the map is light on a
// drawn ground. Pure functions of their props: no time, no randomness.
import { useId } from 'react'
import { BRASS, GLASS, LAMP, NIGHT, SHADOW, STAGE, WOOD, mixLab, type StageId, type Tone } from './tokens'

const useUid = () => useId().replace(/:/g, '')

/** Paper: a report's slip, a ticket, a label tied on with string (never a pill). */
export const PAPER: Tone = { lit: '#FFF3E0', base: '#EADBC0', shade: '#9C8668' }
/** Bark: a tree's wood, a warm dark brown (not violet), so the lantern's light reads on its lit edge (round 4, 02:03). */
export const BARK: Tone = { lit: '#B08A6A', base: '#3A2A26', shade: '#18100E' }

/** What a marble is made of: glass lit from inside (amber = a report's, violet = the models', pale = the city's), dark glass (unlit), or brass. */
export type MarbleKind = 'amber' | 'violet' | 'pale' | 'dark' | 'brass'
const GLASS_OF: Record<Exclude<MarbleKind, 'brass'>, [string, string, string]> = {
  amber: ['#FFF6DC', '#FFB547', '#8A3E12'],
  violet: ['#F0E8FF', '#B89CFF', '#3E2A7A'],
  pale: ['#FFFFFF', '#E6DCFF', '#5A4A8A'],
  dark: ['#5A6A8A', '#2A3550', '#120E22'],
}

/**
 * A bead: a glass or brass marble with a body that darkens to its edge, a bright core low and away from the light (the
 * light refracts through it), a sharp highlight towards the light, and (at rest) a soft contact shadow. `k` is how lit
 * it is (0 an unlit marble, 1 full); a lit glass marble throws a small glow (`glow`). `light` is the key's angle in
 * degrees (200 = from the upper left).
 */
export function Marble({ x, y, r = 12, kind = 'amber', k = 1, rest = false, glow = true, light = 225 }: {
  x: number; y: number; r?: number; kind?: MarbleKind; k?: number; rest?: boolean; glow?: boolean; light?: number
}) {
  const id = useUid()
  const kk = Math.max(0, Math.min(1, k))
  const a = (light * Math.PI) / 180
  const lx = Math.cos(a), ly = Math.sin(a)
  const brass = kind === 'brass'
  const g = brass ? [BRASS.lit, BRASS.base, BRASS.shade] : GLASS_OF[kind]
  const lit = brass ? g : (kk >= 1 ? g : g.map((c, i) => mixLab(GLASS_OF.dark[i], c, kk)))
  return (
    <g>
      <defs>
        {/* Glass: the core sits low and away from the light; brass: lit on the light's side. */}
        <radialGradient id={`mb${id}`} cx={brass ? 0.5 + lx * 0.22 : 0.5 - lx * 0.12} cy={brass ? 0.5 + ly * 0.22 : 0.5 - ly * 0.14} r="0.62">
          <stop offset="0" stopColor={lit[0]} />
          <stop offset={brass ? 0.35 : 0.45} stopColor={lit[1]} />
          <stop offset="1" stopColor={lit[2]} />
        </radialGradient>
        {!brass && (
          <radialGradient id={`mg${id}`}>
            <stop offset="0" stopColor={lit[1]} stopOpacity={0.55 * kk} />
            <stop offset="1" stopColor={lit[1]} stopOpacity="0" />
          </radialGradient>
        )}
      </defs>
      {rest && <ellipse cx={x - lx * r * 0.25} cy={y + r * 0.92} rx={r * 0.95} ry={r * 0.26} fill={SHADOW} opacity={0.55} />}
      {!brass && glow && kk > 0 && <circle cx={x} cy={y} r={r * 2.6} fill={`url(#mg${id})`} />}
      <circle cx={x} cy={y} r={r} fill={`url(#mb${id})`} />
      {/* The refracted light: a thin bright crescent inside the far edge. */}
      {!brass && (
        <path
          d={`M${x - lx * r * 0.2 + ly * r * 0.62} ${y - ly * r * 0.2 - lx * r * 0.62} A${r * 0.72} ${r * 0.72} 0 0 ${lx < 0 ? 1 : 0} ${x - lx * r * 0.2 - ly * r * 0.62} ${y - ly * r * 0.2 + lx * r * 0.62}`}
          stroke={lit[0]} strokeWidth={r * 0.12} strokeLinecap="round" fill="none" opacity={0.45 * (0.3 + 0.7 * kk)}
          transform={`translate(${-lx * r * 0.18} ${-ly * r * 0.18})`}
        />
      )}
      {/* The highlight: towards the light, sharp, with a tiny second glint. */}
      <ellipse cx={x + lx * r * 0.42} cy={y + ly * r * 0.42} rx={r * 0.3} ry={r * 0.18} fill="#FFFFFF" opacity={brass ? 0.75 : 0.85}
        transform={`rotate(${light + 90} ${x + lx * r * 0.42} ${y + ly * r * 0.42})`} />
      <circle cx={x + lx * r * 0.15} cy={y + ly * r * 0.62} r={r * 0.07} fill="#FFFFFF" opacity={0.6} />
    </g>
  )
}

/**
 * A row: a wooden rail with a socket for each bead, the beads seated in it with their contact shadows. The rail's top is
 * lit, its face carries two grain lines, its underside is in shade. A label, if any, is a brass plate screwed to the
 * rail's left end (`plate`, e.g. "19:10"), never a pill. `beads` gives each socket's marble (null for an empty socket).
 */
export function Rail({ x, y, beads, pitch = 30, r = 11, plate, k = 1 }: {
  x: number; y: number; beads: (MarbleKind | null)[]; pitch?: number; r?: number; plate?: string; k?: number
}) {
  const id = useUid()
  const pw = plate ? r * 6.4 : 0
  const w = beads.length * pitch + r * 1.2 + pw
  const h = r * 1.8
  const top = y + r * 0.55
  return (
    <g>
      <defs>
        <linearGradient id={`rl${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={WOOD.lit} />
          <stop offset="0.18" stopColor={WOOD.base} />
          <stop offset="1" stopColor={mixLab(WOOD.base, WOOD.shade, 0.55)} />
        </linearGradient>
      </defs>
      {/* The rail's shadow on what it rests on, then the rail. */}
      <rect x={x + 4} y={top + h - 2} width={w} height={r * 0.5} rx={r * 0.25} fill={SHADOW} opacity={0.45} />
      <rect x={x} y={top} width={w} height={h} rx={r * 0.22} fill={`url(#rl${id})`} />
      <rect x={x} y={top} width={w} height={r * 0.16} rx={r * 0.08} fill={WOOD.lit} opacity={0.8} />
      <path d={`M${x + r * 0.6} ${top + h * 0.55} C${x + w * 0.3} ${top + h * 0.45} ${x + w * 0.6} ${top + h * 0.7} ${x + w - r * 0.6} ${top + h * 0.58}`} stroke={WOOD.shade} strokeWidth={1.2} fill="none" opacity={0.45} />
      <path d={`M${x + r * 0.8} ${top + h * 0.8} C${x + w * 0.35} ${top + h * 0.74} ${x + w * 0.7} ${top + h * 0.9} ${x + w - r * 0.8} ${top + h * 0.8}`} stroke={WOOD.shade} strokeWidth={1} fill="none" opacity={0.35} />
      {plate && (
        // A brass plate standing at the rail's end, the time engraved in it (dark on brass), lit along its top.
        <g>
          <rect x={x + r * 0.3} y={y - r * 1.5} width={pw - r * 0.5} height={top + h - (y - r * 1.5) - r * 0.2} rx={2.5} fill={BRASS.base} />
          <rect x={x + r * 0.3} y={y - r * 1.5} width={pw - r * 0.5} height={r * 0.3} rx={2} fill={BRASS.lit} opacity={0.8} />
          <rect x={x + r * 0.3 + (pw - r * 0.5) * 0.82} y={y - r * 1.5} width={(pw - r * 0.5) * 0.18} height={top + h - (y - r * 1.5) - r * 0.2} fill={BRASS.shade} opacity={0.45} />
          <circle cx={x + r * 0.75} cy={y - r * 1.0} r={1.8} fill={BRASS.shade} />
          <circle cx={x + pw - r * 0.65} cy={y - r * 1.0} r={1.8} fill={BRASS.shade} />
          <text x={x + r * 0.3 + (pw - r * 0.5) / 2} y={y + r * 0.75} textAnchor="middle" fontFamily="Nunito, system-ui, sans-serif" fontWeight={900} fontSize={Math.max(r * 1.55, 18)} fill={BRASS.shade}>{plate}</text>
        </g>
      )}
      {beads.map((b, i) => {
        const cx = x + pw + r * 0.6 + pitch * (i + 0.5)
        return (
          <g key={i}>
            <ellipse cx={cx} cy={top + r * 0.1} rx={r * 0.95} ry={r * 0.3} fill={WOOD.shade} />
            {b && <Marble x={cx} y={y} r={r} kind={b} k={k} rest glow={b !== 'dark' && b !== 'brass'} />}
          </g>
        )
      })}
    </g>
  )
}

/** A tapered limb along a quadratic curve from (x0,y0) through (cx,cy) to (x1,y1), w0 wide at its base and w1 at its tip: one closed path. */
export function limb(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w0: number, w1: number, n = 10): string {
  const L: string[] = [], R: string[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1
    const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1
    const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx)
    const dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy)
    const m = Math.hypot(dx, dy) || 1
    const w = (w0 + (w1 - w0) * t) / 2
    L.push(`${(px - (dy / m) * w).toFixed(1)} ${(py + (dx / m) * w).toFixed(1)}`)
    R.push(`${(px + (dy / m) * w).toFixed(1)} ${(py - (dx / m) * w).toFixed(1)}`)
  }
  return `M${L.join(' L')} L${R.reverse().join(' L')} Z`
}

/** One branch of a tree: a tapered limb in bark with a lit edge on the light's side (the machine's lantern, warm, by default; the models' violet only in the leaves). */
export function Branch({ d, lit = LAMP.warm, light = 200, w = 2.5 }: { d: string; lit?: string; light?: number; w?: number }) {
  const id = useUid()
  const a = (light * Math.PI) / 180
  const dx = -Math.cos(a) * w, dy = -Math.sin(a) * w
  return (
    <g>
      <defs><clipPath id={`br${id}`}><path d={d} /></clipPath></defs>
      <g clipPath={`url(#br${id})`}>
        <path d={d} fill={lit} />
        <path d={d} fill={BARK.base} transform={`translate(${dx.toFixed(2)} ${dy.toFixed(2)})`} />
      </g>
    </g>
  )
}

/**
 * A night: a lit window in a wall. A wooden frame, a sill lit from inside, four panes with mullions, the room's warm
 * light (k 0 a dark pane that still catches a reflection, 1 full), the light spilling onto the sill and the wall below.
 */
export function NightWindow({ x, y, w = 40, h = 54, k = 1, warm = LAMP.warm }: { x: number; y: number; w?: number; h?: number; k?: number; warm?: string }) {
  const id = useUid()
  const kk = Math.max(0, Math.min(1, k))
  const f = Math.max(2, w * 0.09)
  return (
    <g>
      <defs>
        <linearGradient id={`nw${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mixLab(GLASS.dark, GLASS.litIn, kk)} />
          <stop offset="1" stopColor={mixLab(GLASS.dark, warm, kk)} />
        </linearGradient>
        <radialGradient id={`ns${id}`} cx="0.5" cy="0">
          <stop offset="0" stopColor={warm} stopOpacity={0.45 * kk} />
          <stop offset="1" stopColor={warm} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* The light spilling down the wall under the sill. */}
      <ellipse cx={x + w / 2} cy={y + h + f} rx={w * 0.9} ry={h * 0.55} fill={`url(#ns${id})`} />
      <rect x={x - f} y={y - f} width={w + 2 * f} height={h + 2 * f} rx={1.5} fill={WOOD.shade} />
      <rect x={x} y={y} width={w} height={h} fill={`url(#nw${id})`} />
      {kk < 0.5 && <path d={`M${x + w * 0.15} ${y + h * 0.75} L${x + w * 0.55} ${y + h * 0.2}`} stroke={GLASS.reflect} strokeWidth={w * 0.06} opacity={0.35 * (1 - kk)} />}
      <rect x={x + w / 2 - f * 0.35} y={y} width={f * 0.7} height={h} fill={WOOD.shade} />
      <rect x={x} y={y + h * 0.45 - f * 0.35} width={w} height={f * 0.7} fill={WOOD.shade} />
      {/* The sill: lit on top by the room. */}
      <rect x={x - f * 1.6} y={y + h + f * 0.6} width={w + f * 3.2} height={f * 1.1} rx={1} fill={WOOD.base} />
      <rect x={x - f * 1.6} y={y + h + f * 0.6} width={w + f * 3.2} height={f * 0.35} fill={mixLab(WOOD.lit, warm, 0.5 * kk)} />
    </g>
  )
}

/**
 * A pool on the map: light falling on a drawn ground. The ground's blocks (roofs on a street grid) are drawn, and each
 * is lit by how near it is to the pool's heart: the light is on the ground, not a blob over it. Deterministic.
 */
export function GroundPool({ x, y, r = 120, color = LAMP.pool, core = LAMP.core, k = 1, cell = 26, ground = STAGE.city.block }: {
  x: number; y: number; r?: number; color?: string; core?: string; k?: number; cell?: number; ground?: string
}) {
  const id = useUid()
  const blocks: [number, number, number, number, number][] = []
  const R = r * 1.5
  for (let gx = -R; gx <= R; gx += cell) {
    for (let gy = -R * 0.6; gy <= R * 0.6; gy += cell * 0.75) {
      const h = Math.abs(Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453) % 1
      const d = Math.hypot(gx, gy / 0.6) / R
      if (d > 1) continue
      blocks.push([x + gx + h * 4, y + gy, cell * (0.55 + h * 0.3), cell * 0.75 * (0.5 + h * 0.3), Math.max(0, 1 - Math.hypot(gx, gy / 0.6) / r)])
    }
  }
  return (
    <g>
      <defs>
        <radialGradient id={`gp${id}`}>
          <stop offset="0" stopColor={core} stopOpacity={0.5 * k} />
          <stop offset="0.45" stopColor={color} stopOpacity={0.28 * k} />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      {blocks.map(([bx, by, bw, bh, l], i) => (
        <g key={i}>
          <rect x={bx} y={by} width={bw} height={bh} rx={1.5} fill={mixLab(ground, mixLab(color, core, l), Math.min(1, l * 1.1) * k)} />
          <rect x={bx} y={by + bh} width={bw} height={bh * 0.22} fill={NIGHT} opacity={0.6} />
        </g>
      ))}
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.6} fill={`url(#gp${id})`} />
    </g>
  )
}

/**
 * A night stage: the background a screen sits on, in one line. The stage's dark (`STAGE[stage]`) from its far value to
 * its ground, the floor, and the key light's fall from where it hangs (`at`, 0..1 of the box) onto the floor: a lit
 * place in a dark room, never a glow mass. Draw it first; draw the scene's things over it.
 */
export function NightStage({ stage = 'machine', light = LAMP.warm, at = [0.3, 0.12], x = 0, y = 0, w = 1600, h = 900, floor = 0.72, k = 1 }: {
  stage?: StageId; light?: string; at?: [number, number]; x?: number; y?: number; w?: number; h?: number; floor?: number; k?: number
}) {
  const id = useUid()
  const S = STAGE[stage] as { bg: string; far: string; floor?: string }
  const fy = y + h * floor
  const kx = x + w * at[0]
  const ky = y + h * at[1]
  return (
    <g>
      <defs>
        <linearGradient id={`st${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={S.far} />
          <stop offset="1" stopColor={S.bg} />
        </linearGradient>
        <linearGradient id={`sk${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light} stopOpacity={0.18 * k} />
          <stop offset="1" stopColor={light} stopOpacity={0.03 * k} />
        </linearGradient>
        <radialGradient id={`sf${id}`}>
          <stop offset="0" stopColor={light} stopOpacity={0.32 * k} />
          <stop offset="1" stopColor={light} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#st${id})`} />
      {S.floor && <rect x={x} y={fy} width={w} height={y + h - fy} fill={S.floor} />}
      {S.floor && <rect x={x} y={fy} width={w} height={3} fill={mixLab(S.floor, light, 0.4)} opacity={0.7} />}
      {/* The key's fall: a soft cone from where it hangs to the floor, and its pool on the floor. */}
      <path d={`M${kx - 24} ${ky} L${kx + 24} ${ky} L${kx + w * 0.15} ${fy} L${kx - w * 0.15} ${fy} Z`} fill={`url(#sk${id})`} />
      <ellipse cx={kx} cy={fy + 12} rx={w * 0.2} ry={h * 0.05} fill={`url(#sf${id})`} />
      <circle cx={kx} cy={ky} r={9} fill={LAMP.core} />
    </g>
  )
}
