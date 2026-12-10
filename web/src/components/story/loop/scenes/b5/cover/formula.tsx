// Press 7's copy of the priority's head (B16 CREWS, round 4): "Priority" and its formula with its legend by shape (the chip
// round "severity", a small slip after "open here"), as ANSWER's `Head` draws them on press 6's end frame (answers/table.tsx,
// `Formula`), so press 7 opens on exactly that frame; then, as the table makes room, the formula slides left with the
// column, one size up and full cream, for the back row. At k = 0 every value is ANSWER's.
import type { ReactElement } from 'react'
import { alpha } from '../../../art'
import { C } from '../../../engine/kit'
import { Slip as KitSlip } from '../../../kit/info'
import { PT, WEIGHT, Words, est } from '../../../kit/plain'
import { GEOM, w5 } from '../answers/table'

/** `x`: the column's text edge (ANSWER's X_PRIO at k 0); `k`: 0 press 6's look, 1 press 7's (one size up, full cream). */
export function PriorityHead({ x, k }: { x: number; k: number }): ReactElement {
  const H = GEOM.head
  const S = PT.min + (PT.body - PT.min) * k
  const f = S / PT.min
  const ink = alpha(C.fg, 0.94 + 0.06 * k)
  const text = w5('header')
  const parts = text.split(' × ')
  const y = H.y2
  const name = <Words x={x} y={H.y1} text={w5('priority')} size={H.size} weight={WEIGHT.big} tone="plain" pace="off" />
  if (parts.length !== 3) return <g>{name}<Words x={x} y={y} text={text} size={S} fill={ink} pace="off" /></g>
  const a = `${parts[0]} ×`, b = `× ${parts[2]}`
  const sx = x + est(a, S) + 15 * f
  const bx = sx + est(parts[1], S) + 15 * f
  return (
    <g>
      {name}
      <Words x={x} y={y} text={a} size={S} fill={ink} pace="off" />
      <rect x={sx - 6 * f} y={y - 26 * f} width={est(parts[1], S) + 12 * f} height={33 * f} rx={8} fill={alpha(C.fg, 0.04)} stroke={alpha(C.fg, 0.55 + 0.35 * k)} strokeWidth={1.5} />
      <Words x={sx} y={y} text={parts[1]} size={S} fill={ink} pace="off" />
      <Words x={bx} y={y} text={b} size={S} fill={ink} pace="off" />
      <KitSlip x={bx + est(b, S) + 12 * f} y={y + 4 * f} size={26 * f} bright={false} />
    </g>
  )
}
