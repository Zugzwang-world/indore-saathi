// Beat 5, step 2: "Crews, placed first" (8 s). The chief's decisions go out as crews, each to its pool, while the phones
// there are still dark, in the product's own words (summit.tonight.decisions). Then the camera goes in on BCC, the set of
// beat 1, and lands on the woman in beat 1's own close shot: an electrician relights the lamp over her, the patrol walks in
// beside her, and her face eases. Pulling back to beat 1's hold: the bins emptied, Gate 2 open and the cars rolling, three
// ticks where the three cards hung; their lights rise to the loop. Timeline: docs/loop2/lanes/S1.md.
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../../../shared/types'
import type { SceneArgs } from '../../engine/types'
import { C, FONT_DISPLAY } from '../../engine/kit'
import { Electrician, POSE, Patrol, SanitationCrew, TrafficPolice, Volunteer, type PersonProps } from '../../cast'
import { Camera, lensAt, phase, pose, track, warmUp, type Shot } from '../../kit'
import { CITY_ANCHORS, CITY_SHOTS, CitySet } from '../../sets'
import { Bcc } from '../b1/bcc'
import { SHOTS as B1_SHOTS } from '../b1/reports'
import { CARD, SPOT, onFrame, sAt } from '../b1/staging'
import { FIGURE_AT as F1, Forecast, LEN as STEP1, SHOTS as CITY_HOLD } from './forecast'

export const LEN = 8000
export const FIGURE_AT = 6000
export const KEYS = [1600, 4500, 5600]

const CLOSE = B1_SHOTS[B1_SHOTS.length - 3]
const HOLD = B1_SHOTS[B1_SHOTS.length - 1]
const CITY_END = CITY_HOLD[CITY_HOLD.length - 1]

/** On the city: hold, then in on BCC (the dissolve to the set runs 2900 to 3300). */
const CITY_SHOTS_2: Shot[] = [
  { at: 0, x: CITY_END.x, y: CITY_END.y, zoom: CITY_END.zoom },
  { at: 2200, x: CITY_END.x, y: CITY_END.y, zoom: CITY_END.zoom },
  { at: 3300, x: CITY_SHOTS.bcc.x, y: CITY_SHOTS.bcc.y, zoom: CITY_SHOTS.bcc.zoom * 1.6, ease: 'in' },
]
/** At BCC: beat 1's close on the woman, then back to beat 1's hold. */
const BCC_SHOTS_2: Shot[] = [
  { at: 2900, x: CLOSE.x, y: CLOSE.y, zoom: CLOSE.zoom * 1.08 },
  { at: 3500, x: CLOSE.x, y: CLOSE.y, zoom: CLOSE.zoom, ease: 'out' },
  { at: 4400, x: CLOSE.x, y: CLOSE.y, zoom: CLOSE.zoom },
  { at: 5700, x: HOLD.x, y: HOLD.y, zoom: HOLD.zoom, ease: 'inOut' },
]

const CREW: Partial<Record<AgentId, (p: PersonProps) => ReactElement | null>> = {
  event_ops: Volunteer, sanitation: SanitationCrew, traffic: TrafficPolice, women_safety: Patrol,
}

