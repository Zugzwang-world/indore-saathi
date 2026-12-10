// Beat 2 (B15 SIG): where everything sits on "Each report becomes signals", in safe-area units (1600 x 900), and when.
// One step: the bins report's card at the top left; three chips come out of it (what Claude read); then the 18 signals
// in five groups, left to right, each under its heading and the reason it is there. Widths are Nunito's own (cast's
// measure), so a long name wraps where it must and nothing runs into its neighbour at 1280x720.
import { cardGeom, measure } from '../../cast'
import type { BucketId, Summit, SummitRowCell } from '../../data'
import { round3 } from '../../data'
import { figs, words } from '../../figs'
import { PT } from '../../kit/plain'
import { T2 } from './cues'

/** The text sizes: every signal at the floor (30 units, 20 px at 1280x720); a group's heading one step up. */
export const SZ = { sig: PT.min, why: PT.min, head: PT.head, chip: PT.body, end: PT.big, endLine: PT.head } as const
/** Width of a text in Nunito (700 for the 600 body face: a hair wide, which is the safe side). */
export const mw = (s: string, size: number, bold = false) =>
  measure(s, size, bold ? 800 : 700) + (s.split('→').length - 1) * size * 0.4 // the arrow draws about 1 em; the table says 0.6

// ---- the card and the chips (the top strip)
export const CARD_S = 1.16 // the card's time is 26 units at s 1: 30 here, the floor
const G = cardGeom('garbage')
export const CARD = { s: CARD_S, w: G.w * CARD_S, h: G.h * CARD_S, x: (G.w * CARD_S) / 2, y: 16 + (G.h * CARD_S) / 2, top: 16 }
export const SAMPLE_Y = CARD.top + CARD.h + 40
// B16 round 2: "Claude reads the words" went, so the chips rise to the card's top (y0 70 to 16); the legend keeps its place
export const CHIPS = { x: CARD.w + 72, head: 46, y0: 16, h: 52, pitch: 62, pad: 18 }
/** The legend: under the chips, on the line above the columns, so the eye meets it before the rows (the lead's list 1). */
export const LEGEND = { x: CHIPS.x, y: 70 + 2 * CHIPS.pitch + CHIPS.h + 48 }

// ---- the groups: three columns, each bucket in its own column, widths from the longest name that must stay on one line
const COL_W: Record<BucketId, number> = { recent: 695, time: 380, calendar: 380, weather: 435, now: 435 }
const COLS_ALL: BucketId[][] = [['recent'], ['time', 'calendar'], ['weather', 'now']]
const GAP_X = 45
export const GY = 324
const GAP_Y = 44
const HEAD = { name: 30, why: 70, rule: 88, first: 128 }
const LINE = 36 // a wrapped name's next line
const PITCH = 44 // signal to signal
const VGAP = 20 // between a name and its value

export type Show = 'all' | 'moved'
/** loop.json's `signals_show`: "moved" names only the signals this report changed (the coordinator's version). */
export const SHOW: Show = (words as { signals_show?: string }).signals_show === 'moved' ? 'moved' : 'all'

export interface Sig {
  key: string; name: string; value: string
  /** The value before the report, written the way the value is ("44%"); only when the report changed it. */
  before?: string
  changed: boolean
  lines: string[]
  /** The line (from 0) the value sits on, right-aligned at the column's edge. */
  vLine: number
  /** First line's baseline. */
  y: number
}
export interface Group { id: BucketId; x: number; w: number; y: number; h: number; sigs: Sig[]; order: number }

/** A before-value written as the value is: "40%" makes 0.44 "44%"; a count stays a count. */
export function like(value: string, n: number): string {
  if (/%$/.test(value)) return `${Math.round(n * 100)}%`
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100)
}

/** The value's drawn width: "before → after" when changed. */
export const valueW = (s: Pick<Sig, 'value' | 'before' | 'changed'>) =>
  mw(s.changed && s.before !== undefined ? `${s.before} → ${s.value}` : s.value, SZ.sig, true)

/** Break a name to fit `maxW` with `tail` units kept free on its last line for the value: two lines if it can, at its
 *  comma when both halves fit, else at the most even break; word by word only when two lines cannot hold it. */
