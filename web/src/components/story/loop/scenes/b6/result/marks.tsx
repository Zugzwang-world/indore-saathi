// Press 9's small marks (B16 RESULT): line drawings in the lamp-light palette, each one thing. A phone and a map pin (tile
// 1's origin), the three things a report goes through (speech to text, Claude, voice) and the app's spend ledger (the
// cost sum). No circle stands for a count (R63): these are objects, drawn once each. Pictures of their props only.
import type { ReactElement } from 'react'
import { alpha } from '../../../art'
import { C } from '../../../engine/kit'

interface M { x: number; y: number; s?: number; o?: number; lit?: number; color?: string }
const ink = (lit = 0, color: string = C.accent) => (lit > 0.5 ? color : alpha(C.fg, 0.72))
const glow = (x: number, y: number, r: number, lit: number, color: string) =>
  lit > 0.01 ? <rect x={x - r} y={y - r} width={2 * r} height={2 * r} rx={r * 0.45} fill={alpha(color, 0.22 * lit)} /> : null

/** A phone, upright, its screen lit: centre (x, y), about 44 x 76 at s 1. */
export function Phone({ x, y, s = 1, o = 1, lit = 0, color = C.accent }: M): ReactElement | null {
  if (o <= 0) return null
  const w = 44 * s, h = 76 * s
  return (
    <g opacity={o}>
      {glow(x, y, 46 * s, lit, color)}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={8 * s} fill={C.bezel} stroke={ink(lit, color)} strokeWidth={3} />
      <rect x={x - w / 2 + 5 * s} y={y - h / 2 + 9 * s} width={w - 10 * s} height={h - 22 * s} rx={3 * s} fill={alpha(color, 0.25 + 0.5 * lit)} />
      {/* a voice note's wave on the screen */}
      <path d={`M${x - 12 * s} ${y} l4 ${-6 * s} l4 ${12 * s} l4 ${-16 * s} l4 ${18 * s} l4 ${-10 * s} l4 ${4 * s}`} stroke={C.fg} strokeWidth={2.2} fill="none" strokeLinejoin="round" />
    </g>
  )
}

/** A map pin: its point at (x, y), about 40 x 56 at s 1. */
export function Pin({ x, y, s = 1, o = 1, lit = 0, color = C.accent }: M): ReactElement | null {
  if (o <= 0) return null
  const r = 18 * s
  const cy = y - 36 * s
  return (
    <g opacity={o}>
      {glow(x, cy, 40 * s, lit, color)}
      <path d={`M${x} ${y} C${x - 6 * s} ${y - 14 * s} ${x - r} ${cy + 10 * s} ${x - r} ${cy} A${r} ${r} 0 1 1 ${x + r} ${cy} C${x + r} ${cy + 10 * s} ${x + 6 * s} ${y - 14 * s} ${x} ${y} Z`}
        fill={lit > 0.5 ? color : alpha(color, 0.35)} stroke={ink(lit, color)} strokeWidth={3} />
      <rect x={x - 6 * s} y={cy - 6 * s} width={12 * s} height={12 * s} rx={6 * s} fill={C.bezel} />
      <ellipse cx={x} cy={y + 2} rx={14 * s} ry={4 * s} fill={alpha(C.fg, 0.18)} />
    </g>
  )
}

/** Speech to text: a microphone. Centre (x, y). */
export function Mic({ x, y, s = 1, o = 1, lit = 0, color = C.accent }: M): ReactElement | null {
  if (o <= 0) return null
  const c = ink(lit, color)
  return (
    <g opacity={o}>
      {glow(x, y, 38 * s, lit, color)}
      <rect x={x - 10 * s} y={y - 26 * s} width={20 * s} height={34 * s} rx={10 * s} fill={lit > 0.5 ? alpha(color, 0.5) : 'none'} stroke={c} strokeWidth={3} />
      <path d={`M${x - 17 * s} ${y - 2 * s} Q${x - 17 * s} ${y + 18 * s} ${x} ${y + 18 * s} Q${x + 17 * s} ${y + 18 * s} ${x + 17 * s} ${y - 2 * s}`} stroke={c} strokeWidth={3} fill="none" />
      <path d={`M${x} ${y + 18 * s} V${y + 28 * s} M${x - 9 * s} ${y + 28 * s} H${x + 9 * s}`} stroke={c} strokeWidth={3} strokeLinecap="round" />
    </g>
  )
}

