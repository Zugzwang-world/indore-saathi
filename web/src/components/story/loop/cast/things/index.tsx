// The things (B14 contract, CAST-T). World things stand at their feet (origin on the ground, centred), at the world scale
// of base.ts: at the same s as a person they are in true proportion to her. Phone and ReportCard sit about their centre.
// Each takes { x, y, s } and its own few states, as numbers; none reads the clock. Only ReportCard carries words.
// Drawn in the pick's look (23:38): lamp-light, no ink outlines, lit by what is in the picture, a rim on the side that
// faces the light and a soft contact shadow under each; colours from LOOK (base.ts) until ART's tokens land.
import { useId, type ReactNode } from 'react'
import type { AgentId } from '../../../../../../shared/types'
import { summit, type SummitReportId } from '../../data'
import { Glow, Shadow, hash, warmUp } from '../../kit'
import { AGENT, PHONE, RimShape } from '../../art'
import { box, clamp01, LOOK, mix, PAL, tf, tint, uid, type At, rimW } from './base'
import { layoutWords, measure, type PlacedWord, type Weight } from './type'

export * from './base'
export { layoutWords, measure, type PlacedWord } from './type'

const FONT = "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"

// ------------------------------------------------------------------ phone and report

/** A phone, about its centre, 22 x 40 at s 1 (a hand's phone at world scale). glow 0..1 wakes its screen: a cool light
 * that falls on whatever is near it (a face from below). */
export function Phone({ x, y, s = 1, o, glow = 0, r = 0 }: At & { glow?: number; r?: number }) {
  const g = clamp01(glow)
  return (
    <g transform={tf(x, y, s, r)} opacity={o}>
      {g > 0 && <Glow x={0} y={0} r={60} color={PHONE.onFace} k={g * 0.6} />}
      <rect x={-11} y={-20} width={22} height={40} rx={4.5} fill={PHONE.edge} />
      <rect x={-10.4} y={-19.4} width={20.8} height={38.8} rx={4} fill={PHONE.body} transform="translate(0.6 0.6)" />
      <rect x={-8.5} y={-16.5} width={17} height={31} rx={2.5} fill={g > 0 ? tint(LOOK.lampOff, PHONE.screen, g) : LOOK.inside} />
      {g > 0.3 && <path d="M-5 -10 H5 M-5 -5 H3 M-5 0 H5" stroke={tint(PHONE.screen, PHONE.body, 0.55)} strokeWidth={1.6} opacity={g - 0.3} strokeLinecap="round" />}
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
      {h > 0 && <Glow x={w / 2} y={-CARD.size * 0.3} r={w * 0.7} color={LOOK.red} k={h * 0.45} />}
      {h > 0 && <rect x={-6} y={-CARD.size * 0.86} width={(w + 12) * h} height={CARD.size * 1.16} rx={8} fill={LOOK.red} />}
      <text fontFamily={FONT} fontWeight={h > 0.5 ? 800 : 700} fontSize={CARD.size} fill={LOOK.paperInk}>{text}</text>
    </g>
  )
}

/**
 * A report as a card, about its centre: a sheet of warm paper that gives its own soft light in the dark, its words, its
 * time in amber ink, and a band in its agent's colour down its left edge. 400 wide at s 1.
 * words/time default to the summit's sample report (loop.figs.json). lit: how many words are lit (fractional: the next
 * word warming; undefined: all). hot: word ranges [from, to) marked in red, hotK 0..1 drawing the mark on like a
 * highlighter; gone: word ranges lifted off (left as gaps); empty 0..1 drains the card to an outline (beat 2's hold).
 * compact: the card as an agent holds it, a small slip (120 x 70) in its agent's colour: dim paper lit from within, its
 * lines of words as light, its own glow round it (no cream box).
 */
