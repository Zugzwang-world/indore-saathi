// Beat 3's table (B18 TABLES; R92): eight columns across the full width, a vertical line at every column edge, a heavy rule
// under the header, every cell padded on both sides, rows at least 2.4 times the type size. Built on the plain kit's Words
// and RealMark (the same look). Every word on it comes from a row, fig() or say().
import type { ReactElement } from 'react'
import type { HistRow } from '../../data'
import { alpha } from '../../art'
import { C } from '../../engine/kit'
import { PT, RealMark, WEIGHT, Words, est, write, type Tone } from '../../kit/plain'
import { measure as castMeasure } from '../../cast'
import { say as sayWord } from '../../figs'

/** Cell text and headers: 30 units is 20 px at 1280x720 (PT.min). */
export const SIZE = PT.min
export const HEAD = PT.min
/** Line pitch inside a cell; the pad on BOTH sides of every cell (R92: "spaced out"). */
export const LEAD = 34
export const PAD = 10
const KEYS = ['h_report', 'h_where', 'h_when', 'h_on', 'h_weather', 'h_week', 'h_night', 'h_fix'] as const
/** A header's width in two lines at its best break (bold), by Nunito's advance table (cast's measure, deterministic). */
function headW(key: string): number {
  let text = ''
  try { text = sayWord(3, key) } catch { /* no word yet */ }
  if (!text) return 0
  const ws = text.split(' ')
  let best = castMeasure(text, HEAD, 800)
  for (let i = 1; i < ws.length; i++) best = Math.min(best, Math.max(castMeasure(ws.slice(0, i).join(' '), HEAD, 800), castMeasure(ws.slice(i).join(' '), HEAD, 800)))
  return best
}
/** Widths: each column's longest line at 30 (cast's measure, 14 Dec 00:00) plus a pad each side and 2 to spare: "Dustbin
 *  bhar gaye," 264, "Food Court" 156, "18:00 to 21:00" 204, "Nothing on" 155, "rain the day before" 264 (a monsoon night's
 *  weather as two facts, "Monsoon," above it), the reports column's header at its best break (FIGS's "Reports, last 7 days":
 *  "last 7 days" 154 bold), "that night" 141 bold, "Hours" 86 bold. At a pad of 10 these fill the 1600 exactly, so "Event at
 *  BCC" (185) takes two lines; any room left over goes to Event first, then to the words column. */
const WIDTHS = (() => {
  const need = (px: number) => Math.ceil(px) + 2 * PAD + 2
  const w = [need(264), need(156), need(204), need(155), need(264), need(Math.max(60, headW('h_week'))), need(141), need(86)]
  let left = 1600 - w.reduce((s, x) => s + x, 0)
  if (left > 0) { const e = Math.min(left, need(185) - w[3]); w[3] += e; left -= e }
  w[0] += left
  return w
})()
export const W = WIDTHS.reduce((s, w) => s + w, 0)
export const X0 = (1600 - W) / 2
export const colX = (c: number) => X0 + WIDTHS.slice(0, c).reduce((s, w) => s + w, 0)
export const colW = (c: number) => WIDTHS[c]
export const NCOL = KEYS.length
/** The header band, and a row: two lines of 30 at a 34 pitch with room above and below (2.4 x 30 = 72 is the floor);
 *  tonight's row holds the report's own sentence in three. */
export const TOP = 0
export const HEAD_H = 88
export const ROW_H = 100
export const TONIGHT_H = 120
export const BODY = TOP + HEAD_H

/** The lines: strong enough to read from the back (R92: "people are not even seeing where the divisions of the table are"). */
export const LINE = { col: alpha(C.fg, 0.42), colW: 2.5, head: alpha(C.fg, 0.62), headW: 3.5, row: alpha(C.fg, 0.3), rowW: 2, thin: alpha(C.fg, 0.22) }
/** Quiet lines in a cell (a slot's hours, "Nothing on"). */
const QUIET = alpha(C.fg, 0.7)

// ---- text width: Nunito's real advance once the face has loaded (a canvas measure, cached), the kit's estimate before

