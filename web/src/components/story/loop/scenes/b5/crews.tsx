// Beat 5, step 2: "Crews, placed first" (8 s). The chief's decisions go out as crews, each to its pool, while the phones
// there are still dark, in the product's own words and hours (summit.tonight.decisions). Then the camera goes in on BCC's
// pool and lands in beat 1's own close shot on the woman: the dead lamp over her catches and warms, the warmest light in the
// frame; her face acts as it eases (she looks up at the light, lets her breath go, smiles), and the patrol walks in beside
// her. Then beat 1's own pull back to its hold: the bins emptied, Gate 2 open and the cars rolling on, three ticks where the
// three cards hung; their lights rise to the loop. Timeline: docs/loop2/lanes/S1.md.
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../../../shared/types'
import type { SceneArgs } from '../../engine/types'
import { LIGHT, Label, LAMP, PHONE, REPORT_LIGHT } from '../../art'
import {
  BinBag, Citizen, CrewCart, EMPTY_BIN, Electrician, Ladder, Patrol, RELIGHT, SanitationCrew, TrafficPolice, Volunteer, emptyBin, handAt,
  inPool, openGate, relight, roadWomanAtEase, walkBeside, type PersonProps,
} from '../../cast'
import { Camera, Glow, Layer, lensAt, phase, type Shot } from '../../kit'
import { CITY_ANCHORS, CITY_SHOTS, CitySet } from '../../sets'

/** The crews at Gate 2 and the bins stand under the gate's lanterns. */
const GATE_LIGHT = { k: 0.72, side: 1, color: LAMP.warm, rim: 0.8 }
import { Bcc } from '../b1/bcc'
import { CARD, CHEAT, FRAME, SPOT, sAt } from '../b1/staging'
import { FIGURE_AT as F1, Forecast, LEN as STEP1, MAP } from './forecast'

export const LEN = 8000
export const FIGURE_AT = 6500
export const KEYS = [1600, 4200, 6500]

/** On the city: hold, then in on BCC's pool (the dissolve to the set runs 2,900 to 3,300). */
const CITY_SHOTS_2: Shot[] = [
  { at: 0, ...MAP },
  { at: 2200, ...MAP },
  { at: 3300, x: CITY_SHOTS.bcc.x, y: CITY_SHOTS.bcc.y, zoom: CITY_SHOTS.bcc.zoom * 1.6, ease: 'in' },
]
/** At BCC: beat 1's close on the woman, walking with the patrol under the lamp as it is relit (the frame keeps pace with
 * them), held while she eases, then beat 1's pull back to its hold. */
const BCC_SHOTS_2: Shot[] = [
  { at: 2900, ...FRAME.close, zoom: FRAME.close.zoom * 1.08 },
  { at: 3500, ...FRAME.close, x: FRAME.close.x + 30, ease: 'out' },
  { at: 4700, ...FRAME.close, x: FRAME.close.x + 90 },
  { at: 5700, ...FRAME.hold, ease: 'inOut' },
]

// ---- The crews' acts (CAST-P), each placed on the step's own clock ------------------------------------------------------

/** The close shot's people (the woman, the patrol, the electrician) at beat 1's cheat. */
const S_CLOSE = sAt(SPOT.woman) * CHEAT
/** She and the patrol walk the parking road together from the moment we arrive; she passes under the lamp as it comes on. */
const WALK = { at: 2900, x0: SPOT.woman.x + 10, ease: 900 }
/** The lamp comes on at 3,300: relight is picked up near its top (the climb happened before we arrived). */
const LAMP_ON = 3300
const RL_SHIFT = RELIGHT.on - LAMP_ON
/** The electrician faces left on the ladder, its foot to the right of the lamp, so she walks in front of it. Where his hand
 * reaches the lantern (from relight's own pose at the reach), and how far up the ladder that puts him. */
