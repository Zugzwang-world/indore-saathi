// B16 (C81): the infographic kit. One kit for every rebuilt screen of chapter 6 (presses 4 to 10), so they read as one
// system and a number's origin looks the same everywhere (docs/briefs/B16-loop-round-4.md, "The infographic kit").
// SVG, pictures of `t` (beat or step ms): no clock, no randomness, no CSS animation. On plain.tsx's type and tones.
//   import { Slips, Slip, Gauge, Bar, Sum, Fly, RankList, Tile, TreeMark, Tick, readMs, paceOf } from '../../kit/info'
// THE LEAD'S SIGNATURES (T+10) keep their names and props; KIT (B16) filled the bodies and added optional props only.
// The look: the lamp-light world (docs/loop2/ART.md). Cream for what is plain, amber for what tonight's report changed or
// what we follow, quiet cream for what came before. Rectangles and lines only: nothing round stands for a count (R63).
// Nothing drawn under PT.min (30 units, 20 px at 1280x720) carries meaning on its own.
import type { ReactElement, ReactNode } from 'react'
import { alpha } from '../art'
import { C, clamp01 } from '../engine/kit'
import { PT, WEIGHT, Words, est, write, type Tone } from './plain'

// ---- motion helpers (pictures of t) ------------------------------------------------------------------------------------

/** A gentle in-out (smootherstep): for travel, where both ends should be calm. */
const inOut = (u: number) => { const k = clamp01(u); return k * k * k * (k * (k * 6 - 15) + 10) }
/** 0..1 from `at` over `dur`, in-out. */
const glide = (t: number, at: number, dur: number) => (dur <= 0 ? (t >= at ? 1 : 0) : inOut((t - at) / dur))
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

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

/** The pacing rule's numbers (the brief's "Pacing"), so the cue sheets and scripts/loop/pace.mjs use the same ones. */
export const PACE = { base: 900, perWord: 300, row: 1400, travel: 900, rest: 2000, group: 150 } as const

/** The words a text holds for the read time: tokens with a letter or a digit. Numbers count as words; signs (× = · → ÷
 *  + −) do not. scripts/loop/pace.mjs counts the same way. */
export const wordCount = (text: string) => (text.match(/\S+/g) ?? []).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
/** Read time after a text lands: 0.9 s + 0.3 s a word (numbers count as words, signs do not). A five-word label: 2,400 ms;
 *  "0.203 × 2 × 1.2 = 0.49": four words, 2,100 ms. */
export function readMs(text: string): number {
  const n = wordCount(text ?? '')
  return n ? PACE.base + PACE.perWord * n : 0
}

/**
 * The pacing rule's problems on a cue sheet, one readable line each ([] when it passes). The rule, as the brief states it:
 * - read time: after words land, nothing else new lands for 0.9 s + 0.3 s a word (numbers count as words; signs such as
 *   × = · → ÷ + − do not);
 * - rows of one table: once the table's first row has had its read time, a later row of it needs 1.4 s, not its words;
 * - travel: at least 900 ms;
 * - one thing at a time: nothing starts before the landing before it has landed;
 * - a rest: the last arrival lands at least 2 s before the step's end.
 * As the probe does (scripts/loop/pace.mjs), a cue "lands" at `at + dur`, gaps are landing to landing, and cues that land
 * within 150 ms of each other are one landing (their words read together). Cues marked `off` are ignored; the cues are
 * sorted here, so their order on the sheet does not matter. A travel's words are carried, not new: it starts no read time.
 */
export function paceOf(sheet: CueSheet): string[] {
  const out: string[] = []
  const id = sheet?.id ?? '?'
  const say = (w: string, kind: string) => (w ? `"${w.length > 40 ? w.slice(0, 38) + '…' : w}"` : `the ${kind}`)
  const bad = (sheet?.cues ?? []).filter((c) => !c || !Number.isFinite(c.at) || !Number.isFinite(c.dur) || c.dur < 0 || c.at < 0)
  for (const c of bad) out.push(`${id}: a cue has a bad time (at ${c?.at}, dur ${c?.dur}): ${say(c?.words ?? '', c?.kind ?? 'cue')}`)
  const cues = (sheet?.cues ?? []).filter((c) => c && !c.off && !bad.includes(c))
    .map((c, i) => ({ c, i, land: c.at + c.dur }))
    .sort((a, b) => a.land - b.land || a.c.at - b.c.at || a.i - b.i)
  for (const { c } of cues) if (c.kind === 'travel' && c.dur < PACE.travel) out.push(`${id}: the travel at ${c.at} ms takes ${c.dur} ms (needs at least ${PACE.travel})`)
  // group landings within 150 ms of the group's first landing
  interface Group { at: number; land: number; words: string; kind: Cue['kind']; table?: string; carried: boolean }
  const groups: Group[] = []
  for (const { c, land } of cues) {
    const g = groups[groups.length - 1]
    const w = c.kind === 'travel' ? '' : c.words.trim()
    if (g && land - g.land <= PACE.group) {
      g.at = Math.min(g.at, c.at)
      g.words = [g.words, w].filter(Boolean).join(' ')
      if (c.kind === 'row' && c.table) { g.kind = 'row'; g.table = c.table }
      g.carried = g.carried && c.kind === 'travel'
      continue
    }
    groups.push({ at: c.at, land, words: w, kind: c.kind, table: c.kind === 'row' ? c.table : undefined, carried: c.kind === 'travel' })
  }
  const seenTable = new Set<string>()
  let prev: Group | null = null
  let prevNeed = 0
  for (const g of groups) {
    if (prev) {
      const gap = g.land - prev.land
      if (prevNeed > 0 && gap < prevNeed) out.push(`${id}: ${say(g.words, g.kind)} lands at ${g.land} ms, ${gap} ms after ${say(prev.words, prev.kind)} (needs ${prevNeed})`)
      if (g.at < prev.land) out.push(`${id}: ${say(g.words, g.kind)} starts at ${g.at} ms, before ${say(prev.words, prev.kind)} has landed (${prev.land}): one thing at a time`)
    }
    // this landing's own need: a later row of a table whose first row was read needs 1.4 s; else its words' read time
    const laterRow = g.kind === 'row' && !!g.table && seenTable.has(g.table)
    prevNeed = g.carried ? 0 : laterRow ? PACE.row : readMs(g.words)
    if (g.kind === 'row' && g.table) seenTable.add(g.table)
    prev = g
  }
  const last = groups.reduce((m, g) => Math.max(m, g.land), 0)
  if (groups.length && last > sheet.len - PACE.rest) out.push(`${id}: the last arrival lands at ${last} ms, ${sheet.len - last} ms before the end (${sheet.len}); needs ${PACE.rest}`)
  return out
}

