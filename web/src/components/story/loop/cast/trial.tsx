// The style trial (B13; CAST owns this file): beat 1's second moment drawn three ways. A stub by the lead.
// `dir`: 1 lamp-lit cut paper, 2 cream line on dusk, 3 block print. Draws inside the 1200 x 900 safe area.
import { C, FONT_DISPLAY } from '../engine/kit'

export function Trial({ dir }: { dir: 1 | 2 | 3 }) {
  return <text x={600} y={450} textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={48} fill={C.fg}>Direction {dir}</text>
}
