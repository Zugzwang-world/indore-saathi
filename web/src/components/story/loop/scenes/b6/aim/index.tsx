// Press 10, "The result, 2036" (B16 RESULT; beat 6 step 3, `aim`; docs/briefs/B16-loop-round-4.md, press 10). It says:
// this is where it goes by 2036, from one city on simulated history to India's cities on their own reports. Press 9's
// result steps back (it stays, quieter, over the same living street); under a small "Our aim" two columns, this year and
// 2036, and three pairs land one row at a time, today on the left, an arrow, 2036 on the right. 2036 lights as the aim
// opens, and the loop's year row lights 2036 with it (Step.ring.yearsLit to 3). No number is invented for 2036 (C77): its
// side is words from loop.json. No map of India (B15 C55). Every time from cues.ts.
import type { ReactElement } from 'react'
import { alpha } from '../../../art'
import type { Part } from '../../../engine/parts'
import { C } from '../../../engine/kit'
import type { SceneArgs } from '../../../engine/types'
import { Cell, PT, WEIGHT, Words, est, write } from '../../../kit/plain'
import { BASIS_AT, Basis, Board, Street } from '../result'
import { SHEET as RESULT } from '../result/cues'
import { AT, DUR, NOW, PAIRS, SHEET, THEN } from './cues'

/** The aim's places (stage units): a panel in front of the stepped-back result, two columns and an arrow between. */
const PANEL = { x: 110, y: 70, w: 1380, h: 760 }
const COL = { now: 400, then: 1180, arrow: [668, 866] as const }
const HEAD_Y = 296
const ROW_Y = [470, 615, 760]
const SIZE = 50

/** R74: the second pair's "180 days" has its origin on screen. Press 9's strip stays whole below the card (carried, so
 *  free in the opening), and its "180 days" lifts out of it into the row as the pair lands (a 900 ms travel). */
function Lift({ t, at, land, say, text }: { t: number; at: number; land: number; say: (k: string) => string; text: string }): ReactElement | null {
  const strip = say('basis')
  const words = text.split(' ')
  const lift = words.slice(0, 2).join(' ')
  const i = strip.indexOf(lift)
  const rest = words.slice(2).join(' ')
  if (i < 0 || !rest) return <Cell t={t} at={land - 450} dur={450} x={COL.now} y={ROW_Y[1]} text={text} size={SIZE} weight={WEIGHT.head} anchor="middle" pace="row" />
  if (t < at) return null
  // where "180 days" sits in the strip (anchored middle at BASIS_AT.x), and where it ends in the row (the row centred)
  const sw = est(strip, BASIS_AT.size, WEIGHT.body)
  const sx = BASIS_AT.x - sw / 2 + est(strip.slice(0, i), BASIS_AT.size, WEIGHT.body) + (strip[i - 1] === ' ' ? BASIS_AT.size * 0.28 : 0)
  const gap = SIZE * 0.1
  const lw = est(lift, SIZE, WEIGHT.head)
  const ex = COL.now - (lw + gap + est(rest, SIZE, WEIGHT.head)) / 2
  const u = Math.min(1, Math.max(0, (t - at) / Math.max(1, land - 450 - at))) // at rest as the rest writes in beside it
  const e = u * u * (3 - 2 * u)
  const x = sx + (ex - sx) * e, y = BASIS_AT.y + (ROW_Y[1] - BASIS_AT.y) * e
  const size = BASIS_AT.size + (SIZE - BASIS_AT.size) * e
  return (
    <g>
      <g data-pace={u < 1 ? 'off' : 'row'}><Words x={x} y={y} text={lift} size={size} weight={WEIGHT.head} tone={u < 1 ? 'bright' : 'plain'} /></g>
      <Cell t={t} at={land - 450} dur={450} x={ex + lw + gap} y={ROW_Y[1]} text={rest} size={SIZE} weight={WEIGHT.head} pace="row" />
    </g>
  )
}