export function ReportCard({ x, y, s = 1, o, r = 0, id, words, time, lit, hot, hotK = 1, gone, empty = 0, compact }: At & {
  id: SummitReportId; words?: string; time?: string; r?: number; lit?: number
  hot?: [number, number] | [number, number][]; hotK?: number; gone?: [number, number][]; empty?: number; compact?: boolean
}) {
  const pid = uid(useId())
  const g = cardGeom(id, words, time)
  const col = PAL.agent[g.agent]
  const e = clamp01(empty)
  const paper = (
    <defs>
      <linearGradient id={`${pid}p`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={LOOK.paper} />
        <stop offset="1" stopColor={LOOK.paperShade} />
      </linearGradient>
    </defs>
  )
  if (compact) {
    const slip = AGENT[g.agent]
    return (
      <g transform={tf(x, y, s, r)} opacity={o}>
        <defs>
          <radialGradient id={`${pid}s`} cx="0.42" cy="0.4" r="0.75">
            <stop offset="0" stopColor={tint(slip, LOOK.white, 0.42)} />
            <stop offset="0.55" stopColor={tint(slip, LOOK.night, 0.18)} />
            <stop offset="1" stopColor={tint(slip, LOOK.night, 0.5)} />
          </radialGradient>
        </defs>
        <Glow x={0} y={0} r={120} color={slip} k={0.55 * (1 - e)} />
        <rect x={-60} y={-35} width={120} height={70} rx={10} fill={`url(#${pid}s)`} opacity={1 - e} />
        {e > 0 && <rect x={-60} y={-35} width={120} height={70} rx={10} fill="none" stroke={LOOK.cream} strokeWidth={3} strokeDasharray="8 7" opacity={0.25 + 0.5 * e} />}
        <path d="M-36 -8 H38 M-36 10 H14" stroke={tint(slip, LOOK.white, 0.8)} strokeWidth={6} strokeLinecap="round" opacity={0.75 * (1 - e)} />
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
      {paper}
      <Glow x={0} y={0} r={W * 0.8} color={LOOK.lampOn} k={0.32 * (1 - e)} />
      <rect x={-W / 2 + 6} y={-h / 2 + 12} width={W} height={h} rx={18} fill={LOOK.shadow} opacity={0.35 * (1 - e)} />
      <rect x={-W / 2} y={-h / 2} width={W} height={h} rx={18} fill={`url(#${pid}p)`} opacity={1 - e} />
      {e > 0 && <rect x={-W / 2} y={-h / 2} width={W} height={h} rx={18} fill="none" stroke={LOOK.cream} strokeWidth={3} strokeDasharray="10 9" opacity={0.25 + 0.5 * e} />}
      <path d={box(-W / 2, -h / 2, 14, h, 7)} fill={col} opacity={1 - e} />
      {g.time && <text x={W / 2 - 22} y={-h / 2 + 40} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={26} fill={tint(LOOK.ember, LOOK.wood[2], 0.35)} opacity={1 - e}>{g.time}</text>}
      {hk > 0 && marks.map((m, i) => <rect key={i} x={m.x} y={m.y} width={m.w} height={CARD.size * 1.16} rx={8} fill={LOOK.red} opacity={1 - e} />)}
      <g fontFamily={FONT} fontSize={CARD.size} opacity={1 - e}>
        {g.words.map((q) => {
          if (inR(gn, q.i)) return null
          const isHot = hk > 0.5 && inR(hots, q.i)
          const on = L === Infinity ? 1 : 0.28 + 0.72 * clamp01(L - q.i)
          return <text key={q.i} x={q.x} y={q.y} fontWeight={isHot ? 800 : 700} fill={LOOK.paperInk} fillOpacity={on}>{q.w}</text>
        })}
      </g>
    </g>
  )
}

// ------------------------------------------------------------------ the summit's street

/** A vertical or horizontal gradient from a list of colours, evenly spaced. */
function Grad({ id, c, v, o }: { id: string; c: readonly string[]; v?: boolean; o?: number[] }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={v ? 0 : 1} y2={v ? 1 : 0}>
      {c.map((col, i) => (
        <stop key={i} offset={i / (c.length - 1)} stopColor={col} stopOpacity={o?.[i] ?? 1} />
      ))}
    </linearGradient>
  )
}

/** A soft pool of light on the ground under a thing, rx wide (a lamp's, a bulb's, a headlamp's). */
function Pool({ x, rx, color = LOOK.lampOn, k }: { x: number; rx: number; color?: string; k: number }) {
  if (k <= 0) return null
  return (
    <g transform={`translate(${x} 0) scale(1 0.18)`}>
      <Glow x={0} y={0} r={rx} color={color} k={k} />
    </g>
  )
}

/** A municipal bin, 92 x 124, feet at the origin. full 0..1: 0 lid shut and clean, 0.5 brimming, 1 overflowing, its lid
 * pushed up and a spill on the ground. */
export function Bin({ x, y, s = 1, o, full = 0, color = LOOK.leaf }: At & { full?: number; color?: string }) {
  const id = uid(useId())
  const f = clamp01(full)
  const lid = f > 0.4 ? -24 * clamp01((f - 0.4) / 0.4) : 0
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <defs>
        <Grad id={`${id}b`} c={[tint(color, LOOK.night, 0.55), tint(color, LOOK.white, 0.08), color, tint(color, LOOK.night, 0.6)]} />
      </defs>
      <Shadow x={0} y={2} w={110} />
      {f > 0.7 && (
        <g opacity={clamp01((f - 0.7) / 0.3)}>
          <path d="M-92 0 Q-86 -20 -64 -16 Q-54 -28 -40 -10 L-36 0 Z" fill={LOOK.cloth.khaki.shade} />
          <path d="M-84 -4 Q-74 -14 -60 -10" stroke={LOOK.cloth.khaki.lit} strokeWidth={2.5} fill="none" opacity={0.6} />
          <path d="M48 0 Q54 -18 72 -12 Q88 -14 86 0 Z" fill={LOOK.steel.base} />
          <path d="M-70 -6 q8 -10 16 -2 q-8 4 -16 2 Z" fill={LOOK.cane[0]} />
          <rect x={56} y={-26} width={14} height={18} rx={3} fill={LOOK.cream} opacity={0.75} transform="rotate(-18 63 -17)" />
        </g>
      )}
      <RimShape d="M-40 0 L-46 -112 L46 -112 L40 0 Z" fill={`url(#${id}b)`} rim={LOOK.rim} w={rimW(s)} light={250} />
      <path d="M-28 -96 L-26 -16 M0 -96 V-16 M28 -96 L26 -16" stroke={tint(color, LOOK.night, 0.66)} strokeWidth={4} opacity={0.6} strokeLinecap="round" />
      {f > 0.2 && (
        <g>
          <path d={`M-46 -112 Q-38 ${-112 - 32 * f} -12 ${-112 - 24 * f} Q4 ${-112 - 48 * f} 24 ${-112 - 28 * f} Q42 ${-112 - 34 * f} 46 -112 Z`} fill={LOOK.cloth.khaki.base} />
          <path d={`M-38 ${-112 - 16 * f} Q-20 ${-112 - 30 * f} -8 ${-112 - 22 * f}`} stroke={LOOK.cloth.khaki.lit} strokeWidth={3} fill="none" opacity={0.5} />
          {f > 0.55 && <path d={`M-22 ${-112 - 28 * f} l12 -16 l14 12 Z`} fill={LOOK.paperShade} opacity={0.85} />}
          {f > 0.55 && <circle cx={20} cy={-112 - 34 * f} r={8} fill={LOOK.cloth.rose.base} opacity={0.85} />}
        </g>
      )}
      <g transform={`rotate(${lid.toFixed(1)} -50 -114)`}>
        <path d={box(-52, -124, 104, 13, 5)} fill={tint(color, LOOK.night, 0.25)} />
        <path d="M-48 -123 H48" stroke={LOOK.rim} strokeWidth={2} opacity={0.4} />
      </g>
    </g>
  )
}