function Tick({ x, y, k, color }: { x: number; y: number; k: number; color: string }) {
  if (k <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={Math.min(1, k * 2)}>
      <circle r={30} fill={color} />
      <path d="M-13 1 L-4 10 L14 -10" fill="none" stroke="#17112A" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

export function CrewsFirst(a: SceneArgs) {
  const u = a.t - STEP1
  const tn = a.summit.tonight
  const dis = phase(u, 2900, 400, 'inOut')
  const lens = lensAt(u, BCC_SHOTS_2, a.view)
  const woman = pose(u, [
    [0, { ...POSE.phoneInDark, glow: 0.6 }],
    [3300, {}],
    [3700, { glow: 0, phone: 0.3, brow: 0.3 }, 'inOut'],
    [4300, { ...POSE.atEase, phone: 0, glow: 0 }, 'inOut'],
  ], { turn: 80, brow: 60 })
  const ticks = (i: number) => phase(u, 5300 + i * 120, 320, 'snap')
  const rise = phase(u, 5400, 600, 'inOut')
  return (
    <g>
      {dis < 1 && (
        <g opacity={1 - dis}>
          <Camera t={u} view={a.view} shots={CITY_SHOTS_2} life={a.life}>
            <CitySet time="night" view={a.view} uid="s1-b5" />
            <Forecast a={a} t={F1} fade={phase(u, 0, 300)} />
            {tn.decisions.map((d, i) => {
              const p = CITY_ANCHORS[d.place_id] ?? CITY_ANCHORS.bcc
              const go = phase(u, 200 + i * 220, 900, 'snap')
              const Piece = CREW[d.agent] ?? Volunteer
              const x = 800 + (p.x - 800) * go, y = -60 + (p.y - 8 - -60) * go - Math.sin(Math.PI * go) * 120
              return (
                <g key={d.place_id + i}>
                  <Piece x={x} y={y} s={0.16 * p.s} />
                  <text x={p.x} y={p.y + 64 * p.s} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={24} fill={C.agent[d.agent]} opacity={phase(u, 900 + i * 220, 300)}>
                    {d.from} {d.what}
                  </text>
                </g>
              )
            })}
          </Camera>
        </g>
      )}
      {dis > 0 && (
        <g opacity={dis}>
          <Camera t={u} view={a.view} shots={BCC_SHOTS_2} life={a.life} drift={u >= FIGURE_AT ? 3 : 0}>
            <Bcc night={1} lamp={warmUp(u, 3300, 600, 5)} heap={1 - phase(u, 4300, 600, 'inOut')} roll={140 * phase(u, 4500, 800, 'inOut')}
              calm={phase(u, 4500, 800)} life={a.life} view={a.view} uid="s1-b5b"
              woman={{ pose: woman }}
              add={
                <g>
                  <Electrician x={SPOT.ladder.x} y={SPOT.ladder.y} s={sAt(SPOT.ladder)} ladder={1 - phase(u, 4200, 400)} pose={u < 3900 ? POSE.reachUp : {}} />
                  <Patrol x={SPOT.woman.x + track(u, [[3300, -160], [4300, 46, 'out']])} y={SPOT.woman.y} s={sAt(SPOT.woman)} torch={0.6} />
                  <SanitationCrew x={SPOT.bins.x - 30} y={SPOT.bins.y} s={sAt(SPOT.bins)} pose={u > 4300 && u < 4900 ? POSE.liftBin : {}} />
                  <TrafficPolice x={SPOT.police.x} y={SPOT.police.y} s={sAt(SPOT.police)} pose={u > 4400 ? POSE.wave : {}} />
                  {(['garbage', 'traffic', 'dark'] as const).map((id, i) => {
                    const z = onFrame(lens, 0.5, 0, 0).z
                    const c = CARD[id]
                    return <g key={id} transform={`translate(${c.x} ${c.y - 260 * rise}) scale(${1 / z})`} opacity={1 - 0.6 * rise}><Tick x={0} y={0} k={ticks(i)} color={C.agent[id === 'garbage' ? 'sanitation' : id === 'traffic' ? 'traffic' : 'women_safety']} /></g>
                  })}
                </g>
              } />
          </Camera>
        </g>
      )}
      {u >= 1400 && u < 2900 && (
        <text x={64} y={214} fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={46} fill={C.fg} opacity={phase(u, 1400, 400, 'out') * (1 - phase(u, 2600, 300))}>{a.say('crews')}</text>
      )}
      <text x={64} y={214} fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={46} fill={C.fg} opacity={phase(u, 5600, 500, 'out')}>{a.say('fixed')}</text>
      <text x={1560} y={876} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={28} fill={C.muted}>{a.say('label')}</text>
    </g>
  )
}
