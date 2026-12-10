// Press 8, "The loop closes" (B16 CLOSE; beat 6 step 1, `closes`; docs/briefs/B16-loop-round-4.md, press 8). It says: the
// evening went as forecast (BCC's street, the crews at work, three fixes land as ticks where they happen); the street steps
// back and the loop grows large; the three ticked report slips go back to the chief at its centre; he passes them on into
// the city's history (three new rows on a small table beside the History stop); with more history the model forecasts
// better (five bars beside the Models stop, day 1 to day 90); the light makes one slow lap of the loop; "The loop,
// closed." Every time from ./cues.ts; every word from loop.json beat 6 (cues.ts W) or the sample reports' own words; every
// number from round4. A picture of t (and of life for the street's idle motion only).
import { memo, type ReactElement } from 'react'
import type { SceneArgs } from '../../../engine/types'
import { RING_STAGE } from '../../../engine/types'
import type { Part } from '../../../engine/parts'
import { C } from '../../../engine/kit'
import { LAMP, NIGHT, alpha } from '../../../art'
import {
  AGENT_COLOR, BinBag, CrewCart, EMPTY_BIN, Electrician, Ladder, RELIGHT, SanitationCrew, TrafficPolice, Volunteer, emptyBin, handAt, inPool,
  openGate, relight,
} from '../../../cast'
import { Camera, Glow, lensAt, phase, type Shot } from '../../../kit'
import { Slip as KitSlip, Tick } from '../../../kit/info'
import { PT, RULE, WEIGHT, Words, est, write } from '../../../kit/plain'
import { round4, type SummitReportId } from '../../../data'
import { Bcc } from '../../b1/bcc'
import { WORD } from '../../b1/reports'
import { CHEAT, DEPTH, FRAME, SPOT, onFrame, sAt } from '../../b1/staging'
import { FEED_LIGHT, FIGURE_AT, HOME, KEYS, LEN, POPS, T, W } from './cues'
import { ringStopOnStage } from '../../../engine/ringstop'

// ---- the street (round 3's 5.2 hold, the crews at work), on the step's own clock --------------------------------------

const SHOTS: Shot[] = [{ at: 0, ...FRAME.hold }]
/** The close shot's people at beat 1's cheat (the electrician on his ladder at the dead lamp, as 5.2 drew him). */
const S_CLOSE = sAt(SPOT.woman) * CHEAT
const LAMP_TOP = { x: SPOT.lampHead.x, y: SPOT.lampHead.y + 30 }
const FOOT_Y = SPOT.ladder.y
const SLOPE = Math.tan((RELIGHT.ladder.lean * Math.PI) / 180)
const REACH = handAt({ x: 0, y: 0, s: S_CLOSE, pose: relight(RELIGHT.on - 550).pose, flip: true })
const UP = (FOOT_Y + REACH.y - LAMP_TOP.y) / S_CLOSE
const FOOT_X = LAMP_TOP.x - REACH.x + (-16 + UP * SLOPE) * S_CLOSE
const BIN = { s: sAt(SPOT.bins), x0: SPOT.bins.x + 12 - EMPTY_BIN.bin * sAt(SPOT.bins), y: SPOT.bins.y }
const TOP_AT = RELIGHT.on - 1450

/** Each act's own clock from the step's: it waits in its ready pose until its cue, and its key moment (the bin empties,
 *  the arm goes up and the cars move, the lamp comes on) lands inside the cue, its tick at the cue's end. */
const binU = (t: number) => Math.max(1300, t - T.bins.at + 1300)
const gateU = (t: number) => Math.max(400, t - T.gate.at + 600)
const lampU = (t: number) => Math.max(TOP_AT + 900, t - (T.lamp.at + 400) + RELIGHT.on)
/** The cars roll on from the gate's wave. */
const flowOf = (t: number) => phase(t, T.gate.at + 300, 1300, 'inOut')

const IDS: SummitReportId[] = ['garbage', 'traffic', 'dark']
/** Where each fix happens (world, the near ground) and its cue. */
const FIX: Record<SummitReportId, { x: number; y: number; cue: { at: number; dur: number } }> = {
  garbage: { x: BIN.x0 + EMPTY_BIN.bin * BIN.s + 30, y: BIN.y - 120, cue: T.bins },
  // over the jam's cars on the road, as they roll (below the large loop when it grows, clear of its Signals stop)
  traffic: { x: SPOT.gate.x - 130, y: SPOT.queue[0].y - 15, cue: T.gate },
  dark: { x: LAMP_TOP.x + 80, y: LAMP_TOP.y - 10, cue: T.lamp },
}
const TICK_S = 1.8
const tickAt = (id: SummitReportId) => { const c = FIX[id].cue; return c.at + c.dur - 400 }

