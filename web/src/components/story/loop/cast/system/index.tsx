// The system's pieces (B14 contract, CAST-T): the chief and his agents, the signals and their buckets, the nights, the
// models as lanterns, the forecast's pools and evenings, the pin, the calendar page, the loop's stop marks. The chief
// and the agents stand (origin at their feet); the rest sit about their centre. Sizes at s 1 are given on each, in
// safe-area units (1600 x 900). Agents wear their own colour and icon (web/content/agents.json, read only). No clock.
import type { ReactNode } from 'react'
import type { AgentId } from '../../../../../../shared/types'
import AGENTS from '../../../../../../content/agents.json'
import type { BucketId } from '../../data'
import { summit } from '../../data'
import { bone, box, circ, clamp01, j, mix, PAL, reach, smooth01, tf, type At, type Pose } from '../things/base'

const ink = { stroke: PAL.ink, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const FONT = "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"

type AgentsFile = { chief: { icon: string; color: string }; agents: { id: AgentId; icon: string; color: string; name_en: string }[] }
const FILE = AGENTS as unknown as AgentsFile
export const CHIEF_ICON = FILE.chief.icon
export const CHIEF_COLOR = FILE.chief.color
export const AGENT_ICON = Object.fromEntries(FILE.agents.map((a) => [a.id, a.icon])) as Record<AgentId, string>
export const AGENT_COLOR = Object.fromEntries(FILE.agents.map((a) => [a.id, a.color])) as Record<AgentId, string>
export const AGENT_NAME = Object.fromEntries(FILE.agents.map((a) => [a.id, a.name_en])) as Record<AgentId, string>

/** An agents.json icon (a 16-unit line drawing) about its centre, `size` units across. */
export function Icon({ d, size, color, w = 1.5 }: { d: string; size: number; color: string; w?: number }) {
  const k = size / 16
  return <path d={d} transform={`translate(${(-8 * k).toFixed(2)} ${(-8 * k).toFixed(2)}) scale(${k.toFixed(3)})`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
}

// ------------------------------------------------------------------ the chief and the agents

/**
 * The chief, 260 tall, feet at the origin, facing the viewer: a lantern-headed keeper in a long coat, the chief's hub
 * glowing in its face. Pose: look (-1..1 the face turns), read 0..1 (both hands lift a card to the face), armF/armB
 * (degrees, each arm outward from hanging), glow 0..1. holding: drawn at the front (right) hand.
 */
export function Chief({ x, y, s = 1, o, pose, holding }: At & { pose?: Pose; holding?: ReactNode }) {
  const look = j(pose, 'look')
  const read = clamp01(j(pose, 'read'))
  const glow = clamp01(j(pose, 'glow', 0.6))
  // each arm: out from hanging by its angle; `read` reaches both hands in front of the chest, holding up what he reads
  const arm = (side: 1 | -1, a: number) => {
    const sx = side * 40, sy = -176
    const r = (a * Math.PI) / 180
    const free: [number, number] = [sx + side * Math.sin(r) * 76, sy + Math.cos(r) * 76]
    const k = smooth01(read)
    const tx = mix(free[0], side * 26, k), ty = mix(free[1], -170, k)
    const [a1, rel] = reach(side * sx, sy, side * tx, ty, 42, 38, 1)
    const m = bone(side * sx, sy, a1, 42), e = bone(m[0], m[1], a1 + rel, 38)
    const d = `M${sx} ${sy} L${(side * m[0]).toFixed(1)} ${m[1].toFixed(1)} L${(side * e[0]).toFixed(1)} ${e[1].toFixed(1)}`
    return { d, hx: side * e[0], hy: e[1] }
  }
  const F = arm(1, j(pose, 'armF', 12))
  const B = arm(-1, j(pose, 'armB', 12))
  const C = CHIEF_COLOR
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <ellipse rx={70} ry={10} fill={PAL.shadow} />
      <circle cx={0} cy={-214} r={90} fill={C} opacity={0.18 * glow} />
      <path d="M-48 0 Q-56 -110 -40 -186 Q0 -200 40 -186 Q56 -110 48 0 Z" fill="#2C2448" {...ink} />
      <path d="M-10 -190 L0 -60 L10 -190 Z" fill={C} opacity={0.5} />
      {[B, F].map((a, i) => (
        <g key={i}>
          <path d={a.d} stroke={PAL.ink} strokeWidth={22} strokeLinecap="round" />
          <path d={a.d} stroke="#3A3060" strokeWidth={16} strokeLinecap="round" />
          <circle cx={a.hx} cy={a.hy} r={10} fill="#E8D8C0" {...ink} strokeWidth={2.5} />
        </g>
      ))}
      <g transform={`translate(${(look * 10).toFixed(1)} 0)`}>
        <path d="M-36 -196 L-30 -250 H30 L36 -196 Z" fill="#3A3060" {...ink} />
        <circle cx={0} cy={-226} r={30} fill={C} opacity={0.25 + 0.6 * glow} />
        <g transform="translate(0 -226)"><Icon d={CHIEF_ICON} size={46} color={PAL.paper} w={1.4} /></g>
        <path d="M-42 -250 L0 -276 L42 -250 Z" fill="#2C2448" {...ink} />
      </g>
      {holding && <g transform={`translate(${mix(F.hx, (F.hx + B.hx) / 2, smooth01(read)).toFixed(1)} ${mix(F.hy, (F.hy + B.hy) / 2 - 24, smooth01(read)).toFixed(1)})`}>{holding}</g>}
    </g>
  )
}

/**
 * An agent, 150 tall, feet at the origin: a small lantern-bodied helper in its own colour, its icon in its face. lit 0..1
 * from waiting (dim, the icon pale) to at work (its colour, glowing). Pose: armF (degrees out from hanging; 100 holds a
 * card up), look (-1..1). holding: drawn at its front hand.
 */
export function Agent({ x, y, s = 1, o, id, lit = 0, pose, holding }: At & { id: AgentId; lit?: number; pose?: Pose; holding?: ReactNode }) {
  const l = clamp01(lit)
  const col = AGENT_COLOR[id] ?? PAL.violet
  const a = (j(pose, 'armF', 14) * Math.PI) / 180
  const hx = 30 + Math.sin(a) * 46, hy = -96 + Math.cos(a) * 46
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <ellipse rx={44} ry={7} fill={PAL.shadow} />
      {l > 0 && <circle cx={0} cy={-100} r={80} fill={col} opacity={0.22 * l} />}
      <path d="M-34 0 Q-40 -70 -28 -104 Q0 -114 28 -104 Q40 -70 34 0 Z" fill={l > 0.5 ? col : '#3A3054'} fillOpacity={0.35 + 0.65 * l} {...ink} />
      <path d={`M30 -96 L${hx.toFixed(1)} ${hy.toFixed(1)}`} stroke={PAL.ink} strokeWidth={14} strokeLinecap="round" />
      <path d={`M30 -96 L${hx.toFixed(1)} ${hy.toFixed(1)}`} stroke="#3A3054" strokeWidth={9} strokeLinecap="round" />
      <g transform={`translate(${(j(pose, 'look') * 6).toFixed(1)} 0)`}>
        <circle cx={0} cy={-122} r={30} fill="#221A38" {...ink} />
        <circle cx={0} cy={-122} r={23} fill={col} opacity={0.12 + 0.5 * l} />
        <g transform="translate(0 -122)"><Icon d={AGENT_ICON[id] ?? ''} size={30} color={l > 0.5 ? PAL.paper : '#9A8AAE'} w={1.6} /></g>
      </g>
      <circle cx={hx} cy={hy} r={7} fill="#E8D8C0" {...ink} strokeWidth={2} />
      {holding && <g transform={`translate(${hx.toFixed(1)} ${hy.toFixed(1)})`}>{holding}</g>}
    </g>
  )
}

