// Beat 3's table (B15 HIST): the layout and one row's drawing, built on the plain kit (loop/kit/plain.tsx). The kit's Sheet
// draws one-line headers at one row height; this table needs two-line headers and rows that fold, so it lays its own rules
// with the kit's RULE, RULE_HEAD, Words, Cell and RealMark (the same look). Every word on it comes from a row, fig() or say().
import type { ReactElement } from 'react'
import type { HistRow } from '../../data'
import { lerp } from '../../engine/kit'
import { Cell, PT, RULE, RULE_HEAD, RealMark, TONE, WEIGHT, Words, est, write, type Tone } from '../../kit/plain'
import { alpha } from '../../art'
import { C } from '../../engine/kit'

/** B16 round 3 (the back row): the table's quiet lines (a slot's hours, "Nothing on") a step up from the kit's quiet. */
const QUIET = alpha(C.fg, 0.7)

/** Cell text and headers, in safe-area units: 30 is 20 px at 1280x720, the floor. */
export const SIZE = PT.min
/** B16 EDGE: 30 (the floor), so eight columns fit the safe width with "Hours to fix" added (C71). */
export const HEAD = PT.min
/** Line pitch inside a cell, and the cell's inner left pad. */
export const LEAD = 36
export const PAD = 14
const KEYS = ['h_report', 'h_where', 'h_when', 'h_on', 'h_weather', 'h_week', 'h_night', 'h_fix'] as const
/** Column widths: the words column is the widest; the rest fit their longest line at 30 and their header at 30 bold with
 *  room between (measured in Nunito, 11 Dec 00:10: "bhar gaye hain, kachra" 306, "18:00 to 21:00" 202, "Event at BCC" 180,
 *  "the 7 days before" 248 at 30 bold, "that night" 142, "Hours" 85). B16 (C71): an eighth column, "Hours to fix". */
const WIDTHS = [320, 170, 220, 198, 168, 261, 162, 105]
export const W = WIDTHS.reduce((s, w) => s + w, 0)
export const X0 = (1600 - W) / 2
export const colX = (c: number) => X0 + WIDTHS.slice(0, c).reduce((s, w) => s + w, 0)
export const colW = (c: number) => WIDTHS[c]
/** The header band's top, its height, and a row's height (up to three lines of words). */
export const TOP = 14
export const HEAD_H = 92
export const ROW_H = 104
export const BODY = TOP + HEAD_H
export const NCOL = KEYS.length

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

/** `text` in as few lines (up to `most`) as fit `max`, split at the spaces that make the longest line shortest. */
export function wrap(text: string, max: number, size: number = SIZE, weight: number = WEIGHT.body, most = 3): string[] {
  if (!text) return []
  if (measure(text, size, weight) <= max) return [text]
  const words = text.split(' ')
  // a break after a comma reads better: such a split scores a little shorter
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
export interface Line { text: string; real?: boolean | string; quiet?: boolean; big?: boolean; center?: boolean }
export type RowCells = Line[][]
export interface Words3 { say: (k: string) => string; slot: (s: string) => string }

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)
const inner = (c: number) => colW(c) - PAD - 8