/** Where the lamp's lantern hangs, in lamp units (the centre of its glass): for a scene's light, a ladder's top, a hand
 * that relights it. One lantern now (the pick's lamp); kept as a list so a scene can map over it. */
export const LAMP_LIGHTS: [number, number][] = [[104, -384]]

/** A lamp's level at t for a state a beat names: dead 0; flicker: mostly dark with a few short catches (its own pattern
 * from `seed`); warming: KIT's warmUp from `start` over `dur`; on 1. A helper of t, for the scene to pass as `on`. */
export function lampLevel(state: 'dead' | 'flicker' | 'warming' | 'on', t: number, start = 0, seed = 1, dur = 1800): number {
  if (state === 'dead') return 0
  if (state === 'on') return 1
  if (state === 'warming') return warmUp(t, start, dur, seed)
  const slot = Math.floor(t / 90)
  const h = hash(seed, slot)
  return h > 0.86 ? 0.25 + 0.5 * hash(seed + 1, slot) : h > 0.8 ? 0.08 : 0
}

/**
 * The old city's street lamp, 450 tall, feet at the origin: a plinth, a fluted iron post and a swan neck from which one
 * lantern hangs (LAMP_LIGHTS), wide at the top so it reads at 48 px. on 0..1 (or [a, b], the brighter counts): how lit
 * (lampLevel gives dead, flickering, warming up and on). pool: the warm pool it throws on the road. It has a little
 * personality: a face on its glass. wake 0..1 (default: follows on) lifts its drooping head and opens its eyes; yawn
 * 0..1 opens its mouth (beat 5's wake-up). face false leaves the glass plain (a lamp in a row). swing: degrees the
 * lantern swings on its hook (follow-through when a hand or a ladder touches it; pass KIT's spring or a damped sway).
 */
