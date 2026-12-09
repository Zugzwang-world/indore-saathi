// The council at the loop's centre (B14 LOOP, LOOP list 1 item 1): the chief is the one focal point, a lantern-headed
// keeper whose own light is the key; his eight agents stand round him in depth, small, each a lantern in its own colour,
// with a stance and a head that turns to follow the travelling light (each a beat late, so the turn ripples round).
// No halo discs and no outlines: a figure is its fill, its rim on the side that faces the chief, and its contact shadow.
// Drawn in the ring's units about the council's centre; a pure function of life and the light's place.
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../../shared/types'
import { AGENT, CHIEF, IRON, LAMP, MODEL, NIGHT, mixLab } from '../art'
import { Glow, Shadow } from '../kit'
import { near, smooth } from './geom'
import { RC } from './palette'

const ORDER: AgentId[] = ['sanitation', 'women_safety', 'traffic', 'emergency', 'roads', 'water', 'streetlights', 'event_ops']
/** Each agent's place round the chief (degrees on the council's ellipse, 90 = nearest us); none stands straight behind him. */
const DEG = [118, 160, 202, 244, 296, 338, 20, 62]
const COAT = mixLab(IRON.base, MODEL.dim, 0.45)
const COAT_LIT = mixLab(COAT, CHIEF, 0.28)
const GLASS_CORE = mixLab(CHIEF, '#FFFFFF', 0.65)

export interface CouncilProps {
  /** the council's ground centre, ring units */
  cy: number
  /** the council ellipse's radii */
  rx: number
  ry: number
  life: number
  /** where the travelling light was `lag` ms ago (ring units), so each head can follow it a beat late */
  lightAt: (lag: number) => { x: number; y: number }
  /** a slow wave of light goes round the council (degrees): each agent brightens and lifts its hand as it passes */
  waveDeg: number
  /** ms since the council began to step in (the arrival's build): the chief first, then his agents one by one, each
   *  rising onto the floor; undefined, all in place */
  enter?: number
  /** 0 to 1: the sunrise's warm rim on the far (sun) side of every figure (the closing page) */
  sun?: number
  /** the rim warms in after this many ms (a CSS animation, ring.css .lr-sunrise) */
  sunAt?: number
  /** where the sun is (x, ring units): at sunrise the figures turn toward it */
  sunX?: number
  /** 0 to 1: how far the figures have turned toward the sun (the closing page's dawn, on the life clock) */
  turn?: number
}

export const blink = (life: number, seed: number) => {
  const p = ((life + seed * 977) % 4300) / 4300
  return p > 0.972 ? 0.15 : 1
}

/** One agent, feet at the origin, about 150 tall at s 1: a small lantern-headed helper in a coat of its own colour. */
export function AgentFigure({ id, x, y, s, look, lean, arm, lit, rimDx, rimDy, eyes, dark }: {
  id: AgentId; x: number; y: number; s: number; look: number; lean: number; arm: number; lit: number; rimDx: number; rimDy: number; eyes: number; dark: number
}): ReactElement {
  const col = AGENT[id] ?? MODEL.glow
  const coat = mixLab(mixLab(col, NIGHT, 0.58), NIGHT, dark)
  const coatLit = mixLab(col, NIGHT, 0.28 + dark * 0.5)
  const face = mixLab(col, '#FFFFFF', 0.18 + 0.3 * lit)
  const rim = mixLab(CHIEF, LAMP.warm, 0.5)
  const body = 'M-30 0 Q-36 -58 -24 -92 Q0 -102 24 -92 Q36 -58 30 0 Q0 6 -30 0 Z'
  const a = (arm * Math.PI) / 180
  const hx = 25 + Math.sin(a) * 40, hy = -84 + Math.cos(a) * 40
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`}>
      <Shadow x={0} y={0} w={64} />
      <g transform={`rotate(${lean.toFixed(2)})`}>
        {/* the coat: its own colour deep in shadow, lit from its own lantern at the top; the rim faces the chief */}
        <path d={body} fill={rim} opacity={0.75} transform={`translate(${(rimDx * 0.6).toFixed(2)} ${(rimDy * 0.6).toFixed(2)})`} />
        <path d={body} fill={coat} />
        <path d="M-22 -88 Q0 -98 22 -88 Q26 -70 20 -52 Q0 -46 -20 -52 Q-26 -70 -22 -88 Z" fill={coatLit} opacity={0.55} />
        <path d="M-5 -86 L0 -20 L5 -86 Z" fill={col} opacity={0.35 + 0.35 * lit} />
        {/* the front arm, and its hand: lifted a little when its turn comes */}
        <path d={`M24 -84 L${hx.toFixed(1)} ${hy.toFixed(1)}`} stroke={coat} strokeWidth={11} strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={6.5} fill={coatLit} />
        <Glow x={look * 5} y={-116} r={36} color={col} k={0.28 + 0.32 * lit} />
        {/* the lantern head: a cap, the glass face in its colour, two eyes that look where the light is */}
        <g transform={`translate(${(look * 5).toFixed(2)} 0) rotate(${(look * 7).toFixed(2)} 0 -112)`}>
          <path d="M-24 -96 Q-28 -118 -20 -136 L20 -136 Q28 -118 24 -96 Q0 -90 -24 -96 Z" fill={IRON.base} />
          <path d="M-17 -100 Q-20 -117 -14 -131 L14 -131 Q20 -117 17 -100 Q0 -96 -17 -100 Z" fill={face} />
          <path d="M-14 -131 L14 -131 Q12 -122 0 -120 Q-12 -122 -14 -131 Z" fill="#FFFFFF" opacity={0.25 + 0.25 * lit} />
          <path d="M-26 -136 Q0 -158 26 -136 Z" fill={IRON.shade} />
          <circle cy={-154} r={4} fill={IRON.lit} />
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${(sd * 7.5 + look * 4.5).toFixed(2)} -114) scale(1 ${eyes})`}>
              <ellipse rx={3.6} ry={5} fill={NIGHT} />
              <circle cx={1} cy={-1.8} r={1.3} fill="#FFFFFF" />
            </g>
          ))}
        </g>
      </g>
    </g>
  )
}

