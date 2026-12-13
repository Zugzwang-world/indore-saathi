// "By 2036" (B18 ECON; beat 6's third screen; docs/briefs/B18-final-polish.md, "By 2036": words and layout as round 4,
// three blocks). It says: this is where it goes by 2036, from one city on simulated history to India's cities on their own
// reports. Its first frame is the economics screen's end frame; that lets go as the street comes up behind and the panel
// comes in. Under a small "Our aim", two columns, this year and 2036, and three pairs, one a press: today on the left, an
// arrow, 2036 on the right. 2036 lights as the aim opens, and the loop's year row lights 2036 with it (ring.yearsLit to 3).
// No number is invented for 2036 (C77). Round 4's strip under the card ("Simulated: 180 days · ...") and the "180 days"
// that lifted out of it are gone with the economics screen's strip (its words leave loop.json at 00:28).
import type { ReactElement } from 'react'
import { alpha } from '../../../art'
import type { Part } from '../../../engine/parts'
import { C } from '../../../engine/kit'
import type { SceneArgs } from '../../../engine/types'
import { Cell, PT, WEIGHT, est, write } from '../../../kit/plain'
import { Board, Ground } from '../result'
import { LEN as ECON_LEN } from '../result/cues'
import { BLOCKS, LEN, NOW, OPEN, PAIR, PAIRS, PAIR_AT, THEN } from './cues'
import { Street } from './street'

/** The aim's places (stage units), as round 4: a panel, two columns and an arrow between. */
const PANEL = { x: 110, y: 70, w: 1380, h: 760 }
const COL = { now: 400, then: 1180, arrow: [668, 866] as const }
const HEAD_Y = 296
const ROW_Y = [470, 615, 760]
const SIZE = 50

/** The arrow between a pair: a line that draws left to right, then its head. */
function Arrow({ y, t, at, dur }: { y: number; t: number; at: number; dur: number }): ReactElement | null {
  const k = write(t, at, dur)
  if (k <= 0) return null
  const [x0, x1] = COL.arrow
  const x = x0 + (x1 - x0) * k
  return (
    <g>
      <line x1={x0} x2={x} y1={y} y2={y} stroke={C.accent} strokeWidth={5} strokeLinecap="round" />
      {k > 0.85 && <path d={`M${x1 - 18} ${y - 14} L${x1 + 2} ${y} L${x1 - 18} ${y + 14}`} stroke={C.accent} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={(k - 0.85) / 0.15} />}
    </g>
  )
}

function Scene({ t, view, uid, fig, say, summit }: SceneArgs): ReactElement {
  const out = write(t, 0, OPEN.out)
  const back = write(t, OPEN.inAt, OPEN.inDur)
  const lit = write(t, OPEN.litAt, OPEN.litDur)
  const years = OPEN.yearsAt
  return (
    <g>
      <Ground view={view} uid={uid} />
      {/* the economics screen's end frame, letting go */}
      {out < 1 && <Board t={ECON_LEN} say={say} o={1 - out} />}
      <Street view={view} uid={uid} fig={fig} summit={summit} k={back} dim={0.7} />
      <g opacity={back}>
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={22} fill={alpha('#0c0a18', 0.93)} stroke={alpha(C.fg, 0.14)} strokeWidth={2} />
      </g>
      {/* "Our aim", small, and the two years: this year, and 2036 lighting */}
      <Cell t={t} at={OPEN.headAt} dur={OPEN.headDur} x={800} y={PANEL.y + 92} text={say('aim')} size={PT.head} weight={WEIGHT.head} tone="bright" anchor="middle" />
      <Cell t={t} at={years} dur={OPEN.yearsDur} x={COL.now} y={HEAD_Y} text={NOW} size={PT.title} weight={900} tone="plain" anchor="middle" />
      {t >= years && (
        <g>
          <rect x={COL.then - 110} y={HEAD_Y - 62} width={220} height={82} rx={16} fill={alpha(C.accent, 0.16 * lit)} />
          <Cell t={t} at={years} dur={OPEN.yearsDur} x={COL.then} y={HEAD_Y} text={THEN} size={PT.title} weight={900} anchor="middle" fill={lit > 0.5 ? C.accent : C.fg} />
        </g>
      )}
      <line x1={PANEL.x + 60} x2={PANEL.x + PANEL.w - 60} y1={HEAD_Y + 36} y2={HEAD_Y + 36} stroke={alpha(C.fg, 0.2)} strokeWidth={2} opacity={write(t, years, OPEN.yearsDur)} />
      {PAIRS.map(([a, b], i) => {
        const at = PAIR_AT[i]
        if (t <= at) return null // nothing of the next pair at its own block's start (the block before ends at rest)
        const y = ROW_Y[i]
        const wb = est(b, SIZE, WEIGHT.head)
        return (
          <g key={i}>
            <Cell t={t} at={at + PAIR.wordsAt} dur={PAIR.wordsDur} x={COL.now} y={y} text={a} size={SIZE} weight={WEIGHT.head} anchor="middle" />
            <Arrow y={y - SIZE * 0.34} t={t} at={at + PAIR.arrowAt} dur={PAIR.arrowDur} />
            <Cell t={t} at={at + PAIR.wordsAt} dur={PAIR.wordsDur} x={COL.then - wb / 2} y={y} text={b} size={SIZE} weight={WEIGHT.head} tone="bright" />
          </g>
        )
      })}
    </g>
  )
}

export const part: Part = {
  id: BLOCKS[0].id,
  len: LEN,
  blocks: BLOCKS,
  // 2036 lights on the loop's year row as the aim opens (the store keeps it for the closing page, which lights all three)
  ring: { large: false, yearsLit: { at: OPEN.litAt, dur: OPEN.litDur, to: 3 } },
  Scene,
}