// ---- the report slip ---------------------------------------------------------------------------------------------------

/** One report slip (rule 4: a slip means one report): the bins card's shape, small. Warm paper with its folded corner, a
 *  band in its department's colour down the left edge, two lines of words as strokes. `bright`: tonight's (paper, amber
 *  edge); else an earlier report (an outline, quiet). (x, y) is the slip's bottom-left; `size` its height (width 0.72 of
 *  it). `ticked` 0..1 draws the done mark on it (press 7 and 8). */
export function Slip({ x, y, size = 44, bright = true, o = 1, color = C.kind.garbage, ticked = 0 }: { x: number; y: number; size?: number; bright?: boolean; o?: number; color?: string; ticked?: number }): ReactElement | null {
  if (o <= 0) return null
  const h = size, w = size * 0.72, r = Math.max(2, h * 0.08), c = w * 0.3, bw = Math.max(3, w * 0.16)
  const x0 = x, x1 = x + w, y0 = y - h, y1 = y
  const body = `M${x0 + r} ${y0} H${x1 - c} L${x1} ${y0 + c} V${y1 - r} Q${x1} ${y1} ${x1 - r} ${y1} H${x0 + r} Q${x0} ${y1} ${x0} ${y1 - r} V${y0 + r} Q${x0} ${y0} ${x0 + r} ${y0} Z`
  const fold = `M${x1 - c} ${y0} V${y0 + c} H${x1} Z`
  const band = `M${x0 + bw} ${y0} H${x0 + r} Q${x0} ${y0} ${x0} ${y0 + r} V${y1 - r} Q${x0} ${y1} ${x0 + r} ${y1} H${x0 + bw} Z`
  const lx0 = x0 + bw + w * 0.13, sw = Math.max(2, h * 0.07)
  const lines = [[y0 + h * 0.46, x1 - w * 0.14], [y0 + h * 0.64, x1 - w * 0.22], [y0 + h * 0.82, x1 - w * 0.42]] as const
  return (
    <g opacity={o}>
      {bright && <rect x={x0 - 4} y={y0 - 4} width={w + 8} height={h + 8} rx={r + 4} fill={alpha(C.accent, 0.16)} />}
      <path d={body} fill={bright ? C.fg : alpha(C.fg, 0.06)} stroke={bright ? C.accent : alpha(C.fg, 0.42)} strokeWidth={bright ? 2.5 : 2} strokeLinejoin="round" />
      <path d={band} fill={bright ? color : alpha(C.fg, 0.2)} />
      <path d={fold} fill={bright ? C.accent2 : alpha(C.fg, 0.16)} stroke={bright ? C.accent : alpha(C.fg, 0.42)} strokeWidth={bright ? 2 : 1.5} strokeLinejoin="round" />
      {lines.map(([ly, lx1], i) => <line key={i} x1={lx0} x2={lx1} y1={ly} y2={ly} stroke={bright ? alpha(C.accentInk, 0.55) : alpha(C.fg, 0.26)} strokeWidth={sw} strokeLinecap="round" />)}
      {ticked > 0 && <Tick x={x0 + w * 0.56} y={y0 + h * 0.56} s={h / 56} t={ticked} at={0} dur={1} color={bright ? C.accentInk : C.accent} />}
    </g>
  )
}

/** A count drawn as report slips (rule 4: a slip, the bins card's shape, small, is one report): `before` faint (earlier
 *  reports), `after - before` bright (tonight's), then its number. Slips land left to right from `at` over `dur`; the
 *  bright ones last, after a short breath; the number is born once the last slip has landed. `label`: a name of five words
 *  at most, under. (x, y) is the slips' bottom-left. */
export interface SlipsProps {
  x: number; y: number; before: number; after: number; t: number; at: number; dur?: number
  /** One slip's height in units (its width is 0.72 of it). At least 42, so a slip is never narrower than PT.min. */
  size?: number
  label?: string; number?: boolean; o?: number
  /** 'row': slips in a row, the number at the right; 'stack': overlapping like a short pile. */
  layout?: 'row' | 'stack'
  /** KIT: the number's size (default PT.big) and the band colour of tonight's slips (default the bins' amber). */
  numberSize?: number; color?: string
  /** KIT: 0..1 steps the whole count back (rule 1: what came before stays, quieter). */
  back?: number
  /** KIT: the number's text, if the screen writes it differently from `after` (a figs string). */
  numberText?: string
}
/** Where a Slips' number sits and how wide the slips run: for a caller that flies the number away from it. */
export function slipsLayout({ x, y, before, after, size = 44, layout = 'row', numberSize = PT.big }: Pick<SlipsProps, 'x' | 'y' | 'before' | 'after' | 'size' | 'layout' | 'numberSize'>) {
  const h = Math.max(42, size), w = h * 0.72
  const n = Math.max(0, Math.min(20, Math.max(before, after)))
  const step = layout === 'stack' ? w * 0.42 : w + h * 0.18
  const run = n ? (n - 1) * step + w : 0
  const nx = x + run + (n ? h * 0.36 : 0)
  return { h, w, n, step, run, numberX: nx, numberY: y - h / 2 + numberSize * 0.36, right: nx + numberSize * 0.6 }
}
export function Slips({ x, y, before, after, t, at, dur = 900, size = 44, label, number = true, o = 1, layout = 'row', numberSize = PT.big, color = C.kind.garbage, back = 0, numberText }: SlipsProps): ReactElement | null {
  if (o <= 0 || t < at) return null
  const L = slipsLayout({ x, y, before, after, size, layout, numberSize })
  const nb = Math.max(0, Math.min(L.n, before))
  const drop = Math.min(360, dur * 0.4)
  // the faint ones in the first half of `dur`, a breath, then tonight's bright ones
  const span = Math.max(0, dur - drop)
  const nBright = L.n - nb
  const startOf = (i: number) => {
    if (L.n <= 1) return at
    if (nb === 0 || nBright === 0) return at + (span * i) / (L.n - 1)
    const fs = span * 0.5
    if (i < nb) return at + (nb > 1 ? (fs * i) / (nb - 1) : 0)
    const bs = at + fs + span * 0.25
    return nBright > 1 ? bs + ((at + span - bs) * (i - nb)) / (nBright - 1) : at + span
  }
  const done = at + dur
  const kn = write(t, done, 350)
  const dim = 1 - 0.45 * clamp01(back)
  return (
    <g opacity={o * dim}>
      {Array.from({ length: L.n }, (_, i) => {
        const s0 = startOf(i)
        const k = write(t, s0, drop)
        if (k <= 0) return null
        const dy = -L.h * 0.3 * (1 - k)
        const lift = layout === 'stack' ? -i * L.h * 0.05 : 0
        return <Slip key={i} x={x + i * L.step} y={y + dy + lift} size={L.h} bright={i >= nb} o={k} color={color} />
      })}
      {number && kn > 0 && <Words x={L.numberX} y={L.numberY + (1 - kn) * 8} text={numberText ?? String(after)} size={numberSize} weight={WEIGHT.big} tone={back > 0.5 ? 'plain' : 'bright'} o={kn} />}
      {label && <Words x={x} y={y + PT.body * 1.15} text={label} size={PT.body} tone="quiet" o={write(t, at, 400)} />}
    </g>
  )
}