// ------------------------------------------------------------------ signals

/** Each bucket's shape: told apart by outline and mark, never by colour alone. */
export const BUCKET_SHAPE: Record<BucketId, string> = {
  recent: box(-16, -16, 32, 32, 7),
  time: circ(0, 0, 17),
  calendar: 'M-16 -12 H16 V16 H-16 Z M-10 -18 V-10 M10 -18 V-10',
  weather: 'M0 -19 C10 -6 15 2 15 7 A15 15 0 0 1 -15 7 C-15 2 -10 -6 0 -19 Z',
  now: 'M0 -18 L17 -6 L11 14 H-11 L-17 -6 Z',
}
const BUCKET_MARK: Record<BucketId, string> = {
  recent: 'M-8 -5 H8 M-8 1 H8 M-8 7 H3',
  time: 'M0 -9 V0 L6 4',
  calendar: 'M-9 -3 H9 M-6 4 H-2 M2 4 H6 M-6 10 H-2',
  weather: 'M-6 6 Q0 12 6 6',
  now: 'M-10 2 H-4 L-1 -6 L3 9 L6 2 H10',
}

/** A signal: one bead of light, 40 across, about its centre, in its bucket's shape. changed 0..1 turns it amber (this
 * report moved it); label: a figure the beat writes (fig()), set to its right. */