/** One row's seven cells, each a list of lines. Real things (the place, the date, a festival, the event at BCC) are marked. */
export function cellsOf(row: HistRow, w: Words3, words: string): RowCells {
  const real = (k: string) => row.real?.includes(k) ?? false
  const on: Line[] = []
  if (row.festival) on.push(...wrap(row.festival, inner(3)).map((text) => ({ text, real: real('festival') })))
  // The lead's call (17:34): on "Event at BCC" only the venue is marked; the event on a history night is the simulator's draw.
  const venue = row.place.split(' ')[0]
  // B16 round 3 (the lead's list, item 2): tonight's event is the summit (press 1's "Summit night at BCC"); a history night's
  // stays "Event at BCC"
  const tonight = row.night === null || row.night === undefined
  if (row.event) {
    const text = (tonight && w.say('event_tonight')) || w.say('event_at')
    // wrapped to the column ("Summit at" / "BCC"); the venue stays marked on whichever line holds it
    on.push(...wrap(text, inner(3)).map((l) => ({ text: l, real: real('venue') && l.includes(venue) ? venue : false })))
  }
  // No size word (lead, 17:47): the event's size on a history night would contradict press 2's crowd signal.
  if (!on.length) on.push({ text: w.say('no_event'), quiet: true })
  const weather: Line[] = row.monsoon ? [{ text: cap(w.say('monsoon_w')) }] : []
  weather.push(...wrap(cap(w.say(row.rain_1d ? 'rain' : 'dry')), inner(4)).map((text) => ({ text })))
  return [
    wrap(words, inner(0)).map((text) => ({ text })),
    // a place's name breaks after the venue ("BCC" / "Food Court") when it does not fit on one line
    (measure(row.place) <= inner(1) || !row.place.includes(' ') ? [row.place] : [venue, row.place.slice(venue.length + 1)]).map((text) => ({ text, real: real('place') })),
    [{ text: row.day, real: real('date') }, { text: w.slot(row.slot), quiet: true }],
    on.slice(0, 2),
    weather,
    [{ text: String(row.week) }],
    [row.night === null || row.night === undefined ? { text: '?', big: true, center: true } : { text: String(row.night) }],
    // B16 (C71): hours to fix, the simulator's own (FIGS's fix_s); tonight's is the second question
    [row.night === null || row.night === undefined ? { text: '?', big: true, center: true } : { text: row.fix_s ?? '' }],
  ]
}

// ---- when each cell writes

/** `together` (B16, the pacing rule): every line of every cell ends at `end`, so the row lands as one (the probe's one
 *  landing); each cell still starts a little after the one to its left, so the row still fills left to right. */
export interface RowPlan { at: number[]; dur: number[]; end: number; together?: boolean }
/** The words first over `words` ms, then the six cells left to right, `cell` ms each with `gap` between. */
export function plan(start: number, words: number, cell: number, gap: number): RowPlan {
  const at = [start], dur = [words]
  for (let c = 1; c < NCOL; c++) { at.push(start + words + (c - 1) * (cell + gap)); dur.push(cell) }
  return { at, dur, end: at[NCOL - 1] + cell }
}

/** B16: the words over `words` ms from `start`, then the cells: cell c starts `stagger` ms after cell c - 1 and every cell
 *  lands at `land` (one landing for the row). */
export function block(start: number, words: number, land: number, stagger: number): RowPlan {
  const at = [start], dur = [words]
  const c0 = start + words
  for (let c = 1; c < NCOL; c++) { const a = c0 + (c - 1) * stagger; at.push(a); dur.push(Math.max(120, land - a)) }
  return { at, dur, end: land, together: true }
}

// ---- drawing

/** The header: each label in one or two lines, bottom-aligned, then the heavy rule writing in from the left. */
export function Header({ t, at, say }: { t: number; at: number; say: (k: string) => string }) {
  // B16: the header is the table's first row for the pacing rule (data-pace="row": its full read time before the next)
  const k = write(t, at, 500)
  if (k <= 0) return null
  return (
    <g>
      {KEYS.map((key, c) => {
        const lines = wrap(say(key), colW(c) - PAD - 6, HEAD, WEIGHT.head, 2)
        return lines.map((text, j) => (
          <Words key={`${key}${j}`} x={colX(c) + PAD} y={TOP + HEAD_H - 20 - (lines.length - 1 - j) * (HEAD + 6)} text={text}
            size={HEAD} weight={WEIGHT.head} tone="plain" o={k} pace="row" />
        ))
      })}
      <line x1={X0} x2={X0 + W * k} y1={BODY} y2={BODY} stroke={RULE_HEAD} strokeWidth={2} />
    </g>
  )
}

/** B16 round 3 (the lead's list, item 1): a folded row's cells, as faint ticks at the column lines just above its rule,
 *  so the thin rules read as this table's rows squashed (a stranger took them for blank bands). They write with the rule. */