// ---- the gauge ---------------------------------------------------------------------------------------------------------

/** A gauge: a scale 0..max over `w` units, the threshold as a tick with its words ("more than 9"), tonight's value as a
 *  bright marker with its number, and the side it falls on lit: Yes (value above the threshold) or No. The scale draws
 *  from `at`; the marker lands at `landAt` (it arrives from wherever the caller flies it from); the answer lights at
 *  `answerAt`: the side it fell on fills, and the answer word writes at the right end. Layout: (x, y) is the scale's left
 *  end, on its centre line; the threshold words sit above (y - 34), the value's number below (y + 62; `valueAt` moves
 *  it), the answer word to the right (x + w + 28). "more than n" sits between n and n + 1, so a whole value never sits on the tick. */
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
  /** KIT: 0..1, how far it has stepped back (tone 'quiet' is 1): use it to step back smoothly. */
  back?: number
  /** KIT: write "0" and `max` under the scale's two ends (once, on the first gauge, is enough). */
  ends?: boolean
  /** KIT: faint whole-number ticks along the scale (default true). */
  units?: boolean
  /** KIT: where the value's number sits: 'under' the notch (default, y + 62), 'above' it (y - 34, the threshold words'
   *  line: keep them apart), or 'left' of the scale's left end (x - 24, on the centre line), for gauges stacked close. */
  valueAt?: 'under' | 'above' | 'left'
}
/** Where a Gauge puts a value on its scale (x), for a caller that flies a number to the marker. */
export const gaugeX = (x: number, w: number, max: number, v: number) => x + w * clamp01(v / max)
/** Where a Gauge writes the value's number (its baseline point and anchor), for a caller that flies the number there. */
export function gaugeValueAt({ x, y, w, max, value, valueAt = 'under' }: Pick<GaugeProps, 'x' | 'y' | 'w' | 'max' | 'value' | 'valueAt'>) {
  if (valueAt === 'left') return { x: x - 24, y: y + PT.head * 0.36, anchor: 'end' as const }
  return { x: gaugeX(x, w, max, value), y: valueAt === 'above' ? y - 34 : y + 62, anchor: 'middle' as const }
}
export function Gauge({ x, y, w, max, threshold, thresholdLabel, value, valueLabel, t, at, landAt, answerAt, yes, no, o = 1, tone = 'plain', back, ends = false, units = true, valueAt = 'under' }: GaugeProps): ReactElement | null {
  const k = write(t, at, 500)
  if (o <= 0 || k <= 0) return null
  const q = clamp01(back ?? (tone === 'quiet' ? 1 : 0))
  const sx = (v: number) => gaugeX(x, w, max, v)
  const edge = Number.isInteger(threshold) ? threshold + 0.5 : threshold
  const tx = sx(edge)
  const isYes = value > threshold
  const lit = write(t, answerAt, 450)
  const m = t >= landAt ? clamp01((t - landAt) / 380) : 0
  // eased out, never past its spot: the notch comes to rest, it does not bounce
  const mk = write(t, landAt, 380)
  const mx = sx(value)
  const bright = q > 0.5 ? alpha(C.accent, 0.7) : C.accent
  const tw = est(thresholdLabel, PT.min, WEIGHT.body)
  const lx = Math.max(x + tw / 2, Math.min(x + w - tw / 2, tx))
  const answer = isYes ? yes : no
  const vp = gaugeValueAt({ x, y, w, max, value, valueAt })
  return (
    <g opacity={o * k * (1 - 0.4 * q)}>
      {/* the scale: a track, faint whole-number ticks, the side the value fell on lit */}
      <rect x={x} y={y - 5} width={w} height={10} rx={5} fill={alpha(C.fg, 0.13)} />
      {units && Array.from({ length: Math.floor(max) + 1 }, (_, i) => <line key={i} x1={sx(i)} x2={sx(i)} y1={y + 9} y2={y + 17} stroke={alpha(C.fg, 0.26)} strokeWidth={2} />)}
      {lit > 0 && <rect x={isYes ? tx : x} y={y - 9} width={(isYes ? x + w - tx : tx - x) * lit} height={18} rx={6} fill={alpha(C.accent, 0.42 * (1 - 0.4 * q))} />}
      {/* the threshold: a tick and its words above */}
      <line x1={tx} x2={tx} y1={y - 22} y2={y + 22} stroke={alpha(C.fg, 0.85)} strokeWidth={3} strokeLinecap="round" />
      <Words x={lx} y={y - 34} text={thresholdLabel} size={PT.min} tone="quiet" anchor="middle" />
      {ends && <Words x={x} y={y + 50} text="0" size={PT.min} tone="quiet" anchor="middle" o={0.8} />}
      {ends && <Words x={x + w} y={y + 50} text={String(max)} size={PT.min} tone="quiet" anchor="middle" o={0.8} />}
      {/* tonight's value: a notch that drops onto the scale, and its number (under it, above it, or left of the scale) */}
      {m > 0 && <rect x={mx - 6} y={y - 26 - 24 * (1 - mk)} width={12} height={52} rx={3} fill={bright} opacity={Math.min(1, m * 2)} />}
      {m > 0 && <Words x={vp.x} y={vp.y} text={valueLabel ?? String(value)} size={PT.head} weight={WEIGHT.head} tone={q > 0.5 ? 'plain' : 'bright'} anchor={vp.anchor} o={Math.min(1, m * 1.5)} />}
      {/* the answer, at the right end */}
      {lit > 0 && <Words x={x + w + 28} y={y + PT.head * 0.36} text={answer} size={PT.head} weight={WEIGHT.head} tone={q > 0.5 ? 'plain' : 'bright'} o={lit} />}
    </g>
  )
}

