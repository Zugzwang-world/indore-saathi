// B16 (C81): the infographic kit. One kit for every rebuilt screen of chapter 6 (presses 4 to 10), so they read as one
// system and a number's origin looks the same everywhere (docs/briefs/B16-loop-round-4.md, "The infographic kit").
// SVG, pictures of `t` (beat or step ms): no clock, no randomness, no CSS animation. On plain.tsx's type and tones.
//   import { Slips, Gauge, Bar, Sum, Fly, RankList, Tile, TreeMark, Tick, readMs, paceOf } from '../../kit/info'
// THE LEAD'S SIGNATURES (T+10): every export below keeps its name and props. KIT fills the bodies by T+30 and may add
// optional props; lanes lay out against these and never fork them. Until KIT lands, the bodies are plain stand-ins.
import type { ReactElement, ReactNode } from 'react'
import { alpha } from '../art'
import { C, clamp01, ease } from '../engine/kit'
import { PT, TONE, WEIGHT, Words, est, write, type Tone } from './plain'

// ---- pacing (C79; "Pacing" in the brief) -------------------------------------------------------------------------------

/** One landing or travel on a step's cue sheet. Times are ms from the step's start, at rate 1. */
export interface Cue {
  /** When it starts. */
  at: number
  /** How long it takes to land (a text's write) or to travel. */
  dur: number
  /** The words it lands, as the screen writes them ('' for a shape or a travel with no new words). Numbers count as words. */
  words: string
  /** text: words land; number: a figure lands; row: a row of a table lands (see `table`); travel: something moves to show
   *  a cause (at least 900 ms, start and end on screen); shape: a drawing with no words (a bar, a tick, a line). */
  kind: 'text' | 'number' | 'row' | 'travel' | 'shape'
  /** Rows of one table share an id: once its first row has had its read time, later rows land at least 1.4 s apart. */
  table?: string
  /** Not read by the audience (the band, the footer, the sample words): ignored by the rule, like data-pace="off". */
  off?: boolean
  note?: string
}
/** A step's cue sheet: its length (ms at rate 1) and its cues in order. The scene reads its times from it (one source). */
export interface CueSheet { id: string; len: number; cues: Cue[] }

/** Read time after a text lands: 0.9 s + 0.3 s a word (numbers count as words). A five-word label: 2,400 ms. */
export function readMs(text: string): number {
  const n = text.trim() ? text.trim().split(/\s+/).length : 0
  return n ? 900 + 300 * n : 0
}

/** The pacing rule's problems on a cue sheet, one line each ([] when it passes): read time between landings (rows of one
 *  table: 1.4 s apart after the first row's read time), travel at least 900 ms, at most one meaningful thing at once, the
 *  last arrival at least 2 s before the end. */
export function paceOf(sheet: CueSheet): string[] {
  const out: string[] = []
  const cues = sheet.cues.filter((c) => !c.off).slice().sort((a, b) => a.at - b.at)
  let prev: Cue | null = null
  for (const c of cues) {
    if (c.kind === 'travel' && c.dur < 900) out.push(`${sheet.id}: travel at ${c.at} takes ${c.dur} ms (< 900)`)
    if (prev) {
      const prevEnd = prev.at + prev.dur
      const sameTable = prev.kind === 'row' && c.kind === 'row' && prev.table && prev.table === c.table
      const need = sameTable ? 1400 : readMs(prev.words)
      const gap = c.at - prevEnd
      if (prev.words && gap < need) out.push(`${sheet.id}: "${c.words || c.kind}" at ${c.at} lands ${gap} ms after "${prev.words}" (needs ${need})`)
      if (!prev.words && c.at < prevEnd) out.push(`${sheet.id}: "${c.words || c.kind}" at ${c.at} starts before the ${prev.kind} at ${prev.at} ends (one thing at a time)`)
    }
    prev = c
  }
  const last = cues.reduce((m, c) => Math.max(m, c.at + c.dur), 0)
  if (last > sheet.len - 2000) out.push(`${sheet.id}: last arrival ends at ${last}, less than 2000 ms before the end (${sheet.len})`)
  return out
}

// ---- pieces --------------------------------------------------------------------------------------------------------------

/** A count drawn as report slips (rule 4: a slip, the bins card's shape, small, is one report): `before` faint (earlier
 *  reports), `after - before` bright (tonight's), then its number. Slips land left to right from `at` over `dur`; the
 *  bright ones last. `label`: a name of five words at most, under or beside. */