export function Token({ x, y, s = 1, o, bucket, changed = 0, label }: At & { bucket: BucketId; changed?: number; label?: string }) {
  const c = clamp01(changed)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      {c > 0 && <circle r={34} fill={PAL.amber} opacity={0.3 * c} />}
      <path d={BUCKET_SHAPE[bucket]} fill={c > 0.5 ? PAL.amber : '#D9CCE8'} {...ink} strokeWidth={2.5} />
      <path d={BUCKET_MARK[bucket]} fill="none" stroke={PAL.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      {label && <text x={28} y={10} fontFamily={FONT} fontWeight={800} fontSize={28} fill={c > 0.5 ? PAL.amber : PAL.paper}>{label}</text>}
    </g>
  )
}

/** Where a token sits inside a bucket: slot i of the bucket's rows of three, from the bottom (bucket units). */
export function bucketSlot(i: number): { x: number; y: number } {
  const row = Math.floor(i / 3), col = i % 3
  return { x: (col - 1) * 46, y: -40 - row * 44 }
}

/** The mouth of a bucket, where tokens drop in (bucket units). */
export const BUCKET_MOUTH = { x: 0, y: -190 }

/**
 * A bucket, 180 x 190, feet at the origin: a glass vessel in its bucket's outline with the bucket's mark on its front.
 * n tokens rest inside (rows of three); the first `changed` of them are amber. lit 0..1 warms the glass.
 */
export function Bucket({ x, y, s = 1, o, id, n = 0, changed = 0, lit = 0 }: At & { id: BucketId; n?: number; changed?: number; lit?: number }) {
  const l = clamp01(lit)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <ellipse rx={100} ry={10} fill={PAL.shadow} />
      <path d="M-86 -190 L-74 -8 Q-72 0 -62 0 H62 Q72 0 74 -8 L86 -190 Z" fill="#3A3054" fillOpacity={0.55 + 0.2 * l} {...ink} />
      {Array.from({ length: n }, (_, i) => {
        const p = bucketSlot(i)
        return <Token key={i} x={p.x} y={p.y} bucket={id} changed={i < changed ? 1 : 0} />
      })}
      <path d="M-92 -196 H92" stroke={PAL.ink} strokeWidth={10} strokeLinecap="round" />
      <path d="M-90 -196 H90" stroke="#9A8AAE" strokeWidth={5} strokeLinecap="round" />
      <g transform="translate(0 -232) scale(1.6)">
        <path d={BUCKET_SHAPE[id]} fill="#221A38" stroke="#D9CCE8" strokeWidth={2} />
        <path d={BUCKET_MARK[id]} fill="none" stroke="#D9CCE8" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  )
}

// ------------------------------------------------------------------ the history

export type NightKind = 'plain' | 'event' | 'large' | 'festival' | 'rain' | 'tonight'

/** One night, 36 x 36 about its centre: a small dark window that lights. kind marks it (an event's star, a festival's
 * diya, rain's streaks, tonight's amber); lit 0..1. */