// ---- the bar -----------------------------------------------------------------------------------------------------------

/** A bar whose length is `value` on a scale of `max` over `w` units (a size that stands for a number is in proportion to
 *  it); grows from `from` (default 0) to `value` from `at` over `dur`. (x, y): the bar's left end, on its centre line. */
export interface BarProps {
  x: number; y: number; w: number; h?: number; value: number; max: number; t: number; at: number; dur?: number; from?: number; color?: string; o?: number; track?: boolean
  /** KIT: the value's words (a figs string), written just past the bar's end once it has grown; `labelSize`, `labelTone`. */
  label?: string; labelSize?: number; labelTone?: Tone
  /** KIT: 0..1 steps it back (rule 1). */
  back?: number
}
export function Bar({ x, y, w, h = 18, value, max, t, at, dur = 900, from = 0, color = C.accent, o = 1, track = false, label, labelSize = PT.body, labelTone = 'plain', back = 0 }: BarProps): ReactElement | null {
  if (o <= 0) return null
  const k = t < at ? 0 : write(t, at, dur)
  if (k <= 0 && from <= 0 && !track) return null
  const v = from + (value - from) * k
  const bw = Math.max(0, w * clamp01(v / max))
  const dim = 1 - 0.45 * clamp01(back)
  const lk = write(t, at + dur * 0.7, 350)
  return (
    <g opacity={o * dim}>
      {track && <rect x={x} y={y - h / 2} width={w} height={h} rx={Math.min(4, h / 2)} fill={alpha(C.fg, 0.08)} />}
      {bw > 0 && <rect x={x} y={y - h / 2} width={bw} height={h} rx={Math.min(4, h / 2, bw / 2)} fill={color} />}
      {label && lk > 0 && <Words x={x + bw + 14} y={y + labelSize * 0.36} text={label} size={labelSize} weight={WEIGHT.head} tone={labelTone} o={lk} />}
    </g>
  )
}

// ---- the sum -----------------------------------------------------------------------------------------------------------

/** One factor of a Sum: its value as the screen writes it, its name under it (two or three words), and a slot for its
 *  origin drawn small under the name (a report slip, the severity row). */
export interface SumFactor {
  value: string; name: string; origin?: ReactNode; tone?: Tone
  /** KIT: where this factor arrives from (absolute units), e.g. its origin on the screen; default: slightly to the right. */
  from?: { x: number; y: number }
  /** KIT: when this factor starts (ms, the Sum's own t); default `at + i * step`. It lands `slide` ms later. */
  at?: number
}
/** Factors that slide together with × between them and resolve to a product: factor i starts at its own `at` (default
 *  `at + i * step`), then "=" and the product, bright, at `productAt` (default `at + factors.length * step`). Each part is
 *  ONE landing: its value, its sign (× before a factor, = before the product), its name and its origin all reach full
 *  opacity together, `slide` ms after the part starts (sumTimes() gives the times, for a cue sheet). While a value slides
 *  it is written data-pace="off"; it is read where it lands. A picture of t. `anchor`: x is the sum's left edge or its
 *  centre; y is the values' baseline. Each factor's name sits under it (`nameSize`, `nameTone`: PT.min, quiet); its `origin`
 *  is drawn in the slot under the name, translated so (0, 0) is the slot's top centre (y + size * 0.95 + 18, a little
 *  lower for a larger name). */
