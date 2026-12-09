// Beat 2, step 2: "Every report, the same 18" (8,000 to 14,000 ms). The dark road's beads rise out of the vessels into a
// row; the bins, then the jam, come apart the same way, faster (their place and their time lift; their words are read
// and stay: nothing in them sets a signal); each report's 18 line up as a row, under the report's own head chip. The hold:
// three rows of 18 in time order, the moved beads amber, and "18 signals".
// What is drawn here: the rows' rails and the figure; the cards and the beads are card.tsx and beads.tsx.
import { phase } from '../../kit'
import { CARD2, PASSES, ROW, SIGNALS_AT, arcPt, colDx } from './model'
import { PAPER } from '../../art'
import { INK, Label, MUTED } from './props'
import { Rail } from './rows'

const IDS = ['garbage', 'traffic', 'dark'] as const

/** "Every": after the jam, five more reports flick through in a blur (the lead's list 4): paper cards fly in from the
 *  left, past the card's place, and drop into the rows, each a little faster than the last, stretched by their speed. */
const FLICK = { at: PASSES.traffic.foldAt + 60, n: 5, gap: 85, dur: 380 }
function Flick({ t }: { t: number }) {
  if (t < FLICK.at || t > FLICK.at + FLICK.n * FLICK.gap + FLICK.dur) return null
  const from = { x: -160, y: CARD2.y - 20 }, to = { x: ROW.x + 120, y: ROW.y.dark + 30 }
  return (
    <g>
      {Array.from({ length: FLICK.n }, (_, i) => {
        const u = (t - FLICK.at - i * FLICK.gap) / (FLICK.dur - i * 30)
        if (u <= 0 || u >= 1) return null
        const p = arcPt(from, to, u, 0.12 + 0.03 * i)
        const blur = Math.sin(Math.PI * u)
        const sc = 0.9 - 0.55 * u
        return (
          <g key={i} opacity={0.75 * blur} transform={`translate(${p.x} ${p.y}) scale(${sc * (1 + 0.8 * blur)} ${sc * (1 - 0.15 * blur)})`}>
            <rect x={-110} y={-62} width={220} height={124} rx={14} fill={PAPER.base} />
            <path d="M-84 -26H70M-84 2H84M-84 30H40" stroke={MUTED} strokeWidth={9} strokeLinecap="round" opacity={0.5} />
          </g>
        )
      })}
    </g>
  )
}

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
      <Flick t={t} />
    </g>
  )
}