const LANTERN = { x: SPOT.lampHead.x, y: SPOT.lampHead.y + 30 }
const FOOT_Y = SPOT.ladder.y
const SLOPE = Math.tan((RELIGHT.ladder.lean * Math.PI) / 180)
const REACH = handAt({ x: 0, y: 0, s: S_CLOSE, pose: relight(RELIGHT.on - 550).pose, flip: true })
const UP = (FOOT_Y + REACH.y - LANTERN.y) / S_CLOSE
const FOOT_X = LANTERN.x - REACH.x + (-16 + UP * SLOPE) * S_CLOSE
/** Sanitation empties the near bin from 3,000 (its bin at the set's bins, its cart behind him). */
const BIN = { at: 3000, s: sAt(SPOT.bins), x0: SPOT.bins.x + 12 - EMPTY_BIN.bin * sAt(SPOT.bins), y: SPOT.bins.y }
/** Traffic opens Gate 2 from 3,900: the cars flow as he sweeps them on. */
const GATE_AT = 3900
/** The ticks and their lights, once the bin, the gate and the lamp are done. */
const TICK_AT = 6000
/** Each tick a little off its card's place where SETS's lanterns and the ladder stand (world units at the hold). */
const TICK_OFF = { garbage: { dx: 0, dy: -50 }, traffic: { dx: 0, dy: 0 }, dark: { dx: -42, dy: 0 } }

const CREW: Partial<Record<AgentId, (p: PersonProps) => ReactElement | null>> = {
  event_ops: Volunteer, sanitation: SanitationCrew, traffic: TrafficPolice, women_safety: Patrol,
}

