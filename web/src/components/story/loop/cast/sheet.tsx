// The cast sheet (B13; CAST owns this file): every piece at three sizes on the dusk ground, people in two poses.
// A stub by the lead. Draws inside a 1200 x 900 safe area; `page` pages through the sheet if it needs more than one.
import { C, FONT_DISPLAY } from '../engine/kit'

export const SHEET_PAGES = 1

export function CastSheet({ page = 0 }: { page?: number }) {
  return <text x={600} y={450} textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={48} fill={C.fg}>Cast sheet {page + 1}</text>
}