export function StreetLamp({ x, y, s = 1, o, on = 1, pool = true, wake, yawn = 0, face = true, swing = 0, flip }: At & {
  on?: number | [number, number]; pool?: boolean; wake?: number; yawn?: number; face?: boolean; swing?: number; flip?: boolean
}) {
  const id = uid(useId())
  const l = typeof on === 'number' ? clamp01(on) : Math.max(clamp01(on[0]), clamp01(on[1]))
  const w = clamp01(wake ?? l * 1.6)
  const yw = clamp01(yawn)
  const [gx, gy] = LAMP_LIGHTS[0]
  const droop = (1 - w) * 11 + swing
  const glass = l > 0.02 ? tint(LOOK.lampOff, LOOK.lampOn, 0.35 + 0.65 * l) : LOOK.lampOff
  const featur = l > 0.3 ? tint(LOOK.brass[0], LOOK.wood[2], l) : LOOK.lampOffRim
  const eyeOpen = w * (1 - yw * 0.5)
  return (
    <g transform={tf(x, y, s, 0, flip)} opacity={o}>
      <defs>
        <Grad id={`${id}i`} c={[LOOK.shadow, LOOK.darkLit, LOOK.dark]} />
      </defs>
      {pool && <Pool x={gx} rx={300} k={l * 0.85} />}
      <Shadow x={0} y={2} w={70} />
      <path d="M-26 0 V-26 Q-26 -40 -12 -44 H12 Q26 -40 26 -26 V0 Z" fill={`url(#${id}i)`} />
      <path d="M-9 -44 L-5 -404 H5 L9 -44 Z" fill={`url(#${id}i)`} />
      <path d={box(-13, -206, 26, 12, 4)} fill={LOOK.darkLit} />
      <path d={box(-13, -126, 26, 10, 4)} fill={LOOK.darkLit} />
      {/* The swan neck and its scroll, the iron's edge catching the light. */}
      <path d={`M0 -400 Q0 -446 46 -446 L${gx + 4} -446`} stroke={LOOK.dark} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M2 -360 Q34 -366 32 -396 Q28 -420 4 -414" stroke={LOOK.dark} strokeWidth={4.5} fill="none" />
      <path d={`M5 -402 Q5 -441 ${gx} -441`} stroke={LOOK.rim} strokeWidth={rimW(s)} fill="none" opacity={0.45 + 0.35 * l} />
      <path d="M4 -44 L4 -398" stroke={LOOK.rim} strokeWidth={rimW(s, 2)} opacity={0.4 + 0.3 * l} />
      {/* The lantern: it hangs from the hook and droops when asleep. */}
      <g transform={`rotate(${droop.toFixed(2)} ${gx} -446)`}>
        {l > 0.02 && <Glow x={gx} y={gy} r={230} color={LOOK.lampOn} k={l * 0.9} />}
        <path d={`M${gx} -446 V-436`} stroke={LOOK.dark} strokeWidth={4} />
        <path d={`M${gx - 34} -414 L${gx} -436 L${gx + 34} -414 Z`} fill={LOOK.dark} />
        <circle cx={gx} cy={-440} r={6} fill={LOOK.dark} />
        <path d={`M${gx - 28} -414 L${gx + 28} -414 L${gx + 21} -352 L${gx - 21} -352 Z`} fill={glass} />
        {l > 0.02 && <path d={`M${gx - 15} -406 L${gx + 15} -406 L${gx + 11} -360 L${gx - 11} -360 Z`} fill={LOOK.lampHot} opacity={0.75 * l} />}
        <path d={`M${gx - 30} -416 H${gx + 30}`} stroke={LOOK.dark} strokeWidth={5} strokeLinecap="round" />
        <path d={`M${gx - 24} -352 L${gx + 24} -352 L${gx + 12} -340 L${gx - 12} -340 Z`} fill={LOOK.dark} />
        <path d={`M${gx - 28} -414 L${gx - 21} -352`} stroke={LOOK.dark} strokeWidth={3} />
        <path d={`M${gx + 28} -414 L${gx + 21} -352`} stroke={LOOK.dark} strokeWidth={3} />
        {face && (
          <g stroke={featur} strokeLinecap="round" fill="none" opacity={l > 0.3 ? 0.55 : 0.85}>
            {eyeOpen < 0.35 ? (
              <>
                <path d={`M${gx - 14} -392 q5 4 10 0`} strokeWidth={2.6} />
                <path d={`M${gx + 4} -392 q5 4 10 0`} strokeWidth={2.6} />
              </>
            ) : (
              <>
                <ellipse cx={gx - 9} cy={-392} rx={2.6} ry={3.4 * eyeOpen} fill={featur} stroke="none" />
                <ellipse cx={gx + 9} cy={-392} rx={2.6} ry={3.4 * eyeOpen} fill={featur} stroke="none" />
                <path d={`M${gx - 14} ${-399 + 2 * (1 - w)} l8 ${-1 + 2 * (1 - w)}`} strokeWidth={2} />
                <path d={`M${gx + 14} ${-399 + 2 * (1 - w)} l-8 ${-1 + 2 * (1 - w)}`} strokeWidth={2} />
              </>
            )}
            {yw > 0.05 ? (
              <ellipse cx={gx} cy={-374} rx={3 + 3 * yw} ry={2 + 6 * yw} fill={featur} stroke="none" />
            ) : w > 0.6 ? (
              <path d={`M${gx - 5} -376 q5 4 10 0`} strokeWidth={2.2} />
            ) : (
              <path d={`M${gx - 4} -375 h8`} strokeWidth={2.2} />
            )}
          </g>
        )}
      </g>
    </g>
  )
}

