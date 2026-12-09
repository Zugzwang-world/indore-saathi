// The things (B14 contract, CAST-T). World things stand at their feet (origin on the ground, centred), at the world scale
// of base.ts: at the same s as a person they are in true proportion to her. Phone and ReportCard sit about their centre.
// Each takes { x, y, s } and its own few states, as numbers; none reads the clock. Only ReportCard carries words.
import type { ReactNode } from 'react'
import type { AgentId } from '../../../../../../shared/types'
import { summit, type SummitReportId } from '../../data'
import { box, clamp01, mix, PAL, tf, type At } from './base'

export * from './base'

const ink = { stroke: PAL.ink, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const FONT = "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"

// ------------------------------------------------------------------ phone and report

/** A phone, about its centre, 22 x 40 at s 1 (a hand's phone at world scale). glow 0..1 lights its screen. */
export function Phone({ x, y, s = 1, o, glow = 0, r = 0 }: At & { glow?: number; r?: number }) {
  const g = clamp01(glow)
  return (
    <g transform={tf(x, y, s, r)} opacity={o}>
      {g > 0 && <ellipse rx={40} ry={46} fill={PAL.amber} opacity={0.22 * g} />}
      <rect x={-11} y={-20} width={22} height={40} rx={4.5} fill={PAL.ink} />
      <rect x={-8.5} y={-16.5} width={17} height={31} rx={2.5} fill={g > 0 ? PAL.amber : PAL.dead} opacity={g > 0 ? 0.35 + 0.65 * g : 1} />
    </g>
  )
}

/** The agent a report goes to first (its card's colour). */
export const REPORT_AGENT: Record<SummitReportId, AgentId> = { garbage: 'sanitation', traffic: 'traffic', dark: 'women_safety' }

/** A report's words, split into lines of about n characters; each word keeps its index, so words can light one by one. */
export function wordLines(words: string, n = 26): { w: string; i: number }[][] {
  const out: { w: string; i: number }[][] = []
  let line: { w: string; i: number }[] = []
  let len = 0
  words.split(/\s+/).filter(Boolean).forEach((w, i) => {
    if (len + w.length + (line.length ? 1 : 0) > n && line.length) {
      out.push(line)
      line = []
      len = 0
    }
    line.push({ w, i })
    len += w.length + (line.length > 1 ? 1 : 0)
  })
  if (line.length) out.push(line)
  return out
}

export const CARD_W = 400

/**
 * A report as a card, about its centre: its words and its time, edged in its agent's colour. 400 wide at s 1.
 * words/time default to the summit's sample report (loop.figs.json). lit: how many words are lit (fractional: the next
 * word warming); hot: a range of word indices [from, to) marked in red before it lifts, k 0..1; empty 0..1 drains the
 * card to an outline (beat 2's hold). compact: no words, a small card (120 x 70) with the time only.
 */
export function ReportCard({ x, y, s = 1, o, r = 0, id, words, time, lit, hot, hotK = 1, empty = 0, compact }: At & {
  id: SummitReportId; words?: string; time?: string; r?: number; lit?: number; hot?: [number, number]; hotK?: number; empty?: number; compact?: boolean
}) {
  const rep = summit.reports.find((q) => q.id === id)
  const text = words ?? rep?.text ?? ''
  const at = time ?? rep?.at ?? ''
  const col = PAL.agent[rep?.agents[0] ?? REPORT_AGENT[id]]
  const e = clamp01(empty)
  if (compact) {
    return (
      <g transform={tf(x, y, s, r)} opacity={o}>
        <rect x={-60} y={-35} width={120} height={70} rx={14} fill={PAL.paper} opacity={1 - e} />
        <rect x={-60} y={-35} width={120} height={70} rx={14} fill="none" stroke={col} strokeWidth={5} />
        <path d="M-40 -6 H40 M-40 12 H16" stroke={PAL.paperInk} strokeWidth={6} strokeLinecap="round" opacity={0.5 * (1 - e)} />
      </g>
    )
  }
  const lines = wordLines(text)
  const lh = 36
  const h = Math.max(1, lines.length) * lh + 70
  const W = CARD_W
  const L = lit ?? Infinity
  return (
    <g transform={tf(x, y, s, r)} opacity={o}>
      <rect x={-W / 2} y={-h / 2} width={W} height={h} rx={18} fill={PAL.paper} opacity={1 - e} />
      <rect x={-W / 2} y={-h / 2} width={W} height={h} rx={18} fill="none" stroke={col} strokeWidth={6} />
      <rect x={-W / 2} y={-h / 2} width={14} height={h} rx={7} fill={col} opacity={1 - e} />
      {at && <text x={W / 2 - 22} y={-h / 2 + 38} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={26} fill={PAL.paperInk} opacity={1 - e}>{at}</text>}
      <text fontFamily={FONT} fontWeight={700} fontSize={28} opacity={1 - e}>
        {lines.map((ln, li) => (
          <tspan key={li} x={-W / 2 + 34} y={-h / 2 + 58 + lh * (li + 0.78)}>
            {ln.map(({ w, i }, k) => {
              const isHot = hot && i >= hot[0] && i < hot[1]
              const on = clamp01(L - i)
              const fill = isHot && hotK > 0 ? PAL.red : PAL.paperInk
              return <tspan key={i} fill={fill} fillOpacity={L === Infinity ? 1 : 0.28 + 0.72 * on} fontWeight={isHot ? 900 : 700}>{(k ? ' ' : '') + w}</tspan>
            })}
          </tspan>
        ))}
      </text>
    </g>
  )
}

// ------------------------------------------------------------------ the summit's street

/** A municipal bin, 92 x 124, feet at the origin. full 0..1: 0 lid shut and clean, 0.5 brimming, 1 overflowing with a spill. */
export function Bin({ x, y, s = 1, o, full = 0, color = '#3F8F5A' }: At & { full?: number; color?: string }) {
  const f = clamp01(full)
  const lid = f > 0.4 ? -18 * clamp01((f - 0.4) / 0.4) : 0
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <ellipse rx={56} ry={8} fill={PAL.shadow} />
      {f > 0.7 && (
        <g opacity={clamp01((f - 0.7) / 0.3)} {...ink} strokeWidth={2.5}>
          <path d="M-86 0 Q-80 -22 -58 -18 Q-50 -30 -36 -12 L-34 0 Z" fill="#B9A27A" />
          <path d="M46 0 Q52 -20 72 -14 Q86 -16 84 0 Z" fill="#8FA4B8" />
          <circle cx={-66} cy={-4} r={5} fill="#E07A5F" />
        </g>
      )}
      <path d="M-40 0 L-46 -112 L46 -112 L40 0 Z" fill={color} {...ink} />
      <path d="M-30 -88 V-20 M0 -88 V-20 M30 -88 V-20" stroke={PAL.ink} strokeWidth={2} opacity={0.35} />
      {f > 0.2 && (
        <g {...ink} strokeWidth={2.5}>
          <path d={`M-44 -112 Q-36 ${-112 - 30 * f} -10 ${-112 - 22 * f} Q6 ${-112 - 44 * f} 26 ${-112 - 26 * f} Q44 ${-112 - 30 * f} 46 -112 Z`} fill="#C9B48A" />
          {f > 0.55 && <path d={`M-20 ${-112 - 28 * f} l10 -14 l12 10 Z`} fill="#E9E2D0" />}
        </g>
      )}
      <g transform={`rotate(${lid.toFixed(1)} -50 -114)`}>
        <path d={box(-52, -124, 104, 12, 4)} fill={color} {...ink} />
      </g>
    </g>
  )
}

