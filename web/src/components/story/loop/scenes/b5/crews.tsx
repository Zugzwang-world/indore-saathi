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
import { Electrician, POSE, Patrol, SanitationCrew, TrafficPolice, Volunteer, type PersonProps } from '../../cast'
import { Camera, Glow, Lights, lensAt, phase, pose, track, warmUp, type Shot } from '../../kit'
import { CITY_ANCHORS, CITY_SHOTS, CitySet } from '../../sets'

/** The crews at Gate 2 and the bins stand under the gate's lanterns. */
const GATE_LIGHT = { k: 0.72, side: 1, color: LAMP.warm, rim: 0.8 }
import { Bcc } from '../b1/bcc'
import { CARD, CHEAT, FRAME, SPOT, sAt } from '../b1/staging'
import { FIGURE_AT as F1, Forecast, LEN as STEP1, MAP } from './forecast'

export const LEN = 8000
export const FIGURE_AT = 6000
export const KEYS = [1600, 4300, 5600]

/** On the city: hold, then in on BCC's pool (the dissolve to the set runs 2,900 to 3,300). */
const CITY_SHOTS_2: Shot[] = [
  { at: 0, ...MAP },
  { at: 2200, ...MAP },
  { at: 3300, x: CITY_SHOTS.bcc.x, y: CITY_SHOTS.bcc.y, zoom: CITY_SHOTS.bcc.zoom * 1.6, ease: 'in' },
]
/** At BCC: beat 1's close on the woman, held while she eases, then beat 1's pull back to its hold. */
const BCC_SHOTS_2: Shot[] = [
  { at: 2900, ...FRAME.close, zoom: FRAME.close.zoom * 1.08 },
  { at: 3500, ...FRAME.close, ease: 'out' },
  { at: 4500, ...FRAME.close },
  { at: 5600, ...FRAME.hold, ease: 'inOut' },
]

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
  const lamp = warmUp(u, 3300, 600, 5)
  const woman = pose(u, [
    [0, { ...POSE.phoneInDark, glow: 0.6 }],
    [3300, {}],
    [3500, { eyesY: -0.7, brow: -0.2, mouth: 0.2, tilt: -6, phone: 0.5, glow: 0.2 }, 'snap'],
    [3900, {}],
    [4200, { ...POSE.atEase, shrug: -0.2, phone: 0, glow: 0, tilt: 4, eyesY: 0 }, 'inOut'],
    [4500, { tilt: 0, shrug: 0 }, 'inOut'],
  ], { turn: 80, brow: 60, mouth: 80 })
  const ticks = (i: number) => phase(u, 5300 + i * 120, 320, 'snap')
  // In the relit lamp's pool a figure rises from the dark road's 0.4 to about 0.78 (CAST-P's 0.75), its rim from the lamp.
  const inLamp = (x: number) => ({ k: 0.4 + 0.38 * lamp, side: SPOT.lampHead.x >= x ? 1 : -1, color: LAMP.warm, rim: 0.5 + 0.45 * lamp })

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
            <Bcc night={1} lamp={lamp} heap={1 - phase(u, 4300, 600, 'inOut')} roll={140 * phase(u, 4500, 800, 'inOut')}
              rollCars={680 * phase(u, 4500, 1400, 'inOut')}
              calm={phase(u, 4500, 800)} life={a.life} view={a.view} uid="s1-b5b"
              woman={{ pose: woman, light: inLamp(SPOT.woman.x) }}
              add={
                <g>
                  {/* The relit lamp: the warmest light in the frame, on her and on the road. */}
                  <Glow x={SPOT.lampHead.x} y={SPOT.lampHead.y + 20} r={150} color={LAMP.glass} k={lamp} />
                  <Glow x={SPOT.woman.x + 20} y={SPOT.woman.y - 60} r={260} color={LAMP.warm} k={0.8 * lamp} />
                  <Electrician x={SPOT.ladder.x} y={SPOT.ladder.y} s={sAt(SPOT.ladder)} ladder={1 - phase(u, 4300, 400)} pose={u < 3700 ? POSE.reachUp : {}} light={inLamp(SPOT.ladder.x)} />
                  <Patrol x={SPOT.woman.x + track(u, [[3300, -170], [4300, 58, 'out']])} y={SPOT.woman.y} s={sAt(SPOT.woman) * CHEAT} torch={0.4} pose={u > 4300 ? { turn: -0.3 } : {}} light={inLamp(SPOT.woman.x + 58)} />
                  <SanitationCrew x={SPOT.bins.x - 30} y={SPOT.bins.y} s={sAt(SPOT.bins)} pose={u > 4300 && u < 4900 ? POSE.liftBin : {}} light={GATE_LIGHT} />
                  <TrafficPolice x={SPOT.police.x} y={SPOT.police.y} s={sAt(SPOT.police)} pose={u > 4400 ? POSE.wave : {}} light={GATE_LIGHT} />
                  {(['garbage', 'traffic', 'dark'] as const).map((id, i) => {
                    const col = REPORT_LIGHT[id]
                    const up = phase(u, 5700 + i * 90, 700, 'in')
                    return (
                      <g key={id}>
                        <g transform={`translate(${CARD[id].x} ${CARD[id].y + 60 / bccZ}) scale(${(CARD[id].s * 1.2) / bccZ})`}>
                          <Tick k={ticks(i)} color={col} />
                        </g>
                        {/* Its light leaves the tick and rises out of the frame, to the loop. */}
                        {up > 0 && up < 1 && (
                          <g opacity={1 - up * up}>
                            <Glow x={CARD[id].x} y={CARD[id].y + (60 - 520 * up) / bccZ} r={50 / bccZ} color={col} k={1} />
                            <circle cx={CARD[id].x} cy={CARD[id].y + (60 - 520 * up) / bccZ} r={7 / bccZ} fill={PHONE.screen} />
                          </g>
                        )}
                      </g>
                    )
                  })}
                  <Lights mode={LIGHT.bloom.world} blur={LIGHT.bloom.blur}>
                    <circle cx={SPOT.lampHead.x} cy={SPOT.lampHead.y + 16} r={16} fill={LAMP.core} opacity={lamp} />
                  </Lights>
                </g>
              } />
          </Camera>
        </g>
      )}
      {u >= 1400 && u < 2900 && (
        <Label x={64} y={214} text={a.say('crews')} size={46} o={phase(u, 1400, 400, 'out') * (1 - phase(u, 2600, 300))} />
      )}
      <Label x={64} y={214} text={a.say('fixed')} size={46} long o={phase(u, 5600, 500, 'out')} />
      <Label x={1560} y={874} text={a.say('label')} size={30} anchor="end" long o={0.85} />
    </g>
  )
}
