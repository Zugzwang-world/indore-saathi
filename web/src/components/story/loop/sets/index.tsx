// The three places (B14 contract; SETS draws them). The lead's stubs: plain shapes of the right size with their anchors, so
// the beats can block from T+0. SETS replaces the drawing and keeps these exports, props and anchor names. Units are the
// safe area's (SAFE_W x SAFE_H, ground at GROUND); a set is painted a fifth wider and taller than the safe area.
import type { View } from '../engine/kit'
import { C, GROUND, SAFE_H, SAFE_W } from '../engine/kit'

export interface SetAnchor { x: number; y: number; s: number }

/** Where things stand at BCC, in safe-area units, for the wide shot. SETS moves them to bcc.json's true layout. */
export const BCC_ANCHORS: Record<'hall' | 'foodCourt' | 'bins' | 'gate2' | 'parkingRoad' | 'deadLamp' | 'woman' | 'chief', SetAnchor> = {
  hall: { x: SAFE_W * 0.5, y: GROUND - 200, s: 1 },
  foodCourt: { x: SAFE_W * 0.22, y: GROUND, s: 1 },
  bins: { x: SAFE_W * 0.17, y: GROUND, s: 1 },
  gate2: { x: SAFE_W * 0.52, y: GROUND, s: 1 },
  parkingRoad: { x: SAFE_W * 0.8, y: GROUND, s: 1 },
  deadLamp: { x: SAFE_W * 0.82, y: GROUND, s: 1 },
  woman: { x: SAFE_W * 0.78, y: GROUND, s: 1 },
  chief: { x: SAFE_W * 0.5, y: SAFE_H * 0.3, s: 1 },
}
export const CITY_ANCHORS: Record<'bcc' | 'rajwada' | 'centre', SetAnchor> = {
  bcc: { x: SAFE_W * 0.62, y: SAFE_H * 0.4, s: 1 },
  rajwada: { x: SAFE_W * 0.42, y: SAFE_H * 0.55, s: 1 },
  centre: { x: SAFE_W * 0.5, y: SAFE_H * 0.5, s: 1 },
}
export const MACHINE_ANCHORS: Record<'buckets' | 'sheet' | 'grove' | 'chief', SetAnchor> = {
  buckets: { x: SAFE_W * 0.5, y: GROUND - 120, s: 1 },
  sheet: { x: SAFE_W * 0.5, y: SAFE_H * 0.5, s: 1 },
  grove: { x: SAFE_W * 0.5, y: GROUND, s: 1 },
  chief: { x: SAFE_W * 0.5, y: SAFE_H * 0.2, s: 1 },
}

function Plate({ view, sky, ground, name }: { view: View; sky: string; ground: string; name: string }) {
  const x = Math.min(view.x, -SAFE_W * 0.1), y = Math.min(view.y, -SAFE_H * 0.1)
  const w = Math.max(view.w, SAFE_W * 1.2), h = Math.max(view.h, SAFE_H * 1.2)
  return (
    <g aria-label={name}>
      <rect x={x} y={y} width={w} height={h} fill={sky} />
      <rect x={x} y={GROUND} width={w} height={y + h - GROUND} fill={ground} />
    </g>
  )
}

export function BccSet(p: { time: 'dusk' | 'night' | 'dawn'; calm?: number; lamp?: number; view: View }) {
  const sky = p.time === 'dusk' ? '#3a2a55' : p.time === 'dawn' ? '#6a5a8a' : '#1c1530'
  const a = BCC_ANCHORS
  return (
    <g>
      <Plate view={p.view} sky={sky} ground="#2a2238" name="BCC" />
      <rect x={a.hall.x - 300} y={a.hall.y - 120} width={600} height={320} rx={18} fill="#4a3c66" />
      <rect x={a.foodCourt.x - 90} y={GROUND - 80} width={180} height={80} fill="#5a4a76" />
      <rect x={a.deadLamp.x - 3} y={GROUND - 200} width={6} height={200} fill="#6a5a86" />
      <circle cx={a.deadLamp.x} cy={GROUND - 204} r={10} fill={p.lamp && p.lamp > 0.5 ? C.accent : '#3a3050'} />
    </g>
  )
}

export function CitySet(p: { time: 'night'; view: View }) {
  return <Plate view={p.view} sky="#15102a" ground="#15102a" name="Indore at night" />
}

export function MachineSet(p: { part: 'buckets' | 'history' | 'grove'; view: View }) {
  return <Plate view={p.view} sky="#120e24" ground="#1a1430" name={`The machine: ${p.part}`} />
}