export function NightTile({ x, y, s = 1, o, kind = 'plain', lit = 1 }: At & { kind?: NightKind; lit?: number }) {
  const l = clamp01(lit)
  const fill = kind === 'tonight' ? PAL.amber : kind === 'event' || kind === 'large' ? AGENT_COLOR.event_ops : kind === 'festival' ? '#F2C230' : kind === 'rain' ? AGENT_COLOR.water : '#8E7AB0'
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <rect x={-18} y={-18} width={36} height={36} rx={6} fill="#1A1430" />
      <rect x={-15} y={-15} width={30} height={30} rx={4} fill={fill} opacity={0.15 + 0.85 * l} />
      {kind === 'large' && <path d="M0 -10 L3 -3 L10 -3 L4 2 L6 9 L0 5 L-6 9 L-4 2 L-10 -3 L-3 -3 Z" fill={PAL.paper} />}
      {kind === 'rain' && <path d="M-6 -8 L-9 2 M1 -8 L-2 2 M8 -8 L5 2" stroke={PAL.paper} strokeWidth={2.4} strokeLinecap="round" />}
    </g>
  )
}

/** One row of the history sheet, 780 x 30 about its centre: 18 cells in the five buckets' groups (6, 3, 3, 3, 3), then
 * the night's count. shown: how many cells are filled (fractional for the next); changed: the cells in amber. */
export function RowStrip({ x, y, s = 1, o, shown = 18, changed = [], count }: At & { shown?: number; changed?: number[]; count?: number }) {
  const groups = [6, 3, 3, 3, 3]
  const cells: { cx: number; b: number }[] = []
  let cx = -390 + 20
  groups.forEach((n, b) => {
    for (let i = 0; i < n; i++) {
      cells.push({ cx, b })
      cx += 36
    }
    cx += 16
  })
  const ids: BucketId[] = ['recent', 'time', 'calendar', 'weather', 'now']
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <rect x={-394} y={-17} width={788} height={34} rx={8} fill="#1E1834" />
      {cells.map((c, i) => {
        const p = clamp01(shown - i)
        if (p <= 0) return null
        const ch = changed.includes(i)
        return <rect key={i} x={c.cx - 14} y={-11} width={28} height={22} rx={cellR(ids[c.b])} fill={ch ? PAL.amber : '#B8A8D0'} opacity={p * (ch ? 1 : 0.75)} />
      })}
      {count !== undefined && (
        <g transform="translate(366 0)">
          <rect x={-16} y={-11} width={32} height={22} rx={11} fill={count > 0 ? PAL.amber : '#4A3D66'} opacity={0.4 + 0.12 * Math.min(5, count)} />
        </g>
      )}
    </g>
  )
}
const cellR = (id: BucketId) => (id === 'time' ? 11 : id === 'recent' ? 5 : 3)

// ------------------------------------------------------------------ the models

/**
 * A model as a lantern, 76 x 120 about its centre, hanging from its hook: demand ("How many reports tonight?") a round
 * lantern with its agent's icon; ttf ("How long to fix?") the icon in a ring of clock ticks; doubt ("Is this report
 * real?") an eye. Violet frame, warm inside. lit 0..1; k 0..1 the lantern forming (scale and fade).
 */
