// Press 6's eight rows, shared with press 7 (B16; the lead's contract at T+0, owned by ANSWER). CREWS imports `GEOM`,
// `ORDER` and `Row` read-only so press 7 opens on press 6's end frame exactly. ANSWER keeps these names and props stable
// and may change their values and drawing; a change CREWS must know about goes in ANSWER's hand-back.
import type { ReactElement } from 'react'
import type { AnswerRow } from '../../../data'
import { Words } from '../../../kit/plain'

/** Where the eight rows sit on press 6's end frame (safe-area units): the table's left edge, its first row's top, its
 *  width and row height; the column x positions are ANSWER's. */
export const GEOM = { x: 120, y: 300, w: 1360, rowH: 70, cols: { who: 0, expected: 640, fix: 900, priority: 1100 } }
/** The eight rows' keys in press 6's order (the cast's department order, ours after Sanitation's). */
export const ORDER = (rows: AnswerRow[]): string[] => rows.map((r) => r.key)
/** One row of the table as press 6's end frame draws it. `show` picks the columns (press 7 may hide the two answers). */
export function Row({ row, x, y, show = { expected: true, fix: true, priority: true }, o = 1 }: { row: AnswerRow; x: number; y: number; show?: { expected?: boolean; fix?: boolean; priority?: boolean }; o?: number }): ReactElement {
  return (
    <g opacity={o}>
      <Words x={x} y={y} text={`${row.place} · ${row.slot}`} tone={row.ours ? 'bright' : 'plain'} />
      {show.expected && <Words x={x + GEOM.cols.expected} y={y} text={row.s.expected} />}
      {show.fix && <Words x={x + GEOM.cols.fix} y={y} text={`${row.s.fix_h} h`} />}
      {show.priority && <Words x={x + GEOM.cols.priority} y={y} text={row.s.priority} tone="bright" />}
    </g>
  )
}
