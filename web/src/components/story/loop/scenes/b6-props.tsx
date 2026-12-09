// Beat 6's own props (B13, S4): the loop as beat 6 draws it, the meter, the question, the answer cards and the bins.
// Drawn in the chosen style, lamp-lit cut paper: flat shapes, no outlines; violet for the models and the meter, grey for
// the simple rule, amber for the citizens' reports, cream for type. None of them reads the clock: the beat gives them
// progress.
import type { ReactElement, ReactNode } from 'react'
import { BinG } from '../cast/draw'
import { cutPaper, Glow } from '../cast/paint'
import { Chief, StopIcon } from '../cast'
import { C, FONT_DISPLAY, clamp01, tf } from '../engine/kit'

/** Words in the drawing: cream on the dusk ground, a dark edge so they hold over the colour. Never under 30 units. */
export function Words({ x, y, text, size = 34, weight = 800, color = C.fg, o = 1, anchor = 'middle' }: { x: number; y: number; text: string; size?: number; weight?: number; color?: string; o?: number; anchor?: 'start' | 'middle' | 'end' }): ReactElement | null {
  if (o <= 0 || !text) return null
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={FONT_DISPLAY} fontWeight={weight} fontSize={size} fill={color} opacity={o} stroke={C.bg} strokeWidth={size / 4.5} paintOrder="stroke" strokeLinejoin="round">{text}</text>
  )
}

/** A point on a ring, clockwise from the top: u 0..1. */
export const onRing = (cx: number, cy: number, r: number, u: number): [number, number] => [cx + Math.sin(u * Math.PI * 2) * r, cy - Math.cos(u * Math.PI * 2) * r]

/**
 * The loop at the centre: a ring with its five stops and the chief inside. `lap` 0..1 is a light running round the ring
 * once (the ring turning); `stream` 0..1 is report chips riding round it; `on` fades the whole thing in.
 */