export function wrap(text: string, size: number, maxW: number, tail = 0, bold = false): string[] {
  const mw_ = (q: string, z: number) => mw(q, z, bold)
  if (mw_(text, size) + tail <= maxW) return [text]
  const c = text.indexOf(', ')
  if (c > 0) {
    const a = text.slice(0, c + 1), b = text.slice(c + 2)
    if (mw_(a, size) <= maxW && mw_(b, size) + tail <= maxW) return [a, b]
  }
  const ws = text.split(' ')
  let best: string[] | null = null, bestW = Infinity
  for (let i = 1; i < ws.length; i++) {
    const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' ')
    const wid = Math.max(mw_(a, size), mw_(b, size) + tail)
    if (wid <= maxW && wid < bestW) { best = [a, b]; bestW = wid }
  }
  if (best) return best
  const out: string[] = []
  let line = ''
  for (const w of text.split(' ')) {
    const n = line ? `${line} ${w}` : w
    if (line && mw_(n, size) > maxW) { out.push(line); line = w } else line = n
  }
  if (line) out.push(line)
  return out
}

function sigOf(c: SummitRowCell, moved: Set<string>): Omit<Sig, 'lines' | 'vLine' | 'y'> {
  const changed = moved.has(c.key) || (c.before !== undefined && c.x !== undefined && c.before !== c.x)
  return {
    key: c.key, name: round3.names[c.key] ?? figs.signals.names[c.key] ?? c.name, value: c.value, changed,
    before: changed && c.before !== undefined ? like(c.value, c.before) : undefined,
  }
}

/** The five groups (or the moved ones' groups), laid out; `order` is the order they appear in. */
export function layout(sm: Summit, show: Show = SHOW): Group[] {
  const rep = sm.reports[0]
  const cells = rep?.row ?? []
  const moved = new Set((rep?.moved ?? []).map((m) => m.key))
  const cols = COLS_ALL.map((col) => col.filter((b) => cells.some((c) => c.bucket === b && (show === 'all' || moved.has(c.key))))).filter((col) => col.length)
  const out: Group[] = []
  let x = 0
  for (const col of cols) {
    const w = Math.max(...col.map((b) => COL_W[b]))
    let y = GY
    for (const id of col) {
      let sy = y + HEAD.first
      const sigs: Sig[] = cells.filter((c) => c.bucket === id).map((c) => sigOf(c, moved)).filter((s) => show === 'all' || s.changed).map((s) => {
        const vw = valueW(s)
        let lines = [s.name], vLine = 0
        if (mw(s.name, SZ.sig, s.changed) + VGAP + vw > w) {
          lines = wrap(s.name, SZ.sig, w, VGAP + vw, s.changed)
          const last = lines[lines.length - 1]
          vLine = mw(last, SZ.sig, s.changed) + VGAP + vw <= w ? lines.length - 1 : lines.length
        }
        const sig: Sig = { ...s, lines, vLine, y: sy }
        sy += Math.max(lines.length - 1, vLine) * LINE + PITCH
        return sig
      })
      const h = sy - PITCH - y + 12
      out.push({ id, x, w, y, h, sigs, order: out.length })
      y += h + GAP_Y
    }
    x += w + GAP_X
  }
  return out
}
export const HEAD_AT = HEAD

// ---- the clock (beat ms, rate 1): B16, every time is the cue sheet's (cues.ts), paced so it can be read (R81)
export const T = {
  card: T2.card, sample: T2.reads, reads: T2.reads, readsDur: T2.readsDur, sweep: T2.sweep, chips: T2.chips,
  chipWords: T2.chipWords, chipFade: T2.chipFade, groups: T2.groups, groupFade: T2.groupFade, legend: T2.legend,
  legendDur: T2.legendDur, end: T2.end, endDur: T2.endDur, figure: T2.figure, stepEnd: T2.stepEnd,
}
/** When group `i` of `n` starts (the cue sheet's five; "moved" leaves fewer, on the same times). */
export const groupAt = (i: number, _n: number) => T.groups[Math.min(i, T.groups.length - 1)]
/** Inside a group: heading, why, rule, then each signal 130 ms apart; a changed value's arrow 300 ms after its row. */
export const IN = { why: 200, rule: 300, sig: 600, each: 130, write: 350, arrow: 300 }
