// Beat 2, step 2: "Every report, the same 18" (8,000 to the step's end). The dark road's beads rise out of the vessels
// into a row, column by column; the bins, then the jam, come apart the same way, faster (their place and their time lift;
// their words are read and stay: nothing in them sets a signal); each report's 18 line up as a row, under the report's
// own head chip. The last beat (list 8): the top row's 18 light one after another under a number ticking 1 to 18, then
// the other two rows light at once (the same), and "18 signals" lands where the number was.
// What is drawn here: the rows' rails, the count and the figure; the cards and the beads are card.tsx and beads.tsx.
import { countText, phase } from '../../kit'
import { COL_BEAD, COUNT_AT, COUNT_GAP, JARS, OTHERS_AT, PASSES, ROW, SIGNALS_AT, SLIP, DARK_STEP, cellsOf, colDx, colSpan } from './model'
import type { Summit } from '../../data'
import { stateOf } from './beads'
import { Bucket } from '../../cast'
import { LABEL } from '../../art'
import { Text } from '../b3/ledger'
import { AMBER, Bead, INK, Label } from './props'
import { Rail } from './rows'

const IDS = ['garbage', 'traffic', 'dark'] as const
const R = 15 * COL_BEAD
/** The figure's bracket: over the whole table, above the columns' names. */
const BY = 214
const MID = ROW.x + (colDx(0) + colDx(17)) / 2
/** The title starts here: its number, then its word (about centred over the row). */
const TX = MID - 170

/** "18 signals" as one text: the number amber, the word cream at k (0 while the number counts). */
function TitleText({ num, word, k, size = 64 }: { num: string; word: string; k: number; size?: number }) {
  const H = LABEL.halo
  const common = { x: TX, y: BY - 20, fontFamily: LABEL.font, fontWeight: 900, fontSize: size, textAnchor: 'start' as const, style: { fontVariantNumeric: 'tabular-nums' as const } }
  const parts = (layer: 'wide' | 'narrow' | 'fill') => [
    <tspan key="n" fill={layer === 'fill' ? LABEL.amber : undefined}>{num}</tspan>,
    <tspan key="w" fillOpacity={layer === 'fill' ? k : undefined} strokeOpacity={layer === 'fill' ? undefined : k * (layer === 'wide' ? H.wideO : H.narrowO)}>{` ${word}`}</tspan>,
  ]
  return (
    <g pointerEvents="none">
      <text {...common} fill="none" stroke={H.color} strokeOpacity={H.wideO} strokeWidth={size * H.wide} strokeLinejoin="round">{parts('wide')}</text>
      <text {...common} fill="none" stroke={H.color} strokeOpacity={H.narrowO} strokeWidth={size * H.narrow} strokeLinejoin="round">{parts('narrow')}</text>
      <text {...common} fill={LABEL.cream}>{parts('fill')}</text>
    </g>
  )
}