/** A car seen from the side, 520 x 186, feet (between the wheels) at the origin, facing right. lights 0..1 its head and
 * tail lights (with the headlamps' beam on the road); brake 0..1 reddens the tail. */
export function Car({ x, y, s = 1, o, color = LOOK.steel.base, lights = 0, brake = 0, flip }: At & { color?: string; lights?: number; brake?: number; flip?: boolean }) {
  const id = uid(useId())
  const li = clamp01(lights)
  const br = Math.max(clamp01(brake), 0.45 * li)
  const wheel = (wx: number) => (
    <g transform={`translate(${wx} -38)`}>
      <circle r={38} fill={LOOK.dark} />
      <circle r={20} fill={LOOK.ironLit} />
      <path d="M-14 -14 A20 20 0 0 1 14 -14" fill="none" stroke={LOOK.rim} strokeWidth={2} opacity={0.3} strokeLinecap="round" />
    </g>
  )
  const body = 'M-256 -44 Q-262 -96 -220 -104 L-140 -110 Q-100 -176 -10 -180 L70 -178 Q140 -174 184 -112 L240 -102 Q266 -94 262 -48 L256 -36 H-250 Z'
  return (
    <g transform={tf(x, y, s, 0, flip)} opacity={o}>
      <defs>
        <Grad id={`${id}b`} c={[tint(color, LOOK.white, 0.1), color, tint(color, LOOK.night, 0.55), tint(color, LOOK.night, 0.75)]} v />
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={LOOK.lampHot} stopOpacity={0.55} />
          <stop offset="1" stopColor={LOOK.lampHot} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Shadow x={0} y={2} w={540} />
      {li > 0 && <path d="M252 -94 L560 -150 L600 -6 L252 -78 Z" fill={`url(#${id}h)`} opacity={li} />}
      {li > 0 && <Pool x={420} rx={220} color={LOOK.lampHot} k={li * 0.6} />}
      <RimShape d={body} fill={`url(#${id}b)`} rim={LOOK.rim} w={rimW(s, 3)} light={270} />
      <path d="M-120 -112 Q-86 -164 -12 -166 L-12 -112 Z M6 -112 L6 -166 L60 -164 Q118 -160 160 -112 Z" fill={LOOK.glass.dark} />
      <path d="M-96 -120 L-60 -158 M30 -120 L64 -158" stroke={LOOK.cool} strokeWidth={6} opacity={0.12} strokeLinecap="round" />
      <path d="M-250 -70 H256" stroke={tint(color, LOOK.night, 0.6)} strokeWidth={2} opacity={0.7} />
      <rect x={232} y={-96} width={24} height={14} rx={5} fill={li > 0 ? LOOK.lampHot : LOOK.lampOffRim} />
      {li > 0 && <Glow x={248} y={-89} r={60} color={LOOK.lampHot} k={li} />}
      <rect x={-258} y={-96} width={14} height={16} rx={4} fill={tint(LOOK.cloth.maroon.shade, LOOK.red, br)} />
      {br > 0 && <Glow x={-252} y={-88} r={50} color={LOOK.red} k={br} />}
      {wheel(-160)}
      {wheel(160)}
    </g>
  )
}

/** Where a passenger sits in the auto, in its own units: on the back bench, in the open side (put a seated Citizen here,
 * then the auto draws its canopy's pillar and its body over his legs). */