export interface SlipsProps {
  x: number; y: number; before: number; after: number; t: number; at: number; dur?: number
  /** One slip's height in units (its width is 0.72 of it). */
  size?: number
  label?: string; number?: boolean; o?: number
  /** 'row': slips in a row, the number at the right; 'stack': overlapping like a short pile. */
  layout?: 'row' | 'stack'
}
export function Slips({ x, y, before, after, t, at, dur = 900, size = 40, label, number = true, o = 1 }: SlipsProps): ReactElement | null {
  const k = write(t, at, dur)
  if (o <= 0 || k <= 0) return null
  const w = size * 0.72, gap = size * 0.18
  return (
    <g opacity={o}>
      {Array.from({ length: Math.max(after, before) }, (_, i) => {
        const on = k * Math.max(1, after) > i
        const bright = i >= before
        return on ? <rect key={i} x={x + i * (w + gap)} y={y - size} width={w} height={size} rx={size * 0.12} fill={bright ? C.accent : 'none'} stroke={bright ? C.accent : alpha(C.fg, 0.45)} strokeWidth={2} /> : null
      })}
      {number && k >= 1 && <Words x={x + Math.max(after, 1) * (w + gap) + gap} y={y - size * 0.22} text={String(after)} size={PT.big} weight={WEIGHT.big} tone="bright" />}
      {label && <Words x={x} y={y + PT.body * 1.3} text={label} size={PT.body} tone="quiet" o={k} />}
    </g>
  )
}

/** A gauge: a scale 0..max over `w` units, the threshold as a tick with its words ("more than 9"), tonight's value as a
 *  bright marker with its number, and the side it falls on lit: Yes (value above the threshold) or No. The marker lands at
 *  `landAt` (it arrives from wherever the caller flies it from), the answer lights at `answerAt`. */
export interface GaugeProps {
  x: number; y: number; w: number; max: number
  /** The tree's threshold as a whole number ("more than 9": yes when value > threshold). */
  threshold: number; thresholdLabel: string
  value: number; valueLabel?: string
  t: number; at: number; landAt: number; answerAt: number
  yes: string; no: string
  o?: number
  /** quiet once a later gauge is the newest (rule 1). */
  tone?: Tone
}
export function Gauge({ x, y, w, max, threshold, thresholdLabel, value, valueLabel, t, at, landAt, answerAt, yes, no, o = 1, tone = 'plain' }: GaugeProps): ReactElement | null {
  const k = write(t, at, 500)
  if (o <= 0 || k <= 0) return null
  const sx = (v: number) => x + (w * clamp01(v / max))
  const isYes = value > threshold
  const lit = write(t, answerAt, 400)
  const m = write(t, landAt, 300)
  return (
    <g opacity={o * k}>
      <line x1={x} x2={x + w} y1={y} y2={y} stroke={alpha(C.fg, 0.35)} strokeWidth={3} />
      <rect x={isYes ? sx(threshold) : x} y={y - 7} width={isYes ? x + w - sx(threshold) : sx(threshold) - x} height={14} rx={7} fill={alpha(C.accent, 0.35 * lit)} />
      <line x1={sx(threshold)} x2={sx(threshold)} y1={y - 22} y2={y + 22} stroke={TONE[tone]} strokeWidth={3} />
      <Words x={sx(threshold)} y={y - 30} text={thresholdLabel} size={PT.min} tone="quiet" anchor="middle" />
      {m > 0 && <rect x={sx(value) - 5} y={y - 20} width={10} height={40} rx={3} fill={C.accent} opacity={m} />}
      {m > 0 && <Words x={sx(value)} y={y + 50} text={valueLabel ?? String(value)} size={PT.head} weight={WEIGHT.head} tone="bright" anchor="middle" o={m} />}
      <Words x={x + w + 24} y={y + 12} text={isYes ? yes : no} size={PT.head} weight={WEIGHT.head} tone={tone === 'quiet' ? 'quiet' : 'bright'} o={lit} />
    </g>
  )
}

/** A bar whose length is `value` on a scale of `max` over `w` units (a size that stands for a number is in proportion to
 *  it); grows from `from` (default 0) to `value` from `at` over `dur`. */
export interface BarProps { x: number; y: number; w: number; h?: number; value: number; max: number; t: number; at: number; dur?: number; from?: number; color?: string; o?: number; track?: boolean }
export function Bar({ x, y, w, h = 18, value, max, t, at, dur = 900, from = 0, color = C.accent, o = 1, track = false }: BarProps): ReactElement | null {
  if (o <= 0) return null
  const k = write(t, at, dur)
  const v = from + (value - from) * k
  const bw = Math.max(0, w * clamp01(v / max))
  return (
    <g opacity={o}>
      {track && <rect x={x} y={y - h / 2} width={w} height={h} rx={h / 2} fill={alpha(C.fg, 0.08)} />}
      {bw > 0 && <rect x={x} y={y - h / 2} width={bw} height={h} rx={Math.min(h / 2, bw / 2)} fill={color} />}
    </g>
  )
}

