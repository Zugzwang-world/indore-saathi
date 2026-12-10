// Beat 3's one row (B14 S2): which history row it is (FIGS's), how it is laid out large, and where it ends lifted out of
// its night's window: beat 3's last picture, and the row S3's beat 4 lifts (geom.ts's SHEET_OUT.lifted).
import { figs, type FigRow } from '../../figs'
import { cellDx } from '../b2/model'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** FIGS's '2026-09-27' as '27 Sep', and '18-21' as '18:00–21:00': the digits are FIGS's, only the dress is ours. */
export const dayOf = (d: string) => `${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1] ?? ''}`
export const slotOf = (s: string) => s.split('-').map((h) => `${h.padStart(2, '0')}:00`).join('–')

export type HRow = FigRow
const H_ROWS = figs.history.rows

/** The one row: on one of BCC's event nights (FIGS's summit.history.events), at a place whose name has no digit (so it
 *  never reads as a count), the one with the most reports; else any such row with the most. */
const EVENT_NIGHTS = new Set((figs.summit?.history?.events ?? []).map((e: { date: string }) => e.date))
const most = (rs: HRow[]) => rs.reduce<HRow | undefined>((a, b) => (!a || (b.y ?? 0) > (a.y ?? 0) ? b : a), undefined)
const named = H_ROWS.filter((r) => !/[0-9]/.test(r.place))
export const THE_ROW: HRow = most(named.filter((r) => EVENT_NIGHTS.has(r.date))) ?? most(named) ?? H_ROWS[0]
/** That night's sample rows, in slot order. */
export const NIGHT_ROWS: HRow[] = H_ROWS.filter((r) => r.date === THE_ROW.date).sort((a, b) => a.slot.localeCompare(b.slot) || a.place.localeCompare(b.place))
export const ROW_IN_STACK = Math.max(0, NIGHT_ROWS.indexOf(THE_ROW))
export const GHOST_ROWS = (n: number) => H_ROWS.filter((r) => r.date !== THE_ROW.date).slice(0, n)
/** The night's place in the calendar (its window on the wall). */
export const NIGHT_I = (() => {
  const i = figs.history.calendar.findIndex((d) => d.date === THE_ROW.date)
  return i >= 0 ? i : figs.history.calendar.length - 1
})()
export const beadState = (v: number, i: number) => (v > 0 || i === 6 || i === 7 ? 'lit' : 'dark') as 'lit' | 'dark'

/** The row laid out large, at scale 1, in the history bay's frame with its rail's centre at (rx, y): the names' right
 *  edge, the icons, the values' left edge, the brace, the rail (scale rs), the reports chip; the three lines `pitch`
 *  apart about y. */
/** A map pin (3.1's 56 places and BCC's, planted in 3.2): white, a dark hole, so it never reads as a festival light. */
export const PIN_D = 'M0 0C-5 -7 -10 -12 -10 -18A10 10 0 1 1 10 -18C10 -12 5 -7 0 0Z'
export const PIN_WHITE = '#F4EFE6', PIN_HOLE = '#3B2C4A'
export const U = { names: 352, icon: 388, value: 416, brace: 668, rx: 997, y: 430, rs: 0.8, chip: 1378, pitch: 48 }
/** Where it ends, lifted out of its window: the rail's centre and the layout's scale (beat 3's last picture). */
export const LIFT = { at: 14850, dur: 650, rx: 967, y: 470, f: 0.85 }

/** The lifted row's parts in the history bay's frame, for S3: every place its first frame needs. */
export const LIFTED_ROW = (() => {
  const f = LIFT.f
  const X = (x: number) => LIFT.rx + (x - U.rx) * f
  const Y = (k: number) => LIFT.y + (k - 1) * U.pitch * f
  const rs = U.rs * f
  return {
    row: THE_ROW,
    words: { place: THE_ROW.place, slot: slotOf(THE_ROW.slot), night: dayOf(THE_ROW.date) },
    /** The layout's scale against beat 3's large row (1). */
    f,
    /** The rail: centre and scale (b2/rows.tsx's Rail: 788 by 36 at s 1). */
    rail: { x: LIFT.rx, y: LIFT.y, s: rs },
    /** The 18 beads: centre, radius (ART's Bead) and state ('lit' or 'dark'). */
    beads: THE_ROW.x.map((v, i) => ({ x: LIFT.rx + rs * cellDx(i), y: LIFT.y, r: 15 * 0.72 * rs, state: beadState(v, i) })),
    /** The three coordinates: icon centres (CAST-T's Pin at s 0.62 f, a clock at 0.95 f, NightTile at 0.7 f) and the
     *  names' right edge and the values' left edge, each line's baseline about 11 f below its centre. */
    pin: { x: X(U.icon), y: Y(0), s: 0.62 * f },
    clock: { x: X(U.icon), y: Y(1), s: 0.95 * f },
    night: { x: X(U.icon), y: Y(2), s: 0.7 * f },
    names: { x: X(U.names) }, values: { x: X(U.value) },
    /** The reports there that night: the chip's centre (72 by 52 at f 1) and its count. */
    chip: { x: X(U.chip), y: LIFT.y, count: THE_ROW.y ?? 0 },
  }
})()
