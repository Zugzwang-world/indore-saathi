// Beat 2, step 2: "Every report, the same 18" (8,000 to 14,000 ms). The dark road's beads rise out of the jars into a row;
// the bins, then the jam, come apart the same way, faster (their words are read and stay: nothing in them sets a
// signal); each report's 18 line up as a row, bucket by bucket, under the report's own small card. The hold: three rows
// of 18 in time order, the moved beads amber, and "18 signals".
// What is drawn here: the rows' rails and the figure; the cards and the beads are card.tsx and beads.tsx.
import { phase } from '../../kit'
import { PASSES, ROW, SIGNALS_AT, cellDx } from './model'
import { INK, Label } from './props'

const IDS = ['garbage', 'traffic', 'dark'] as const

/** A row's rail: the strip its 18 beads click into (groups of 6, 3, 3, 3, 3). */
function Rail({ y, k }: { y: number; k: number }) {
  if (k <= 0) return null
  const w = 788 * ROW.s, h = 36 * ROW.s
  const groups = [[0, 5], [6, 8], [9, 11], [12, 14], [15, 17]]
  return (
    <g opacity={k}>
      <rect x={ROW.x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill="#140F28" stroke="#3A2E58" strokeWidth={2} />
      {groups.map(([a, b], i) => (
        <rect key={i} x={ROW.x + ROW.s * (cellDx(a) - 18)} y={y - h / 2 + 4} width={ROW.s * (cellDx(b) - cellDx(a) + 36)} height={h - 8} rx={(h - 8) / 2}
          fill="#1D1636" />
      ))}
    </g>
  )
}

export function Same18({ t, say }: { t: number; say: (k: string) => string }) {
  if (t < PASSES.dark.rowAt - 300) return null
  const fig = phase(t, SIGNALS_AT, 280, 'out')
  const x0 = ROW.x + ROW.s * (cellDx(0) - 18), x1 = ROW.x + ROW.s * (cellDx(17) + 18)
  const by = ROW.y.garbage - 30
  return (
    <g>
      {IDS.map((id) => <Rail key={id} y={ROW.y[id]} k={phase(t, PASSES[id].rowAt, 300, 'out')} />)}
      {fig > 0 && (
        <g>
          <path d={`M${x0} ${by + 8}V${by}H${x0 + (x1 - x0) * fig}${fig >= 1 ? `V${by + 8}` : ''}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.8} />
          <Label x={(x0 + x1) / 2} y={by - 16} text={say('signals')} size={40} o={fig} />
        </g>
      )}
    </g>
  )
}