/** Claude: understood. A small spark of eight strokes. Centre (x, y). */
export function Spark({ x, y, s = 1, o = 1, lit = 0, color = C.accent }: M): ReactElement | null {
  if (o <= 0) return null
  const c = ink(lit, color)
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4
    const r0 = 6 * s, r1 = (i % 2 ? 18 : 26) * s
    return `M${(x + r0 * Math.cos(a)).toFixed(1)} ${(y + r0 * Math.sin(a)).toFixed(1)} L${(x + r1 * Math.cos(a)).toFixed(1)} ${(y + r1 * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  return (
    <g opacity={o}>
      {glow(x, y, 38 * s, lit, color)}
      <path d={rays} stroke={c} strokeWidth={4} strokeLinecap="round" />
    </g>
  )
}

/** Voice: a speaker answering aloud. Centre (x, y). */
export function Speaker({ x, y, s = 1, o = 1, lit = 0, color = C.accent }: M): ReactElement | null {
  if (o <= 0) return null
  const c = ink(lit, color)
  return (
    <g opacity={o}>
      {glow(x, y, 38 * s, lit, color)}
      <path d={`M${x - 20 * s} ${y - 8 * s} H${x - 10 * s} L${x + 2 * s} ${y - 20 * s} V${y + 20 * s} L${x - 10 * s} ${y + 8 * s} H${x - 20 * s} Z`} fill={lit > 0.5 ? alpha(color, 0.5) : 'none'} stroke={c} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M${x + 9 * s} ${y - 9 * s} Q${x + 15 * s} ${y} ${x + 9 * s} ${y + 9 * s} M${x + 15 * s} ${y - 17 * s} Q${x + 26 * s} ${y} ${x + 15 * s} ${y + 17 * s}`} stroke={c} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  )
}

/** The app's spend ledger: an open book of ruled lines; `fill` 0..1 how many of its lines are written. Centre (x, y). */
export function Ledger({ x, y, s = 1, o = 1, lit = 0, fill = 0, color = C.accent }: M & { fill?: number }): ReactElement | null {
  if (o <= 0) return null
  const c = ink(lit, color)
  const w = 36 * s, h = 52 * s
  const lines = 6
  return (
    <g opacity={o}>
      {glow(x, y, 48 * s, lit, color)}
      <path d={`M${x} ${y - h / 2 + 4 * s} Q${x - w / 2} ${y - h / 2 - 4 * s} ${x - w} ${y - h / 2 + 2 * s} V${y + h / 2} Q${x - w / 2} ${y + h / 2 - 6 * s} ${x} ${y + h / 2} Z`} fill={C.bezel} stroke={c} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M${x} ${y - h / 2 + 4 * s} Q${x + w / 2} ${y - h / 2 - 4 * s} ${x + w} ${y - h / 2 + 2 * s} V${y + h / 2} Q${x + w / 2} ${y + h / 2 - 6 * s} ${x} ${y + h / 2} Z`} fill={C.bezel} stroke={c} strokeWidth={3} strokeLinejoin="round" />
      {Array.from({ length: lines * 2 }, (_, i) => {
        const side = i < lines ? -1 : 1
        const j = i % lines
        const yy = y - h / 2 + 12 * s + j * 6.4 * s
        const on = fill * lines * 2 > (side < 0 ? j : lines + j)
        return <line key={i} x1={x + side * 6 * s} x2={x + side * (w - 7 * s)} y1={yy} y2={yy} stroke={on ? color : alpha(C.fg, 0.25)} strokeWidth={2.2} />
      })}
    </g>
  )
}

/** B18 ECON: understands and replies. A speech bubble with three dots of a reply being written. Centre (x, y). */
export function Bubble({ x, y, s = 1, o = 1, lit = 0, color = C.accent }: M): ReactElement | null {
  if (o <= 0) return null
  const c = ink(lit, color)
  const w = 52 * s, h = 36 * s
  const l = x - w / 2, tp = y - h / 2 - 4 * s
  return (
    <g opacity={o}>
      {glow(x, y, 40 * s, lit, color)}
      <path d={`M${l + 8 * s} ${tp} H${l + w - 8 * s} Q${l + w} ${tp} ${l + w} ${tp + 8 * s} V${tp + h - 8 * s} Q${l + w} ${tp + h} ${l + w - 8 * s} ${tp + h} H${l + 20 * s} L${l + 8 * s} ${tp + h + 10 * s} V${tp + h} Q${l} ${tp + h} ${l} ${tp + h - 8 * s} V${tp + 8 * s} Q${l} ${tp} ${l + 8 * s} ${tp} Z`}
        fill={lit > 0.5 ? alpha(color, 0.4) : 'none'} stroke={c} strokeWidth={3} strokeLinejoin="round" />
      {[-1, 0, 1].map((i) => <rect key={i} x={x + i * 13 * s - 3.5 * s} y={tp + h / 2 - 3.5 * s} width={7 * s} height={7 * s} rx={3.5 * s} fill={c} />)}
    </g>
  )
}
