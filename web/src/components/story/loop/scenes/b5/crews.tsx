// Beat 5, step 2: "Crews, placed first" (8 s). The chief's decisions go out as crews, each to its pool, while the phones
// there are still dark, in the product's own words and hours (summit.tonight.decisions). Then the camera goes in on BCC's
// pool and lands in beat 1's own close shot on the woman: the dead lamp over her catches and warms, the warmest light in the
// frame; her face acts as it eases (she looks up at the light, lets her breath go, smiles), and the patrol walks in beside
// her. Then beat 1's own pull back to its hold, where the fixes are the evidence (no badges): the lamp lit, the bin emptied
// into the cart, Gate 2 open and the cars rolling on; each fixed thing sends a spark of its report's light home to the
// loop's History stop. Timeline: docs/loop2/lanes/S1.md.
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../../../shared/types'
import type { SceneArgs } from '../../engine/types'
import { CHIEF, Label, LAMP, NIGHT } from '../../art'
import {
  BinBag, Chief, Citizen, chiefPlace, CrewCart, EMPTY_BIN, Electrician, Ladder, Patrol, RELIGHT, SanitationCrew, TrafficPolice, Volunteer, emptyBin, handAt,
  inPool, openGate, relight, roadWomanAtEase, walkBeside, type PersonProps,
} from '../../cast'
import { Camera, Glow, Layer, lensAt, phase, type Shot } from '../../kit'
import { CITY_ANCHORS } from '../../sets'

/** The crews at Gate 2 and the bins stand under the gate's lamps. */
const GATE_LIGHT = { k: 0.72, side: 1, color: LAMP.warm, rim: 0.8 }
import { Bcc } from '../b1/bcc'
import { CHEAT, DEPTH, FRAME, SPOT, onFrame, sAt } from '../b1/staging'
import { railEdgeOnStage } from '../../engine/stage'
import { REPORT_LIGHT } from '../../art'
import { BccNights, CityNight, END_SHOT, Forecast, LEN as STEP1, MAP, Ours } from './forecast'
import { HomeSparks, type Fixed } from './home'

export const LEN = 9000
export const FIGURE_AT = 6500
export const KEYS = [1600, 4200, 6500]

/** The placing (S1 list 4): the chief sets one crew at a time, PLACE_GAP apart from PLACE_AT; each is in the air for FLY. */
// S1 list 7: the first crew comes slow, the next three quicker (the patrol last, so the push follows it)
// list 9: he sends them on a rhythm (one, a pause, two, one); each walks out of his light to its glow, an eased stop
const PLACE_T = [450, 1250, 1400, 2050]
const FLY_T = [1000, 900, 900, 850]
/** The match-cut: the city pushes in through the parking road's pool from PUSH until its patrol token is the patrol. */
const PUSH = 3050
const CUT = 3700
/** On the city: hold while the chief places the crews, then in through the parking road's pool (built in the scene, so the
 * token lands on the street's patrol at the cut). */
const cityShots = (end: { x: number; y: number; zoom: number }): Shot[] => [
  { at: 0, ...END_SHOT },
  { at: 200, ...END_SHOT },
  { at: 700, ...MAP, ease: 'inOut' },
  { at: PUSH, ...MAP },
  { at: CUT, ...end, ease: 'inOut' },
]
/** At BCC: beat 1's close on the woman walking with the patrol (they cross the frame; the street passes slower behind
 * them) while the lamp over her is relit, then beat 1's pull back to its hold. */
const BCC_SHOTS_2: Shot[] = [
  // list 6: the camera holds still, so she and the patrol cross the frame (they walked on the spot under a moving camera)
  { at: CUT, ...FRAME.close, x: FRAME.close.x - 40, zoom: FRAME.close.zoom * 1.04 },
  { at: 5000, ...FRAME.close, x: FRAME.close.x - 40, zoom: FRAME.close.zoom * 1.04 },
  { at: 5800, ...FRAME.hold, ease: 'inOut' },
]

// ---- The crews' acts (CAST-P), each placed on the step's own clock ------------------------------------------------------

/** The close shot's people (the woman, the patrol, the electrician) at beat 1's cheat. */
const S_CLOSE = sAt(SPOT.woman) * CHEAT
/** She and the patrol walk the parking road together from the moment we arrive; she passes under the lamp as it comes on. */
const WALK = { at: 3300, x0: SPOT.woman.x - 120, ease: 2200 }
/** The lamp comes on at 3,300: relight is picked up near its top (the climb happened before we arrived). */
const LAMP_ON = 4250
const RL_SHIFT = RELIGHT.on - LAMP_ON
/** The electrician faces left on the ladder, its foot to the right of the lamp, so she walks in front of it. Where his hand
 * reaches the lamp (from relight's own pose at the reach), and how far up the ladder that puts him. */
