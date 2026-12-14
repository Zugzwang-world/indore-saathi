// Beat 2 (B18 TABLES): where everything sits on "Each report becomes signals", in safe-area units (1600 x 900). The top row
// (R91 [F]: "the query and the map both are shown in the above part"): the report's card, the bins photo, the centre's plan
// with its pin, then where, when, what. Under it, the five groups in three columns: Recent reports; Time over Calendar;
// Weather over Right now, so his order (Recent, Time, Weather, Calendar, Right now) reads left to right, then the lower row.
// Widths are Nunito's own (cast's measure), so a long name wraps where it must.
import { cardGeom, measure } from '../../cast'
import type { BucketId, Summit, SummitRowCell } from '../../data'
import { round3 } from '../../data'
import { figs } from '../../figs'
import { PT } from '../../kit/plain'

/** The text sizes: every signal at the floor (30 units, 20 px at 1280x720); a group's name one step up. */
export const SZ = { sig: PT.min, why: PT.min, head: PT.head, label: PT.min, value: PT.body, cap: PT.min, end: PT.big } as const
/** Width of a text in Nunito (700 for the 600 body face: a hair wide, the safe side). */
export const mw = (s: string, size: number, bold = false) => measure(s, size, bold ? 800 : 700)

// ---- the top row: y from TOP.y to TOP.y + TOP.h; the captions on one line under it
export const CARD_S = 1.16 // the card's time is 26 units at s 1: 30 here, the floor
const G = cardGeom('garbage')
/** One top and one bottom edge for the row's four parts (the lead's list 2): the card's own height. */
export const TOP = { y: 16, h: Math.round(G.h * CARD_S), gap: 36 }
export const CARD = { s: CARD_S, w: G.w * CARD_S, h: G.h * CARD_S, x: (G.w * CARD_S) / 2, y: TOP.y + TOP.h / 2 }
/** The bins photo (C111): the left 55% of story-bins.jpg (1280 x 960), bottom-aligned so the bins' feet and the spill stay. */
export const PHOTO = { x: CARD.w + TOP.gap, y: TOP.y, w: 200, h: TOP.h, src: { w: 1280, h: 960, keep: 0.55 } }
/** The centre's plan, then where, when, what in the rest of the row. */
export const PLAN = { x: PHOTO.x + PHOTO.w + TOP.gap, y: TOP.y, w: 372, h: TOP.h }
/** Where, when, what: a fourth column, a small table of three rows between rules on the row's top and bottom edges; the
 *  label (quiet) on the left, the value beside it. */
export const READ = { x: PLAN.x + PLAN.w + TOP.gap, y: TOP.y, w: 1600 - (PLAN.x + PLAN.w + TOP.gap), h: TOP.h }
export const CAP_Y = TOP.y + TOP.h + 40

// ---- the groups: three columns
const COL_ALL: BucketId[][] = [['recent'], ['time', 'calendar'], ['weather', 'now']]
const GAP_X = 44
/** Recent reports wide enough that its longest name ("Reports at neighbouring places, last 7 days") keeps one line. */
const COL1 = 668
const COLW = [COL1, (1600 - COL1 - 2 * GAP_X) / 2, (1600 - COL1 - 2 * GAP_X) / 2]
export const GY = 290
const GAP_Y = 40
/** Inside a group: the icon (ICON square) at the head's left, the name beside it, the question under it, the rule, then the
 *  signals. */
export const ICON = 52
export const HEAD = { name: 38, why: 80, rule: 98, first: 138 }
const LINE = 36 // a wrapped name's next line
const PITCH = 44 // signal to signal
const VGAP = 24 // between a name and its value

export interface Sig {
  key: string; name: string; value: string
  lines: string[]
  /** The line (from 0) the value sits on, right-aligned at the column's edge. */
  vLine: number
  /** First line's baseline. */
  y: number
}
export interface Group { id: BucketId; x: number; w: number; y: number; h: number; sigs: Sig[] }

/** Break a name to fit `maxW` with `tail` units kept free on its last line for the value: two lines if it can, at its
 *  comma when both halves fit, else at the most even break. */
export function wrap(text: string, size: number, maxW: number, tail = 0): string[] {
  if (mw(text, size) + tail <= maxW) return [text]
  const c = text.indexOf(', ')
  if (c > 0) {
    const a = text.slice(0, c + 1), b = text.slice(c + 2)
    if (mw(a, size) <= maxW && mw(b, size) + tail <= maxW) return [a, b]
  }
  const ws = text.split(' ')
  let best: string[] | null = null, bestW = Infinity
  for (let i = 1; i < ws.length; i++) {
    const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' ')
    const wid = Math.max(mw(a, size), mw(b, size) + tail)
    if (wid <= maxW && wid < bestW) { best = [a, b]; bestW = wid }
  }
  return best ?? [text]
}

const nameOf = (c: SummitRowCell) => round3.names[c.key] ?? figs.signals.names[c.key] ?? c.name

/** The five groups, laid out. All 18 signals show; none is marked (R91: `signals_show` retires). */
export function layout(sm: Summit): Group[] {
  const cells = sm.reports[0]?.row ?? []
  const out: Group[] = []
  let x = 0
  COL_ALL.forEach((col, ci) => {
    const w = COLW[ci]
    let y = GY
    for (const id of col) {
      let sy = y + HEAD.first
      const sigs: Sig[] = cells.filter((c) => c.bucket === id).map((c) => {
        const name = nameOf(c)
        const vw = mw(c.value, SZ.sig, true)
        let lines = [name], vLine = 0
        if (mw(name, SZ.sig) + VGAP + vw > w) {
          lines = wrap(name, SZ.sig, w, VGAP + vw)
          const last = lines[lines.length - 1]
          vLine = mw(last, SZ.sig) + VGAP + vw <= w ? lines.length - 1 : lines.length
        }
        const sig: Sig = { key: c.key, name, value: c.value, lines, vLine, y: sy }
        sy += Math.max(lines.length - 1, vLine) * LINE + PITCH
        return sig
      })
      const h = sy - PITCH - y + 12
      out.push({ id, x, w, y, h, sigs })
      y += h + GAP_Y
    }
    x += w + GAP_X
  })
  return out
}
export const LINE_H = LINE