export interface SumProps {
  x: number; y: number; factors: SumFactor[]; product: string; productName?: string
  t: number; at: number; step?: number; size?: number; o?: number; tone?: Tone; anchor?: 'start' | 'middle'
  /** KIT: how long each part takes to slide in and land (default 700, at most `step` when `step` is set). */
  slide?: number
  /** KIT: 0..1 steps the whole sum back (the "before" sum beside the new one). */
  back?: number
  /** KIT: when "=" and the product start (default `at + factors.length * step`). */
  productAt?: number
  /** KIT: the names' size (default PT.min) and tone (default 'quiet'); pass the same nameSize to sumLayout(). */
  nameSize?: number
  nameTone?: Tone
}
/** When each part of a Sum starts and lands (the factors, then the product), for a cue sheet: one landing a part. */
export function sumTimes({ factors, at, step = 1200, slide = 700, productAt }: Pick<SumProps, 'factors' | 'at' | 'step' | 'slide' | 'productAt'>) {
  const sl = Math.max(1, Math.min(slide, step || slide))
  const start = [...factors.map((f, i) => f.at ?? at + i * step), productAt ?? at + factors.length * step]
  return { slide: sl, start, land: start.map((s0) => s0 + sl) }
}
/** Where a Sum puts each part (the factors, then the product): centres in absolute units, and the total width. */
export function sumLayout({ x, factors, product, productName, size = PT.big, anchor = 'start', nameSize = PT.min }: Pick<SumProps, 'x' | 'factors' | 'product' | 'productName' | 'size' | 'anchor' | 'nameSize'>) {
  const gap = size * 0.42
  const sign = est('×', size, WEIGHT.big)
  const names = [...factors.map((f) => f.name), productName ?? '']
  const parts = [...factors.map((f) => f.value), product]
  const widths = parts.map((p, i) => Math.max(est(p, size, WEIGHT.big), est(names[i], nameSize, WEIGHT.body), size))
  const last = widths.length - 1
  const total = widths.reduce((s, w) => s + w, 0) + last * (sign + gap * 2) + 14
  let cx = anchor === 'middle' ? x - total / 2 : x
  const centres: number[] = [], signs: number[] = []
  widths.forEach((w, i) => {
    if (i === last) cx += 14
    centres.push(cx + w / 2)
    cx += w
    if (i < last) { signs.push(cx + gap + sign / 2); cx += sign + gap * 2 }
  })
  return { centres, signs, widths, total, left: anchor === 'middle' ? x - total / 2 : x }
}
export function Sum({ x, y, factors, product, productName, t, at, step = 1200, size = PT.big, o = 1, tone = 'plain', anchor = 'start', slide = 700, back = 0, productAt, nameSize = PT.min, nameTone = 'quiet' }: SumProps): ReactElement | null {
  if (o <= 0) return null
  const T = sumTimes({ factors, at, step, slide, productAt })
  if (t < Math.min(...T.start)) return null
  const L = sumLayout({ x, factors, product, productName, size, anchor, nameSize })
  const sl = T.slide
  const n = factors.length
  const dim = 1 - 0.45 * clamp01(back)
  const nameY = y + size * 0.95
  const out: ReactNode[] = []
  for (let i = 0; i <= n; i++) {
    const t0 = T.start[i]
    if (t < t0) continue
    const u = clamp01((t - t0) / sl)
    const landed = u >= 1
    const isProduct = i === n
    const f = factors[i]
    const cx = L.centres[i]
    // arrival: from its origin, or from slightly right, coming to rest on its place (no overshoot)
    const fx = f?.from ? f.from.x : cx + size * 1.4
    const fy = f?.from ? f.from.y : y
    const g = inOut(u)
    const px = isProduct || landed ? cx : lerp(fx, cx, g)
    const py = isProduct || landed ? y : lerp(fy, y, g) - (f?.from ? Math.sin(Math.PI * g) * 30 : 0)
    // one landing: the value (seen as it slides, read where it lands), its sign, its name and its origin are whole at t0 + sl
    const ko = landed ? 1 : isProduct ? 0.95 * write(t, t0, sl) : Math.min(0.95, u * 2.2)
    const sc = isProduct && !landed ? 0.9 + 0.1 * write(t, t0, sl) : 1
    const partK = landed ? 1 : 0.95 * write(t, t0 + sl * 0.35, sl * 0.65)
    const name = isProduct ? productName : f?.name
    out.push(
      <g key={`p${i}`}>
        <g opacity={ko} transform={sc !== 1 ? `translate(${px} ${py}) scale(${sc}) translate(${-px} ${-py})` : undefined}>
          {isProduct && <rect x={cx - L.widths[i] / 2 - 12} y={y - size * 0.86} width={L.widths[i] + 24} height={size * 1.18} rx={8} fill={alpha(C.accent, 0.12)} stroke={alpha(C.accent, 0.55)} strokeWidth={2} />}
          <Words x={px} y={py} text={isProduct ? product : f.value} size={size} weight={WEIGHT.big} tone={isProduct ? 'bright' : (f?.tone ?? tone)} anchor="middle" pace={landed ? undefined : 'off'} />
        </g>
        {name && <Words x={cx} y={nameY} text={name} size={nameSize} tone={nameTone} anchor="middle" o={partK} />}
        {!isProduct && f?.origin && <g opacity={partK} transform={`translate(${cx} ${nameY + 18 + Math.max(0, nameSize - PT.min) * 0.3})`}>{f.origin}</g>}
        {i > 0 && <Words x={L.signs[i - 1]} y={y} text={isProduct ? '=' : '×'} size={size} weight={WEIGHT.big} tone="quiet" anchor="middle" o={partK} />}
      </g>,
    )
  }
  return <g opacity={o * dim}>{out}</g>
}

// ---- the flight --------------------------------------------------------------------------------------------------------

/** A number that travels from (x0, y0) to (x1, y1) from `at` over `dur` (at least 900 ms: travel time) and lands; both
 *  ends are on screen. `arc`: how high it lifts on the way (units; default from the distance, gentle). Before `at` and
 *  after landing it draws nothing: the caller draws the number at its two homes. A faint trail shows the way it came. Its
 *  words are written data-pace="off": a travel carries a number already read, it does not land new words. */