const LAMP_TOP = { x: SPOT.lampHead.x, y: SPOT.lampHead.y + 30 }
const FOOT_Y = SPOT.ladder.y
const SLOPE = Math.tan((RELIGHT.ladder.lean * Math.PI) / 180)
const REACH = handAt({ x: 0, y: 0, s: S_CLOSE, pose: relight(RELIGHT.on - 550).pose, flip: true })
const UP = (FOOT_Y + REACH.y - LAMP_TOP.y) / S_CLOSE
const FOOT_X = LAMP_TOP.x - REACH.x + (-16 + UP * SLOPE) * S_CLOSE
/** Sanitation empties the near bin from 3,000 (its bin at the set's bins, its cart behind him). */
const BIN = { at: 3900, s: sAt(SPOT.bins), x0: SPOT.bins.x + 12 - EMPTY_BIN.bin * sAt(SPOT.bins), y: SPOT.bins.y }
/** Traffic opens Gate 2 from 3,900: the cars flow as he sweeps them on. */
const GATE_AT = 4500
/** What gets fixed becomes history: each fix closes with a tick where it happened (the lamp as it lights; the bin and the
 * gate as the camera reaches the hold), then from HOME_AT its light rises out of BCC and goes home round the loop (./home). */
const HOME_AT = 5450
const FIXED: Fixed[] = [
  { id: 'dark', x: LAMP_TOP.x, y: LAMP_TOP.y - 10, tick: LAMP_ON, go: LAMP_ON + 200 },
  { id: 'garbage', x: BIN.x0 + EMPTY_BIN.bin * BIN.s, y: BIN.y - 60, tick: HOME_AT, go: LAMP_ON + 700 },
  { id: 'traffic', x: SPOT.gate.x, y: SPOT.gate.y - 80, tick: HOME_AT, go: LAMP_ON + 1200 },
]

const CREW: Partial<Record<AgentId, (p: PersonProps) => ReactElement | null>> = {
  event_ops: Volunteer, sanitation: SanitationCrew, traffic: TrafficPolice, women_safety: Patrol,
}
/** A crew's word or two beside it once it has landed (the product's own words show large first). */
const SHORT: Partial<Record<AgentId, string>> = { event_ops: 'Volunteers', sanitation: 'Sweep', traffic: 'Marshals', women_safety: 'Patrol' }
/** The chief on the map: at the near right, his mint lamp-head the light that places the crews (frame units). */
const CHIEF_AT = { x: 1515, y: 860, s: 0.6 }
/** Where each crew stands at its place (frame offsets, so BCC's two crews stand apart) and which side its tag sits. */
const STAND: Record<string, { dx: number; dy: number; side: 1 | -1 }> = {
  bcc: { dx: -34, dy: -2, side: -1 }, 'bcc-parking-road': { dx: 30, dy: 16, side: 1 },
  'rajwada-stalls': { dx: 0, dy: 0, side: -1 }, 'rajendra-nagar': { dx: 0, dy: 0, side: 1 },
}
const bump = (u: number, a: number, d: number) => { const p = (u - a) / d; return p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p) }

