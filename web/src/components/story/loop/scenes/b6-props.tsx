// Beat 6's own props (B13, S4): the loop as beat 6 draws it, the meter, the question, the answer cards and the bins.
// Drawn in the chosen style, lamp-lit cut paper: flat shapes, no outlines; violet for the models and the meter, grey for
// the simple rule, amber for the citizens' reports, cream for type. None of them reads the clock: the beat gives them
// progress.
import type { ReactElement, ReactNode } from 'react'
import { Bin, Chief, Glow, StopIcon } from '../cast'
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
 * The loop at the centre, where the stage's dial stood large (DIAL6): a ring with its five stops and the chief inside.
 * `lap` 0..1 is a light running round the ring once (the ring turning); `stream` 0..1 is report chips riding round it;
 * `report` 0..1 lights the Report stop amber (the hand-in arriving). Present from the first frame: it takes the dial's place.
 */
export function Loop({ x, y, r, lap, stream, report = 0, uid, children }: { x: number; y: number; r: number; lap: number; stream: number; report?: number; uid: string; children?: ReactNode }) {
  const [lx, ly] = onRing(x, y, r, lap)
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={C.map.major} strokeWidth={12} />
      {lap > 0 && lap < 1 && (
        <circle cx={x} cy={y} r={r} fill="none" stroke={C.ring} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.min(lap, 0.14).toFixed(4)} 1`} strokeDashoffset={-(lap - Math.min(lap, 0.14)).toFixed(4)} transform={`rotate(-90 ${x} ${y})`} opacity={0.85} />
      )}
      {stream > 0 && Array.from({ length: 6 }, (_, i) => {
        const [cx, cy] = onRing(x, y, r, (i / 6 + stream * 2.2) % 1)
        const o = Math.min(1, stream * 8, (1 - stream) * 8)
        return <circle key={i} cx={cx} cy={cy} r={7} fill={C.accent} opacity={o} />
      })}
      {report > 0 && <Glow id={`${uid}-report`} x={x} y={y - r} r={70} o={report} />}
      {[0, 1, 2, 3, 4].map((k) => {
        const [sx, sy] = onRing(x, y, r, k / 5)
        return (
          <g key={k}>
            <circle cx={sx} cy={sy} r={27} fill={C.surface} />
            <StopIcon stop={k as 0 | 1 | 2 | 3 | 4} x={sx} y={sy} s={0.8} color={k === 0 && report > 0.5 ? C.accent : C.fg} />
          </g>
        )
      })}
      {lap > 0 && lap < 1 && <Glow id={`${uid}-lap`} x={lx} y={ly} r={30} color={C.ring} o={0.9} />}
      <Chief x={x} y={y - 26} s={0.55} busy={lap > 0 && lap < 1 ? 1 : 0} />
      {children}
    </g>
  )
}

/** Beat 5's closed pin's token, as beat 5 draws it (an amber report dot), riding home to the Report stop. */
export function Token({ x, y, o }: { x: number; y: number; o: number }) {
  if (o <= 0) return null
  return <circle cx={x} cy={y} r={13} fill={C.accent} stroke={C.bg} strokeWidth={3} opacity={o} />
}

/**
 * The meter: right picks out of all picks, a violet bar on a dark track, the simple rule a grey tick with its label above;
 * the count at the bar's right end. `value` and `rule` are counts (the bar's geometry); the texts are the figures as fig()
 * writes them.
 */
export function Meter({ x, y, w, of, value, rule, valueText, ofText, ruleText, ruleWord, on, flash, uid }: { x: number; y: number; w: number; of: number; value: number; rule: number; valueText: string; ofText: string; ruleText: string; ruleWord: string; on: number; flash: number; uid: string }) {
  if (on <= 0 || !of) return null
  const vx = x + w * clamp01(value / of)
  const rx = x + w * clamp01(rule / of)
  return (
    <g opacity={on}>
      <rect x={x} y={y - 16} width={w} height={32} rx={16} fill={C.map.minor} />
      <rect x={x} y={y - 16} width={Math.max(32, vx - x)} height={32} rx={16} fill={C.model} />
      {flash > 0 && <Glow id={`${uid}-flash`} x={vx} y={y} r={70} color={C.model} o={flash} />}
      <rect x={rx - 4.5} y={y - 34} width={9} height={68} rx={4.5} fill={C.rule} />
      <Words x={rx} y={y - 44} text={`${ruleWord} ${ruleText}`} size={32} weight={700} color={C.rule} />
      <text x={x + w + 26} y={y + 21} textAnchor="start" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={62} fill={C.fg} stroke={C.bg} strokeWidth={10} paintOrder="stroke">
        {valueText}
        <tspan fontSize={40} fontWeight={700} fill={C.muted}>{` of ${ofText}`}</tspan>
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
      <path d={`M${x - w / 2 + r} ${top} H${x + w / 2 - r} A${r} ${r} 0 0 1 ${x + w / 2} ${top + r} V${bot - r} A${r} ${r} 0 0 1 ${x + w / 2 - r} ${bot} H${tail + 18} L${tail} ${bot + 18} L${tail - 8} ${bot} H${x - w / 2 + r} A${r} ${r} 0 0 1 ${x - w / 2} ${bot - r} V${top + r} A${r} ${r} 0 0 1 ${x - w / 2 + r} ${top} Z`} fill={C.bubbleCitizen} />
      <Words x={x} y={y - 4} text={text} size={38} weight={800} />
      <Words x={x} y={y + 40} text={date} size={32} weight={700} color={C.accent2} o={dateO} />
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
  return <rect x={x} y={y} width={w} height={h} rx={30} fill={C.surface} opacity={0.8 * o} />
}

/** "Guesses", stamped: the Day 1 answer's own word for itself, in a dashed frame, a little askew. */
export function Stamp({ x, y, text, p, color }: { x: number; y: number; text: string; p: number; color: string }) {
  if (p <= 0 || !text) return null
  const w = Math.max(200, text.length * 24 + 60)
  return (
    <g transform={`translate(${x} ${y}) rotate(-6) scale(${(1.15 - 0.15 * p).toFixed(3)})`} opacity={p}>
      <rect x={-w / 2} y={-34} width={w} height={66} rx={14} fill="none" stroke={color} strokeWidth={4} strokeDasharray="12 8" />
      <Words x={0} y={13} text={text} size={40} weight={900} color={color} />
    </g>
  )
}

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
        const body = <Bin x={bx} y={y - (1 - a) * 40} s={s} o={a} />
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