function Street({ t, life, view }: { t: number; life: number; view: SceneArgs['view'] }): ReactElement {
  const rl = relight(lampU(t), life)
  const lamp = Math.min(1, rl.lamp)
  const up = (-rl.y / Math.max(1, -relight(RELIGHT.on).y)) * UP
  const bin = emptyBin(binU(t), life)
  const gate = openGate(gateU(t), life)
  const flow = flowOf(t)
  const lit = { k: 0.42 + 0.33 * lamp, side: 1, color: LAMP.warm, rim: 0.6 + 0.3 * lamp }
  const gateLight = inPool({ side: 1, color: LAMP.warm }, 0.72)
  return (
    <Camera t={0} view={view} shots={SHOTS} life={life}>
      <Bcc night={1} lamp={lamp} heap={bin.binFull} roll={110 + 140 * flow} rollCars={680 * flow} calm={gate.gate} life={life} view={view} uid="cl-bcc"
        woman={{ pose: { eyesY: -0.6 * lamp, mouth: 0.4 * lamp }, dx: 60 }}
        add={
          <g>
            <Glow x={LAMP_TOP.x} y={LAMP_TOP.y} r={150} color={LAMP.amber} k={0.42 * lamp} />
            <Glow x={LAMP_TOP.x - 20} y={SPOT.woman.y - 50} r={220} color={LAMP.warm} k={0.4 * lamp} />
            <g transform={`translate(${FOOT_X} ${FOOT_Y}) scale(-1 1)`}>
              <Ladder x={0} y={0} s={S_CLOSE} h={RELIGHT.ladder.h} lean={RELIGHT.ladder.lean} />
            </g>
            <Electrician x={FOOT_X - (-16 + up * SLOPE) * S_CLOSE} y={FOOT_Y - up * S_CLOSE} s={S_CLOSE} flip ladder={0} lift={up} pose={rl.pose} light={lit} />
            {/* The volunteers hold the crowd: a second one at the crowd's edge, arms out along it. */}
            <Volunteer x={SPOT.crowd.x - 200} y={SPOT.crowd.y + 6} s={sAt(SPOT.crowd)} pose={{ armF: 84, elbowF: 8, armB: 70, elbowB: 10, turn: 0.5 }} light={gateLight} />
            <SanitationCrew x={BIN.x0 + bin.x * BIN.s} y={BIN.y} s={BIN.s} broom={false} bag={bin.bag?.held ? 1 : 0} pose={bin.pose} light={gateLight} />
            {bin.bag && !bin.bag.held && <BinBag x={BIN.x0 + bin.bag.x * BIN.s} y={BIN.y + bin.bag.y * BIN.s} s={BIN.s} r={bin.bag.r} o={bin.bag.o} />}
            <CrewCart x={BIN.x0 + EMPTY_BIN.cart * BIN.s} y={BIN.y} s={BIN.s} load={bin.cartLoad} />
            <TrafficPolice x={SPOT.police.x} y={SPOT.police.y} s={sAt(SPOT.police)} pose={gate.pose} light={gateLight} />
          </g>
        } />
    </Camera>
  )
}

/**
 * The frame budget (gate Q7): once the street has stepped back under the night (T.ring's end) it is held still, drawn
 * once at the step's end (t LEN, life LEN, or 0 under reduced motion) and never re-rendered; its acts are long done and
 * its idle sways are a sub-pixel under the 86% night, so the end frame is the same and nothing is seen to stop.
 */
const STILL_AT = T.ring.at + T.ring.dur
const HeldStreet = memo(Street, (a, b) => a.t === b.t && a.life === b.life
  && a.view.x === b.view.x && a.view.y === b.view.y && a.view.w === b.view.w && a.view.h === b.view.h)

// ---- the layout beside the large loop (stage units; the Ring stands at RING_STAGE, scale 1) -----------------------------

/** The chief at the loop's centre, where the slips go in (his hands, in front of the council). */
const CHIEF = { x: RING_STAGE.x, y: RING_STAGE.y + 26 }
/** The small history table, right of the History stop: "Fixed tonight", tonight's three rows, and press 1's honest tag
 *  under them. (Press 3's sample rows are full sentences and cannot fit whole; the thin lines that stood for them read as
 *  an empty table, so they are gone.) */