/** One factor of a Sum: its value as the screen writes it, its name under it (two or three words), and a slot for its
 *  origin drawn small under the name (a report slip, the severity row). */
export interface SumFactor { value: string; name: string; origin?: ReactNode; tone?: Tone }
/** Factors that slide together with × between them and resolve to a product: each factor lands at `at + i * step`, then
 *  "=" and the product at the end. A picture of t. `anchor`: x is the sum's left edge or its centre. */
export interface SumProps {
  x: number; y: number; factors: SumFactor[]; product: string; productName?: string
  t: number; at: number; step?: number; size?: number; o?: number; tone?: Tone; anchor?: 'start' | 'middle'
}
export function Sum({ x, y, factors, product, productName, t, at, step = 1200, size = PT.big, o = 1, tone = 'plain', anchor = 'start' }: SumProps): ReactElement | null {
  if (o <= 0 || t < at) return null
  const gap = size * 0.5
  const parts = [...factors.map((f) => f.value), product]
  const widths = parts.map((p) => Math.max(est(p, size, WEIGHT.big), size * 1.2))
  const sign = est('×', size, WEIGHT.big)
  const total = widths.reduce((s, w) => s + w, 0) + (parts.length - 1) * (sign + gap * 2)
  let cx = anchor === 'middle' ? x - total / 2 : x
  const out: ReactNode[] = []
  parts.forEach((p, i) => {
    const k = write(t, at + i * step, 400)
    const isProduct = i === parts.length - 1
    const name = isProduct ? productName : factors[i]?.name
    out.push(
      <g key={i} opacity={k}>
        <Words x={cx + widths[i] / 2} y={y} text={p} size={size} weight={WEIGHT.big} tone={isProduct ? 'bright' : (factors[i]?.tone ?? tone)} anchor="middle" />
        {name && <Words x={cx + widths[i] / 2} y={y + size * 0.95} text={name} size={PT.min} tone="quiet" anchor="middle" />}
        {!isProduct && factors[i]?.origin}
      </g>,
    )
    cx += widths[i] + gap
    if (i < parts.length - 1) {
      const ks = write(t, at + (i + 1) * step, 300)
      out.push(<Words key={`s${i}`} x={cx + sign / 2} y={y} text={i === parts.length - 2 ? '=' : '×'} size={size} weight={WEIGHT.big} tone="quiet" anchor="middle" o={ks} />)
      cx += sign + gap
    }
  })
  return <g opacity={o}>{out}</g>
}

/** A number that travels from (x0, y0) to (x1, y1) from `at` over `dur` (at least 900 ms: travel time) and lands; both
 *  ends are on screen. `arc`: how high it lifts on the way (units). Before `at` and after landing it draws nothing: the
 *  caller draws the number at its two homes. */
export interface FlyProps { text: string; x0: number; y0: number; x1: number; y1: number; t: number; at: number; dur?: number; size?: number; tone?: Tone; arc?: number; weight?: number }
export function Fly({ text, x0, y0, x1, y1, t, at, dur = 900, size = PT.head, tone = 'bright', arc = 40, weight = WEIGHT.head }: FlyProps): ReactElement | null {
  if (t < at || t >= at + dur) return null
  const k = ease(clamp01((t - at) / dur))
  const x = x0 + (x1 - x0) * k
  const y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * arc
  return <Words x={x} y={y} text={text} size={size} weight={weight} tone={tone} anchor="middle" />
}

/** A place on a RankList: a row's key, or a fold that stands for `n` rows drawn as thin lines. */
export type RankSlot = string | { fold: number; key: string }
/** Where a row sits right now, for its drawing. */
export interface RankPos { x: number; y: number; w: number; h: number; index: number; moving: boolean }
/** Rows with a key each between two orders: at k = 0 every row is at its place in `from`, at k = 1 in `to`; in between
 *  each row slides between them (a row in only one order fades in or out at its place, or into the fold). Folds draw as
 *  thin lines (one per row they stand for, at most 12). `hold`: a row kept in view and drawn last (on top). `k` may be a
 *  function of the row's key, for a row that moves later than the rest. */
