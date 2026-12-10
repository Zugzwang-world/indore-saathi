// B15 (C59): the plain kit. One kind of table for beats 2, 3 and 4, so three lanes draw the same thing. Words, numbers,
// table cells and lines stand for data; nothing here is a metaphor object. Every piece is a picture of `t` (beat ms):
// no clock, no randomness, no CSS animation. The lamp-light palette and type stay (docs/loop2/ART.md).
//   import { Sheet, Cell, RealMark, Change, TenBar, Words, PT, TONE, write, est } from '../../kit/plain'
// Lanes may add to their own files; they do not fork these.
import type { ReactNode } from 'react'
import { BRASS, alpha } from '../art'
import { C, clamp01, ease } from '../engine/kit'

/** The UI face (table text), not the display face: same family, lighter weight. */
export const FONT_UI = "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"
/** One type scale, in safe-area units. At 1280x720 the stage draws about 0.67 px a unit, so 30 units is 20 px: nothing smaller. */
export const PT = { min: 30, body: 32, head: 36, big: 46, title: 56 } as const
export const WEIGHT = { body: 600, head: 800, big: 800 } as const
export type Tone = 'quiet' | 'plain' | 'bright'
/** quiet: readable but stepped back; plain: cream; bright: amber, what the report changed or what we follow. */
export const TONE: Record<Tone, string> = { quiet: alpha(C.fg, 0.52), plain: C.fg, bright: C.accent }
export const RULE = alpha(C.fg, 0.16)
export const RULE_HEAD = alpha(C.fg, 0.34)

/** 0..1 from `at` over `dur` ms, eased. The one progress every piece here uses. */
export const write = (t: number, at: number, dur: number) => (dur <= 0 ? (t >= at ? 1 : 0) : ease(clamp01((t - at) / dur)))
/** A text's width, estimated from Nunito's rough advances (em): narrow letters, wide ones, digits, "%", "→", a space.
 *  Used for clips, marks and placing the next piece; measure with getBBox where it must be exact. */
const ADV: Record<string, number> = { ' ': 0.26, '%': 0.86, '→': 1.0, ',': 0.24, '.': 0.24, ':': 0.24, "'": 0.2, i: 0.25, l: 0.25, j: 0.25, t: 0.36, f: 0.34, r: 0.38, m: 0.88, w: 0.8, M: 0.86, W: 1.0 }
export const est = (text: string, size: number = PT.body, weight: number = WEIGHT.body) => {
  let w = 0
  for (const ch of text) w += ADV[ch] ?? (/[0-9]/.test(ch) ? 0.58 : /[A-Z]/.test(ch) ? 0.66 : 0.54)
  return w * size * (weight >= 700 ? 1.06 : 1)
}

interface WordsProps { x: number; y: number; text: string; size?: number; tone?: Tone; weight?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; fill?: string; pace?: 'off' | 'row' }
/** Plain words in the UI face. No halo, no box. `pace` (B16): the pacing probe's hint, written as data-pace ('off': not
 *  read as it lands; 'row': a table row, under the row rule). */
export function Words({ x, y, text, size = PT.body, tone = 'plain', weight = WEIGHT.body, anchor = 'start', o = 1, fill, pace }: WordsProps) {
  if (o <= 0 || !text) return null
  return (
    <text x={x} y={y} fontFamily={FONT_UI} fontSize={Math.max(PT.min, size)} fontWeight={weight} textAnchor={anchor}
      fill={fill ?? TONE[tone]} opacity={o} style={{ fontVariantNumeric: 'tabular-nums' }} data-pace={pace}>{text}</text>
  )
}

interface CellProps extends Omit<WordsProps, 'o'> { t: number; at: number; dur?: number; w?: number }
/** Text that writes in from `at` over `dur`: a clip that widens left to right, so the type itself stays still. */
export function Cell({ t, at, dur = 500, w, ...p }: CellProps) {
  const k = write(t, at, dur)
  if (k <= 0 || !p.text) return null
  const size = Math.max(PT.min, p.size ?? PT.body)
  const W = (w ?? est(p.text, size, p.weight)) + size
  const x0 = p.anchor === 'end' ? p.x - W : p.anchor === 'middle' ? p.x - W / 2 : p.x
  if (k >= 1) return <Words {...p} />
  return (
    <svg x={x0 - size * 0.2} y={p.y - size * 1.1} width={W * k + size * 0.2} height={size * 1.6} overflow="hidden">
      <g transform={`translate(${-(x0 - size * 0.2)} ${-(p.y - size * 1.1)})`}><Words {...p} /></g>
    </svg>
  )
}

