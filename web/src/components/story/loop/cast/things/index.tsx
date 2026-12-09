// The things (B14 contract, CAST-T). World things stand at their feet (origin on the ground, centred), at the world scale
// of base.ts: at the same s as a person they are in true proportion to her. Phone and ReportCard sit about their centre.
// Each takes { x, y, s } and its own few states, as numbers; none reads the clock. Only ReportCard carries words.
import type { ReactNode } from 'react'
import type { AgentId } from '../../../../../../shared/types'
import { summit, type SummitReportId } from '../../data'
import { box, clamp01, mix, PAL, tf, type At } from './base'
import { layoutWords, measure, type PlacedWord, type Weight } from './type'

export * from './base'
export { layoutWords, measure, type PlacedWord } from './type'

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

export const CARD_W = 400
const CARD = { pad: 34, right: 26, size: 28, lineH: 38, top: 62, bottom: 30, weight: 700 as Weight }

/** A report card's shape: its size and every word's place (card units, about the card's centre; y is the baseline). */
export interface CardGeom { w: number; h: number; text: string; time: string; agent: AgentId; words: PlacedWord[] }

/** The card for a summit report (its words and time from loop.figs.json unless given). */
export function cardGeom(id: SummitReportId, words?: string, time?: string): CardGeom {
  const rep = summit.reports.find((q) => q.id === id)
  const text = words ?? rep?.text ?? ''
  const laid = layoutWords(text, CARD.size, CARD_W - CARD.pad - CARD.right, CARD.lineH, CARD.weight)
  const lines = laid.length ? laid[laid.length - 1].line + 1 : 1
  const h = CARD.top + lines * CARD.lineH + CARD.bottom
  const placed = laid.map((pw) => ({ ...pw, x: -CARD_W / 2 + CARD.pad + pw.x, y: -h / 2 + CARD.top + pw.y + CARD.lineH * 0.74 }))
  return { w: CARD_W, h, text, time: time ?? rep?.at ?? '', agent: rep?.agents[0] ?? REPORT_AGENT[id], words: placed }
}

/** Where words [from, to) of a card drawn at (x, y, s, r) sit in the scene: the span's left end on its first line's
 * baseline, its width (on that line) and the text's size. A scene lifts words off from exactly here (CardWords). */
export function cardSpanAt(g: CardGeom, from: number, to: number, at: { x: number; y: number; s?: number; r?: number }) {
  const ws = g.words.filter((w) => w.i >= from && w.i < to)
  if (!ws.length) return { x: at.x, y: at.y, w: 0, size: CARD.size * (at.s ?? 1), text: '' }
  const first = ws.filter((w) => w.line === ws[0].line)
  const s = at.s ?? 1
  const a = ((at.r ?? 0) * Math.PI) / 180
  const lx = first[0].x, ly = first[0].y
  const last = first[first.length - 1]
  return {
    x: at.x + s * (lx * Math.cos(a) - ly * Math.sin(a)),
    y: at.y + s * (lx * Math.sin(a) + ly * Math.cos(a)),
    w: s * (last.x + last.width - lx),
    size: CARD.size * s,
    text: ws.map((w) => w.w).join(' '),
  }
}

/** Words drawn as the card draws them, from a left baseline point: what a scene flies out of a card. hot 0..1 draws the
 * red mark behind them (as on the card). */
export function CardWords({ x, y, s = 1, o, text, hot = 0, r = 0 }: At & { text: string; hot?: number; r?: number }) {
  const w = measure(text, CARD.size, 800)
  const h = clamp01(hot)
  return (
    <g transform={tf(x, y, s, r)} opacity={o}>
      {h > 0 && <rect x={-6} y={-CARD.size * 0.86} width={(w + 12) * h} height={CARD.size * 1.16} rx={8} fill={PAL.red} />}
      <text fontFamily={FONT} fontWeight={h > 0.5 ? 800 : 700} fontSize={CARD.size} fill={PAL.paperInk}>{text}</text>
    </g>
  )
}

/**
 * A report as a card, about its centre: its words and its time, edged in its agent's colour. 400 wide at s 1.
 * words/time default to the summit's sample report (loop.figs.json). lit: how many words are lit (fractional: the next
 * word warming; undefined: all). hot: word ranges [from, to) marked in red, hotK 0..1 drawing the mark on like a
 * highlighter; gone: word ranges lifted off (left as gaps); empty 0..1 drains the card to an outline (beat 2's hold).
 * compact: a small card (120 x 70) with no words.
 */