export interface FlyProps {
  text: string; x0: number; y0: number; x1: number; y1: number; t: number; at: number; dur?: number; size?: number; tone?: Tone; arc?: number; weight?: number
  /** KIT: the size it lands at (default: `size`); the trail (default on). */
  size1?: number; trail?: boolean
}
export function Fly({ text, x0, y0, x1, y1, t, at, dur = 1000, size = PT.head, tone = 'bright', arc, weight = WEIGHT.head, size1, trail = true }: FlyProps): ReactElement | null {
  const D = Math.max(900, dur)
  if (t < at || t >= at + D) return null
  const u = (t - at) / D
  const k = inOut(u)
  const dist = Math.hypot(x1 - x0, y1 - y0)
  const lift = arc ?? Math.max(24, Math.min(110, dist * 0.16))
  const P = (kk: number) => ({ x: x0 + (x1 - x0) * kk, y: y0 + (y1 - y0) * kk - Math.sin(kk * Math.PI) * lift })
  const p = P(k)
  const s = lerp(size, size1 ?? size, k)
  const tail = trail ? Array.from({ length: 13 }, (_, i) => P(k * (i / 12))) : []
  const fade = 1 - clamp01((u - 0.8) / 0.2)
  return (
    <g>
      {trail && k > 0.02 && <path d={tail.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${(q.y + s * 0.3).toFixed(1)}`).join(' ')} fill="none" stroke={alpha(C.accent, 0.32 * fade)} strokeWidth={2.5} strokeLinecap="round" strokeDasharray="3 9" />}
      <Words x={p.x} y={p.y} text={text} size={s} weight={weight} tone={tone} anchor="middle" pace="off" />
    </g>
  )
}

// ---- the ranked list ---------------------------------------------------------------------------------------------------

/** A place on a RankList: a row's key, or a fold that stands for `fold` rows drawn as thin lines. KIT added: `gap` (units)
 *  makes the slot an empty space that tall with no line drawn (it still stands for `fold` rows on the ranks; use fold 0
 *  for a plain gap between two rows); `lines: false` keeps a fold's height and rows but draws no line. A gap in only one
 *  order opens or closes as the rows move. */
export type RankSlot = string | { fold: number; key: string; gap?: number; lines?: boolean }
type FoldSlot = Exclude<RankSlot, string>
/** A fold's or a gap's height on the list. */
const slotH = (s: FoldSlot, foldH: number) => (s.gap !== undefined ? Math.max(0, s.gap) : (Math.min(12, Math.max(1, s.fold)) + 1) * foldH)
/** Where a row sits right now, for its drawing. KIT added: `k` (its eased progress), `ordFrom` and `ordTo` (its place on
 *  each order counting the rows a fold stands for, from 0), `rank` (its rank now, when `first` is given: it ticks as the
 *  row passes the rows it climbs past), `held` (the `hold` row) and `o` (its opacity, already applied). */
export interface RankPos { x: number; y: number; w: number; h: number; index: number; moving: boolean; k?: number; ordFrom?: number; ordTo?: number; rank?: number; held?: boolean; o?: number }
/** Rows with a key each between two orders: at k = 0 every row is at its place in `from`, at k = 1 in `to`; in between
 *  each row slides between them (a row in only one order fades in or out at its place, or into the fold beside it). Folds
 *  draw as thin lines (one per row they stand for, at most 12) and slide too (a fold keeps its key across the orders); a
 *  slot with `gap` is empty space, no line.
 *  `hold`: a row kept in view and drawn last (on top), on a plate so it passes cleanly over the rows it climbs past; the
 *  rows it passes make way one by one as it reaches them (`makeWay`). `k` may be a function of the row's key (or a fold's
 *  key), for a row that moves later than the rest. Moving rows draw over still ones. */
export interface RankListProps<R> {
  x: number; y: number; w: number; rowH: number; foldH?: number
  rows: Record<string, R>
  from: RankSlot[]; to: RankSlot[]
  /** Linear progress 0..1 (the kit eases it, in-out): a number, or a function of a row's or a fold's key. */
  k: number | ((key: string) => number)
  hold?: string
  draw: (row: R, key: string, pos: RankPos) => ReactNode
  o?: number
  /** KIT: the rank of the list's first slot (e.g. 43): fills `pos.rank`. */
  first?: number
  /** KIT: the rows the held row passes move as it reaches them (default true when `hold` is set). */
  makeWay?: boolean
  /** KIT: a plate behind the held row (default true) and behind every moving row (default true), so crossing rows read. */
  plate?: boolean
}
interface Fold { y: number; n: number; h: number; lines: boolean; gap: boolean }
interface Laid { at: Map<string, number>; ord: Map<string, number>; folds: Map<string, Fold>; nextTo: Map<string, { fold: string; side: 'above' | 'below' }>; slots: RankSlot[] }
function layList(slots: RankSlot[], y: number, rowH: number, foldH: number): Laid {
  const at = new Map<string, number>(), ord = new Map<string, number>(), folds = new Map<string, Fold>()
  const nextTo = new Map<string, { fold: string; side: 'above' | 'below' }>()
  let cy = y, n = 0
  slots.forEach((s, i) => {
    if (typeof s === 'string') {
      at.set(s, cy); ord.set(s, n); cy += rowH; n += 1
      // a row beside a fold (not a gap) slides into it, or out of it, when it is in one order only
      const a = slots[i + 1], b = slots[i - 1]
      if (a && typeof a !== 'string' && a.gap === undefined) nextTo.set(s, { fold: a.key, side: 'above' })
      else if (b && typeof b !== 'string' && b.gap === undefined) nextTo.set(s, { fold: b.key, side: 'below' })
    } else {
      const h = slotH(s, foldH)
      folds.set(s.key, { y: cy, n: s.fold, h, lines: s.gap === undefined && s.lines !== false, gap: s.gap !== undefined }); cy += h; n += s.fold
    }
  })
  return { at, ord, folds, nextTo, slots }
}
/** The ordinal (from 0, counting folded rows) at a y on a laid list: for a rank that ticks as a row passes. */
function ordAt(L: Laid, yy: number, y: number, rowH: number, foldH: number): number {
  let cy = y, n = 0
  for (const s of L.slots) {
    if (typeof s === 'string') { if (yy < cy + rowH / 2) return n; cy += rowH; n += 1 } else {
      const h = slotH(s, foldH)
      if (h > 0 && yy < cy + h) return n + Math.floor(clamp01((yy - cy) / h) * s.fold)
      cy += h; n += s.fold
    }
  }
  return Math.max(0, n - 1)
}
export function RankList<R>({ x, y, w, rowH, foldH = 6, rows, from, to, k, hold, draw, o = 1, first, makeWay, plate = true }: RankListProps<R>): ReactElement | null {
  if (o <= 0) return null
  const A = layList(from, y, rowH, foldH), B = layList(to, y, rowH, foldH)
  const kOf = (key: string) => clamp01(typeof k === 'function' ? k(key) : k)
  const kGlobal = typeof k === 'number' ? clamp01(k) : hold ? kOf(hold) : 0
  // the held row's path, for the rows it passes
  const hA = hold ? A.at.get(hold) : undefined, hB = hold ? B.at.get(hold) : undefined
  const hk = hold ? glide(kOf(hold), 0, 1) : 0
  const hy = hA !== undefined && hB !== undefined ? lerp(hA, hB, hk) : undefined
  const climbing = hA !== undefined && hB !== undefined && hB !== hA
  const mw = (makeWay ?? !!hold) && climbing && hy !== undefined
  const lo = climbing ? Math.min(hA!, hB!) : 0, hi = climbing ? Math.max(hA!, hB!) : 0
  /** A passed row's progress: it moves as the held row reaches it, over one row's height. */
  const passOf = (ya: number) => {
    if (!mw || hy === undefined) return null
    if (ya < lo - rowH * 0.5 || ya > hi + rowH * 0.5) return null
    const up = hB! < hA!
    return glide(up ? (ya + rowH - hy) / rowH : (hy + rowH - ya) / rowH, 0, 1)
  }
  interface Item { key: string; node: ReactNode; z: number }
  const items: Item[] = []
  // folds: slide by key, fade if only in one order
  const foldKeys = [...new Set([...A.folds.keys(), ...B.folds.keys()])]
  const foldNodes = foldKeys.map((fk) => {
    const fa = A.folds.get(fk), fb = B.folds.get(fk)
    const kk = glide(typeof k === 'function' ? kOf(fk) : kGlobal, 0, 1)
    const fy = fa && fb ? lerp(fa.y, fb.y, kk) : (fa ?? fb)!.y
    const n = fa && fb ? Math.round(lerp(fa.n, fb.n, kk)) : (fa ?? fb)!.n
    // a gap, or a fold with lines: false, draws nothing; between the two, its lines fade
    const lk = fa && fb ? lerp(fa.lines ? 1 : 0, fb.lines ? 1 : 0, kk) : (fa ?? fb)!.lines ? 1 : 0
    const op = (fa && fb ? 1 : fa ? 1 - kk : kk) * lk
    if (op <= 0) return null
    const lines = Math.min(12, Math.max(1, n))
    return (
      <g key={`f-${fk}`} opacity={op}>
        {Array.from({ length: lines }, (_, j) => <line key={j} x1={x + 8} x2={x + w - 8} y1={fy + foldH * (j + 1)} y2={fy + foldH * (j + 1)} stroke={alpha(C.fg, 0.22)} strokeWidth={1.5} />)}
      </g>
    )
  })
  const keys = [...new Set([...A.at.keys(), ...B.at.keys()])]
  for (const key of keys) {
    const r = rows[key]
    if (r === undefined) continue
    const ya = A.at.get(key), yb = B.at.get(key)
    const held = key === hold
    const pass = !held && ya !== undefined ? passOf(ya) : null
    const ka = held ? hk : pass ?? glide(kOf(key), 0, 1)
    let yy: number, op = 1
    if (ya !== undefined && yb !== undefined) yy = lerp(ya, yb, ka)
    else if (ya !== undefined) {
      // only in `from`: into the fold beside it in `to`, or fade where it stands
      const nb = A.nextTo.get(key), f = nb && B.folds.get(nb.fold)
      const target = f ? (nb!.side === 'above' ? f.y - rowH * 0.5 : f.y + f.h - rowH * 0.5) : ya
      yy = lerp(ya, target, ka); op = 1 - ka
    } else {
      const nb = B.nextTo.get(key), f = nb && A.folds.get(nb.fold)
      const source = f ? (nb!.side === 'above' ? f.y - rowH * 0.5 : f.y + f.h - rowH * 0.5) : yb!
      yy = lerp(source, yb!, ka); op = ka
    }
    if (op <= 0.001) continue
    const moving = ka > 0 && ka < 1 && ya !== yb
    const of = A.ord.get(key), ot = B.ord.get(key)
    const rank = first === undefined ? undefined
      : held && climbing ? first + ordAt(A, yy, y, rowH, foldH)
      : first + Math.round(lerp(of ?? ot ?? 0, ot ?? of ?? 0, ka))
    const dx = held && climbing ? 16 * Math.sin(Math.PI * hk) : 0
    const pos: RankPos = { x: x + dx, y: yy, w, h: rowH, index: items.length, moving, k: ka, ordFrom: of, ordTo: ot, rank, held, o: op }
    const plated = plate && (held || moving)
    items.push({
      key,
      z: held ? 3 : moving ? 2 : 1,
      node: (
        <g key={key} opacity={op}>
          {plated && <rect x={x + dx - 10} y={yy + 2} width={w + 20} height={rowH - 4} rx={8} fill={held ? alpha(C.surface, 0.96) : alpha(C.bg, 0.9)} stroke={held ? alpha(C.accent, 0.35 + 0.35 * (moving ? 1 : 0)) : 'none'} strokeWidth={2} />}
          {draw(r, key, pos)}
        </g>
      ),
    })
  }
  items.sort((a, b) => a.z - b.z)
  return <g opacity={o}>{foldNodes}{items.map((i) => i.node)}</g>
}

// ---- the result tile ---------------------------------------------------------------------------------------------------

/** A result tile: a small mark on top ("Measured", "Simulated"), a large figure, a label of four words at most, its origin
 *  drawn small under the label. Lands from `at` as ONE landing (`together`, the default): the tile rises and fades in over
 *  `slide` ms, and its mark, figure, label and origin are whole together at `at + slide` (tileLand() gives the time; while
 *  it rises its words are data-pace="off"), so the probe reads one landing, as a Sum's part. `together: false` is the
 *  old build: the figure, then the label and mark, then the origin, over `dur`. The `origin` is drawn translated to its
 *  slot: (0, 0) is the slot's top-left, `tileSlot()` gives its size. The figure shrinks to fit. */
export interface TileProps {
  x: number; y: number; w: number; h: number; figure: string; label: string; origin?: ReactNode; mark?: string; t: number; at: number; o?: number; size?: number
  /** KIT: 'bright' the newest (an amber edge), 'quiet' stepped back; default 'plain'. */
  tone?: Tone
  /** KIT: with `together: false`, how long the tile takes to land, its parts in turn (default 1200). */
  dur?: number
  /** KIT: everything lands as one at `at + slide` (default true). */
  together?: boolean
  /** KIT: with `together`, how long the tile takes to rise and land (default 500). */
  slide?: number
}
/** When a Tile has landed whole (its last part): `at + slide` together, else when its origin is whole. */
export function tileLand({ at, slide = 500, together = true, dur = 1200 }: Pick<TileProps, 'at' | 'slide' | 'together' | 'dur'>) {
  return together ? at + Math.max(1, slide) : Math.max(at + 500, at + dur * 0.7 + 500)
}
/** A Tile's lines, top to bottom: the mark (an eyebrow, always reserved), the figure, the label, the origin's slot. */
const TILE = { pad: 32, eyebrow: 40 }
/** Where a Tile's origin slot sits (absolute) and its size: under the label, inside the tile's padding. */
export function tileSlot({ x, y, w, h, size = 84 }: Pick<TileProps, 'x' | 'y' | 'w' | 'h' | 'size'>) {
  const top = y + TILE.pad + TILE.eyebrow + size * 0.9 + PT.head * 1.6
  return { x: x + TILE.pad, y: top, w: w - TILE.pad * 2, h: Math.max(0, y + h - TILE.pad - top) }
}
export function Tile({ x, y, w, h, figure, label, origin, mark, t, at, o = 1, size = 84, tone = 'plain', dur = 1200, together = true, slide = 500 }: TileProps): ReactElement | null {
  const sl = Math.max(1, slide)
  const k = write(t, at, together ? sl : 500)
  if (o <= 0 || k <= 0) return null
  const pad = TILE.pad, top = y + pad + TILE.eyebrow
  const fit = Math.min(size, size * ((w - pad * 2) / Math.max(1, est(figure, size, 900))))
  // together: one landing, every part whole at at + slide (just short of whole, and not read, while it rises)
  const landed = t >= at + sl
  const part = landed ? 1 : 0.95 * k
  const pace = together && !landed ? 'off' as const : undefined
  const fk = together ? part : write(t, at + dur * 0.25, 500)
  const lk = together ? part : write(t, at + dur * 0.5, 400)
  const ok = together ? part : write(t, at + dur * 0.7, 500)
  const slot = tileSlot({ x, y, w, h, size })
  const q = tone === 'quiet'
  return (
    <g opacity={o * k * (q ? 0.7 : 1)} transform={`translate(0 ${(1 - k) * 18})`}>
      <rect x={x} y={y} width={w} height={h} rx={16} fill={alpha('#0c0a18', 0.62)} stroke={tone === 'bright' ? alpha(C.accent, 0.6) : alpha(C.fg, 0.16)} strokeWidth={2} />
      {tone === 'bright' && <rect x={x + 16} y={y} width={Math.max(0, w - 32)} height={4} rx={2} fill={C.accent} />}
      {mark && <Words x={x + pad} y={y + pad + PT.min * 0.8} text={mark} size={PT.min} tone="quiet" weight={WEIGHT.head} o={lk} pace={pace} />}
      <Words x={x + pad} y={top + size * 0.9 - (size - fit) * 0.45} text={figure} size={fit} weight={900} tone={q ? 'plain' : 'bright'} o={fk} pace={pace} />
      <Words x={x + pad} y={top + size * 0.9 + PT.head * 1.25} text={label} size={PT.head} weight={WEIGHT.head} tone="plain" o={lk} pace={pace} />
      {origin && <g opacity={ok} transform={`translate(${slot.x} ${slot.y})`} data-pace={pace}>{origin}</g>}
    </g>
  )
}

// ---- the tree mark -----------------------------------------------------------------------------------------------------

/** The small faint tree that means "the model answered" (rule 4): the decision tree's own drawing in small (press 4,
 *  scenes/b4/tree.tsx): a root box, two boxes, four leaves, joined by elbow lines. (x, y) is the root's top centre; at s 1
 *  it is 84 wide and 62 tall. KIT added: `t`/`at` (it draws itself in, root first, over 600 ms) and `lit` (0..1: one
 *  path, root to a leaf, lights amber: the answer it gave). */
export function TreeMark({ x, y, s = 1, o = 0.6, color, t, at, lit = 0, leaf = 1 }: { x: number; y: number; s?: number; o?: number; color?: string; t?: number; at?: number; lit?: number; leaf?: 0 | 1 | 2 | 3 }): ReactElement | null {
  if (o <= 0) return null
  const k = t === undefined || at === undefined ? 1 : write(t, at, 600)
  if (k <= 0) return null
  const c = color ?? alpha(C.fg, 0.75)
  const BW = 22 * s, BH = 14 * s, LW = 14 * s, LH = 6 * s
  const root = { x, y: y + BH / 2 }
  const kids = [{ x: x - 24 * s, y: y + 32 * s }, { x: x + 24 * s, y: y + 32 * s }]
  const leaves = [{ x: x - 35 * s, y: y + 59 * s }, { x: x - 13 * s, y: y + 59 * s }, { x: x + 13 * s, y: y + 59 * s }, { x: x + 35 * s, y: y + 59 * s }]
  const elbow = (p: { x: number; y: number }, q: { x: number; y: number }, ph: number, qh: number) => {
    const my = (p.y + ph / 2 + q.y - qh / 2) / 2
    return `M${p.x} ${p.y + ph / 2} V${my} H${q.x} V${q.y - qh / 2}`
  }
  const k1 = clamp01(k * 3), k2 = clamp01(k * 3 - 1), k3 = clamp01(k * 3 - 2)
  const L = clamp01(lit)
  const kid = leaf < 2 ? 0 : 1
  const sw = Math.max(1.5, 2 * s)
  return (
    <g opacity={o}>
      <g fill="none" stroke={c} strokeWidth={sw} strokeLinejoin="round">
        {kids.map((q, i) => <path key={i} d={elbow(root, q, BH, BH)} opacity={k2} />)}
        {leaves.map((q, i) => <path key={i} d={elbow(kids[i < 2 ? 0 : 1], q, BH, LH)} opacity={k3} />)}
      </g>
      <rect x={root.x - BW / 2} y={root.y - BH / 2} width={BW} height={BH} rx={3 * s} fill="#141017" stroke={c} strokeWidth={sw} opacity={k1} />
      {kids.map((q, i) => <rect key={i} x={q.x - BW / 2} y={q.y - BH / 2} width={BW} height={BH} rx={3 * s} fill="#141017" stroke={c} strokeWidth={sw} opacity={k2} />)}
      {leaves.map((q, i) => <rect key={i} x={q.x - LW / 2} y={q.y - LH / 2} width={LW} height={LH} rx={1.5 * s} fill={c} opacity={k3} />)}
      {L > 0 && (
        <g opacity={L} fill="none" stroke={C.accent} strokeWidth={sw * 1.6} strokeLinejoin="round">
          <path d={elbow(root, kids[kid], BH, BH)} />
          <path d={elbow(kids[kid], leaves[leaf], BH, LH)} />
          <rect x={root.x - BW / 2} y={root.y - BH / 2} width={BW} height={BH} rx={3 * s} />
          <rect x={kids[kid].x - BW / 2} y={kids[kid].y - BH / 2} width={BW} height={BH} rx={3 * s} />
          <rect x={leaves[leaf].x - LW / 2} y={leaves[leaf].y - LH / 2} width={LW} height={LH} rx={1.5 * s} fill={C.accent} />
        </g>
      )}
    </g>
  )
}

// ---- the tick ----------------------------------------------------------------------------------------------------------

/** The done mark, the same everywhere: a check that draws itself from `at` over `dur`. (x, y) is its centre; 34 x 26 at
 *  s 1. KIT added `o`. */
export function Tick({ x, y, s = 1, t, at, dur = 400, color = C.accent, o = 1 }: { x: number; y: number; s?: number; t: number; at: number; dur?: number; color?: string; o?: number }): ReactElement | null {
  const k = write(t, at, dur)
  if (k <= 0 || o <= 0) return null
  const len = (Math.hypot(12, 12) + Math.hypot(22, 26)) * s
  return <path d={`M${x - 16 * s} ${y} L${x - 4 * s} ${y + 12 * s} L${x + 18 * s} ${y - 14 * s}`} stroke={color} strokeWidth={6 * s} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - k)} opacity={o} />
}