export function Lantern({ x, y, s = 1, o, kind, agent, lit = 1, k = 1 }: At & { kind: 'demand' | 'ttf' | 'doubt'; agent?: AgentId; lit?: number; k?: number }) {
  const p = clamp01(k)
  if (p <= 0) return null
  const l = clamp01(lit)
  const col = agent ? AGENT_COLOR[agent] : PAL.violet
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2
    return `M${(Math.sin(a) * 22).toFixed(1)} ${(-Math.cos(a) * 22).toFixed(1)}L${(Math.sin(a) * 27).toFixed(1)} ${(-Math.cos(a) * 27).toFixed(1)}`
  }).join('')
  return (
    <g transform={tf(x, y, s * mix(0.6, 1, p))} opacity={(o ?? 1) * p}>
      {l > 0 && <circle r={70} fill={col} opacity={0.2 * l} />}
      <path d="M0 -60 V-44" stroke={PAL.violet} strokeWidth={3} />
      <path d="M-18 -44 H18 L14 -36 H-14 Z" fill={PAL.violet} {...ink} strokeWidth={2} />
      {kind === 'demand' && <ellipse rx={34} ry={38} fill="#2A2048" {...ink} />}
      {kind === 'ttf' && <path d={box(-32, -36, 64, 72, 16)} fill="#2A2048" {...ink} />}
      {kind === 'doubt' && <path d="M0 -38 L34 0 L0 38 L-34 0 Z" fill="#2A2048" {...ink} />}
      <circle r={24} fill={col} opacity={0.2 + 0.7 * l} />
      {kind === 'ttf' && <path d={ticks} stroke={PAL.paper} strokeWidth={2.2} strokeLinecap="round" />}
      {agent && kind !== 'doubt' && <Icon d={AGENT_ICON[agent]} size={kind === 'ttf' ? 24 : 30} color={PAL.paper} w={1.6} />}
      {kind === 'doubt' && <g><ellipse rx={16} ry={10} fill={PAL.paper} /><circle r={6} fill={PAL.ink} /></g>}
      <path d="M-14 36 H14 L18 44 H-18 Z" fill={PAL.violet} {...ink} strokeWidth={2} />
    </g>
  )
}

// ------------------------------------------------------------------ the forecast

/** Light falling on the map where a report is likely, about its centre. Its area is in proportion to `chance` (radius
 * 140 at a chance of 1); k 0..1 grows it from nothing; tilt 0..1 lays it on the ground (an ellipse). */
export function Pool({ x, y, s = 1, o, chance, k = 1, tilt = 0, color = PAL.amber }: At & { chance: number; k?: number; tilt?: number; color?: string }) {
  const r = 140 * Math.sqrt(clamp01(chance)) * clamp01(k)
  if (r <= 0) return null
  const ry = r * (1 - 0.6 * clamp01(tilt))
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <ellipse rx={r * 1.4} ry={ry * 1.4} fill={color} opacity={0.12} />
      <ellipse rx={r} ry={ry} fill={color} opacity={0.28} />
      <ellipse rx={r * 0.45} ry={ry * 0.45} fill={color} opacity={0.4} />
    </g>
  )
}

/** A chance as a count: ten small evenings (a window under a roof, 26 x 34 each) about the row's centre, `lit` of them
 * warm (fractional: the next one warming). rows 1 or 2. */
export function TenEvenings({ x, y, s = 1, o, lit, rows = 1, color = PAL.amber }: At & { lit: number; rows?: 1 | 2; color?: string }) {
  const per = rows === 2 ? 5 : 10
  const w = 34, h = 44
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      {Array.from({ length: 10 }, (_, i) => {
        const cx = ((i % per) - (per - 1) / 2) * w
        const cy = rows === 2 ? (Math.floor(i / per) - 0.5) * h : 0
        const l = clamp01(lit - i)
        return (
          <g key={i} transform={`translate(${cx} ${cy})`}>
            <path d="M-13 -6 L0 -18 L13 -6 V16 H-13 Z" fill="#2A2142" {...ink} strokeWidth={2} />
            <rect x={-7} y={-3} width={14} height={13} rx={2} fill={l > 0 ? color : '#3E3358'} opacity={l > 0 ? 0.3 + 0.7 * l : 1} />
          </g>
        )
      })}
    </g>
  )
}

/** A report's pin on the map, 48 x 66, its tip at the origin: in its colour while open; closed 0..1 turns it green and
 * draws its tick. */