const TAB = { x: 1116, top: 470, rowH: 54, slipX: 1150, wordX: 1204, right: 1580 }
const HEAD_Y = TAB.top + 92
const rowY = (r: number) => HEAD_Y + 46 + r * TAB.rowH
/** The curve, left of the Models stop. */
const CUR = { x: 40, head: 300, base: 700, h: 160, pitch: 72, bw: 44, c0: 60 }
const DAY_Y = CUR.base + 38
const AXIS_Y = DAY_Y + 42

/** Each report's department, for its slip's band (press 1's cards are in their agent's colour). */
const AGENT: Record<SummitReportId, 'sanitation' | 'traffic' | 'women_safety'> = { garbage: 'sanitation', traffic: 'traffic', dark: 'women_safety' }
/** A report slip, ticked: KIT's slip (the bins card in small) about its centre, `s` 1 is 72 units tall. */
function Slip({ id, x, y, s, o = 1 }: { id: SummitReportId; x: number; y: number; s: number; o?: number }) {
  const h = 72 * s
  return <KitSlip x={x - h * 0.36} y={y + h / 2} size={Math.max(42, h)} color={AGENT_COLOR[AGENT[id]]} ticked={1} o={o} />
}

/** Where slip i is at t, and its size: at its tick, then to the chief, then (with the others) to its new row. */
function slipAt(i: number, t: number, ticks: { x: number; y: number }[]): { x: number; y: number; s: number; o: number } | null {
  if (t < T.ring.at) return null
  const id = IDS[i]
  const from = ticks[i]
  const s0 = 1.2, s1 = 0.8, s2 = 0.62
  const go = T.slip[i]
  if (t < go.at) return null
  // the tick lifts off as its slip: it grows out of the tick in the travel's first moment, then goes
  const born = phase(t, go.at, 220, 'out')
  const p = phase(t, go.at, go.dur, 'inOut')
  const row = { x: TAB.slipX, y: rowY(i) }
  if (t < T.pass.at) {
    const lift = Math.sin(Math.PI * p) * 120
    const x = from.x + (CHIEF.x - from.x) * p, y = from.y + (CHIEF.y - from.y) * p - lift
    const into = phase(t, go.at + go.dur - 220, 220, 'in')
    return { x, y, s: (s0 + (s1 - s0) * p) * (0.55 + 0.45 * born), o: born * (1 - 0.85 * into) }
  }
  void id
  const q = phase(t, T.pass.at, T.pass.dur, 'inOut')
  const out = phase(t, T.pass.at, 200, 'out')
  const sx = CHIEF.x + 18 * (i - 1), sy = CHIEF.y + 8 * i
  return { x: sx + (row.x - sx) * q, y: sy + (row.y - sy) * q - Math.sin(Math.PI * q) * 90, s: s1 + (s2 - s1) * q, o: 0.15 + 0.85 * out }
}

function Table({ t }: { t: number }): ReactElement | null {
  const landed = write(t, T.pass.at + T.pass.dur - 120, 300)
  const head = write(t, T.curve.at, T.curve.dur)
  if (landed <= 0 && head <= 0) return null
  return (
    <g>
      {head > 0 && <Words x={TAB.x} y={HEAD_Y} text={W.fixed} size={PT.head} weight={WEIGHT.head} tone="bright" o={head} />}
      {/* the honest tag with the reports' words, as press 1 shows it: under the rows, right-aligned, small (not timed, as
          "Crews simulated"), shown whenever the three reports show */}
      {landed > 0 && <Words x={TAB.right} y={rowY(IDS.length - 1) + TAB.rowH / 2 + 38} text={W.sample} size={PT.body} weight={WEIGHT.body} tone="plain" anchor="end" pace="off" o={landed} />}
      {IDS.map((id, i) => {
        const r = i
        return (
          <g key={id} opacity={landed}>
            <Words x={TAB.wordX} y={rowY(r) + 11} text={WORD[id]} size={PT.min} weight={WEIGHT.head} tone="plain" pace="off" />
            <line x1={TAB.x} x2={TAB.right} y1={rowY(r) + TAB.rowH / 2} y2={rowY(r) + TAB.rowH / 2} stroke={RULE} strokeWidth={1.5} />
          </g>
        )
      })}
    </g>
  )
}

/** The feed's light, from History (stop 2) to Models (stop 3) along the bottom of the ring, just outside its track (the
 *  Ring is drawn over the scene, so on the track the light would sit under it). The stops as the Ring draws them now. */
function feedAt(k: number): { x: number; y: number } {
  const h = ringStopOnStage(2), m = ringStopOnStage(3)
  return { x: h.x + (m.x - h.x) * k, y: (h.y + m.y) / 2 + 38 + 22 * Math.sin(Math.PI * k) }
}