export const AUTO_SEAT = { x: -96, y: -44 }

/** An auto-rickshaw from the side, about 370 x 264, feet at the origin, facing right: a yellow canopy that sweeps down at
 * the back, a green tub, the driver's seat under the front of the canopy, its headlamp on the nose (lights 0..1).
 * children: the passenger on the back bench (AUTO_SEAT), drawn between the dark cabin and the body. Shapes from the
 * trial's d1 auto (loop/trial/d1/a.tsx), turned to face right. */
export function Auto({ x, y, s = 1, o, flip, lights = 0, children }: At & { flip?: boolean; lights?: number; children?: ReactNode }) {
  const id = uid(useId())
  const li = clamp01(lights)
  // d1's auto faces left and is about 170 x 106: turned and scaled to this one's units.
  const K = 'scale(-2.15 2.45)'
  return (
    <g transform={tf(x, y, s, 0, flip)} opacity={o}>
      <defs>
        <Grad id={`${id}g`} c={[tint(LOOK.leaf, LOOK.white, 0.12), LOOK.leaf, LOOK.leafDk]} v />
        <Grad id={`${id}y`} c={[LOOK.autoYellowLit, LOOK.autoYellow, LOOK.autoYellowDk]} v />
      </defs>
      <Shadow x={0} y={2} w={390} />
      {li > 0 && <Pool x={250} rx={170} color={LOOK.lampHot} k={li * 0.6} />}
      <g transform={K}>
        <rect x={10} y={-92} width={70} height={56} fill={LOOK.inside} />
      </g>
      {children}
      <g transform={K}>
        <path d="M-82 -12 L84 -12 L86 -36 L44 -38 Q32 -58 0 -58 L-58 -58 L-80 -52 Q-88 -30 -82 -12 Z" fill={`url(#${id}g)`} />
        <path d="M-82 -14 L84 -14" stroke={LOOK.leafDk} strokeWidth={2} />
        <path d="M-78 -50 L-58 -56 L0 -56 Q30 -56 42 -38" stroke={tint(LOOK.leaf, LOOK.white, 0.45)} strokeWidth={1.2} fill="none" opacity={0.6} />
        <path d="M-72 -56 C-70 -96 -30 -106 10 -106 L66 -106 Q84 -104 84 -86 L84 -36 L76 -36 L76 -92 L-18 -94 Q-50 -90 -60 -56 Z" fill={`url(#${id}y)`} />
        <path d="M-72 -56 C-70 -96 -30 -106 10 -106 L66 -106 Q84 -104 84 -92" stroke={LOOK.autoYellowLit} strokeWidth={1.4} fill="none" opacity={0.8} />
        <path d="M-60 -57 L-46 -90" stroke={LOOK.glass.dark} strokeWidth={2.4} opacity={0.85} />
        <path d="M-56 -60 L-46 -84" stroke={LOOK.cool} strokeWidth={1.2} opacity={0.25} />
        <rect x={-88} y={-34} width={7} height={8} rx={2.5} fill={li > 0 ? LOOK.lampHot : LOOK.lampOffRim} />
        <rect x={80} y={-34} width={5} height={7} rx={2} fill={tint(LOOK.cloth.maroon.shade, LOOK.red, 0.3 + 0.7 * li)} />
      </g>
      {li > 0 && <Glow x={182} y={-74} r={80} color={LOOK.lampHot} k={li} />}
      {[-134, 138].map((wx) => (
        <g key={wx} transform={`translate(${wx} -30)`}>
          <circle r={30} fill={LOOK.dark} />
          <circle r={11} fill={LOOK.ironLit} />
        </g>
      ))}
    </g>
  )
}

/** A food stall, 336 x 326, feet at the origin: a counter, two posts, a striped awning with its scalloped edge, one bulb
 * (bulb 0..1) that lights the awning from under and the counter. children: the vendor, drawn behind the counter (stand
 * him at about y -20, s 0.9). */