/** The old city's street lamp, 420 tall, feet at the origin: plinth, fluted post, lantern. on 0..1 (a flicker is the
 * scene's numbers); pool draws its warm circle on the ground. */
export function StreetLamp({ x, y, s = 1, o, on = 1, pool = true }: At & { on?: number; pool?: boolean }) {
  const l = clamp01(on)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      {pool && l > 0 && <ellipse rx={170} ry={30} fill={PAL.glass} opacity={0.22 * l} />}
      <path d="M-22 0 V-26 Q-22 -36 -12 -38 H12 Q22 -36 22 -26 V0 Z" fill={PAL.metalDark} {...ink} />
      <path d="M-7 -38 L-5 -352 H5 L7 -38 Z" fill={PAL.metalDark} {...ink} />
      <path d={box(-11, -196, 22, 12, 4)} fill={PAL.metal} {...ink} />
      <path d="M-30 -352 Q0 -366 30 -352" fill="none" stroke={PAL.metalDark} strokeWidth={6} />
      <path d={box(-18, -364, 36, 12, 3)} fill={PAL.metal} {...ink} />
      {l > 0 && <circle cx={0} cy={-388} r={70} fill={PAL.glass} opacity={0.18 * l} />}
      <path d="M-15 -364 L-22 -410 H22 L15 -364 Z" fill={l > 0 ? PAL.glass : PAL.dead} fillOpacity={l > 0 ? 0.35 + 0.65 * l : 1} {...ink} />
      <path d="M-28 -408 L0 -432 L28 -408 Z" fill={PAL.metalDark} {...ink} />
      <circle cy={-438} r={6} fill={PAL.metalDark} />
    </g>
  )
}

/** A car seen from the side, 520 x 186, feet (between the wheels) at the origin, facing right. lights 0..1 its head and
 * tail lights; brake 0..1 reddens the tail. */