/** The chief, feet at the origin, about 280 tall at s 1. His lantern head is the council's key light. */
export function ChiefFigure({ x, y, s, look, breathe, eyes }: { x: number; y: number; s: number; look: number; breathe: number; eyes: number }): ReactElement {
  const arm = (side: 1 | -1) => {
    const sx = side * 38, sy = -176
    const a = ((18 + 3 * breathe) * Math.PI) / 180
    const ex = sx + side * Math.sin(a) * 44, ey = sy + Math.cos(a) * 44
    const hx = ex - side * 10, hy = ey + 36
    return { d: `M${sx} ${sy} Q${ex.toFixed(1)} ${ey.toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}`, hx, hy }
  }
  const coat = 'M-46 0 Q-56 -110 -40 -184 Q0 -200 40 -184 Q56 -110 46 0 Q0 8 -46 0 Z'
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`}>
      <Shadow x={0} y={0} w={120} />
      {/* the coat, lit from his own lantern above: the shoulders catch it, the hem falls into shadow */}
      <path d={coat} fill={CHIEF} opacity={0.6} transform="translate(0 -3.5)" />
      <path d={coat} fill={COAT} />
      <path d="M-38 -182 Q0 -198 38 -182 Q44 -150 36 -120 Q0 -112 -36 -120 Q-44 -150 -38 -182 Z" fill={COAT_LIT} opacity={0.6} />
      <path d="M-9 -188 L0 -54 L9 -188 Z" fill={CHIEF} opacity={0.45} />
      {[arm(-1), arm(1)].map((a, i) => (
        <g key={i}>
          <path d={a.d} stroke={COAT} strokeWidth={16} fill="none" strokeLinecap="round" />
          <circle cx={a.hx} cy={a.hy} r={9} fill={COAT_LIT} />
        </g>
      ))}
      {/* the lantern head: iron frame, glass in the chief's mint, a peaked roof; his eyes follow the light */}
      <g transform={`translate(${(look * 8).toFixed(1)} 0)`}>
        <path d="M-36 -194 L-31 -252 H31 L36 -194 Q0 -188 -36 -194 Z" fill={IRON.base} />
        <path d="M-27 -200 L-23 -246 H23 L27 -200 Q0 -195 -27 -200 Z" fill={CHIEF} />
        <ellipse cy={-224} rx={17} ry={19} fill={GLASS_CORE} opacity={0.55 + 0.25 * breathe} />
        <path d="M-44 -252 Q0 -286 44 -252 Z" fill={IRON.shade} />
        <path d="M-44 -252 Q0 -262 44 -252" stroke={CHIEF} strokeWidth={3} fill="none" opacity={0.7} />
        <circle cy={-284} r={6} fill={IRON.lit} />
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${(sd * 10 + look * 6).toFixed(2)} -224) scale(1 ${eyes})`}>
            <ellipse rx={5} ry={6.8} fill={NIGHT} />
            <circle cx={1.4} cy={-2.4} r={1.8} fill="#FFFFFF" />
          </g>
        ))}
      </g>
    </g>
  )
}