function Curve({ t }: { t: number }): ReactElement | null {
  const k = write(t, T.curve.at, T.curve.dur)
  if (k <= 0) return null
  const max = Math.max(...round4.curve.map((p) => p.hits))
  const head = W.head.includes(', ') ? [W.head.slice(0, W.head.indexOf(', ') + 1), W.head.slice(W.head.indexOf(', ') + 2)] : [W.head]
  // "trouble spots named ahead" (press 9's words), then "of 560" (one line would reach the Forecast stop)
  const OF_Y = CUR.head + head.length * 44 + 10
  const n = round4.curve.length
  // the feed: the light runs History to Models, then the bars rise out of it one at a time, left to right
  const barsAt = T.feed.at + FEED_LIGHT
  const rise = 330
  const step = (T.feed.at + T.feed.dur - barsAt - rise) / Math.max(1, n - 1)
  const lightK = phase(t, T.feed.at, FEED_LIGHT, 'inOut')
  const lightO = t < T.feed.at ? 0 : Math.min(1, (t - T.feed.at) / 120) * (1 - phase(t, barsAt + 2 * step, 500, 'inOut'))
  // the days, the axis and the counts brighten together as the last bar lands (one landing)
  const axis = write(t, T.counts.at, T.counts.dur)
  const right = CUR.c0 + (n - 1) * CUR.pitch + CUR.bw / 2 + 16
  const models = ringStopOnStage(3)
  const at = lightO > 0 ? feedAt(lightK) : null
  return (
    <g>
      <g opacity={k}>
        {head.map((line, j) => <Words key={j} x={CUR.x} y={CUR.head + j * 44} text={line} size={PT.head} weight={WEIGHT.head} tone="plain" />)}
        {/* what the bar numbers mean (press 9's words), the heading's tone; under it, the honest tag that covers the whole
            chart (not timed) */}
        <Words x={CUR.x} y={OF_Y} text={W.named} size={PT.head} weight={WEIGHT.body} tone="plain" />
        <Words x={CUR.x} y={OF_Y + 42} text={W.simulated} size={PT.body} weight={WEIGHT.head} tone="plain" pace="off" />
        <line x1={CUR.x} x2={right} y1={CUR.base} y2={CUR.base} stroke={alpha(C.fg, 0.34)} strokeWidth={2} />
      </g>
      {at && <Glow x={at.x} y={at.y} r={80} color={LAMP.amber} k={lightO} />}
      {at && <circle cx={at.x} cy={at.y} r={10} fill={LAMP.amber} opacity={lightO} />}
      {/* the bars come out of the Models stop: its light stays while they rise */}
      {t >= barsAt - 150 && <Glow x={models.x} y={models.y + 40} r={120} color={LAMP.amber} k={0.7 * (1 - phase(t, barsAt + 4 * step, 900, 'inOut'))} />}
      {round4.curve.map((p, i) => {
        const g = write(t, barsAt + i * step, rise)
        if (g <= 0) return null
        const H = (CUR.h * p.hits) / max
        const cx = CUR.c0 + i * CUR.pitch
        const last = i === n - 1
        // a count rides half-bright on its bar as it rises; it lands bright with the others
        const o = Math.max(0.5 * g, axis)
        return (
          <g key={i}>
            <rect x={cx - CUR.bw / 2} y={CUR.base - H * g} width={CUR.bw} height={H * g} rx={4} fill={last ? C.accent : alpha(C.accent, 0.62)} />
            <Words x={cx} y={CUR.base - H * g - 14} text={W.counts[i]} size={PT.head} weight={WEIGHT.head} tone="bright" anchor="middle" o={o} />
            {/* the last bar's count says what it is a count of: "222 of 560", full strength, clear of the ring's track */}
            {last && <Words x={cx + est(W.counts[i], PT.head, WEIGHT.head) / 2 + 12} y={CUR.base - H * g - 14} text={W.of} size={PT.head} weight={WEIGHT.head} tone="plain" o={o} />}
            <Words x={cx} y={DAY_Y} text={W.days[i]} size={PT.min} tone="plain" anchor="middle" o={o} />
          </g>
        )
      })}
      {axis > 0 && <Words x={CUR.x} y={AXIS_Y} text={W.axis} size={PT.body} tone="plain" o={axis} />}
    </g>
  )
}