/** The arrow between a pair: a line that draws left to right, then its head. */
function Arrow({ y, t, at, dur = 300 }: { y: number; t: number; at: number; dur?: number }): ReactElement | null {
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

function Scene({ t, life, view, uid, fig, say, summit }: SceneArgs): ReactElement {
  const back = write(t, 0, 500) // the result steps back as "Our aim" writes in
  const s = 1 - 0.06 * back
  const head = AT.head + DUR.head - 450 // "Our aim", the table's header row
  const p1 = AT.pair1 + DUR.pair1 // the column heads land with the first pair
  const years = p1 - 450
  const lit = write(t, p1, 600) // 2036 lights once it is written
  return (
    <g>
      <Street life={life} view={view} uid={uid} fig={fig} summit={summit} k={1} dim={0.55 + 0.15 * back} />
      {/* press 9's result, stepped back: quieter and a little further away, still there */}
      <g transform={`translate(800 470) scale(${s.toFixed(4)}) translate(-800 -470)`}>
        {/* carried from press 9, not read again (the probe skips it) */}
        {back < 1 && <g data-pace="off"><Board t={RESULT.len} say={say} o={1 - back} carried basis={false} /></g>}
      </g>
      {/* press 9's strip, whole and unmoved below the card (the origin of "180 days") */}
      <Basis t={RESULT.len} say={say} />
      <g opacity={back}>
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={22} fill={alpha('#0c0a18', 0.93)} stroke={alpha(C.fg, 0.14)} strokeWidth={2} />
      </g>
      {/* "Our aim", small, and the two years: this year, and 2036 lighting */}
      <Cell t={t} at={head} dur={450} x={800} y={PANEL.y + 92} text={say('aim')} size={PT.head} weight={WEIGHT.head} tone="bright" anchor="middle" pace="row" />
      <Cell t={t} at={years} dur={450} x={COL.now} y={HEAD_Y} text={NOW} size={PT.title} weight={900} tone="plain" anchor="middle" pace="row" />
      {t >= years && (
        <g>
          <rect x={COL.then - 110} y={HEAD_Y - 62} width={220} height={82} rx={16} fill={alpha(C.accent, 0.16 * lit)} />
          <Cell t={t} at={years} dur={450} x={COL.then} y={HEAD_Y} text={THEN} size={PT.title} weight={900} anchor="middle" fill={lit > 0.5 ? C.accent : C.fg} pace="row" />
        </g>
      )}
      <line x1={PANEL.x + 60} x2={PANEL.x + PANEL.w - 60} y1={HEAD_Y + 36} y2={HEAD_Y + 36} stroke={alpha(C.fg, 0.2)} strokeWidth={2} opacity={write(t, years, 450)} />
      {PAIRS.map(([a, b], i) => {
        const at = AT[`pair${i + 1}`]
        const land = at + DUR[`pair${i + 1}`]
        if (t < at) return null
        const y = ROW_Y[i]
        const wb = est(b, SIZE, WEIGHT.head)
        return (
          <g key={i}>
            {i === 1
              ? <Lift t={t} at={at} land={land} say={say} text={a} />
              : <Cell t={t} at={land - 450} dur={450} x={COL.now} y={y} text={a} size={SIZE} weight={WEIGHT.head} anchor="middle" pace="row" />}
            <Arrow y={y - SIZE * 0.34} t={t} at={at} dur={land - at} />
            <Cell t={t} at={land - 450} dur={450} x={COL.then - wb / 2} y={y} text={b} size={SIZE} weight={WEIGHT.head} tone="bright" pace="row" />
          </g>
        )
      })}
    </g>
  )
}

export const part: Part = {
  id: 'aim',
  len: SHEET.len,
  keys: [AT.pair1 + DUR.pair1, AT.pair3 + DUR.pair3, SHEET.len],
  figureAt: AT.pair3 + DUR.pair3,
  // 2036 lights on the loop's year row as the aim opens (the store keeps it for the closing page, which lights all three)
  ring: { large: false, yearsLit: { at: AT.pair1 + DUR.pair1, dur: 600, to: 3 } },
  Scene,
}