export function Car({ x, y, s = 1, o, color = '#C8D2E0', lights = 0, brake = 0, flip }: At & { color?: string; lights?: number; brake?: number; flip?: boolean }) {
  const wheel = (wx: number) => (
    <g transform={`translate(${wx} -38)`}>
      <circle r={38} fill={PAL.ink} />
      <circle r={18} fill={PAL.metal} />
    </g>
  )
  return (
    <g transform={tf(x, y, s, 0, flip)} opacity={o}>
      <ellipse rx={270} ry={10} fill={PAL.shadow} />
      <path d="M-256 -44 Q-262 -96 -220 -104 L-140 -110 Q-100 -176 -10 -180 L70 -178 Q140 -174 184 -112 L240 -102 Q266 -94 262 -48 L256 -36 H-250 Z" fill={color} {...ink} />
      <path d="M-120 -112 Q-86 -164 -12 -166 L-12 -112 Z M6 -112 L6 -166 L60 -164 Q118 -160 160 -112 Z" fill="#2B3550" {...ink} strokeWidth={2} />
      <rect x={232} y={-96} width={24} height={14} rx={5} fill={PAL.glass} opacity={0.4 + 0.6 * clamp01(lights)} />
      <rect x={-258} y={-96} width={14} height={16} rx={4} fill={PAL.red} opacity={0.35 + 0.65 * Math.max(clamp01(brake), 0.5 * clamp01(lights))} />
      {wheel(-160)}
      {wheel(160)}
    </g>
  )
}

/** Where a passenger sits in the auto, in its own units (put a seated Citizen here, then draw the auto's front over him). */
export const AUTO_SEAT = { x: -30, y: -40 }

/** An auto-rickshaw from the side, 360 x 260, feet at the origin, facing right: a yellow canopy, a green body, three
 * wheels. children: the passenger, drawn inside the cabin (between the back and the front frame). */
export function Auto({ x, y, s = 1, o, flip, lights = 0, children }: At & { flip?: boolean; lights?: number; children?: ReactNode }) {
  return (
    <g transform={tf(x, y, s, 0, flip)} opacity={o}>
      <ellipse rx={190} ry={9} fill={PAL.shadow} />
      <path d="M-170 -60 Q-176 -208 -110 -236 L110 -236 Q160 -226 168 -170 L176 -60 Z" fill="#2E4A3A" {...ink} />
      <path d="M-120 -216 H96 L120 -150 L-130 -150 Z" fill="#14101F" />
      {children}
      <path d="M-176 -236 Q-180 -262 -130 -264 L120 -264 Q172 -262 172 -232 L168 -226 H-172 Z" fill="#F2C230" {...ink} />
      <path d="M-170 -60 L-172 -150 L-130 -150 L-128 -60 Z" fill="#3F8F5A" {...ink} />
      <path d="M100 -150 L168 -170 L176 -60 L110 -60 Z" fill="#3F8F5A" {...ink} />
      <path d={box(-176, -70, 356, 26, 8)} fill="#3F8F5A" {...ink} />
      <rect x={164} y={-130} width={16} height={18} rx={5} fill={PAL.glass} opacity={0.4 + 0.6 * clamp01(lights)} />
      {[-120, 140].map((wx) => (
        <g key={wx} transform={`translate(${wx} -30)`}>
          <circle r={30} fill={PAL.ink} />
          <circle r={13} fill={PAL.metal} />
        </g>
      ))}
    </g>
  )
}

/** A food stall, 320 x 330, feet at the origin: a counter, two posts, a striped awning with its scalloped edge, one bulb
 * (bulb 0..1). */
export function Stall({ x, y, s = 1, o, bulb = 1, stripe = '#E07A5F' }: At & { bulb?: number; stripe?: string }) {
  const b = clamp01(bulb)
  const n = 8
  const w = 320 / n
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <ellipse rx={176} ry={10} fill={PAL.shadow} />
      <path d={box(-150, -300, 10, 300)} fill={PAL.wood} {...ink} strokeWidth={2} />
      <path d={box(140, -300, 10, 300)} fill={PAL.wood} {...ink} strokeWidth={2} />
      {b > 0 && <circle cx={0} cy={-250} r={110} fill={PAL.glass} opacity={0.16 * b} />}
      <path d="M-168 -282 L-150 -326 H150 L168 -282 Z" fill={PAL.paper} {...ink} />
      {Array.from({ length: n }, (_, i) => (i % 2 ? null : <path key={i} d={`M${-150 + i * (300 / n)} -326 H${-150 + (i + 1) * (300 / n)} L${-168 + (i + 1) * w * 1.05} -282 H${-168 + i * w * 1.05} Z`} fill={stripe} />))}
      {Array.from({ length: n }, (_, i) => <path key={`s${i}`} d={`M${-168 + i * (336 / n)} -282 a${336 / n / 2} ${336 / n / 2} 0 0 0 ${336 / n} 0 Z`} fill={i % 2 ? PAL.paper : stripe} {...ink} strokeWidth={2} />)}
      <circle cx={0} cy={-250} r={9} fill={b > 0 ? PAL.glass : PAL.dead} fillOpacity={b > 0 ? 0.4 + 0.6 * b : 1} {...ink} strokeWidth={2} />
      <path d={box(-144, -110, 288, 110, 6)} fill={PAL.wood} {...ink} />
      <path d={box(-156, -122, 312, 16, 5)} fill="#C98B5E" {...ink} />
      <ellipse cx={-60} cy={-130} rx={40} ry={10} fill={PAL.metal} {...ink} strokeWidth={2} />
      <path d={box(30, -150, 60, 28, 6)} fill="#F2CC8F" {...ink} strokeWidth={2} />
    </g>
  )
}