export function CrewsFirst(a: SceneArgs) {
  const u = a.t - STEP1
  const tn = a.summit.tonight
  // the dissolve is slow and centred on the moment the token stands where the patrol stands (list 5: a held middle)
  // list 6: a clean match cut on the patrol's pose (no dissolve): the token ends the push in her stride, where she stands
  const dis = u >= CUT ? 1 : 0
  const rl = relight(u + RL_SHIFT, a.life)
  const lamp = rl.lamp
  const up = (-rl.y / Math.max(1, -relight(RELIGHT.on).y)) * UP
  const wt = u - WALK.at
  const her = roadWomanAtEase(wt, WALK.ease, a.life)
  // As the lamp comes on over her she looks up into it, then on to the patrol (roadWomanAtEase's glance and smile).
  const look = phase(u, LAMP_ON + 80, 260, 'out') * (1 - phase(u, LAMP_ON + 650, 300, 'inOut'))
  const toPat = phase(u, LAMP_ON + 420, 320, 'out')
  const woman = { ...her.pose, eyesY: (her.pose.eyesY ?? 0) - 0.9 * look, tilt: (her.pose.tilt ?? 0) - 8 * look, brow: (her.pose.brow ?? 0) - 0.5 * look, mouth: (her.pose.mouth ?? 0) + 0.3 * look + 0.3 * toPat,
    turn: (her.pose.turn ?? 0) * (1 - toPat) + 0.6 * toPat, eyes: (her.pose.eyes ?? 0) * (1 - toPat) + 0.9 * toPat }
  const pat = walkBeside(wt, WALK.ease, a.life)
  const wx = WALK.x0 + her.x * S_CLOSE
  const bin = emptyBin(u - BIN.at, a.life)
  const gate = openGate(u - GATE_AT, a.life)
  // In the relit lamp's pool a figure rises from the dark road's 0.42 to CAST-P's 0.75, its rim from the lamp; it fades
  // as she walks on out of the pool.
  const inLamp = (x: number) => {
    const near = 1 - Math.max(0, Math.min(1, (Math.abs(x - LAMP_TOP.x) - 70) / 260))
    return lamp > 0.05 && near > 0 ? inPool({ side: LAMP_TOP.x >= x ? 1 : -1, color: LAMP.warm }, 0.42 + 0.33 * lamp * near) : { k: 0.42, side: -1, rim: 0.6 }
  }
  const gateLight = inPool({ side: 1, color: LAMP.warm }, 0.72)

  // BCC's venue first, the other places, then the parking road's patrol last (the push follows it into the street)
  const rank = (id: string) => (id === 'bcc' ? 0 : id.startsWith('bcc') ? 2 : 1)
  const placed = tn.decisions.map((d, i) => ({ d, i })).sort((x, y) => rank(x.d.place_id) - rank(y.d.place_id) || x.i - y.i).map((e, j) => ({ ...e, j }))
  // The match-cut: where the patrol stands on the street at the cut, so the city camera ends with its token there.
  const bccLens = lensAt(CUT, BCC_SHOTS_2, a.view)
  const pw = WALK.x0 + walkBeside(CUT - WALK.at, WALK.ease, a.life).x * S_CLOSE + 34
  const patrol = onFrame(bccLens, DEPTH.near, pw, SPOT.woman.y - 9)
  const road = CITY_ANCHORS['bcc-parking-road'] ?? CITY_ANCHORS.bcc
  const Z = MAP.zoom * 2.6
  const st = STAND['bcc-parking-road']
  const shots = cityShots({ x: road.x + st.dx / MAP.zoom - (patrol.x - 800) / Z, y: road.y + st.dy / MAP.zoom - (patrol.y - 450) / Z, zoom: Z })
  const lens = lensAt(u, shots, a.view)
  const grow = lens.zoom / MAP.zoom
  const push = phase(u, PUSH, CUT - PUSH, 'inOut')
  const others = 1 - phase(u, PUSH, 300, 'inOut')
  // CAST-T's chiefPlace: for the crew going now, his hand rises palm down and presses it onto its place as he dips
  const endOf = (id: string) => {
    const pl = CITY_ANCHORS[id] ?? CITY_ANCHORS.bcc, sd = STAND[id] ?? { dx: 0, dy: 0 }
    const at = onFrame(lens, 0.5, pl.x, pl.y)
    return { x: at.x + sd.dx * grow, y: at.y + sd.dy * grow }
  }
  const now = [...placed].reverse().find(({ j }) => u >= PLACE_T[j] - 250)
  const act = now ? chiefPlace(u, PLACE_T[now.j] - 250, CHIEF_AT, endOf(now.d.place_id)) : null
  const firstReport = a.summit.reports.find((r) => r.id === 'garbage')
  const gest = act ? Math.max(0, Math.min(1, ((act.pose.armF ?? 12) - 12) / 78)) : 0
  const hand = { x: CHIEF_AT.x + 60 * CHIEF_AT.s, y: CHIEF_AT.y - (150 + 70 * gest) * CHIEF_AT.s }
  return (
    <g>
      {dis < 1 && (
        <g opacity={1 - dis}>
          <Camera t={u} view={a.view} shots={shots} life={a.life}>
            <CityNight />
            <Forecast a={a} t={STEP1} zoom={MAP.zoom} fade={phase(u, 0, 300)} />
          </Camera>
          {/* The chief places the crews, one at a time (S1 list 4): his mint light carries each from his raised hand on an
              arc to its pool, where it lands with a small hop; its words show large once, then a word or two by it. */}
          <g opacity={1 - phase(u, 250, 400, 'inOut')}><BccNights a={a} t={STEP1} lens={lens} /></g>
          {/* B15: our report's card from 5.1 steps away with the bar as the crews go out */}
          <Ours a={a} t={STEP1} lens={lensAt(0, shots, a.view)} o={1 - phase(u, 250, 300, 'inOut')} />
          <g opacity={others}>
            <Chief x={CHIEF_AT.x} y={CHIEF_AT.y} s={CHIEF_AT.s} pose={u < PLACE_T[3] + 600 ? { armF: 30, armB: 120, look: -0.8, glow: 0.95 } : act ? act.pose : { look: -0.5, glow: 0.65 }} />
            <Glow x={hand.x} y={hand.y} r={70} color={CHIEF} k={0.6 * gest} />
          </g>
          {placed.map(({ d, j }) => {
            const T = PLACE_T[j], FLY = FLY_T[j]
            if (u < T) return null
            const pl = CITY_ANCHORS[d.place_id] ?? CITY_ANCHORS.bcc
            const sd = STAND[d.place_id] ?? { dx: 0, dy: 0, side: 1 as const }
            const at = onFrame(lens, 0.5, pl.x, pl.y)
            const lead = d.place_id === 'bcc-parking-road'
            const s0 = d.place_id === 'bcc' || lead ? 1.25 : 1.05
            // list 7: no giant token on the roof: the patrol keeps its size and steps out as the camera goes into BCC's glow
            const s = s0 * Math.min(grow, 1.5)
            const end = { x: at.x + sd.dx * grow, y: at.y + sd.dy * grow }
            // list 9: every figure stands below the header rule (its head under 135 units), never across it
            end.y += Math.max(0, 135 + 155 * s - end.y) * (lead ? 1 - push : 1)
            // list 10: out of his lamp along a path drawn as it goes, a light first; the crew is set down at its glow
            const q = phase(u, T, FLY * 0.7, 'inOut')
            const lt = { x: CHIEF_AT.x - 52 * CHIEF_AT.s, y: CHIEF_AT.y - 272 * CHIEF_AT.s }
            const tip = { x: end.x, y: end.y - 60 * s }
            const ctl = { x: (lt.x + tip.x) / 2, y: Math.min(lt.y, tip.y) - 130 }
            const bez = (k: number) => { const m = 1 - k; return { x: m * m * lt.x + 2 * m * k * ctl.x + k * k * tip.x, y: m * m * lt.y + 2 * m * k * ctl.y + k * k * tip.y } }
            let route = ''
            for (let i = 0; i <= 20; i++) { const b = bez((i / 20) * q); route += `${i ? 'L' : 'M'}${b.x.toFixed(1)} ${b.y.toFixed(1)}` }
            const dot = bez(q)
            const set = phase(u, T + FLY * 0.55, FLY * 0.45, 'out')
            const x = end.x
            const y = end.y - 36 * (1 - set)
            void bump; void hand
            const o0 = lead ? 1 - phase(u, PUSH + 250, 350, 'inOut') : others
            const o = o0 * set
            const Piece = CREW[d.agent] ?? Volunteer
            const landed = phase(u, T + FLY, 200, 'out')
            const routeK = (1 - phase(u, PUSH - 300, 300, 'inOut')) * (0.55 - 0.3 * landed)
            const nextAt = (PLACE_T[j + 1] ?? PUSH) - 80
            // B15 round 2: the patrol's tag is gone (it showed 0.2 s at rate 1.3, under the push: never read)
            const tag = lead ? 0 : landed * (1 - phase(u, nextAt, 200, 'in'))
            return (
              <g key={d.place_id + j}>
                {routeK > 0 && <path d={route} fill="none" stroke={CHIEF} strokeWidth={4} strokeLinecap="round" opacity={routeK} />}
                {q > 0 && q < 1 && <g><Glow x={dot.x} y={dot.y} r={60} color={CHIEF} k={0.9} /><circle cx={dot.x} cy={dot.y} r={8} fill="#F2FFF8" /></g>}
                <Glow x={end.x} y={end.y - 40 * s} r={110 * Math.max(0.5, s)} color={CHIEF} k={(0.5 * (1 - landed) + 0.2) * phase(u, T + FLY * 0.45, FLY * 0.4, 'out') * o0 * (lead ? 1 - push : 1)} />
                <g opacity={o}><Piece x={x} y={y} s={s} pose={lead && push > 0 ? walkBeside(u - WALK.at, WALK.ease, a.life).pose : undefined}
                  light={{ k: 0.8 - (lead ? 0.38 * push : 0), side: 1, color: CHIEF, rim: 0.9 - (lead ? 0.3 * push : 0) }} /></g>
                {/* one crew per beat: its time and a word, at its place */}
                <Label x={end.x + sd.side * 30} y={end.y + 46} text={`${d.from} ${SHORT[d.agent] ?? ''}`} size={36} anchor={sd.side > 0 ? 'start' : 'end'} o={tag} />

              </g>
            )
          })}
        </g>
      )}
      {dis > 0 && (
        <g opacity={dis}>
          <Camera t={u} view={a.view} shots={BCC_SHOTS_2} life={a.life} drift={u >= FIGURE_AT ? 3 : 0}>
            <Bcc night={1} lamp={lamp} heap={bin.binFull} roll={110 + 140 * gate.flow} rollCars={680 * gate.flow}
              calm={gate.gate} life={a.life} view={a.view} uid="s1-b5b"
              glow={
                <Layer depth={0.5}>
                  <circle cx={LAMP_TOP.x} cy={LAMP_TOP.y - 10} r={14} fill={LAMP.core} opacity={0.7 * lamp} />
                </Layer>
              }
              add={
                <g>
                  {/* The relit lamp: the warmest light in the frame, on her and on the road. */}
                  <Glow x={LAMP_TOP.x} y={LAMP_TOP.y} r={150} color={LAMP.amber} k={0.42 * lamp} />
                  <Glow x={LAMP_TOP.x} y={LAMP_TOP.y} r={60} color={LAMP.glass} k={0.3 * lamp} />
                  <Glow x={LAMP_TOP.x - 20} y={SPOT.woman.y - 50} r={220} color={LAMP.warm} k={0.45 * lamp} />
                  {/* Streetlights: on the ladder at the lamp, facing left; the lamp comes on under his hand. */}
                  <g transform={`translate(${FOOT_X} ${FOOT_Y}) scale(-1 1)`}>
                    <Ladder x={0} y={0} s={S_CLOSE} h={RELIGHT.ladder.h} lean={RELIGHT.ladder.lean} />
                  </g>
                  <Electrician x={FOOT_X - (-16 + up * SLOPE) * S_CLOSE} y={FOOT_Y - up * S_CLOSE} s={S_CLOSE} flip ladder={0} lift={up} pose={rl.pose} light={inLamp(LAMP_TOP.x)} />
                  {/* Women's safety walks beside her, a little behind in depth, on her stride. */}
                  <Patrol x={wx + 34} y={SPOT.woman.y - 9} s={S_CLOSE * 0.98} torch={0.5} pose={pat.pose} light={inLamp(wx + 34)} />
                  <Citizen who="road" x={wx} y={SPOT.woman.y} s={S_CLOSE} pose={woman} light={inLamp(wx)} />
                  {/* Sanitation empties the bin; the bag flies over his shoulder into the cart behind him. */}
                  <SanitationCrew x={BIN.x0 + bin.x * BIN.s} y={BIN.y} s={BIN.s} broom={false} bag={bin.bag?.held ? 1 : 0} pose={bin.pose} light={gateLight} />
                  {bin.bag && !bin.bag.held && <BinBag x={BIN.x0 + bin.bag.x * BIN.s} y={BIN.y + bin.bag.y * BIN.s} s={BIN.s} r={bin.bag.r} o={bin.bag.o} />}
                  <CrewCart x={BIN.x0 + EMPTY_BIN.cart * BIN.s} y={BIN.y} s={BIN.s} load={bin.cartLoad} />
                  {/* Traffic opens Gate 2 and sweeps the cars on. */}
                  <TrafficPolice x={SPOT.police.x} y={SPOT.police.y} s={sAt(SPOT.police)} pose={gate.pose} light={gateLight} />
                  {/* The hold ranked (board critic, 01:09): the relit lamp and the woman in its light lead; the other fixes, the
                      crowd and the hall step down into the night as the camera pulls back. */}
                  <defs>
                    <linearGradient id="s1-rank" x1={620} x2={1000} y1={0} y2={0} gradientUnits="userSpaceOnUse">
                      <stop offset={0} stopColor={NIGHT} stopOpacity={0} />
                      <stop offset={1} stopColor={NIGHT} stopOpacity={0.42} />
                    </linearGradient>
                  </defs>
                  <rect x={620} y={-300} width={1500} height={1400} fill="url(#s1-rank)" opacity={0} />
                </g>
              } />
          </Camera>
          {/* No badges: the fixes are the evidence. Each fixed thing sends its light home to the loop's History stop. */}
          <HomeSparks u={u} life={a.life} view={a.view} shots={BCC_SHOTS_2} fixed={FIXED} words={a.say('fixed')} past={tn.with.find((w) => w.place_id === 'bcc')?.in10 ?? 0} />
        </g>
      )}
      {/* list 9: "before" as the big thing: a clock at BCC, figure-sized, reading 18:00, the 19:10 report still ahead */}
      {(() => {
        const k = phase(u, PLACE_T[0], 400, 'out') * (1 - phase(u, PUSH - 350, 300, 'inOut'))
        if (k <= 0 || !firstReport) return null
        const B = endOf('bcc')
        const C = { x: Math.max(railEdgeOnStage() + 130, B.x - 330), y: Math.max(250, B.y + 30) }
        const R = 104
        const ang = ((7 + 10 / 60) / 12) * 2 * Math.PI
        const tx = Math.sin(ang), ty = -Math.cos(ang)
        // list 10: 18:00 against 19:10 as a gap on the rim: the head start drawn in his light from the hand round to the mark
        const gap = phase(u, PLACE_T[0] + 300, 700, 'inOut')
        const a1 = Math.PI + (ang - Math.PI) * gap, rr = R * 0.86
        const arcD = `M${C.x} ${C.y + rr} A${rr} ${rr} 0 0 1 ${(C.x + Math.sin(a1) * rr).toFixed(1)} ${(C.y - Math.cos(a1) * rr).toFixed(1)}`
        return (
          <g opacity={k}>
            <Glow x={C.x} y={C.y} r={R * 2} color={LAMP.warm} k={0.35} />
            <circle cx={C.x} cy={C.y} r={R} fill="#F4E6CC" stroke="#9C8668" strokeWidth={5} />
            {Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * 2 * Math.PI; return <path key={i} d={`M${C.x + Math.sin(t) * R * 0.82} ${C.y - Math.cos(t) * R * 0.82} L${C.x + Math.sin(t) * R * 0.92} ${C.y - Math.cos(t) * R * 0.92}`} stroke="#9C8668" strokeWidth={4} /> })}
            {gap > 0 && <path d={arcD} fill="none" stroke={CHIEF} strokeWidth={14} strokeLinecap="round" opacity={0.85} />}
            <path d={`M${C.x + tx * R * 0.66} ${C.y + ty * R * 0.66} L${C.x + tx * R * 1.06} ${C.y + ty * R * 1.06}`} stroke={REPORT_LIGHT.garbage} strokeWidth={10} strokeLinecap="round" />
            <circle cx={C.x + tx * R * 1.06} cy={C.y + ty * R * 1.06} r={9} fill={REPORT_LIGHT.garbage} />
            <path d={`M${C.x} ${C.y} V${C.y - R * 0.72} M${C.x} ${C.y} V${C.y + R * 0.5}`} stroke="#2A1A10" strokeWidth={7} strokeLinecap="round" />
            <circle cx={C.x} cy={C.y} r={7} fill="#2A1A10" />
            <Label x={C.x + tx * (R + 26) - 6} y={C.y + ty * (R + 26) + 18} text={firstReport.at} size={34} anchor="end" />
            <Label x={C.x + R + 22} y={C.y + 16} text={placed[0]?.d.from ?? ''} size={48} anchor="start" />
          </g>
        )
      })()}
      {/* list 7: one push into BCC's warm glow and out of it on the street (no hard cut on a mismatched frame) */}
      {(() => {
        const k = u < CUT ? phase(u, CUT - 800, 450, 'inOut') : 1 - phase(u, CUT, 600, 'out')
        return k > 0 ? <g><Glow x={800} y={450} r={1100} color={LAMP.warm} k={k} /><Glow x={800} y={450} r={700} color={LAMP.core} k={0.8 * k} /></g> : null
      })()}
      {/* On the dark road's foot, clear of the lamps and the crews. */}
      {/* list 10: no gate title (the header says it); the label on the empty road at the foot, off the cars */}
      {u < CUT
        ? <Label x={1320} y={830} text={a.say('label')} size={30} anchor="end" long o={0.85} />
        : <Label x={railEdgeOnStage() + 30} y={874} text={a.say('label')} size={30} anchor="start" long o={0.85} />}
    </g>
  )
}