const cache = new Map<string, number>()
let ctx: CanvasRenderingContext2D | null | undefined
export function measure(text: string, size: number = SIZE, weight: number = WEIGHT.body): number {
  const key = `${weight}|${size}|${text}`
  const hit = cache.get(key)
  if (hit !== undefined) return hit
  if (ctx === undefined) ctx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null
  const font = `${weight} ${size}px Nunito`
  if (!ctx || !document.fonts?.check?.(font)) return est(text, size, weight) * 0.88
  ctx.font = `${font}, system-ui, sans-serif`
  const w = ctx.measureText(text).width
  cache.set(key, w)
  return w
}

/** `text` in as few lines (up to `most`) as fit `max`, split where the longest line is shortest. */
export function wrap(text: string, max: number, size: number = SIZE, weight: number = WEIGHT.body, most = 3): string[] {
  if (!text) return []
  if (measure(text, size, weight) <= max) return [text]
  const words = text.split(' ')
  const widest = (ls: string[]) => Math.max(...ls.map((l) => measure(l, size, weight))) - (ls.slice(0, -1).some((l) => l.endsWith(',')) ? size * 0.4 : 0)
  let best: string[] = [text]
  let bestW = Infinity
  for (let i = 1; i < words.length; i++) {
    const ls = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
    const w = widest(ls)
    if (w < bestW) { bestW = w; best = ls }
  }
  if (bestW <= max || most < 3) return best
  for (let i = 1; i < words.length - 1; i++) {
    for (let j = i + 1; j < words.length; j++) {
      const ls = [words.slice(0, i).join(' '), words.slice(i, j).join(' '), words.slice(j).join(' ')]
      const w = widest(ls)
      if (w < bestW) { bestW = w; best = ls }
    }
  }
  return best
}

// ---- a row's cells, as lines

/** `real`: the whole line is a real thing, or (a string) only that part of it is (the venue in "Event at BCC"). */
export interface Line { text: string; real?: boolean | string; quiet?: boolean; ask?: boolean; fig?: boolean }
export type RowCells = Line[][]
export interface Words3 { say: (k: string) => string; slot: (s: string) => string }

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)
/** A cell's room for words: its width less the pad on both sides. */
export const inner = (c: number) => colW(c) - 2 * PAD

/** One row's eight cells, each a list of lines. Real things (the place, the date, a festival, the venue) are marked. */
export function cellsOf(row: HistRow, w: Words3, words: string): RowCells {
  const real = (k: string) => row.real?.includes(k) ?? false
  const tonight = row.night === null || row.night === undefined
  const on: Line[] = []
  if (row.festival) on.push(...wrap(row.festival, inner(3)).map((text) => ({ text, real: real('festival') })))
  const venue = row.place.split(' ')[0]
  if (row.event) {
    const text = (tonight && w.say('event_tonight')) || w.say('event_at')
    on.push(...wrap(text, inner(3)).map((l) => ({ text: l, real: real('venue') && l.includes(venue) ? venue : false })))
  }
  if (!on.length) on.push({ text: w.say('no_event'), quiet: true })
  // two facts in one cell read as a list (the reads, 23:43: "Monsoon Rain the day before" read as one odd phrase)
  const wet = w.say(row.rain_1d ? 'rain' : 'dry')
  const wtext = row.monsoon ? `${cap(w.say('monsoon_w'))}, ${wet ? wet[0].toLowerCase() + wet.slice(1) : ''}` : cap(wet)
  const wl = wet ? wet[0].toLowerCase() + wet.slice(1) : ''
  const two = row.monsoon && measure(wl) <= inner(4) ? [`${cap(w.say('monsoon_w'))},`, wl] : wrap(wtext, inner(4), SIZE, WEIGHT.body, 2)
  const weather: Line[] = two.map((text) => ({ text }))
  return [
    wrap(words, inner(0)).map((text) => ({ text })),
    (measure(row.place) <= inner(1) || !row.place.includes(' ') ? [row.place] : [venue, row.place.slice(venue.length + 1)]).map((text) => ({ text, real: real('place') })),
    [{ text: row.day, real: real('date') }, { text: w.slot(row.slot), quiet: true }],
    on.slice(0, 2),
    weather.slice(0, 2),
    [{ text: String(row.week), fig: true }],
    [tonight ? { text: '?', ask: true } : { text: String(row.night), fig: true }],
    [tonight ? { text: '?', ask: true } : { text: row.fix_s ?? '', fig: true }],
  ]
}

// ---- drawing