export function Loop({ x, y, r, on, lap, stream, uid, children }: { x: number; y: number; r: number; on: number; lap: number; stream: number; uid: string; children?: ReactNode }) {
  if (on <= 0) return null
  const [lx, ly] = onRing(x, y, r, lap)
  return (
    <g opacity={on}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={C.map.major} strokeWidth={14} />
      {lap > 0 && lap < 1 && (
        <circle cx={x} cy={y} r={r} fill="none" stroke={C.ring} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.min(lap, 0.14).toFixed(4)} 1`} strokeDashoffset={-(lap - Math.min(lap, 0.14)).toFixed(4)} transform={`rotate(-90 ${x} ${y})`} opacity={0.85} />
      )}
      {stream > 0 && Array.from({ length: 7 }, (_, i) => {
        const [cx, cy] = onRing(x, y, r, (i / 7 + stream * 2.2) % 1)
        const o = Math.min(1, stream * 8, (1 - stream) * 8)
        return <circle key={i} cx={cx} cy={cy} r={8} fill={C.accent} opacity={o} />
      })}
      {[0, 1, 2, 3, 4].map((k) => {
        const [sx, sy] = onRing(x, y, r, k / 5)
        return <StopIcon key={k} stop={k as 0 | 1 | 2 | 3 | 4} x={sx} y={sy} s={1.1} />
      })}
      {lap > 0 && lap < 1 && <Glow id={`${uid}-lap`} x={lx} y={ly} r={34} color={C.ring} o={0.9} />}
      <Chief x={x} y={y - 26} s={0.8} busy={lap > 0 && lap < 1 ? 1 : 0} />
      {children}
    </g>
  )
}

/**
 * The meter: right picks out of all picks, a violet bar on a dark track, the simple rule a grey tick. `value` and `rule`
 * are counts (the bar's geometry); `valueText` and `ruleText` are the figures as fig() writes them.
 */
export function Meter({ x, y, w, of, value, rule, valueText, ofText, ruleText, ruleWord, on, flash, uid }: { x: number; y: number; w: number; of: number; value: number; rule: number; valueText: string; ofText: string; ruleText: string; ruleWord: string; on: number; flash: number; uid: string }) {
  if (on <= 0 || !of) return null
  const vx = x + w * clamp01(value / of)
  const rx = x + w * clamp01(rule / of)
  return (
    <g opacity={on}>
      <rect x={x} y={y - 13} width={w} height={26} rx={13} fill={C.map.minor} />
      <rect x={x} y={y - 13} width={Math.max(26, vx - x)} height={26} rx={13} fill={C.model} />
      {flash > 0 && <Glow id={`${uid}-flash`} x={vx} y={y} r={60} color={C.model} o={flash} />}
      <rect x={rx - 4} y={y - 30} width={8} height={60} rx={4} fill={C.rule} />
      <Words x={rx} y={y - 44} text={`${ruleWord} ${ruleText}`} size={30} weight={700} color={C.rule} />
      <text x={x + w / 2} y={y + 70} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={50} fill={C.fg}>
        {valueText}
        <tspan fontSize={34} fontWeight={700} fill={C.muted}>{` of ${ofText}`}</tspan>
      </text>
    </g>
  )
}

/** The question, as a message to the chief: a rounded bubble, its date under it like a message's, and a tail pointing
 *  down at the loop. (x, y) is the bubble's centre. */
export function Question({ x, y, w, tail, text, date, o, dateO }: { x: number; y: number; w: number; tail: number; text: string; date: string; o: number; dateO: number }) {
  if (o <= 0) return null
  const h = 116
  const top = y - h / 2
  const bot = y + h / 2
  const r = 40
  return (
    <g opacity={o}>
      <path d={`M${x - w / 2 + r} ${top} H${x + w / 2 - r} A${r} ${r} 0 0 1 ${x + w / 2} ${top + r} V${bot - r} A${r} ${r} 0 0 1 ${x + w / 2 - r} ${bot} H${tail + 20} L${tail} ${bot + 24} L${tail - 8} ${bot} H${x - w / 2 + r} A${r} ${r} 0 0 1 ${x - w / 2} ${bot - r} V${top + r} A${r} ${r} 0 0 1 ${x - w / 2 + r} ${top} Z`} fill={C.bubbleCitizen} />
      <Words x={x} y={y - 6} text={text} size={36} weight={800} />
      <Words x={x} y={y + 38} text={date} size={30} weight={700} color={C.accent2} o={dateO} />
    </g>
  )
}

/** An answer leaving the chief: a small card with three lines on it. */
export function AnswerCard({ x, y, o }: { x: number; y: number; o: number }) {
  if (o <= 0) return null
  return (
    <g transform={tf(x, y)} opacity={o}>
      <rect x={-34} y={-24} width={68} height={48} rx={10} fill={C.fg} />
      {[-10, 0, 10].map((dy, i) => <rect key={dy} x={-22} y={dy - 2.5} width={i === 2 ? 26 : 44} height={5} rx={2.5} fill={C.haze} />)}
    </g>
  )
}

/** A panel behind one day's answer: a flat card, no outline. */
export function Panel({ x, y, w, h, o }: { x: number; y: number; w: number; h: number; o: number }) {
  if (o <= 0) return null
  return <rect x={x} y={y} width={w} height={h} rx={28} fill={C.surface} opacity={0.8 * o} />
}

const PAINT = cutPaper('b6')

/**
 * Garbage bins in a row, `n` of them whole and the last one only its share (5.1: five bins and a tenth). `arrive` gives
 * each bin its own 0..1, so a group arrives one after another.
 */
export function Bins({ x, y, n, s, gap, arrive, uid }: { x: number; y: number; n: number; s: number; gap: number; arrive: (i: number) => number; uid: string }) {
  const whole = Math.floor(n + 1e-6)
  const part = n - whole
  const count = whole + (part > 0.04 ? 1 : 0)
  const x0 = x - ((count - 1) * gap) / 2
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const a = arrive(i)
        if (a <= 0) return null
        const bx = x0 + i * gap
        const share = i < whole ? 1 : part
        const body = <g transform={tf(bx, y - (1 - a) * 40, s)} opacity={a}><BinG p={PAINT} /></g>
        if (share >= 1) return <g key={i}>{body}</g>
        const top = y - 92 * s * share
        return (
          <g key={i}>
            <clipPath id={`${uid}-part${i}`}><rect x={bx - 50 * s} y={top} width={100 * s} height={y - top + 2} /></clipPath>
            <g clipPath={`url(#${uid}-part${i})`}>{body}</g>
          </g>
        )
      })}
    </g>
  )
}
