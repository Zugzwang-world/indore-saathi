// Beat 6 (B13, S4): Ninety days later, the same question (20 s). Asked the same question on day 1 and on day 90, the
// chief stops guessing and plans for the festival. The loop comes back to the centre with the question over it; Day 1's
// answer guesses; the ring turns through 1, 7, 30, 60 and 90 days while the meter of right picks climbs past the simple
// rule's grey tick; Day 90's answer plans for Rang Panchami at Rajwada, and the colour blooms there, the one moment the
// chapter leaves amber and violet. Timeline: docs/loop/lanes/s4.md. Every digit comes through fig() or say().
import type { ReactElement } from 'react'
import { Colour, CrewCart, CrewWorker, Rajwada } from '../cast'
import { twoLines } from '../engine/common'
import { C, arc, lerp, ph, shown, smooth, stride } from '../engine/kit'
import type { SceneArgs, SceneModule } from '../engine/types'
import { figs } from '../figs'
import { AnswerCard, Bins, Loop, Meter, Panel, Question, Words } from './b6-props'

const DURATION = 20000

// Where things stand (the safe area is 1200 x 900).
const LOOP = { x: 520, y: 330, r: 145 }
const METER = { x: 300, y: 560, w: 440 }
const DAY1 = { x: 140, panel: [12, 172, 256, 440] as const }
const DAY90 = { x: 975, panel: [766, 172, 422, 520] as const }
const RAJ = { x: 975, y: 452, s: 0.44 }
const GROUND_90 = 470

// The clock (ms).
const T_DAY1 = 3400
const LAND = [2200, 7200, 8600, 10000, 11400] // each checkpoint has landed by then
const STEP = 1400 // the ring's turn from one checkpoint to the next
const T_DAY90 = 11900

interface Rang { question: string; date: string; seen: string[] }
const RANG = (figs as unknown as { rang: Rang }).rang
const CURVE_DAYS = ((figs as unknown as { curve: { day: number }[] }).curve ?? []).map((c) => c.day)
const DAYS = CURVE_DAYS.length === 5 ? CURVE_DAYS : [1, 7, 30, 60, 90]

/** The last line ships only when the files confirm it: festivals inside the day-90 model's training, none of them Rang Panchami. */
const SEEN_OK = Array.isArray(RANG?.seen) && RANG.seen.length > 0 && !RANG.seen.some((s) => /rang/i.test(s))

const num = (s: string) => Number(String(s).replace(/,/g, '')) || 0

