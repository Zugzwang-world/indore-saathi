// Beat 6 (B13, S4): Ninety days later, the same question (20 s). Asked the same question on day 1 and on day 90, the
// chief stops guessing and plans for the festival. The loop stands where the stage's dial stood large (DIAL6) and beat 5's
// closed pin rides its last arc home; the question is put to the chief; Day 1's answer (left) guesses; the ring turns
// through 1, 7, 30, 60 and 90 days while the meter of right picks climbs past the simple rule's grey tick; Day 90's
// answer (right, the mirror of Day 1) plans for Rang Panchami at Rajwada, and the colour blooms there, the one moment the
// chapter leaves amber and violet. Timeline: docs/loop/lanes/s4.md. Every digit comes through fig() or say().
import type { ReactElement } from 'react'
import { Bin, Colour, CrewCart, CrewWorker, Rajwada } from '../cast'
import { twoLines } from '../engine/common'
import { C, DIAL6, arc, lerp, ph, shown, smooth, stride } from '../engine/kit'
import type { SceneArgs, SceneModule } from '../engine/types'
import { figs } from '../figs'
import { AnswerCard, Bins, Loop, Meter, Panel, Question, Stamp, Token, Words } from './b6-props'

const DURATION = 20000

/** The loop stands where the stage's dial stands large in beat 6 (DIAL6 in engine/kit.ts); the stage hides its dial. */
const LOOP = { x: DIAL6.x, y: DIAL6.y, r: DIAL6.ring }
/** Where beat 5's token left its frame (its handOut): beat 6 takes it up there. */
const HAND_IN = { x: 24, y: 300, s: 1 }

// The two answers mirror each other about the loop: the same panel, the same lines in the same places.
const PANEL = { w: 420, h: 440, y: 148, inset: 16 }
const SIDE = [
  { x: PANEL.inset + PANEL.w / 2 }, // Day 1
  { x: 1200 - PANEL.inset - PANEL.w / 2 }, // Day 90
]
const ROW = { head: 200, base: 392, line1: 440, line2: 524 }
const METER = { x: 240, y: 662, w: 520 }

// The clock (ms).
const T_DAY1 = 3400
const LAND = [2200, 7200, 8600, 10000, 11400] // each checkpoint has landed by then
const STEP = 1400 // the ring's turn from one checkpoint to the next
const T_DAY90 = 11900
const FIGURE_AT = 12000 // the meter at day 90, with the tick behind it

interface Rang { question: string; date: string; seen: string[] }
const RANG = (figs as unknown as { rang: Rang }).rang
const CURVE_DAYS = ((figs as unknown as { curve: { day: number }[] }).curve ?? []).map((c) => c.day)
const DAYS = CURVE_DAYS.length === 5 ? CURVE_DAYS : [1, 7, 30, 60, 90]

/** The last line ships only when the files confirm it: festivals inside the day-90 model's training, none of them Rang Panchami. */
const SEEN_OK = Array.isArray(RANG?.seen) && RANG.seen.length > 0 && !RANG.seen.some((s) => /rang/i.test(s))

const num = (s: string) => Number(String(s).replace(/,/g, '')) || 0
const sentences = (s: string) => s.split(/(?<=\.)\s+/).filter(Boolean)

/** Which checkpoint has landed at t (0..4), and how far the ring is into the turn toward the next (0..1). */
function where(t: number): { i: number; u: number } {
  let i = 0
  for (let k = 1; k < LAND.length; k++) if (t >= LAND[k]) i = k
  const next = i + 1
  const u = next < LAND.length ? smooth(t, LAND[next] - STEP, STEP) : 0
  return { i, u }
}