export interface RankListProps<R> {
  x: number; y: number; w: number; rowH: number; foldH?: number
  rows: Record<string, R>
  from: RankSlot[]; to: RankSlot[]
  k: number | ((key: string) => number)
  hold?: string
  draw: (row: R, key: string, pos: RankPos) => ReactNode
  o?: number
}
export function RankList<R>({ x, y, w, rowH, foldH = 6, rows, from, to, k, hold, draw, o = 1 }: RankListProps<R>): ReactElement | null {
  if (o <= 0) return null
  const place = (slots: RankSlot[]) => {
    const at = new Map<string, number>()
    let cy = y
    const folds: { y: number; n: number }[] = []
    slots.forEach((s, i) => {
      if (typeof s === 'string') { at.set(s, cy); cy += rowH; void i } else { folds.push({ y: cy, n: s.fold }); cy += Math.min(12, s.fold) * foldH + foldH }
    })
    return { at, folds }
  }
  const A = place(from), B = place(to)
  const keys = [...new Set([...A.at.keys(), ...B.at.keys()])].filter((key) => key !== hold)
  if (hold) keys.push(hold)
  const kOf = (key: string) => (typeof k === 'function' ? k(key) : k)
  const kk = typeof k === 'number' ? k : 0
  const folds = kk < 0.5 ? A.folds : B.folds
  return (
    <g opacity={o}>
      {folds.map((f, i) => (
        <g key={`f${i}`}>{Array.from({ length: Math.min(12, f.n) }, (_, j) => <line key={j} x1={x} x2={x + w} y1={f.y + foldH * (j + 0.5)} y2={f.y + foldH * (j + 0.5)} stroke={alpha(C.fg, 0.14)} strokeWidth={1.5} />)}</g>
      ))}
      {keys.map((key, i) => {
        const r = rows[key]
        if (!r) return null
        const ka = ease(clamp01(kOf(key)))
        const ya = A.at.get(key), yb = B.at.get(key)
        const yy = ya !== undefined && yb !== undefined ? ya + (yb - ya) * ka : (ya ?? yb ?? y)
        const op = ya === undefined ? ka : yb === undefined ? 1 - ka : 1
        if (op <= 0) return null
        return <g key={key} opacity={op}>{draw(r, key, { x, y: yy, w, h: rowH, index: i, moving: ka > 0 && ka < 1 && ya !== yb })}</g>
      })}
    </g>
  )
}

/** A result tile: a large figure, a label of four words at most, its origin drawn small beside or under it, and a small
 *  mark ("Measured", "Simulated"). Lands from `at`. */
export interface TileProps { x: number; y: number; w: number; h: number; figure: string; label: string; origin?: ReactNode; mark?: string; t: number; at: number; o?: number; size?: number }
export function Tile({ x, y, w, h, figure, label, origin, mark, t, at, o = 1, size = 84 }: TileProps): ReactElement | null {
  const k = write(t, at, 600)
  if (o <= 0 || k <= 0) return null
  return (
    <g opacity={o * k}>
      <rect x={x} y={y} width={w} height={h} rx={18} fill={alpha('#0c0a18', 0.55)} stroke={alpha(C.fg, 0.16)} strokeWidth={2} />
      <Words x={x + 32} y={y + size + 20} text={figure} size={size} weight={900} tone="bright" />
      <Words x={x + 32} y={y + size + 70} text={label} size={PT.head} weight={WEIGHT.head} tone="plain" />
      {origin}
      {mark && <Words x={x + w - 24} y={y + 44} text={mark} size={PT.min} tone="quiet" anchor="end" />}
    </g>
  )
}

/** The small faint tree that means "the model answered" (rule 4): a root, two branches, four leaves, in lines. */
export function TreeMark({ x, y, s = 1, o = 0.6, color }: { x: number; y: number; s?: number; o?: number; color?: string }): ReactElement | null {
  if (o <= 0) return null
  const c = color ?? alpha(C.fg, 0.7)
  const n = (cx: number, cy: number) => <rect x={cx - 7 * s} y={cy - 5 * s} width={14 * s} height={10 * s} rx={2 * s} fill="none" stroke={c} strokeWidth={2} />
  return (
    <g opacity={o}>
      <path d={`M${x} ${y} L${x - 22 * s} ${y + 22 * s} M${x} ${y} L${x + 22 * s} ${y + 22 * s} M${x - 22 * s} ${y + 22 * s} L${x - 32 * s} ${y + 44 * s} M${x - 22 * s} ${y + 22 * s} L${x - 12 * s} ${y + 44 * s} M${x + 22 * s} ${y + 22 * s} L${x + 12 * s} ${y + 44 * s} M${x + 22 * s} ${y + 22 * s} L${x + 32 * s} ${y + 44 * s}`} stroke={c} strokeWidth={2} fill="none" />
      {n(x, y)}{n(x - 22 * s, y + 22 * s)}{n(x + 22 * s, y + 22 * s)}
    </g>
  )
}

/** The done mark, the same everywhere: a check that draws itself from `at` over `dur`. */
export function Tick({ x, y, s = 1, t, at, dur = 400, color = C.accent }: { x: number; y: number; s?: number; t: number; at: number; dur?: number; color?: string }): ReactElement | null {
  const k = write(t, at, dur)
  if (k <= 0) return null
  const len = 60 * s
  return <path d={`M${x - 16 * s} ${y} L${x - 4 * s} ${y + 12 * s} L${x + 18 * s} ${y - 14 * s}`} stroke={color} strokeWidth={6 * s} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - k)} />
}