function Scene({ t, life, view, uid }: SceneArgs): ReactElement {
  const lens = lensAt(0, SHOTS, view)
  // on the frame, kept below the band's rule and above the footer
  const ticks = IDS.map((id) => { const p = onFrame(lens, DEPTH.near, FIX[id].x, FIX[id].y); return { x: Math.max(80, Math.min(1520, p.x)), y: Math.max(110, Math.min(770, p.y)) } })
  const back = phase(t, T.ring.at, T.ring.dur, 'inOut')
  // the honest label, carried from press 7's end frame (its words and place), goes with the street
  const cap = 1 - back
  const closed = write(t, T.closed.at, T.closed.dur)
  // the chief takes each slip in: a soft pulse of his light as it arrives, and as he passes them on
  const pulse = Math.max(...T.slip.map((s) => Math.sin(Math.PI * phase(t, s.at + s.dur - 200, 500, 'linear'))), Math.sin(Math.PI * phase(t, T.pass.at - 100, 500, 'linear')))
  return (
    <g>
      {/* one element throughout, so the hold is a re-render with the end's props, never a remount */}
      <g data-cl="street"><HeldStreet t={t < STILL_AT ? t : LEN} life={t < STILL_AT || life === 0 ? life : LEN} view={view} /></g>
      {/* The street steps back under the loop: the night closes over it, BCC still there, calm. Two plain SVG rects, never
          an HTML layer in a foreignObject: WebKit draws a composited foreignObject in the wrong place (bug 23113), which
          put Safari's night over the words (DECISIONS 299). */}
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={NIGHT} opacity={0.86 * back} />
      <defs>
        <radialGradient id={`${uid}-cl-cap`}><stop offset={0} stopColor={NIGHT} stopOpacity={0.8} /><stop offset={1} stopColor={NIGHT} stopOpacity={0} /></radialGradient>
        <radialGradient id={`${uid}-cl-v`}><stop offset={0.55} stopColor={NIGHT} stopOpacity={0} /><stop offset={1} stopColor={NIGHT} stopOpacity={0.5} /></radialGradient>
      </defs>
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={`url(#${uid}-cl-v)`} opacity={back} />
      {/* The ticks: where each fix happened, the newest brightest; they become the slips as the street steps back. */}
      {IDS.map((id, i) => {
        // each tick stays on the dimmed street until it lifts off as its slip (one after another)
        const k = 1 - phase(t, T.slip[i].at, 200, 'inOut')
        // rule 1: the newest tick brightest; an earlier one steps back a little as the next lands
        const next = IDS[i + 1]
        const quiet = next ? 0.4 * phase(t, tickAt(next), 400, 'inOut') * (1 - phase(t, T.lamp.at + T.lamp.dur, 400, 'inOut')) : 0
        return k > 0 ? <g key={id} opacity={k * (1 - quiet)}>
          <Glow x={ticks[i].x} y={ticks[i].y} r={70} color={LAMP.amber} k={0.5 * Math.sin(Math.PI * phase(t, tickAt(id), 700, 'linear'))} />
          <Tick x={ticks[i].x} y={ticks[i].y} s={TICK_S} t={t} at={tickAt(id)} dur={400} />
        </g> : null
      })}
      {/* a soft dark under the label, so it reads over the street's cars (on press 7 it sat over the map) */}
      {cap > 0 && <ellipse cx={1450} cy={860} rx={230} ry={52} fill={`url(#${uid}-cl-cap)`} opacity={cap} />}
      {cap > 0 && <Words x={1580} y={870} text={W.caption} size={PT.min} tone="quiet" anchor="end" pace="off" o={cap} />}
      <Glow x={CHIEF.x} y={CHIEF.y - 40} r={150} color={LAMP.amber} k={0.55 * pulse} />
      <Table t={t} />
      <Curve t={t} />
      {IDS.map((id, i) => {
        const at = slipAt(i, t, ticks)
        if (!at) return null
        return <Slip key={id} id={id} x={at.x} y={at.y} s={at.s} o={at.o} />
      })}
      {/* Home: the loop closes, one settle of light at Report. */}
      {t >= HOME - 100 && <Glow x={RING_STAGE.x} y={RING_STAGE.y - 120} r={180} color={LAMP.amber} k={0.6 * Math.sin(Math.PI * phase(t, HOME - 100, 900, 'linear'))} />}
      <Words x={RING_STAGE.x} y={716} text={W.closed} size={PT.title} weight={900} tone="bright" anchor="middle" o={closed} />
    </g>
  )
}

export const part: Part = {
  id: 'closes',
  len: LEN,
  keys: KEYS,
  figureAt: FIGURE_AT,
  ring: { large: true, at: T.ring.at, dur: T.ring.dur, years: false, react: { pops: POPS } },
  Scene,
}