export function Stall({ x, y, s = 1, o, bulb = 1, stripe = LOOK.cloth.rose.base, children }: At & { bulb?: number; stripe?: string; children?: ReactNode }) {
  const id = uid(useId())
  const b = clamp01(bulb)
  const n = 8
  const top = -326, eave = -282
  const lit = (c: string) => tint(tint(c, LOOK.night, 0.45), c, 0.35 + 0.65 * b)
  const base = lit(LOOK.print.motif)
  const st = lit(stripe)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <defs>
        <Grad id={`${id}w`} c={[tint(LOOK.wood[0], LOOK.lampOn, 0.25 * b), LOOK.wood[1], LOOK.wood[2]]} v />
      </defs>
      <Shadow x={0} y={2} w={360} />
      <Pool x={0} rx={260} k={b * 0.7} />
      <path d={box(-150, -300, 10, 300)} fill={LOOK.wood[2]} />
      <path d={box(140, -300, 10, 300)} fill={LOOK.wood[2]} />
      {b > 0 && <Glow x={0} y={-240} r={220} color={LOOK.lampOn} k={b * 0.8} />}
      <path d={`M-168 ${eave} L-150 ${top} H150 L168 ${eave} Z`} fill={base} />
      {Array.from({ length: n }, (_, i) => (i % 2 ? <path key={i} d={`M${-150 + i * (300 / n)} ${top} H${-150 + (i + 1) * (300 / n)} L${-168 + ((i + 1) * 336) / n} ${eave} H${-168 + (i * 336) / n} Z`} fill={st} /> : null))}
      <path d={`M-150 ${top} H150`} stroke={tint(base, LOOK.white, 0.4)} strokeWidth={3} opacity={0.6} />
      {Array.from({ length: n }, (_, i) => <path key={`s${i}`} d={`M${-168 + (i * 336) / n} ${eave} a${336 / n / 2} ${336 / n / 2 * 0.8} 0 0 0 ${336 / n} 0 Z`} fill={i % 2 ? st : base} />)}
      {/* The underside of the awning, lit by the bulb. */}
      <path d={`M-168 ${eave} H168`} stroke={tint(LOOK.wood[2], LOOK.lampOn, b * 0.6)} strokeWidth={3} />
      <path d="M0 -282 V-262" stroke={LOOK.dark} strokeWidth={2} />
      <circle cx={0} cy={-252} r={10} fill={b > 0 ? tint(LOOK.lampOff, LOOK.lampHot, b) : LOOK.lampOff} />
      {children}
      <path d={box(-144, -110, 288, 110, 6)} fill={`url(#${id}w)`} />
      <path d="M-120 -86 H120 M-120 -50 H120" stroke={LOOK.wood[2]} strokeWidth={3} opacity={0.7} />
      <path d={box(-156, -124, 312, 16, 5)} fill={tint(LOOK.wood[0], LOOK.lampOn, 0.35 * b)} />
      <path d="M-152 -123 H152" stroke={LOOK.lampHot} strokeWidth={2} opacity={0.2 + 0.5 * b} />
      <ellipse cx={-60} cy={-130} rx={40} ry={10} fill={LOOK.steel.base} />
      <ellipse cx={-60} cy={-133} rx={34} ry={6} fill={tint(LOOK.wood[2], LOOK.cloth.marigold.base, b)} />
      <path d={box(30, -150, 60, 28, 6)} fill={tint(LOOK.wood[0], LOOK.cloth.marigold.lit, b)} />
    </g>
  )
}

/** Sanitation's hand cart, 220 x 140, feet at the origin: a tub on two wheels, a handle. roll: the wheels' turn in
 * degrees; load 0..1 fills the tub. */
export function CrewCart({ x, y, s = 1, o, roll = 0, load = 0, flip }: At & { roll?: number; load?: number; flip?: boolean }) {
  const id = uid(useId())
  const col = PAL.agent.sanitation
  const wheel = (wx: number) => (
    <g transform={`translate(${wx} -28) rotate(${roll.toFixed(1)})`}>
      <circle r={28} fill={LOOK.dark} />
      <circle r={20} fill={LOOK.ironLit} />
      <path d="M-20 0 H20 M0 -20 V20" stroke={LOOK.dark} strokeWidth={3} />
    </g>
  )
  const l = clamp01(load)
  return (
    <g transform={tf(x, y, s, 0, flip)} opacity={o}>
      <defs>
        <Grad id={`${id}t`} c={[tint(col, LOOK.white, 0.15), col, tint(col, LOOK.night, 0.6)]} v />
      </defs>
      <Shadow x={0} y={2} w={230} />
      <path d="M70 -76 L126 -104" stroke={LOOK.wood[1]} strokeWidth={8} strokeLinecap="round" />
      {l > 0 && <path d={`M-74 -134 Q-30 ${-134 - 26 * l} 0 ${-134 - 14 * l} Q40 ${-134 - 30 * l} 74 -134 Z`} fill={LOOK.cloth.khaki.base} />}
      <RimShape d="M-82 -136 L82 -136 L70 -52 L-70 -52 Z" fill={`url(#${id}t)`} rim={LOOK.rim} w={rimW(s)} light={250} />
      {wheel(-44)}
      {wheel(44)}
    </g>
  )
}