export function Pin({ x, y, s = 1, o, closed = 0, color = PAL.amber }: At & { closed?: number; color?: string }) {
  const d = 'M0 0 C-12 -18 -24 -30 -24 -44 A24 24 0 1 1 24 -44 C24 -30 12 -18 0 0 Z'
  const c = clamp01(closed)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <ellipse rx={14} ry={4} fill={PAL.shadow} />
      <path d={d} fill={color} {...ink} />
      {c > 0 && <path d={d} fill={CHIEF_COLOR} opacity={c} />}
      <circle cy={-44} r={9} fill={PAL.ink} opacity={1 - c} />
      {c > 0 && <path d="M-11 -44 L-3 -35 L12 -53" fill="none" stroke={PAL.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - c} />}
    </g>
  )
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** A page of the city's calendar, 160 x 180 about its centre: the month on its band, the day large, the weekday under
 * it. Defaults to the summit's evening (loop.figs.json). mark 0..1 rings the day (the summit). */
export function CalendarPage({ x, y, s = 1, o, r = 0, day, month, weekday, mark = 0 }: At & { r?: number; day?: string; month?: string; weekday?: string; mark?: number }) {
  const date = summit.evening.date
  const dd = day ?? (date ? String(Number(date.slice(8, 10))) : '')
  const mm = month ?? (date ? MONTHS[Number(date.slice(5, 7)) - 1] : '')
  const wd = weekday ?? summit.evening.weekday
  const m = clamp01(mark)
  return (
    <g transform={tf(x, y, s, r)} opacity={o}>
      <rect x={-80} y={-90} width={160} height={180} rx={12} fill={PAL.paper} {...ink} />
      <path d="M-80 -48 V-78 Q-80 -90 -68 -90 H68 Q80 -90 80 -78 V-48 Z" fill="#D35F8D" {...ink} />
      {[-44, 44].map((rx) => <rect key={rx} x={rx - 5} y={-102} width={10} height={24} rx={5} fill={PAL.metalDark} />)}
      {mm && <text x={0} y={-58} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill={PAL.paper}>{mm}</text>}
      {m > 0 && <circle cx={0} cy={10} r={44} fill="none" stroke={AGENT_COLOR.event_ops} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - m} transform="rotate(-90 0 10)" />}
      {dd && <text x={0} y={34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={68} fill={PAL.paperInk}>{dd}</text>}
      {wd && <text x={0} y={74} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill={PAL.paperInk}>{wd}</text>}
    </g>
  )
}

// ------------------------------------------------------------------ the loop's stops

/** The five stops' marks (Report, Signals, History, Models, Forecast), 48 across, about their centre: a phone with a
 * rising spark; beads into a bucket; a wall of lit nights; a tree; light on the map. */
const STOP_MARK = [
  'M-9 -6 H9 V20 H-9 Z M0 -12 V-22',
  'M-16 4 L-12 20 H12 L16 4 Z M-8 -14 V-8 M0 -20 V-12 M8 -14 V-8',
  'M-20 -16 H20 V18 H-20 Z M-20 -4 H20 M-20 8 H20 M-7 -16 V18 M7 -16 V18',
  'M0 20 V2 M0 2 L-12 -8 M0 2 L12 -8 M0 -4 V-16 M-12 -8 L-16 -18 M12 -8 L16 -18',
  'M-20 14 L-6 6 L6 12 L20 4 M0 -20 V-2',
]

export function StopIcon({ x, y, s = 1, o, stop, color = PAL.paper, on = 0 }: At & { stop: 0 | 1 | 2 | 3 | 4; color?: string; on?: number }) {
  const l = clamp01(on)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      {l > 0 && <circle r={36} fill={PAL.amber} opacity={0.25 * l} />}
      <path d={STOP_MARK[stop]} fill="none" stroke={l > 0.5 ? PAL.amber : color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      {stop === 0 && <circle cy={-24} r={4} fill={PAL.amber} />}
      {stop === 1 && [-8, 0, 8].map((dx) => <circle key={dx} cx={dx} cy={12} r={3.5} fill={l > 0.5 ? PAL.amber : color} />)}
      {stop === 3 && [-16, 16, 0].map((dx, i) => <circle key={i} cx={dx} cy={i === 2 ? -18 : -20} r={3.5} fill={l > 0.5 ? PAL.amber : color} />)}
      {stop === 4 && <circle cy={-2} r={5} fill={PAL.amber} />}
    </g>
  )
}