function Tick({ k, color }: { k: number; color: string }) {
  if (k <= 0) return null
  return (
    <g transform={`scale(${0.6 + 0.4 * k})`} opacity={Math.min(1, k * 2)}>
      <circle r={30} fill={color} />
      <path d="M-13 1 L-4 10 L14 -10" fill="none" stroke="#17112A" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

/** Where each decision's words sit: under its place, or above it when another decision's place is within reach. */
function labelSpots(ds: { place_id: string }[]) {
  return ds.map((d, i) => {
    const p = CITY_ANCHORS[d.place_id] ?? CITY_ANCHORS.bcc
    const near = ds.findIndex((e, j) => j < i && Math.hypot((CITY_ANCHORS[e.place_id]?.x ?? 0) - p.x, (CITY_ANCHORS[e.place_id]?.y ?? 0) - p.y) < 60)
    return { p, below: near < 0 }
  })
}

export function CrewsFirst(a: SceneArgs) {
  const u = a.t - STEP1
  const tn = a.summit.tonight
  const dis = phase(u, 2900, 400, 'inOut')
  const cityZ = lensAt(u, CITY_SHOTS_2, a.view).zoom
  const bccZ = lensAt(u, BCC_SHOTS_2, a.view).zoom
  const rl = relight(u + RL_SHIFT, a.life)
  const lamp = rl.lamp
  const up = (-rl.y / Math.max(1, -relight(RELIGHT.on).y)) * UP
  const wt = u - WALK.at
  const her = roadWomanAtEase(wt, WALK.ease, a.life)
  // As the lamp comes on over her she looks up into it, then on to the patrol (roadWomanAtEase's glance and smile).
  const look = phase(u, LAMP_ON + 80, 260, 'out') * (1 - phase(u, LAMP_ON + 650, 300, 'inOut'))
  const woman = { ...her.pose, eyesY: (her.pose.eyesY ?? 0) - 0.9 * look, tilt: (her.pose.tilt ?? 0) - 8 * look, brow: (her.pose.brow ?? 0) - 0.5 * look, mouth: (her.pose.mouth ?? 0) + 0.3 * look }
  const pat = walkBeside(wt, WALK.ease, a.life)
  const wx = WALK.x0 + her.x * S_CLOSE
  const bin = emptyBin(u - BIN.at, a.life)
  const gate = openGate(u - GATE_AT, a.life)
  const ticks = (i: number) => phase(u, TICK_AT + i * 150, 320, 'snap')
  // In the relit lamp's pool a figure rises from the dark road's 0.42 to CAST-P's 0.75, its rim from the lamp; it fades
  // as she walks on out of the pool.
  const inLamp = (x: number) => {
    const near = 1 - Math.max(0, Math.min(1, (Math.abs(x - LANTERN.x) - 70) / 260))
    return lamp > 0.05 && near > 0 ? inPool({ side: LANTERN.x >= x ? 1 : -1, color: LAMP.warm }, 0.42 + 0.33 * lamp * near) : { k: 0.42, side: -1, rim: 0.6 }
  }
  const gateLight = inPool({ side: 1, color: LAMP.warm }, 0.72)

  const spots = labelSpots(tn.decisions)
  const words = 1 - phase(u, 2100, 300, 'in')
  return (
    <g>
      {dis < 1 && (
        <g opacity={1 - dis}>
          <Camera t={u} view={a.view} shots={CITY_SHOTS_2} life={a.life}>
            <CitySet time="night" view={a.view} uid="s1-b5" />
            <Forecast a={a} t={F1} fade={phase(u, 0, 300)} />
            {tn.decisions.map((d, i) => {
              const { p, below } = spots[i]
              const go = phase(u, 200 + i * 220, 900, 'snap')
              const Piece = CREW[d.agent] ?? Volunteer
              const x = MAP.x + (p.x - MAP.x) * go, y = 80 + (p.y - 4 - 80) * go - Math.sin(Math.PI * go) * 90
              const ly = below ? p.y + 46 / cityZ : p.y - 66 / cityZ
              return (
                <g key={d.place_id + i}>
                  <Piece x={x} y={y} s={0.3 / cityZ} />
                  <g transform={`translate(${p.x} ${ly}) scale(${1 / cityZ})`}>
                    <Label x={0} y={0} text={`${d.from} ${d.what}`} size={30} anchor="middle" long o={phase(u, 900 + i * 220, 300) * words} />
                  </g>
                </g>
              )
            })}
          </Camera>
        </g>
      )}
      {dis > 0 && (
        <g opacity={dis}>
          <Camera t={u} view={a.view} shots={BCC_SHOTS_2} life={a.life} drift={u >= FIGURE_AT ? 3 : 0}>
            <Bcc night={1} lamp={lamp} heap={bin.binFull} roll={140 * gate.flow} rollCars={680 * gate.flow}
              calm={gate.gate} life={a.life} view={a.view} uid="s1-b5b"
              glow={
                <Layer depth={0.5}>
                  <circle cx={LANTERN.x} cy={LANTERN.y - 10} r={24} fill={LAMP.core} opacity={lamp} />
                  {(['garbage', 'traffic', 'dark'] as const).map((id, i) => {
                    const rise = phase(u, TICK_AT + 500 + i * 90, 700, 'in')
                    return rise > 0 && rise < 1 && <circle key={id} cx={CARD[id].x + TICK_OFF[id].dx} cy={CARD[id].y + TICK_OFF[id].dy + (60 - 520 * rise) / bccZ} r={12 / bccZ} fill={REPORT_LIGHT[id]} opacity={1 - rise * rise} />
                  })}
                </Layer>
              }
              add={
                <g>
                  {/* The relit lamp: the warmest light in the frame, on her and on the road. */}
                  <Glow x={LANTERN.x} y={LANTERN.y} r={230} color={LAMP.amber} k={0.85 * lamp} />
                  <Glow x={LANTERN.x} y={LANTERN.y} r={120} color={LAMP.glass} k={lamp} />
                  <Glow x={LANTERN.x - 20} y={SPOT.woman.y - 50} r={300} color={LAMP.warm} k={0.9 * lamp} />
                  {/* Streetlights: on the ladder at the lantern, facing left; the lamp comes on under his hand. */}
                  <g transform={`translate(${FOOT_X} ${FOOT_Y}) scale(-1 1)`}>
                    <Ladder x={0} y={0} s={S_CLOSE} h={RELIGHT.ladder.h} lean={RELIGHT.ladder.lean} />
                  </g>
                  <Electrician x={FOOT_X - (-16 + up * SLOPE) * S_CLOSE} y={FOOT_Y - up * S_CLOSE} s={S_CLOSE} flip ladder={0} lift={up} pose={rl.pose} light={inLamp(LANTERN.x)} />
                  {/* Women's safety walks beside her, a little behind in depth, on her stride. */}
                  <Patrol x={wx + 34} y={SPOT.woman.y - 9} s={S_CLOSE * 0.98} torch={0.5} pose={pat.pose} light={inLamp(wx + 34)} />
                  <Citizen who="road" x={wx} y={SPOT.woman.y} s={S_CLOSE} pose={woman} light={inLamp(wx)} />
                  {/* Sanitation empties the bin; the bag flies over his shoulder into the cart behind him. */}
                  <SanitationCrew x={BIN.x0 + bin.x * BIN.s} y={BIN.y} s={BIN.s} broom={false} bag={bin.bag?.held ? 1 : 0} pose={bin.pose} light={gateLight} />
                  {bin.bag && !bin.bag.held && <BinBag x={BIN.x0 + bin.bag.x * BIN.s} y={BIN.y + bin.bag.y * BIN.s} s={BIN.s} r={bin.bag.r} o={bin.bag.o} />}
                  <CrewCart x={BIN.x0 + EMPTY_BIN.cart * BIN.s} y={BIN.y} s={BIN.s} load={bin.cartLoad} />
                  {/* Traffic opens Gate 2 and sweeps the cars on. */}
                  <TrafficPolice x={SPOT.police.x} y={SPOT.police.y} s={sAt(SPOT.police)} pose={gate.pose} light={gateLight} />
                  {(['garbage', 'traffic', 'dark'] as const).map((id, i) => {
                    const col = REPORT_LIGHT[id]
                    const rise = phase(u, TICK_AT + 500 + i * 90, 700, 'in')
                    return (
                      <g key={id}>
                        <g transform={`translate(${CARD[id].x + TICK_OFF[id].dx} ${CARD[id].y + TICK_OFF[id].dy + 60 / bccZ}) scale(${(CARD[id].s * 1.2) / bccZ})`}>
                          <Tick k={ticks(i)} color={col} />
                        </g>
                        {/* Its light leaves the tick and rises out of the frame, to the loop. */}
                        {rise > 0 && rise < 1 && (
                          <g opacity={1 - rise * rise}>
                            <Glow x={CARD[id].x + TICK_OFF[id].dx} y={CARD[id].y + TICK_OFF[id].dy + (60 - 520 * rise) / bccZ} r={50 / bccZ} color={col} k={1} />
                            <circle cx={CARD[id].x + TICK_OFF[id].dx} cy={CARD[id].y + TICK_OFF[id].dy + (60 - 520 * rise) / bccZ} r={7 / bccZ} fill={PHONE.screen} />
                          </g>
                        )}
                      </g>
                    )
                  })}
                </g>
              } />
          </Camera>
        </g>
      )}
      {u >= 1400 && u < 2900 && (
        <Label x={64} y={214} text={a.say('crews')} size={46} o={phase(u, 1400, 400, 'out') * (1 - phase(u, 2600, 300))} />
      )}
      {/* On the dark road's foot, clear of the lamps and the crews. */}
      <Label x={64} y={874} text={a.say('fixed')} size={46} long o={phase(u, TICK_AT + 400, 500, 'out')} />
      <Label x={1560} y={874} text={a.say('label')} size={30} anchor="end" long o={0.85} />
    </g>
  )
}