export function ReportCard({ x, y, s = 1, o, r = 0, id, words, time, lit, hot, hotK = 1, gone, empty = 0, compact }: At & {
  id: SummitReportId; words?: string; time?: string; r?: number; lit?: number
  hot?: [number, number] | [number, number][]; hotK?: number; gone?: [number, number][]; empty?: number; compact?: boolean
}) {
  const g = cardGeom(id, words, time)
  const col = PAL.agent[g.agent]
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
  const { w: W, h } = g
  const L = lit ?? Infinity
  const hots: [number, number][] = !hot ? [] : typeof hot[0] === 'number' ? [hot as [number, number]] : (hot as [number, number][])
  const gn = gone ?? []
  const inR = (rs: [number, number][], i: number) => rs.some(([a, b]) => i >= a && i < b)
  const hk = clamp01(hotK)
  // the red marks: one rounded bar for each line of each hot range, drawn on from the left
  const marks: { x: number; y: number; w: number }[] = []
  for (const [a, b] of hots) {
    const byLine = new Map<number, PlacedWord[]>()
    g.words.filter((q) => q.i >= a && q.i < b && !inR(gn, q.i)).forEach((q) => byLine.set(q.line, [...(byLine.get(q.line) ?? []), q]))
    byLine.forEach((ln) => {
      const x0 = ln[0].x - 6, x1 = ln[ln.length - 1].x + ln[ln.length - 1].width + 6
      marks.push({ x: x0, y: ln[0].y - CARD.size * 0.86, w: (x1 - x0) * hk })
    })
  }
  return (
    <g transform={tf(x, y, s, r)} opacity={o}>
      <rect x={-W / 2} y={-h / 2} width={W} height={h} rx={18} fill={PAL.paper} opacity={1 - e} />
      <rect x={-W / 2} y={-h / 2} width={W} height={h} rx={18} fill="none" stroke={col} strokeWidth={6} />
      <rect x={-W / 2} y={-h / 2} width={14} height={h} rx={7} fill={col} opacity={1 - e} />
      {g.time && <text x={W / 2 - 22} y={-h / 2 + 40} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={26} fill={PAL.paperInk} opacity={1 - e}>{g.time}</text>}
      {hk > 0 && marks.map((m, i) => <rect key={i} x={m.x} y={m.y} width={m.w} height={CARD.size * 1.16} rx={8} fill={PAL.red} opacity={1 - e} />)}
      <g fontFamily={FONT} fontSize={CARD.size} opacity={1 - e}>
        {g.words.map((q) => {
          if (inR(gn, q.i)) return null
          const isHot = hk > 0.5 && inR(hots, q.i)
          const on = L === Infinity ? 1 : 0.28 + 0.72 * clamp01(L - q.i)
          return <text key={q.i} x={q.x} y={q.y} fontWeight={isHot ? 800 : 700} fill={PAL.paperInk} fillOpacity={on}>{q.w}</text>
        })}
      </g>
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

/** Where the lamp's two lanterns hang, in lamp units (for a scene's light, a ladder's top, a hand that relights it). */
export const LAMP_LIGHTS: [number, number][] = [[-62, -378], [62, -378]]

/**
 * The old city's street lamp, 450 tall, feet at the origin: a plinth, a fluted post, a scrolled cross-arm with two
 * lanterns and a finial (wide at the top, so it reads at 48 px). on 0..1 for both lanterns, or [left, right] for each
 * (a flicker is the scene's numbers); pool draws the warm circle it throws on the ground.
 */
export function StreetLamp({ x, y, s = 1, o, on = 1, pool = true }: At & { on?: number | [number, number]; pool?: boolean }) {
  const ls = typeof on === 'number' ? [clamp01(on), clamp01(on)] : [clamp01(on[0]), clamp01(on[1])]
  const l = Math.max(ls[0], ls[1])
  const lantern = (lx: number, ly: number, k: number, key: number) => (
    <g key={key} transform={`translate(${lx} ${ly})`}>
      {k > 0 && <circle r={64} fill={PAL.glass} opacity={0.2 * k} />}
      <path d="M0 -42 V-30" stroke={PAL.metalDark} strokeWidth={4} />
      <path d="M-16 -32 L16 -32 L22 -20 L-22 -20 Z" fill={PAL.metalDark} {...ink} strokeWidth={2.5} />
      <path d="M-15 -20 L-11 24 H11 L15 -20 Z" fill={k > 0 ? PAL.glass : PAL.dead} fillOpacity={k > 0 ? 0.35 + 0.65 * k : 1} {...ink} strokeWidth={2.5} />
      <path d="M0 -20 V24" stroke={PAL.metalDark} strokeWidth={2.5} />
      <path d={box(-14, 22, 28, 8, 3)} fill={PAL.metalDark} {...ink} strokeWidth={2} />
    </g>
  )
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      {pool && l > 0 && <ellipse rx={190} ry={32} fill={PAL.glass} opacity={0.2 * l} />}
      <path d="M-24 0 V-28 Q-24 -40 -12 -42 H12 Q24 -40 24 -28 V0 Z" fill={PAL.metalDark} {...ink} />
      <path d="M-8 -42 L-5 -396 H5 L8 -42 Z" fill={PAL.metalDark} {...ink} />
      <path d={box(-12, -200, 24, 12, 4)} fill={PAL.metal} {...ink} />
      <path d={box(-12, -120, 24, 10, 4)} fill={PAL.metal} {...ink} />
      <path d="M-62 -420 Q-62 -396 -30 -394 H30 Q62 -396 62 -420" fill="none" stroke={PAL.metalDark} strokeWidth={7} strokeLinecap="round" />
      <path d="M-30 -394 Q-14 -372 0 -372 Q14 -372 30 -394" fill="none" stroke={PAL.metalDark} strokeWidth={5} />
      {LAMP_LIGHTS.map(([lx, ly], i) => lantern(lx, ly, ls[i], i))}
      <path d="M-8 -396 Q0 -436 8 -396 Z" fill={PAL.metalDark} {...ink} strokeWidth={2} />
      <circle cy={-446} r={7} fill={PAL.metalDark} />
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

/** A food stall, 336 x 326, feet at the origin: a counter, two posts, a striped awning with its scalloped edge, one bulb
 * (bulb 0..1). children: the vendor, drawn behind the counter (stand him at about y -20, s 0.9). */
export function Stall({ x, y, s = 1, o, bulb = 1, stripe = '#E07A5F', children }: At & { bulb?: number; stripe?: string; children?: ReactNode }) {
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
      {children}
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

