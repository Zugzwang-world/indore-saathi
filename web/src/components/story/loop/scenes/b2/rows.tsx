// A report's row as one drawn unit (B14 S2): its rail, its 18 beads in place, its head chip. Beat 2 builds rows bead by
// bead (beads.tsx); once built, a row is carried whole (beat 3, and S3's beat 4 if it likes): drawn here, so the carried
// row is exactly the built one. `warm` 0..1 turns every lit bead amber (tonight's rows, once they join the history).
import type { Summit, SummitReportId } from '../../data'
import { AGENT_COLOR } from '../../cast'
import { tf } from '../../engine/kit'
import { HeadChip } from './card'
import { ROW, cellDx, cellsOf } from './model'
import { Bead, SHADOW, WOOD } from './props'
import { stateOf } from './beads'

/** A row's rail: the strip its 18 beads click into (groups of 6, 3, 3, 3, 3), at its centre (x, y), scale s. */
export function Rail({ x = ROW.x, y, s = ROW.s, k = 1 }: { x?: number; y: number; s?: number; k?: number }) {
  if (k <= 0) return null
  // ART's Rail (art/things.tsx) in this row's geometry: a wooden strip lit along its top, the beads seated in sockets,
  // one length of wood a vessel's group (6, 3, 3, 3, 3), its shadow under it
  const h = 20 * s, top = y + 6 * s
  const groups = [[0, 5], [6, 8], [9, 11], [12, 14], [15, 17]]
  return (
    <g opacity={k}>
      {groups.map(([a, b], i) => {
        const x0 = x + s * (cellDx(a) - 19), w = s * (cellDx(b) - cellDx(a) + 38)
        return (
          <g key={i}>
            <rect x={x0 + 4 * s} y={top + h - 2 * s} width={w} height={6 * s} rx={3 * s} fill={SHADOW} opacity={0.45} />
            <rect x={x0} y={top} width={w} height={h} rx={3 * s} fill="url(#s2-rail-wood)" />
            <rect x={x0} y={top} width={w} height={2.2 * s} rx={1} fill={WOOD.lit} opacity={0.8} />
          </g>
        )
      })}
      {Array.from({ length: 18 }, (_, i) => <ellipse key={i} cx={x + s * cellDx(i)} cy={top + 1.5 * s} rx={13 * s} ry={4 * s} fill={WOOD.shade} />)}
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
          <HeadChip x={0} y={0} id={id} color={AGENT_COLOR[agent]} />
        </g>
      )}
    </g>
  )
}
