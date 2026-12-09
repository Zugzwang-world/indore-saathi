// Beat 2, step 2: "Every report, the same 18" (8,000 to 14,000 ms). The dark road's beads rise out of the vessels into a
// row; the bins, then the jam, come apart the same way, faster (their place and their time lift; their words are read
// and stay: nothing in them sets a signal); each report's 18 line up as a row, under the report's own head chip. The hold:
// three rows of 18 in time order, the moved beads amber, and "18 signals".
// What is drawn here: the rows' rails and the figure; the cards and the beads are card.tsx and beads.tsx.
import { phase } from '../../kit'
import { PASSES, ROW, SIGNALS_AT, colDx } from './model'
import { INK, Label } from './props'
import { Rail } from './rows'

const IDS = ['garbage', 'traffic', 'dark'] as const

/** "18 signals" with its bracket over the top row; k draws it on (beat 3 fades it as it leaves). */
export function SignalsFig({ k, text, o = 1 }: { k: number; text: string; o?: number }) {
  if (k <= 0 || o <= 0) return null
  const x0 = ROW.x + ROW.s * (colDx(0) - 20), x1 = ROW.x + ROW.s * (colDx(17) + 20)
  const by = ROW.y.garbage - 32
  return (
    <g opacity={o}>
      <path d={`M${x0} ${by + 8}V${by}H${x0 + (x1 - x0) * k}${k >= 1 ? `V${by + 8}` : ''}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      <Label x={(x0 + x1) / 2} y={by - 18} text={text} size={60} weight={900} o={k} />
    </g>
  )
}

export function Same18({ t, say }: { t: number; say: (k: string) => string }) {
  if (t < PASSES.dark.rowAt - 300) return null
  return (
    <g>
      {IDS.map((id) => <Rail key={id} y={ROW.y[id]} k={phase(t, PASSES[id].rowAt, 300, 'out')} cols />)}
      <SignalsFig k={phase(t, SIGNALS_AT, 280, 'out')} text={say('signals')} />
    </g>
  )
}