/** When the bar first passes the grey tick on its way up (today between day 7 and day 30), from the figures; -1: never. */
function crossAt(hits: number[], rules: number[]): number {
  for (let k = 1; k < LAND.length; k++) {
    if (hits[k - 1] >= rules[k - 1] || hits[k] < rules[k]) continue
    for (let s = 0; s <= 70; s++) {
      const tt = LAND[k] - STEP + (s * STEP) / 70
      const e = smooth(tt, LAND[k] - STEP, STEP)
      if (lerp(hits[k - 1], hits[k], e) >= lerp(rules[k - 1], rules[k], e)) return tt
    }
  }
  return -1
}

function Ninety({ t, fig, say, uid }: SceneArgs): ReactElement {
  const hits = DAYS.map((d) => fig(`MODEL_DAY${d}_HITS_N`))
  const rules = DAYS.map((d) => fig(`MODEL_DAY${d}_BASELINE_HITS_N`))
  const of = fig('MODEL_DAY90_HITS_M')
  const { i, u } = where(t)
  const nxt = Math.min(i + 1, DAYS.length - 1)
  const value = lerp(num(hits[i]), num(hits[nxt]), u)
  const rule = lerp(num(rules[i]), num(rules[nxt]), u)
  const day = DAYS[i]
  const dayText = i === DAYS.length - 1 ? say('days') : day === 1 ? '1 day' : `${day} days`
  const cross = crossAt(hits.map(num), rules.map(num))
  const flash = cross < 0 ? 0 : shown(t, cross, 140, cross + 260, 500)

  // the hand-in: beat 5's closed pin's token left by the left edge for the dial's first stop; the dial has come back to
  // the centre, and the token lands on its Report stop and lights it
  const [tx, ty] = arc(t, 0, 1000, [HAND_IN.x, HAND_IN.y], [LOOP.x, LOOP.y - LOOP.r], 90)
  const report = shown(t, 900, 200, 1500, 700)

  // the ring: one lap of light per checkpoint while it turns; reports ride round it
  const turning = t >= LAND[1] - STEP && t < LAND[4]
  const lap = turning ? ((t - (LAND[1] - STEP)) / STEP) % 1 : 0
  const stream = turning ? (t - (LAND[1] - STEP)) / (LAND[4] - LAND[1] + STEP) : 0

  // the two answers
  const d1 = ph(t, T_DAY1 + 500, 500)
  const dim1 = 1 - 0.45 * ph(t, LAND[4], 700)
  const card1 = t >= T_DAY1 && t < T_DAY1 + 800 ? arc(t, T_DAY1, 700, [LOOP.x, LOOP.y - 20], [SIDE[0].x, 320], 80) : null
  const d90 = ph(t, T_DAY90 + 500, 500)
  const card90 = t >= T_DAY90 && t < T_DAY90 + 800 ? arc(t, T_DAY90, 700, [LOOP.x, LOOP.y - 20], [SIDE[1].x, 320], 80) : null
  const bloom = smooth(t, 13400, 1200)
  const place = ph(t, 1500, 800)
  const walk = smooth(t, 13600, 1200)
  const crewX = lerp(1190, 1104, walk)

  const push = 1 + 0.02 * smooth(t, 0, DURATION)
  const times1 = twoLines(say('times1'), true)
  const times90 = twoLines(say('times90'), true)
  const crews = twoLines(say('crews'), true)
  const meterLine = sentences(say('meter'))
  const seenLine = SEEN_OK ? sentences(say('seen')) : []
  const lines = (ls: string[], x: number, y: number, o: number, color: string = C.fg, size = 32, weight = 700) =>
    ls.map((l, k) => <Words key={k} x={x} y={y + k * size * 1.15} text={l} size={size} weight={weight} color={color} o={o} />)

  return (
    <g transform={`translate(600 450) scale(${push.toFixed(4)}) translate(-600 -450)`}>
      {/* Day 1, on the left: Rajwada on a usual weekend, one bin, and its answer's own word */}
      <g opacity={dim1}>
        <Panel x={SIDE[0].x - PANEL.w / 2} y={PANEL.y} w={PANEL.w} h={PANEL.h} o={d1} />
        <Rajwada x={SIDE[0].x} y={ROW.base} s={0.36} lit={0.2} o={place} />
        <Bin x={SIDE[0].x - 40} y={ROW.base} s={0.8} o={ph(t, 3900, 500)} />
        <Words x={SIDE[0].x} y={ROW.head} text={say('day1')} size={48} weight={900} o={d1} />
        {lines(times1, SIDE[0].x, ROW.line1, ph(t, 4100, 400))}
        <Stamp x={SIDE[0].x} y={ROW.line2 + 8} text={say('guesses')} p={ph(t, 4600, 300)} color={C.muted} />
      </g>
      <AnswerCard x={card1?.[0] ?? 0} y={card1?.[1] ?? 0} o={card1 ? 1 - ph(t, T_DAY1 + 600, 200) : 0} />

      {/* Day 90, on the right: Rajwada from the start with a first puff of colour; then the bins, the bloom, the crew */}
      <Panel x={SIDE[1].x - PANEL.w / 2} y={PANEL.y} w={PANEL.w} h={PANEL.h} o={d90} />
      <Rajwada x={SIDE[1].x} y={ROW.base} s={0.36} lit={0.2 + 0.8 * ph(t, 13400, 1200)} o={place} />
      {bloom > 0 && <Colour x={SIDE[1].x} y={ROW.base - 104} s={0.48} k={bloom} />}
      <Words x={SIDE[1].x} y={ROW.head} text={say('day90')} size={48} weight={900} o={d90} />
      <Bins x={SIDE[1].x - 52} y={ROW.base} n={num(fig('RANG_DAY90_TIMES'))} s={0.72} gap={48} uid={`${uid}-b90`} arrive={(k) => ph(t, 12300 + k * 120, 450)} />
      <g opacity={ph(t, 13600, 500)}>
        <CrewCart x={crewX - 26} y={ROW.base} s={0.4} />
        <CrewWorker x={crewX + 32} y={ROW.base} s={0.5} walk={stride(t, 13600, 1200)} broom />
      </g>
      {lines(times90, SIDE[1].x, ROW.line1, ph(t, 12900, 400))}
      {lines(crews, SIDE[1].x, ROW.line2, ph(t, 14800, 400), C.fg, 32, 800)}
      <AnswerCard x={card90?.[0] ?? 0} y={card90?.[1] ?? 0} o={card90 ? 1 - ph(t, T_DAY90 + 600, 200) : 0} />

      {/* the loop, the question put to it, the meter under it */}
      <Loop x={LOOP.x} y={LOOP.y} r={LOOP.r} lap={lap} stream={stream} report={report} uid={uid}>
        <Words x={LOOP.x} y={LOOP.y + 44} text={dayText} size={36} weight={900} o={ph(t, 400, 400)} />
      </Loop>
      <Token x={tx} y={ty} o={1 - ph(t, 1000, 300)} />
      <Question x={600} y={64} w={980} tail={LOOP.x} text={RANG?.question || say('question')} date={say('date')} o={ph(t, 500, 700)} dateO={ph(t, 1100, 500)} />
      <Meter x={METER.x} y={METER.y} w={METER.w} of={num(of)} value={value} rule={rule} valueText={hits[i]} ofText={of} ruleText={rules[i]} ruleWord={say('rule')} on={ph(t, 2200, 600)} flash={flash} uid={uid} />
      {lines(meterLine, 600, 746, ph(t, 15600, 500), C.muted, 30, 700)}
      {lines(seenLine, 600, 834, ph(t, 16400, 600), C.accent2, 30, 800)}
    </g>
  )
}

const mod: SceneModule = {
  duration: DURATION,
  Scene: Ninety,
  keys: [3000, 5400, 8600, 15200, DURATION],
  figureAt: FIGURE_AT,
  /** Beat 5's closed pin's token, taken up where beat 5's handOut left it, then carried to the ring's Report stop. */
  handIn: HAND_IN,
}
export default mod