/** "18 signals" with its bracket over the top row; k draws it on (beat 3 fades it as it leaves). */
export function SignalsFig({ k, text, o = 1, count }: { k: number; text: string; o?: number; count?: string }) {
  if ((k <= 0 && !count) || o <= 0) return null
  const x0 = ROW.x + ROW.s * (colDx(0) - R - 6), x1 = ROW.x + ROW.s * (colDx(17) + R + 6)
  return (
    <g opacity={o}>
      {k > 0 && <path d={`M${x0} ${BY + 8}V${BY}H${x0 + (x1 - x0) * k}${k >= 1 ? `V${BY + 8}` : ''}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.8} />}
      <TitleText num={count ?? countText(text, 1).num?.shown ?? ''} word={countText(text, 1).after.trim()} k={k} />
    </g>
  )
}

/** When bead i of a row is counted: the top row one after another, the other two at once. */
const litAt = (id: (typeof IDS)[number], i: number) => (id === 'garbage' ? COUNT_AT + i * COUNT_GAP : OTHERS_AT + i * 6)

/** The count's rings round each bead (drawn over the beads); `o` fades them (beat 3's first frame keeps them). */
export function CountRings({ t, o = 1 }: { t: number; o?: number }) {
  if (t < COUNT_AT || o <= 0) return null
  return (
    <g opacity={o} fill="none" stroke={AMBER} strokeWidth={3.5}>
      {IDS.flatMap((id) => Array.from({ length: 18 }, (_, i) => {
        const k = phase(t, litAt(id, i), 180, 'out')
        if (k <= 0) return null
        const r = (R + 3) * (1 + 0.3 * (1 - k))
        return <circle key={`${id}${i}`} cx={ROW.x + colDx(i)} cy={ROW.y[id]} r={r.toFixed(1)} opacity={0.35 + 0.55 * k} />
      }))}
    </g>
  )
}

/** A name in at most two lines, split at the space nearest its middle. */
const two = (s: string) => {
  if (s.length <= 12 || !s.includes(' ')) return [s]
  const mid = s.length / 2
  let at = -1
  for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (at < 0 || Math.abs(i - mid) < Math.abs(at - mid))) at = i
  return [s.slice(0, at), s.slice(at + 1)]
}
/** The columns named plainly over their groups, each with its vessel's own icon (M7 #6), and the slips' heading:
 *  input, reader and output read left to right. */
export function Heads({ k, say, reads, readsK = 1 }: { k: number; say: (k: string) => string; reads: string; readsK?: number }) {
  if (k <= 0) return null
  return (
    <g opacity={k}>
      {JARS.map((j, b) => {
        const [a, z] = colSpan(b)
        const cx = ROW.x + (a + z) / 2
        const ls = two(say(j.id))
        return (
          <g key={j.id}>
            <Text x={cx} y={292} lines={ls} size={29} lead={1.1} />
          </g>
        )
      })}
      <Text x={SLIP.x} y={ROW.y.garbage - 52} lines={[reads]} size={29} muted o={readsK} />
    </g>
  )
}

/** What a bead says (M7 #8), true to the rows: amber, this report moved the signal; pale, it holds a value; dark, it is
 *  zero. Plain words (no key for them in loop.json yet: FIGS's to add). */
const KEY = [
  { state: 'amber' as const, text: 'Moved by this report' },
  { state: 'lit' as const, text: 'Has a value' },
  { state: 'dark' as const, text: 'Zero' },
]
/** Taught on the first report (list 9): as the first bead of each kind lands in the dark road's row, its line of the
 *  key comes up under the rows with a leader to it; the leaders go at the count and the key stays. */
export function BeadKey({ t, sm, k = 1 }: { t: number; sm: Summit; k?: number }) {
  if (k <= 0) return null
  const cells = cellsOf(sm, 'dark')
  return (
    <g opacity={k}>
      {KEY.map((q, j) => {
        const i = cells.findIndex((c) => stateOf(c) === q.state)
        if (i < 0) return null
        const land = PASSES.dark.rowAt + i * DARK_STEP + 460
        const o = phase(t, land, 300, 'out')
        if (o <= 0) return null
        const ky = KEY_Y + j * 62, bx = ROW.x + colDx(i)
        const lead = o * (1 - phase(t, COUNT_AT - 400, 400, 'inOut'))
        return (
          <g key={q.state} opacity={o}>
            {lead > 0 && <path d={`M${KEY_X + 20} ${ky - 10}L${bx} ${ROW.y.dark + R + 6}`} stroke={INK} strokeWidth={2} opacity={0.5 * lead} fill="none" />}
            <Bead x={KEY_X} y={ky - 14} s={1.5} state={q.state} rest={false} glow={0.6} />
            <Label x={KEY_X + 38} y={ky} text={q.text} size={42} weight={700} anchor="start" />
          </g>
        )
      })}
    </g>
  )
}
const KEY_X = 600, KEY_Y = 680

export function Same18({ t, say }: { t: number; say: (k: string) => string }) {
  if (t < PASSES.dark.rowAt - 300) return null
  const n = Math.max(0, Math.min(18, Math.floor((t - COUNT_AT) / COUNT_GAP) + 1))
  const num = n > 0 ? countText(say('signals'), n / 18).num : null
  return (
    <g>
      {IDS.map((id) => <Rail key={id} y={ROW.y[id]} k={phase(t, PASSES[id].rowAt, 300, 'out')} cols />)}
      <Heads k={phase(t, PASSES.dark.rowAt + 200, 500, 'out')} say={say} reads={say('reads')} readsK={phase(t, PASSES.traffic.foldAt + 400, 400, 'out')} />
      {/* the number ticking as the top row is counted */}
      <SignalsFig k={phase(t, SIGNALS_AT, 280, 'out')} text={say('signals')} count={num && t < SIGNALS_AT ? num.shown : undefined} />
    </g>
  )
}