export function Ticks({ t, at, y, h, o = 1 }: { t: number; at: number; y: number; h: number; o?: number }) {
  const k = write(t, at, 500)
  if (k <= 0 || o <= 0) return null
  const reach = X0 + W * k
  return (
    <g opacity={o}>
      {Array.from({ length: NCOL - 1 }, (_, i) => colX(i + 1)).filter((x) => x <= reach).map((x) => (
        <line key={x} x1={x} x2={x} y1={y - h} y2={y} stroke={RULE} strokeWidth={1.2} />
      ))}
    </g>
  )
}

/** A thin rule across the table at y, writing in from the left from `at`. */
export function Rule({ t, at, y, o = 1, color = RULE, sw = 1.5 }: { t: number; at: number; y: number; o?: number; color?: string; sw?: number }) {
  const k = write(t, at, 500)
  if (k <= 0 || o <= 0) return null
  return <line x1={X0} x2={X0 + W * k} y1={y} y2={y} stroke={color} strokeWidth={sw} opacity={o} />
}

/** The baseline of line j in a row whose top is `top`, for a cell of n lines (centred in the row). */
const lineY = (top: number, n: number, j: number) => { const lead = n > 2 ? LEAD - 3 : LEAD; return top + ROW_H / 2 - ((n - 1) * lead) / 2 + j * lead + SIZE * 0.36 }

/** One row at `top`: each cell's lines write in turn (the clip widens, the type stays still); a real thing's mark grows as
 *  its line lands. `bright`: tonight's row, in the citizen's amber. */
export function Row({ t, cells, p, top, o = 1, bright = false, pace = 'row' }: { t: number; cells: RowCells; p: RowPlan; top: number; o?: number; bright?: boolean; pace?: 'row' | 'off' }) {
  if (o <= 0 || t < p.at[0]) return null
  const tone: Tone = bright ? 'bright' : 'plain'
  const marks: ReactElement[] = []
  const words: ReactElement[] = []
  cells.forEach((lines, c) => {
    const total = lines.reduce((s, l) => s + Math.max(1, l.text.length), 0)
    let done = 0
    lines.forEach((l, j) => {
      const size = l.big ? PT.big : SIZE
      const weight = l.big ? WEIGHT.big : WEIGHT.body
      const at = p.together ? p.at[c] : p.at[c] + (p.dur[c] * done) / total
      const dur = p.together ? p.dur[c] : (p.dur[c] * Math.max(1, l.text.length)) / total
      done += Math.max(1, l.text.length)
      const x = l.center ? colX(c) + colW(c) / 2 : colX(c) + PAD
      const y = lineY(top, lines.length, j) + (l.big ? (PT.big - SIZE) * 0.36 : 0)
      const w = measure(l.text, size, weight)
      if (l.real) {
        const part = typeof l.real === 'string' ? l.real : l.text
        const dx = measure(l.text.slice(0, Math.max(0, l.text.indexOf(part))), size, weight)
        marks.push(<RealMark key={`m${c}${j}`} x={x + dx} y={y} w={measure(part, size, weight)} size={size} k={write(t, p.together ? at : at + dur, p.together ? dur : 320)} />)
      }
      const look = { x, y, text: l.text, size, weight, anchor: (l.center ? 'middle' : 'start') as 'middle' | 'start', tone: tone as Tone, fill: l.quiet ? (bright ? TONE.bright : QUIET) : undefined }
      // B16: a together row's cells fade in as one (the same start and length), so the row lands as one; the sample
      // words still write in from the left first
      words.push(p.together && c > 0
        ? <Words key={`c${c}${j}`} {...look} o={write(t, at, dur)} pace={pace} />
        : <Cell key={`c${c}${j}`} t={t} at={at} dur={dur} w={w} {...look} pace={c === 0 ? 'off' : pace} />,
      )
    })
  })
  return <g opacity={o}>{marks}{words}</g>
}

/** Where row r's top sits before the fold. */
export const rowTop = (r: number) => BODY + r * ROW_H
export { lerp }
