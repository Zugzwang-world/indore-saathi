// A report's row as one drawn unit (B14 S2): its rail, its 18 beads in place, its head chip. Beat 2 builds rows bead by
// bead (beads.tsx); once built, a row is carried whole (beat 3, and S3's beat 4 if it likes): drawn here, so the carried
// row is exactly the built one. `warm` 0..1 turns every lit bead amber (tonight's rows, once they join the history).
import type { Summit, SummitReportId } from '../../data'
import { AGENT_COLOR } from '../../cast'
import { tf } from '../../engine/kit'
import { HeadChip } from './card'
import { ROW, cellDx, cellsOf } from './model'
import { Bead } from './props'
import { stateOf } from './beads'

/** A row's rail: the strip its 18 beads click into (groups of 6, 3, 3, 3, 3), at its centre (x, y), scale s. */
export function Rail({ x = ROW.x, y, s = ROW.s, k = 1 }: { x?: number; y: number; s?: number; k?: number }) {
  if (k <= 0) return null
  const h = 36 * s
  const groups = [[0, 5], [6, 8], [9, 11], [12, 14], [15, 17]]
  return (
    <g opacity={k}>
      <rect x={x - 394 * s} y={y - h / 2} width={788 * s} height={h} rx={h / 2} fill="#140F28" />
      {groups.map(([a, b], i) => (
        <rect key={i} x={x + s * (cellDx(a) - 18)} y={y - h / 2 + 4 * s} width={s * (cellDx(b) - cellDx(a) + 36)} height={h - 8 * s} rx={(h - 8 * s) / 2}
          fill="#1D1636" />
      ))}
    </g>
  )
}

export function CarriedRow({ id, sm, x, y, s = 1, o = 1, warm = 0, chip = 1 }: {
  id: SummitReportId; sm: Summit; x: number; y: number; s?: number; o?: number; warm?: number; chip?: number
}) {
  if (o <= 0) return null
  const rep = sm.reports.find((r) => r.id === id)
  const agent = rep?.row_agent ?? rep?.agents[0] ?? 'women_safety'
  return (
    <g opacity={o}>
      <Rail x={x} y={y} s={s} />
      {cellsOf(sm, id).map((c) => {
        const st = stateOf(c)
        const state = st === 'lit' && warm >= 0.5 ? 'amber' : st
        return <Bead key={c.i} x={x + s * cellDx(c.i)} y={y} s={ROW.bead * s} state={state} glow={1 + 0.4 * warm} />
      })}
      {chip > 0 && rep && (
        <g transform={tf(x - 466 * s, y, s)} opacity={chip}>
          <HeadChip x={0} y={0} time={rep.at} color={AGENT_COLOR[agent]} />
        </g>
      )}
    </g>
  )
}