export interface Col { key: string; label: string; w: number; anchor?: 'start' | 'end' }
interface SheetProps { x: number; y: number; cols: Col[]; rows: number; rowH?: number; headH?: number; t: number; at?: number; o?: number; children?: ReactNode; head?: Tone }
/** A ruled table area with a header row; `children` (the cells) draw on top. Rules draw in from `at`. */
export function Sheet({ x, y, cols, rows, rowH = 64, headH = 60, t, at = 0, o = 1, children, head = 'plain' }: SheetProps) {
  const W = cols.reduce((s, c) => s + c.w, 0)
  const k = write(t, at, 600)
  if (o <= 0 || k <= 0) return null
  let cx = x
  return (
    <g opacity={o}>
      {cols.map((c) => {
        const lx = c.anchor === 'end' ? cx + c.w - 14 : cx + 14
        cx += c.w
        return <Words key={c.key} x={lx} y={y + headH * 0.66} text={c.label} size={PT.body} weight={WEIGHT.head} tone={head} anchor={c.anchor ?? 'start'} o={k} />
      })}
      <line x1={x} x2={x + W * k} y1={y + headH} y2={y + headH} stroke={RULE_HEAD} strokeWidth={2} />
      {Array.from({ length: rows }, (_, i) => (
        <line key={i} x1={x} x2={x + W * k} y1={y + headH + rowH * (i + 1)} y2={y + headH + rowH * (i + 1)} stroke={RULE} strokeWidth={1.5} />
      ))}
      {children}
    </g>
  )
}
/** Where column i starts, and where row r's text sits (baseline), in a Sheet laid out with the same numbers. */
export const colX = (x: number, cols: Col[], i: number) => x + cols.slice(0, i).reduce((s, c) => s + c.w, 0)
export const rowY = (y: number, r: number, rowH = 64, headH = 60, size: number = PT.body) => y + headH + rowH * r + rowH / 2 + size * 0.36

/** The mark for a real place or a real date: a brass underline and a faint brass tint behind, the same everywhere. */
export function RealMark({ x, y, w, size = PT.body, k = 1 }: { x: number; y: number; w: number; size?: number; k?: number }) {
  if (k <= 0) return null
  return (
    <g pointerEvents="none">
      <rect x={x - 6} y={y - size * 0.92} width={(w + 12) * k} height={size * 1.22} rx={6} fill={alpha(BRASS.lit, 0.14)} />
      <rect x={x - 2} y={y + size * 0.2} width={(w + 4) * k} height={3.5} rx={1.75} fill={BRASS.lit} />
    </g>
  )
}

/** "before → after" for a changed value: the old value quiet, then the arrow and the new value write in, bright. The
 *  three pieces are placed apart (SVG drops a leading space), with a gap of a third of an em round the arrow. */
export function Change({ x, y, before, after, t, at, size = PT.body, anchor = 'start' }: { x: number; y: number; before: string; after: string; t: number; at: number; size?: number; anchor?: 'start' | 'end' }) {
  const wb = est(before, size, WEIGHT.head), wa = est('→', size, WEIGHT.head), wn = est(after, size, WEIGHT.head), gap = size * 0.33
  const x0 = anchor === 'end' ? x - wb - wa - wn - gap * 2 : x
  return (
    <g>
      <Words x={x0} y={y} text={before} size={size} weight={WEIGHT.head} tone="quiet" />
      <Cell t={t} at={at} dur={250} x={x0 + wb + gap} y={y} text="→" size={size} weight={WEIGHT.head} tone="bright" />
      <Cell t={t} at={at + 150} dur={300} x={x0 + wb + wa + gap * 2} y={y} text={after} size={size} weight={WEIGHT.head} tone="bright" />
    </g>
  )
}

/** Ten flat parts, `n` of them filled: a chance as evenings of ten. Rectangles, not spheres. `k` fills them in order. */
export function TenBar({ x, y, w, h = 22, n, k = 1, color = C.accent }: { x: number; y: number; w: number; h?: number; n: number; k?: number; color?: string }) {
  const gap = w * 0.02, pw = (w - gap * 9) / 10
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => {
        const on = i < n && k * 10 > i
        return <rect key={i} x={x + i * (pw + gap)} y={y} width={pw} height={h} rx={2} fill={on ? color : 'none'} stroke={on ? color : alpha(C.fg, 0.3)} strokeWidth={1.5} />
      })}
    </g>
  )
}