export function Council({ cy, rx, ry, life, lightAt, waveDeg, enter, sun = 0, sunAt, sunX = 0, turn }: CouncilProps): ReactElement {
  const inAt = (ms: number) => (enter === undefined ? 1 : Math.max(0, Math.min(1, (enter - ms) / 420)))
  // a step up onto the floor and a settle: rises, dips a touch past its place, settles
  const step = (e: number, key: string, node: ReactElement) => {
    if (e <= 0.005) return null
    if (e >= 0.999) return node
    const c = e - 1
    const y = 34 * (1 - (1 + 2.2 * c * c * c + 1.2 * c * c))
    return <g key={key} opacity={Math.min(1, e * 2.5)} transform={`translate(0 ${y.toFixed(1)})`}>{node}</g>
  }
  const breathe = Math.sin((life / 3600) * Math.PI * 2)
  const head = { x: 0, y: cy - 132 }
  const agents = ORDER.map((id, i) => {
    const a = (DEG[i] * Math.PI) / 180
    const x = rx * Math.cos(a), y = cy + ry * Math.sin(a)
    const d = (Math.sin(a) + 1) / 2
    // the head follows the travelling light, a beat late (agents further round react later)
    const L = lightAt(140 + 70 * i)
    const look0 = Math.max(-1, Math.min(1, (L.x - x) / 260))
    const tw = sun > 0 ? 0.8 * (turn ?? 1) : 0
    const look = Math.max(-1, Math.min(1, (sunX - x) / 160)) * tw + look0 * (1 - tw)
    const w = near(waveDeg, DEG[i], 40)
    // the rim: on the side that faces the chief's lantern
    const vx = head.x - x, vy = head.y - (y - 110)
    const n = Math.hypot(vx, vy) || 1
    return {
      id, x, y, d, i, look, w,
      s: 0.42 + 0.1 * d,
      rimDx: (vx / n) * 4.5, rimDy: (vy / n) * 4.5,
      // a slow weight shift, each on its own period, never in step
      lean: look * 2.5 + (x < 0 ? 1.2 : -1.2) + 1.8 * Math.sin(life / (2700 + 410 * i) + i * 1.9),
      arm: 12 + 34 * w,
    }
  })
  // the chief follows the light; at sunrise he turns toward the sun with the others
  const ctw = sun > 0 ? 0.8 * (turn ?? 1) : 0
  const chiefLook = Math.max(-1, Math.min(1, lightAt(0).x / 320)) * (1 - ctw) + Math.max(-1, Math.min(1, sunX / 120)) * ctw
  const fig = (g: (typeof agents)[number]) => step(inAt(150 + 80 * g.i), g.id, (
    <g key={g.id}>
      {sun > 0.01 && <SunRim x={g.x} y={g.y} s={g.s} o={sun} at={sunAt} />}
      <AgentFigure id={g.id} x={g.x} y={g.y} s={g.s * (1 + 0.012 * Math.sin(life / (3100 + 370 * g.i) + g.i * 2.3))} look={g.look} lean={g.lean} arm={g.arm} lit={0.45 + 0.55 * g.w}
        rimDx={g.rimDx} rimDy={g.rimDy} eyes={blink(life, g.i + 1)} dark={0.25 * (1 - g.d)} />
    </g>
  ))
  const chiefIn = inAt(0)
  return (
    <g>
      {/* the floor: a pool of the chief's light on the ground, and his lantern's glow */}
      <g transform={`translate(0 ${cy.toFixed(1)}) scale(1 ${(ry / rx).toFixed(3)})`} opacity={chiefIn}>
        <Glow x={0} y={0} r={rx + 130} color={RC.floor} k={0.95} />
        <Glow x={0} y={0} r={rx + 40} color={CHIEF} k={0.3} />
      </g>
      {agents.filter((g) => g.d < 0.5).sort((p, q) => p.d - q.d).map(fig)}
      {step(chiefIn, 'chief', (
        <g>
          <Glow x={0} y={cy - 132} r={150} color={CHIEF} k={0.55 + 0.08 * breathe} />
          {sun > 0.01 && <SunRim x={0} y={cy + 2} s={0.6} o={sun} at={sunAt} chief />}
          <ChiefFigure x={0} y={cy + 2} s={0.6} look={chiefLook} breathe={breathe} eyes={blink(life, 0)} />
        </g>
      ))}
      {agents.filter((g) => g.d >= 0.5).sort((p, q) => p.d - q.d).map(fig)}
    </g>
  )
}

/** The sunrise's rim on a figure: the sun is low behind the loop, so its light catches the top edge of the figure's
 *  silhouette: the same silhouette in the sun's colour, a few units higher, drawn just behind the figure. */
function SunRim({ x, y, s, o, chief, at }: { x: number; y: number; s: number; o: number; chief?: boolean; at?: number }) {
  const sun = mixLab(LAMP.glass, LAMP.warm, 0.4)
  const d = chief
    ? 'M-46 0 Q-56 -110 -40 -184 L-36 -194 L-44 -252 Q0 -290 44 -252 L36 -194 L40 -184 Q56 -110 46 0 Z'
    : 'M-30 0 Q-36 -58 -24 -92 L-24 -96 Q-28 -118 -26 -136 Q0 -162 26 -136 Q28 -118 24 -96 L24 -92 Q36 -58 30 0 Z'
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`} opacity={o}
      className={at !== undefined ? 'lr-sunrise' : undefined} style={at !== undefined ? { animationDelay: `${at}ms` } : undefined}>
      <ellipse cx={10} cy={chief ? 70 : 52} rx={chief ? 46 : 30} ry={chief ? 80 : 58} transform="skewX(-12)" fill={NIGHT} opacity={0.3} />
      <path d={d} fill={sun} transform={`translate(${chief ? 2 : 1.5} ${chief ? -9 : -8})`} />
    </g>
  )
}