/** A traffic cone, 56 x 92, feet at the origin, with its reflective band (lit 0..1: a headlamp catching it). */
export function Cone({ x, y, s = 1, o, lit = 0 }: At & { lit?: number }) {
  const id = uid(useId())
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <defs>
        <Grad id={`${id}c`} c={[LOOK.clay[0], LOOK.clay[1], LOOK.clay[2]]} />
      </defs>
      <Shadow x={0} y={1} w={64} />
      <path d={box(-30, -8, 60, 8, 3)} fill={LOOK.clay[2]} />
      <path d="M-22 -8 L-6 -92 H6 L22 -8 Z" fill={`url(#${id}c)`} />
      <path d="M-15 -42 L-11 -60 H11 L15 -42 Z" fill={tint(LOOK.steel.lit, LOOK.white, clamp01(lit))} />
      {lit > 0 && <Glow x={0} y={-51} r={30} color={LOOK.cream} k={clamp01(lit) * 0.6} />}
    </g>
  )
}

/** The summit's banner on two poles, w wide (default 460) and 380 tall, feet at the origin (between the poles). sway
 * -1..1 bellies the cloth; text: plain words a beat names (never a logo). */
export function Banner({ x, y, s = 1, o, w = 460, sway = 0, text, color = LOOK.rani }: At & { w?: number; sway?: number; text?: string; color?: string }) {
  const id = uid(useId())
  const b = 14 * sway
  const L = -w / 2, R = w / 2
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <defs>
        <Grad id={`${id}c`} c={[tint(color, LOOK.night, 0.45), color, tint(color, LOOK.white, 0.1), color, tint(color, LOOK.night, 0.5)]} />
      </defs>
      <path d={`M${L} 0 V-380 M${R} 0 V-380`} stroke={LOOK.dark} strokeWidth={9} strokeLinecap="round" />
      <path d={`M${L + 3} -6 V-378 M${R + 3} -6 V-378`} stroke={LOOK.rim} strokeWidth={2} opacity={0.25} />
      <path d={`M${L + 4} -372 Q0 ${-372 + b} ${R - 4} -372 L${R - 4} -262 Q0 ${-262 + b * 1.6} ${L + 4} -262 Z`} fill={`url(#${id}c)`} />
      <path d={`M${L + 4} -262 ${Array.from({ length: 10 }, (_, i) => `Q${mix(L + 4, R - 4, (i + 0.5) / 10)} ${-262 + b * 1.6 * Math.sin((Math.PI * (i + 0.5)) / 10) + 16} ${mix(L + 4, R - 4, (i + 1) / 10)} ${-262 + b * 1.6 * Math.sin((Math.PI * (i + 1)) / 10)}`).join(' ')} Z`} fill={LOOK.print.motif} />
      {text && <text x={0} y={-306 + b * 0.8} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={LOOK.cream}>{text}</text>}
    </g>
  )
}

/**
 * A report in flight: a spark of light in its agent's colour (it keeps that colour all chapter), about its centre, 12
 * across with its glow about 90. trail: earlier points of its arc, newest first (the scene samples its own path, e.g.
 * KIT's along()), drawn as fading beads behind it. k 0..1 its brightness.
 */
export function Spark({ x, y, s = 1, o, color = LOOK.rose, trail = [], k = 1 }: At & { color?: string; trail?: [number, number][]; k?: number }) {
  const kk = clamp01(k)
  if (kk <= 0) return null
  const n = trail.length
  return (
    <g opacity={o}>
      {trail.map(([tx, ty], i) => (
        <circle key={i} cx={tx} cy={ty} r={s * Math.max(0.8, 5 - (i * 4) / Math.max(1, n))} fill={color} opacity={kk * 0.55 * (1 - i / Math.max(1, n))} />
      ))}
      <g transform={tf(x, y, s)}>
        <Glow x={0} y={0} r={46} color={color} k={kk} />
        <circle r={6} fill={tint(color, LOOK.white, 0.75)} opacity={kk} />
      </g>
    </g>
  )
}

/** A soft round light on anything (KIT's Glow, kept under its stub name). */
export function SoftLight({ x, y, r, color = LOOK.lampOn, k = 1 }: { x: number; y: number; r: number; color?: string; k?: number }) {
  return <Glow x={x} y={y} r={r} color={color} k={k} />
}