/** Sanitation's hand cart, 220 x 140, feet at the origin: a tub on two wheels, a handle. roll: the wheels' turn in
 * degrees; load 0..1 fills the tub. */
export function CrewCart({ x, y, s = 1, o, roll = 0, load = 0, flip }: At & { roll?: number; load?: number; flip?: boolean }) {
  const wheel = (wx: number) => (
    <g transform={`translate(${wx} -28) rotate(${roll.toFixed(1)})`}>
      <circle r={28} fill={PAL.ink} />
      <circle r={20} fill={PAL.metal} />
      <path d="M-20 0 H20 M0 -20 V20" stroke={PAL.ink} strokeWidth={3} />
    </g>
  )
  const l = clamp01(load)
  return (
    <g transform={tf(x, y, s, 0, flip)} opacity={o}>
      <ellipse rx={120} ry={8} fill={PAL.shadow} />
      <path d="M70 -76 L126 -104" stroke={PAL.wood} strokeWidth={8} strokeLinecap="round" />
      {l > 0 && <path d={`M-74 -134 Q-30 ${-134 - 26 * l} 0 ${-134 - 14 * l} Q40 ${-134 - 30 * l} 74 -134 Z`} fill="#C9B48A" {...ink} strokeWidth={2.5} />}
      <path d="M-82 -136 L82 -136 L70 -52 L-70 -52 Z" fill={PAL.agent.sanitation} {...ink} />
      {wheel(-44)}
      {wheel(44)}
    </g>
  )
}

/** A traffic cone, 56 x 92, feet at the origin, with its white band. */
export function Cone({ x, y, s = 1, o }: At) {
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <path d={box(-30, -8, 60, 8, 3)} fill="#E8612C" {...ink} strokeWidth={2.5} />
      <path d="M-22 -8 L-6 -92 H6 L22 -8 Z" fill="#F07A2E" {...ink} strokeWidth={2.5} />
      <path d="M-15 -42 L-11 -60 H11 L15 -42 Z" fill={PAL.paper} />
    </g>
  )
}

/** The summit's banner on two poles, w wide (default 460) and 380 tall, feet at the origin (between the poles). sway
 * -1..1 bellies the cloth; text: plain words a beat names (the summit's name may appear as plain text, C40). */
export function Banner({ x, y, s = 1, o, w = 460, sway = 0, text, color = '#D35F8D' }: At & { w?: number; sway?: number; text?: string; color?: string }) {
  const b = 14 * sway
  const L = -w / 2, R = w / 2
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <path d={`M${L} 0 V-380 M${R} 0 V-380`} stroke={PAL.metalDark} strokeWidth={9} strokeLinecap="round" />
      <path d={`M${L + 4} -372 Q0 ${-372 + b} ${R - 4} -372 L${R - 4} -262 Q0 ${-262 + b * 1.6} ${L + 4} -262 Z`} fill={color} {...ink} />
      <path d={`M${L + 4} -262 ${Array.from({ length: 10 }, (_, i) => `L${mix(L + 4, R - 4, (i + 0.5) / 10)} ${-262 + b * 1.6 * Math.sin(Math.PI * (i + 0.5) / 10) + 12} L${mix(L + 4, R - 4, (i + 1) / 10)} ${-262 + b * 1.6 * Math.sin(Math.PI * (i + 1) / 10)}`).join(' ')} Z`} fill="#F2C230" {...ink} strokeWidth={2} />
      {text && <text x={0} y={-308 + b * 0.8} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={PAL.paper}>{text}</text>}
    </g>
  )
}

/** A soft round light on anything (a stand-in for KIT's Glow until it lands). */
export function SoftLight({ x, y, r, color = PAL.glass, k = 1 }: { x: number; y: number; r: number; color?: string; k?: number }) {
  if (k <= 0) return null
  return <circle cx={x} cy={y} r={r} fill={color} opacity={0.2 * k} />
}