/** Which checkpoint has landed at t (0..4), and how far the ring is into the turn toward the next (0..1). */
function where(t: number): { i: number; u: number } {
  let i = 0
  for (let k = 1; k < LAND.length; k++) if (t >= LAND[k]) i = k
  const next = i + 1
  const u = next < LAND.length ? smooth(t, LAND[next] - STEP, STEP) : 0
  return { i, u }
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

  // the ring: one lap of light per checkpoint while it turns; reports ride round it
  const turning = t >= LAND[1] - STEP && t < LAND[4]
  const lap = turning ? ((t - (LAND[1] - STEP)) / STEP) % 1 : 0
  const stream = turning ? (t - (LAND[1] - STEP)) / (LAND[4] - LAND[1] + STEP) : 0

  // Day 1 on the left, dimmed once day 90 lands
  const d1 = ph(t, T_DAY1 + 500, 500)
  const dim1 = 1 - 0.45 * ph(t, LAND[4], 700)
  const card1 = t >= T_DAY1 && t < T_DAY1 + 800 ? arc(t, T_DAY1, 700, [LOOP.x, LOOP.y - 20], [DAY1.x, 300], 80) : null
  const guess = ph(t, 4600, 300)

  // Day 90 on the right
  const d90 = ph(t, T_DAY90 + 500, 500)
  const card90 = t >= T_DAY90 && t < T_DAY90 + 800 ? arc(t, T_DAY90, 700, [LOOP.x, LOOP.y - 20], [DAY90.x, 300], 80) : null
  const bloom = lerp(0.15 * ph(t, 1900, 800), 1, smooth(t, 13400, 1200))
  const walk = smooth(t, 13600, 1200)
  const crewX = lerp(1290, 1110, walk)

  const push = 1 + 0.02 * smooth(t, 0, DURATION)
  const times1 = twoLines(say('times1'), true)
  const times90 = twoLines(say('times90'), true)
  const crews = twoLines(say('crews'), true)
  const meterLine = say('meter').split(/(?<=\.)\s+/)
  const seenLine = SEEN_OK ? say('seen').split(/(?<=\.)\s+/) : []

  return (
    <g transform={`translate(600 450) scale(${push.toFixed(4)}) translate(-600 -450)`}>
      {/* Day 1 */}
      <g opacity={dim1}>
        <Panel x={DAY1.panel[0]} y={DAY1.panel[1]} w={DAY1.panel[2]} h={DAY1.panel[3]} o={d1} />
        <Words x={DAY1.x} y={226} text={say('day1')} size={46} weight={900} o={d1} />
        <Bins x={DAY1.x} y={GROUND_90} n={num(fig('RANG_DAY1_TIMES'))} s={1} gap={60} uid={`${uid}-b1`} arrive={() => ph(t, 3900, 500)} />
        {times1.map((l, k) => <Words key={k} x={DAY1.x} y={528 + k * 38} text={l} size={30} weight={700} o={ph(t, 4100, 400)} />)}
        {guess > 0 && (
          <g transform={`translate(${DAY1.x} 340) rotate(-8) scale(${lerp(1.15, 1, guess).toFixed(3)})`} opacity={guess}>
            <rect x={-104} y={-34} width={208} height={64} rx={14} fill="none" stroke={C_GUESS} strokeWidth={4} strokeDasharray="12 8" />
            <Words x={0} y={12} text={say('guesses')} size={40} weight={900} color={C_GUESS} />
          </g>
        )}
      </g>
      <AnswerCard x={card1?.[0] ?? 0} y={card1?.[1] ?? 0} o={card1 ? 1 - ph(t, T_DAY1 + 600, 200) : 0} />

      {/* Day 90's panel, then Rajwada, small, on it: a first puff of colour at the start, the bloom on day 90 */}
      <Panel x={DAY90.panel[0]} y={DAY90.panel[1]} w={DAY90.panel[2]} h={DAY90.panel[3]} o={d90 * 0.75} />
      <Rajwada x={RAJ.x} y={RAJ.y} s={RAJ.s} lit={0.4 + 0.6 * ph(t, 13400, 1200)} o={ph(t, 1500, 800)} />
      {bloom > 0 && <Colour x={RAJ.x} y={RAJ.y - 120} s={0.55} k={bloom} />}
      <Words x={DAY90.x} y={226} text={say('day90')} size={46} weight={900} o={d90} />
      <Bins x={DAY90.x - 55} y={GROUND_90} n={num(fig('RANG_DAY90_TIMES'))} s={0.7} gap={46} uid={`${uid}-b90`} arrive={(k) => ph(t, 12300 + k * 120, 450)} />
      <g opacity={walk > 0 ? 1 : 0}>
        <CrewCart x={crewX - 30} y={GROUND_90} s={0.45} />
        <CrewWorker x={crewX + 30} y={GROUND_90} s={0.55} walk={stride(t, 13600, 1200)} broom />
      </g>
      {times90.map((l, k) => <Words key={k} x={DAY90.x} y={530 + k * 38} text={l} size={30} weight={700} o={ph(t, 12900, 400)} />)}
      {crews.map((l, k) => <Words key={k} x={DAY90.x} y={622 + k * 38} text={l} size={32} weight={800} color={C_CREW} o={ph(t, 14800, 400)} />)}
      <AnswerCard x={card90?.[0] ?? 0} y={card90?.[1] ?? 0} o={card90 ? 1 - ph(t, T_DAY90 + 600, 200) : 0} />

      {/* the loop, the question over it, the meter under it */}
      <Loop x={LOOP.x} y={LOOP.y} r={LOOP.r} on={ph(t, 0, 700)} lap={lap} stream={stream} uid={uid}>
        <Words x={LOOP.x} y={LOOP.y + 84} text={dayText} size={36} weight={900} o={ph(t, 400, 400)} />
      </Loop>
      <Question x={600} y={70} w={940} tail={LOOP.x} text={RANG?.question || say('question')} date={say('date')} o={ph(t, 500, 700)} dateO={ph(t, 1100, 500)} />
      <Meter x={METER.x} y={METER.y} w={METER.w} of={num(of)} value={value} rule={rule} valueText={hits[i]} ofText={of} ruleText={rules[i]} ruleWord={say('rule')} on={ph(t, 2200, 600)} flash={flash} uid={uid} />
      {meterLine.map((l, k) => <Words key={k} x={METER.x + METER.w / 2} y={706 + k * 38} text={l} size={30} weight={700} color={C_SMALL} o={ph(t, 15600, 500)} />)}
      {seenLine.map((l, k) => <Words key={k} x={600} y={808 + k * 40} text={l} size={32} weight={800} color={C_SEEN} o={ph(t, 16400, 600)} />)}
    </g>
  )
}

// Colours by role (the look's own): the word "Guesses" and the small print in muted cream, the crews' line in cream,
// the last line in sand.
const C_GUESS = C.muted
const C_CREW = C.fg
const C_SMALL = C.muted
const C_SEEN = C.accent2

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

const mod: SceneModule = {
  duration: DURATION,
  Scene: Ninety,
  keys: [3000, 5400, 8600, 15200, DURATION],
  figureAt: 15200,
  /** Beat 5's closed pin's token arrives at the ring's first stop, Report. */
  handIn: { x: LOOP.x, y: LOOP.y - LOOP.r, s: 1 },
}
export default mod