/** The header: each label in one or two lines, bottom-aligned, padded; then the heavy rule writing in from the left. */
export function Header({ t, at, dur, say }: { t: number; at: number; dur: number; say: (k: string) => string }) {
  const k = write(t, at, dur)
  if (k <= 0) return null
  return (
    <g>
      {KEYS.map((key, c) => {
        const lines = wrap(say(key), inner(c), HEAD, WEIGHT.head, 2)
        return lines.map((text, j) => (
          <Words key={`${key}${j}`} x={colX(c) + PAD} y={TOP + HEAD_H - 22 - (lines.length - 1 - j) * (HEAD + 4)} text={text}
            size={HEAD} weight={WEIGHT.head} tone="plain" o={k} pace="row" />
        ))
      })}
      <line x1={X0} x2={X0 + W * write(t, at + 100, dur)} y1={BODY} y2={BODY} stroke={LINE.head} strokeWidth={LINE.headW} />
    </g>
  )
}

/** The column lines from y0 to y1 at every column edge (the table's two outer edges too), drawing down from `at`. */
export function ColLines({ t, at, dur, y0, y1 }: { t: number; at: number; dur: number; y0: number; y1: number }) {
  const k = write(t, at, dur)
  if (k <= 0 || y1 <= y0) return null
  const y = y0 + (y1 - y0) * k
  return (
    <g>
      {Array.from({ length: NCOL + 1 }, (_, i) => (i === NCOL ? X0 + W : colX(i))).map((x) => (
        <line key={x} x1={x} x2={x} y1={y0} y2={y} stroke={LINE.col} strokeWidth={LINE.colW} />
      ))}
    </g>
  )
}

/** A rule across the table at y, writing in from the left from `at`. */
export function Rule({ t, at, y, dur = 400, color = LINE.row, sw = LINE.rowW }: { t: number; at: number; y: number; dur?: number; color?: string; sw?: number }) {
  const k = write(t, at, dur)
  if (k <= 0) return null
  return <line x1={X0} x2={X0 + W * k} y1={y} y2={y} stroke={color} strokeWidth={sw} />
}

/** The baseline of line j in a row whose top is `top`, for a cell of n lines (centred in the row). */
const lineY = (top: number, h: number, n: number, j: number) => top + h / 2 - ((n - 1) * LEAD) / 2 + j * LEAD + SIZE * 0.36

/** One row at `top`: its cells fade in together from `at` over `dur` (one landing); a real thing's mark grows with it.
 *  `tone`: tonight's row is bright (the citizen's amber). `askFill`: the "?" cells' colour (the one red, C112), drawn by the
 *  caller's boxes from `askAt`. */
export function Row({ t, cells, at, dur, top, h = ROW_H, tone = 'plain', ask }: { t: number; cells: RowCells; at: number; dur: number; top: number; h?: number; tone?: Tone; ask?: { at: number; dur: number; fill: string } }) {
  const k = write(t, at, dur)
  if (k <= 0) return null
  const marks: ReactElement[] = []
  const words: ReactElement[] = []
  cells.forEach((lines, c) => {
    lines.forEach((l, j) => {
      const big = Boolean(l.ask)
      // the figures one step up and bold, the same in all three columns (the back row, 23:49: a 6 and an 8 looked alike)
      const size = big ? PT.big : l.fig ? PT.head : SIZE
      const weight = big ? WEIGHT.big : l.fig ? WEIGHT.head : WEIGHT.body
      const x = big ? colX(c) + colW(c) / 2 : colX(c) + PAD
      const y = lineY(top, h, lines.length, j) + (size - SIZE) * 0.36
      if (l.real) {
        const part = typeof l.real === 'string' ? l.real : l.text
        const dx = measure(l.text.slice(0, Math.max(0, l.text.indexOf(part))), size, weight)
        marks.push(<RealMark key={`m${c}${j}`} x={x + dx} y={y} w={measure(part, size, weight)} size={size} k={k} />)
      }
      if (big && ask) {
        words.push(<Words key={`c${c}${j}`} x={x} y={y} text={l.text} size={size} weight={weight} anchor="middle" fill={ask.fill} o={write(t, ask.at, ask.dur)} pace="row" />)
      } else if (!big) {
        words.push(<Words key={`c${c}${j}`} x={x} y={y} text={l.text} size={size} weight={weight} tone={tone} fill={l.quiet ? (tone === 'bright' ? undefined : QUIET) : undefined} o={k} pace="row" />)
      }
    })
  })
  return <g>{marks}{words}</g>
}
