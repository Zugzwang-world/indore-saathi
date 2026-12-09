// The system's pieces (B14 contract, CAST-T): the chief and his agents, the signals and their buckets (./vessels), the
// nights, the models as lanterns, the forecast's pools and evenings, the pin, the calendar page, the loop's stop marks.
// The chief and the agents stand (origin at their feet); the rest sit about their centre. Sizes at s 1 are given on
// each, in safe-area units (1600 x 900). Drawn in the pick's look (23:38): lamp-light, no ink outlines; information is
// light. Agents wear their own colour and icon (web/content/agents.json, read only). No clock, no randomness.
import { useId, type ReactNode } from 'react'
import type { AgentId } from '../../../../../../shared/types'
import AGENTS from '../../../../../../content/agents.json'
import { summit } from '../../data'
import { Glow, Shadow, squash as squashOf } from '../../kit'
import { BEAD, IRON, LAMP, LIGHT, MODEL, RimShape, TIME, WOOD } from '../../art'
import { bone, box, clamp01, j, LOOK, mix, reach, smooth01, tf, tint, uid, type At, type Pose, rimW } from '../things/base'

const FONT = "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"

type AgentsFile = { chief: { icon: string; color: string }; agents: { id: AgentId; icon: string; color: string; name_en: string }[] }
const FILE = AGENTS as unknown as AgentsFile
export const CHIEF_ICON = FILE.chief.icon
export const CHIEF_COLOR = FILE.chief.color
export const AGENT_ICON = Object.fromEntries(FILE.agents.map((a) => [a.id, a.icon])) as Record<AgentId, string>
export const AGENT_COLOR = Object.fromEntries(FILE.agents.map((a) => [a.id, a.color])) as Record<AgentId, string>
export const AGENT_NAME = Object.fromEntries(FILE.agents.map((a) => [a.id, a.name_en])) as Record<AgentId, string>

/** An agents.json icon (a 16-unit line drawing) about its centre, `size` units across. */
export function Icon({ d, size, color, w = 1.5 }: { d: string; size: number; color: string; w?: number }) {
  const k = size / 16
  return <path d={d} transform={`translate(${(-8 * k).toFixed(2)} ${(-8 * k).toFixed(2)}) scale(${k.toFixed(3)})`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
}

/** A vertical gradient from a list of colours, evenly spaced. */
function VGrad({ id, c }: { id: string; c: readonly string[] }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {c.map((col, i) => <stop key={i} offset={i / (c.length - 1)} stopColor={col} />)}
    </linearGradient>
  )
}

/** Eyes on a lantern's glass: two dark ovals that look (gx), blink, and a brow each that worries (brow < 0) or lifts. */
function GlassEyes({ cx, cy, gap, r, gx = 0, blink = 0, brow = 0, color }: { cx: number; cy: number; gap: number; r: number; gx?: number; blink?: number; brow?: number; color: string }) {
  const open = 1 - clamp01(blink)
  return (
    <g fill={color} stroke={color} strokeLinecap="round">
      {[-1, 1].map((sd) => (
        <g key={sd}>
          {open > 0.15 ? <ellipse cx={cx + sd * gap + gx} cy={cy} rx={r * 0.8} ry={r * open} stroke="none" /> : <path d={`M${cx + sd * gap - r} ${cy} h${2 * r}`} strokeWidth={r * 0.5} fill="none" />}
          <path d={`M${cx + sd * gap - r * 1.3} ${cy - r * 1.9 + sd * brow * r * 0.5} L${cx + sd * gap + r * 1.3} ${cy - r * 1.9 - sd * brow * r * 0.5}`} strokeWidth={r * 0.45} fill="none" />
        </g>
      ))}
    </g>
  )
}

// ------------------------------------------------------------------ the chief and the agents

/**
 * The chief, 260 tall, feet at the origin, facing the viewer: a keeper in a long night-blue coat whose head is a lantern,
 * warm with the chief's light, with eyes on its glass; the chief's mark glows on his chest. Pose: look (-1..1 the eyes
 * and head turn), read 0..1 (both hands lift a card to the face), armF/armB (degrees, each arm outward from hanging),
 * glow 0..1 (default 0.6), brow (-1 worried .. 1 lifted), blink 0..1. holding: drawn at the front (right) hand.
 */
/** The chief's coat: iron with the models' violet in it, as LOOP's council has it (one chief everywhere). */
const CHIEF_COAT = tint(IRON.base, MODEL.dim, 0.45)

/**
 * The chief's arm, in his own units (feet at 0, 0; facing us, his front arm on the right): side 1 front, -1 back; a the
 * angle out from hanging (degrees); read 0..1 brings the hand to the card held before him; pull 0..1 draws the two hands
 * apart (a tear). Returns the arm's path and its hand. The acting helpers (./acting) use it to know where his hand is.
 */
export function chiefArm(side: 1 | -1, a: number, read = 0, pull = 0) {
  const sx = side * 40, sy = -176
  const r = (a * Math.PI) / 180
  const free: [number, number] = [sx + side * Math.sin(r) * 76, sy + Math.cos(r) * 76]
  const k = smooth01(read)
  const tx = mix(free[0], side * (26 + 46 * pull), k), ty = mix(free[1], -170 + 8 * pull, k)
  const [a1, rel] = reach(side * sx, sy, side * tx, ty, 42, 38, 1)
  const m = bone(side * sx, sy, a1, 42), e = bone(m[0], m[1], a1 + rel, 38)
  const d = `M${sx} ${sy} L${(side * m[0]).toFixed(1)} ${m[1].toFixed(1)} L${(side * e[0]).toFixed(1)} ${e[1].toFixed(1)}`
  return { d, hx: side * e[0], hy: e[1] }
}

/** Pose keys: look −1..1 (head, eyes and a little of the body turn that way), lean (degrees, about his feet), dip (KIT's
 * squash k about his feet), read, pull, armF, armB, glow, brow, blink. The acting helpers (./acting) return these. */
export function Chief({ x, y, s = 1, o, pose, holding }: At & { pose?: Pose; holding?: ReactNode }) {
  const id = uid(useId())
  const look = j(pose, 'look')
  const read = clamp01(j(pose, 'read'))
  const pull = clamp01(j(pose, 'pull'))
  const glow = clamp01(j(pose, 'glow', 0.6))
  const F = chiefArm(1, j(pose, 'armF', 12), read, pull)
  const B = chiefArm(-1, j(pose, 'armB', 12), read, pull)
  const [dsx, dsy] = squashOf(j(pose, 'dip'), 0.12)
  const C = CHIEF_COLOR
  const hx = look * 15
  const coat = 'M-48 0 Q-56 -110 -40 -186 Q0 -200 40 -186 Q56 -110 48 0 Z'
  // His own light: the mint lantern that is his head (as LOOP's council draws him) lights his shoulders, his hands and
  // what he holds from above, and pools on the ground at his feet, so he leads the frame wherever he stands.
  const coatLit = tint(CHIEF_COAT, C, 0.28)
  const hand = tint(LOOK.skinHand, C, 0.22 + 0.2 * glow)
  return (
    <g transform={`${tf(x, y, s)} rotate(${j(pose, 'lean').toFixed(2)}) scale(${dsx.toFixed(3)} ${dsy.toFixed(3)})`} opacity={o}>
      <defs>
        <VGrad id={`${id}c`} c={[coatLit, CHIEF_COAT, tint(CHIEF_COAT, LOOK.night, 0.45)]} />
      </defs>
      <g transform="scale(1 0.18)">
        <Glow x={0} y={0} r={190} color={C} k={0.2 + 0.25 * glow} />
      </g>
      <Shadow x={0} y={2} w={110} />
      <Glow x={hx} y={-226} r={250} color={C} k={0.3 + 0.4 * glow} />
      <RimShape d={coat} fill={`url(#${id}c)`} rim={C} w={rimW(s, 3.5)} light={270} o={0.45 + 0.45 * glow} />
      <path d="M-38 -182 Q0 -198 38 -182 Q44 -150 36 -120 Q0 -112 -36 -120 Q-44 -150 -38 -182 Z" fill={coatLit} opacity={0.3 + 0.35 * glow} />
      <path d={`M${(-10 + look * 7).toFixed(1)} -190 L${(look * 4).toFixed(1)} -60 L${(10 + look * 7).toFixed(1)} -190 Z`} fill={C} opacity={0.3 + 0.2 * glow} />
      {[B, F].map((a, i) => (
        <g key={i}>
          <path d={a.d} stroke={CHIEF_COAT} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={a.d} stroke={C} strokeWidth={rimW(s, 2.2)} strokeLinecap="round" fill="none" opacity={0.25 + 0.3 * glow} transform="translate(0 -6)" />
          <Glow x={a.hx} y={a.hy} r={26} color={C} k={0.35 * glow} />
          <circle cx={a.hx} cy={a.hy} r={9} fill={hand} />
        </g>
      ))}
      <path d="M-8 -192 H8 V-200 H-8 Z" fill={LOOK.dark} />
      <g transform={`translate(${hx.toFixed(1)} 0)`}>
        <path d="M-30 -200 H30 L34 -206 H-34 Z" fill={LOOK.darkLit} />
        <path d="M-30 -252 H30 L25 -206 H-25 Z" fill={tint(LOOK.lampOff, C, 0.35 + 0.65 * glow)} />
        <path d="M-17 -246 H17 L14 -212 H-14 Z" fill={tint(C, LOOK.white, 0.65)} opacity={0.35 + 0.4 * glow} />
        <GlassEyes cx={0} cy={-230} gap={10} r={4.2} gx={look * 6} blink={j(pose, 'blink')} brow={j(pose, 'brow')} color={LOOK.night} />
        <path d="M-30 -252 L-25 -206 M30 -252 L25 -206" stroke={LOOK.darkLit} strokeWidth={3.5} />
        <path d="M-40 -252 L0 -280 L40 -252 Z" fill={LOOK.dark} />
        <path d="M-40 -252 Q0 -262 40 -252" stroke={C} strokeWidth={3} fill="none" opacity={0.45 + 0.3 * glow} />
        <circle cx={0} cy={-286} r={6} fill={LOOK.ironLit} />
      </g>
      {holding && <g transform={`translate(${mix(F.hx, (F.hx + B.hx) / 2, smooth01(read)).toFixed(1)} ${mix(F.hy, (F.hy + B.hy) / 2 - 24, smooth01(read)).toFixed(1)})`}>{holding}</g>}
    </g>
  )
}

/**
 * An agent, 150 tall, feet at the origin: a small helper whose body is a lantern in its own colour, its icon glowing
 * inside the glass, under a little iron hood with eyes that catch the light. lit 0..1 from waiting (dark glass, the icon
 * a faint line of its colour) to at work (the glass alight). Pose: armF (degrees out from hanging; 100 holds a card up),
 * look (-1..1), blink, brow. holding: drawn at its front hand. squash: KIT's k about its feet (a little hop when it
 * takes a card, a settle when it lands).
 */
/** Pose keys: armF, armB (degrees out from hanging; armB only drawn when given), look, blink, brow, bob (0..1 a walking
 * step's phase: a lift and a sway), lean (degrees). flare 0..1 its lantern flares (a catch, a siren). tool: what its front
 * hand holds (broom, whistle at its mouth, torch, bulb, flag, wrench, cone), toolR its own turn (degrees), toolK how much
 * it is doing (the whistle's blast, the torch's and the bulb's light). ladder: a ladder leans beside it. */
export type AgentTool = 'broom' | 'whistle' | 'torch' | 'bulb' | 'flag' | 'wrench' | 'cone'
export function Agent({ x, y, s = 1, o, id, lit = 0, pose, holding, squash = 0, flare = 0, tool, toolR = 0, toolK = 1, ladder }: At & { id: AgentId; lit?: number; pose?: Pose; holding?: ReactNode; squash?: number; flare?: number; tool?: AgentTool; toolR?: number; toolK?: number; ladder?: boolean }) {
  const f = clamp01(flare)
  const l = clamp01(lit + 0.6 * f)
  const col = AGENT_COLOR[id] ?? LOOK.violet
  const aDeg = j(pose, 'armF', 14)
  const a = (aDeg * Math.PI) / 180
  const hx = 32 + Math.sin(a) * 44, hy = -88 + Math.cos(a) * 44
  const bDeg = pose && pose.armB !== undefined ? pose.armB : undefined
  const b = ((bDeg ?? 0) * Math.PI) / 180
  const bx = -32 - Math.sin(b) * 44, by = -88 + Math.cos(b) * 44
  const look = j(pose, 'look')
  const glass = tint(LOOK.beadOff[1], col, 0.2 + 0.8 * l)
  const [sx, sy] = squashOf(squash, 0.14)
  const bob = j(pose, 'bob')
  const lift = -6 * Math.abs(Math.sin(Math.PI * bob))
  const sway = 3 * Math.sin(2 * Math.PI * bob)
  const hand = tint(LOOK.ironLit, tint(LOOK.skinHand, col, 0.2), l)
  return (
    <g transform={`${tf(x, y, s)} rotate(${(j(pose, 'lean') + sway).toFixed(2)}) translate(0 ${lift.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`} opacity={o}>
      {ladder && (
        <g transform="translate(58 0) rotate(-12)">
          <path d="M-12 0 L-12 -200 M12 0 L12 -200" stroke={LOOK.wood[0]} strokeWidth={5} strokeLinecap="round" />
          <path d="M-12 -30 H12 M-12 -70 H12 M-12 -110 H12 M-12 -150 H12 M-12 -190 H12" stroke={LOOK.wood[1]} strokeWidth={4} />
        </g>
      )}
      <Shadow x={0} y={2} w={70} />
      {l > 0 && <Glow x={0} y={-70} r={130 + 60 * f} color={col} k={0.6 * l + 0.3 * f} />}
      {bDeg !== undefined && <path d={`M-30 -88 L${bx.toFixed(1)} ${by.toFixed(1)}`} stroke={LOOK.dark} strokeWidth={9} strokeLinecap="round" />}
      {bDeg !== undefined && <circle cx={bx} cy={by} r={6.5} fill={hand} />}
      <path d={`M30 -88 L${hx.toFixed(1)} ${hy.toFixed(1)}`} stroke={LOOK.dark} strokeWidth={9} strokeLinecap="round" />
      <path d="M-34 0 H34 L28 -18 H-28 Z" fill={LOOK.dark} />
      <RimShape d="M-28 -18 L-33 -96 H33 L28 -18 Z" fill={glass} rim={LOOK.rimMachine} w={rimW(s)} light={250} o={0.4 + 0.4 * l} />
      {l > 0 && <path d="M-16 -28 L-19 -86 H19 L16 -28 Z" fill={tint(col, LOOK.lampHot, 0.55)} opacity={0.6 * l} />}
      <g transform="translate(0 -57)">
        <Icon d={AGENT_ICON[id] ?? ''} size={34} color={l > 0.4 ? tint(col, LOOK.night, 0.62) : tint(col, LOOK.beadOff[1], 0.35)} w={1.7} />
      </g>
      <path d="M-28 -18 L-33 -96 M28 -18 L33 -96" stroke={LOOK.dark} strokeWidth={4} />
      <path d="M-33 -96 L33 -96" stroke={LOOK.dark} strokeWidth={6} strokeLinecap="round" />
      <g transform={`translate(${(look * 5).toFixed(1)} 0)`}>
        <path d="M-25 -98 Q-26 -134 0 -136 Q26 -134 25 -98 Z" fill={LOOK.darkLit} />
        <path d="M-25 -98 Q-26 -134 0 -136" stroke={LOOK.rimMachine} strokeWidth={2} fill="none" opacity={0.3 + 0.3 * l} transform="translate(2 -1)" />
        <GlassEyes cx={0} cy={-114} gap={8} r={3.6} gx={look * 3} blink={j(pose, 'blink')} brow={j(pose, 'brow')} color={tint(LOOK.muted, LOOK.lampHot, l)} />
        <circle cx={0} cy={-142} r={4.5} fill="none" stroke={LOOK.dark} strokeWidth={2.5} />
      </g>
      {f > 0 && <path d="M-16 -28 L-19 -86 H19 L16 -28 Z" fill={LOOK.lampHot} opacity={0.55 * f} />}
      {tool === 'whistle' && (
        <g transform={`translate(${(12 + look * 5).toFixed(1)} -104)`}>
          <path d="M0 -4 H14 Q19 -4 19 1 Q19 6 14 6 H0 Z" fill={LOOK.brass[1]} />
          {[0, 1].map((i) => <path key={i} d={`M${24 + i * 9} ${-8 - i * 4} Q${30 + i * 9} 1 ${24 + i * 9} ${10 + i * 4}`} stroke={col} strokeWidth={3} fill="none" strokeLinecap="round" opacity={clamp01(toolK * 1.4 - i * 0.4)} />)}
        </g>
      )}
      {tool && tool !== 'whistle' && <g transform={`translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${(-aDeg + toolR).toFixed(2)})`}><AgentToolShape tool={tool} col={col} k={clamp01(toolK)} /></g>}
      <circle cx={hx} cy={hy} r={6.5} fill={hand} />
      {holding && <g transform={`translate(${hx.toFixed(1)} ${hy.toFixed(1)})`}>{holding}</g>}
    </g>
  )
}

/** A tool in an agent's hand: drawn with the arm's direction as +y (from the shoulder through the hand), so it follows
 * the arm; k how much it is doing. In ART's materials; light only where the tool gives light. */
function AgentToolShape({ tool, col, k }: { tool: AgentTool; col: string; k: number }) {
  switch (tool) {
    case 'broom':
      return (
        <g>
          <path d="M0 -24 V64" stroke={LOOK.wood[0]} strokeWidth={5} strokeLinecap="round" />
          <path d="M-5 62 H5 L20 96 H-20 Z" fill={LOOK.cane[1]} />
          <path d="M-12 80 L-14 94 M-4 80 L-5 95 M4 80 L5 95 M12 80 L14 94" stroke={LOOK.cane[2]} strokeWidth={2} />
        </g>
      )
    case 'torch':
      return (
        <g>
          <path d="M-36 22 L-120 170 Q0 196 120 170 L36 22 Z" transform="scale(0.5)" fill={LAMP.glass} opacity={0.16 * k} />
          <Glow x={0} y={16} r={34} color={LAMP.glass} k={0.7 * k} />
          <path d="M-5 -6 H5 V12 H-5 Z" fill={LOOK.dark} />
          <circle cy={13} r={5} fill={tint(LOOK.lampOff, LAMP.core, k)} />
        </g>
      )
    case 'bulb':
      return (
        <g>
          <Glow x={0} y={16} r={60} color={LAMP.glass} k={0.8 * k} />
          <path d="M-4 2 H4 V8 H-4 Z" fill={LOOK.steel.base} />
          <circle cy={17} r={10} fill={tint(LOOK.lampOff, LAMP.glass, k)} />
          <circle cx={-3} cy={14} r={3} fill={LAMP.core} opacity={0.8 * k} />
        </g>
      )
    case 'flag':
      return (
        <g>
          <path d="M0 -10 V70" stroke={LOOK.wood[0]} strokeWidth={4} strokeLinecap="round" />
          <path d={`M0 70 Q${(18 + 8 * k).toFixed(1)} 62 36 72 L36 44 Q18 34 0 42 Z`} fill={col} />
        </g>
      )
    case 'wrench':
      return (
        <g>
          <path d="M-4 0 H4 V34 H-4 Z" fill={LOOK.steel.base} />
          <path d="M-11 34 H11 V48 H4 V40 H-4 V48 H-11 Z" fill={LOOK.steel.lit} />
        </g>
      )
    case 'cone':
      return (
        <g>
          <path d="M-10 6 H10 L20 46 H-20 Z" fill={LOOK.clay[1]} />
          <path d="M-14 22 H14 L16 30 H-16 Z" fill={LOOK.cream} opacity={0.85} />
          <path d="M-24 46 H24 V52 H-24 Z" fill={LOOK.clay[0]} />
        </g>
      )
    default:
      return null
  }
}

// ------------------------------------------------------------------ signals (system/vessels.tsx)

export { BEAD_R, BUCKET_MOUTH, BUCKET_SHAPE, Bucket, Token, VESSEL_GEOM, bucketMouth, bucketSlot } from './vessels'
export type { VesselGeom } from './vessels'

// ------------------------------------------------------------------ the history

export type NightKind = 'plain' | 'event' | 'large' | 'festival' | 'rain' | 'tonight'
/** A festival night's string of lights: five bulbs along the wire M-16 -15 Q0 -1 16 -15, in ART's cloth colours. */
const FESTOON: [number, number, string][] = [0.12, 0.31, 0.5, 0.69, 0.88].map((t, i) => {
  const u = 1 - t
  const bx = u * u * -16 + 2 * u * t * 0 + t * t * 16
  const by = u * u * -15 + 2 * u * t * -1 + t * t * -15
  return [bx, by, [LOOK.cloth.rose.lit, LOOK.cloth.marigold.lit, LOOK.cloth.sky.lit, LOOK.cloth.leaf.lit, LOOK.cloth.rani.lit][i]]
})

/**
 * One night, 36 x 42 about its centre: a window in the wall of nights, shaped as ART's panel 06 draws them (52 x 60,
 * here at the stub's width). Dark (the machine's far wall) until lit 0..1; lit in history's cream (LAMP.glass), or, for
 * tonight, the citizen's amber with its glow. glow 0..1 varies a night's brightness (panel 06: 0.55 to 0.95). kind
 * marks it faintly in the pane: an event a small star, a large event a big one, a festival a string of festival lights
 * (a sagging wire with five small coloured bulbs across the window's top; no religious symbol), rain streaks.
 * One piece for beat 3's wall (S2) and beat 6's orbit (S4).
 */
export function NightTile({ x, y, s = 1, o, kind = 'plain', lit = 1, glow }: At & { kind?: NightKind; lit?: number; glow?: number }) {
  const l = clamp01(lit)
  const tonight = kind === 'tonight'
  const col = tonight ? LAMP.amber : LAMP.glass
  const g = clamp01(glow ?? (tonight ? 1 : 0.7))
  const mark = tint(col, WOOD.shade, 0.6)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      {tonight && l > 0 && <Glow x={0} y={0} r={64} color={LAMP.amber} k={0.6 * l} />}
      <rect x={-18} y={-21} width={36} height={42} rx={4.5} fill={TIME.machine.far} />
      {l > 0 && <rect x={-18} y={-21} width={36} height={42} rx={4.5} fill={col} opacity={l * (0.55 + 0.4 * g)} />}
      {l > 0 && kind === 'event' && <path d="M0 -6 L1.8 -1.8 L6 -1.8 L2.6 1 L3.8 5.4 L0 2.8 L-3.8 5.4 L-2.6 1 L-6 -1.8 L-1.8 -1.8 Z" fill={mark} opacity={0.7 * l} />}
      {l > 0 && kind === 'large' && <path d="M0 -11 L3 -3.5 L11 -3.5 L4.6 1.6 L6.8 9.4 L0 5 L-6.8 9.4 L-4.6 1.6 L-11 -3.5 L-3 -3.5 Z" fill={mark} opacity={0.7 * l} />}
      {l > 0 && kind === 'festival' && (
        <g opacity={0.9 * l}>
          <path d="M-16 -15 Q0 -1 16 -15" fill="none" stroke={mark} strokeWidth={1.4} />
          {FESTOON.map(([bx, by, c], i) => <circle key={i} cx={bx} cy={by + 2.6} r={2.9} fill={c} />)}
        </g>
      )}
      {l > 0 && kind === 'rain' && <path d="M-6 -9 L-9 3 M1 -9 L-2 3 M8 -9 L5 3" stroke={mark} strokeWidth={2.2} strokeLinecap="round" opacity={0.6 * l} />}
    </g>
  )
}

export type PlaceGlyph = 'foodcourt' | 'gate' | 'road' | 'hall' | 'place'
const PLACE_GLYPH: Record<PlaceGlyph, string> = {
  foodcourt: 'M-11 -4 H11 L8 10 H-8 Z M-8 -4 Q-6 -12 0 -12 Q6 -12 8 -4', // a bowl, steam's arc
  gate: 'M-12 12 V-6 Q0 -16 12 -6 V12 M-6 12 V0 Q0 -5 6 0 V12', // an arch
  road: 'M-6 12 L-2 -12 M6 12 L2 -12 M0 9 V5 M0 0 V-4', // a road's edges and dashes
  hall: 'M-13 12 V-2 L0 -12 L13 -2 V12 Z M-6 12 V4 H6 V12', // a hall
  place: 'M0 12 C-4 6 -9 1 -9 -4 A9 9 0 1 1 9 -4 C9 1 4 6 0 12 Z', // a pin
}

/**
 * One row of the history sheet: one place on one night, 788 x 34 about its centre. At its left the place's glyph; then
 * its 18 signals as beads in the five buckets' groups (6, 3, 3, 3, 3); at its right that night's reports there, as lit
 * windows in a small dark house (count, up to six lit). shown: how many beads are lit (fractional for the next);
 * changed: the beads in amber (what this report moved).
 */
export function RowStrip({ x, y, s = 1, o, shown = 18, changed = [], count, place = 'place' }: At & { shown?: number; changed?: number[]; count?: number; place?: PlaceGlyph }) {
  const groups = [6, 3, 3, 3, 3]
  const cells: number[] = []
  let cx = -318
  groups.forEach((n) => {
    for (let i = 0; i < n; i++) {
      cells.push(cx)
      cx += 30
    }
    cx += 12
  })
  const lit = count ?? 0
  const id = uid(useId())
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <defs>
        {(['pale', 'amber'] as const).map((b) => (
          <radialGradient key={b} id={`${id}${b}`} cx="0.4" cy="0.38" r="0.62">
            <stop offset="0" stopColor={BEAD[b][0]} />
            <stop offset="0.38" stopColor={BEAD[b][1]} />
            <stop offset="1" stopColor={BEAD[b][2]} />
          </radialGradient>
        ))}
      </defs>
      <rect x={-394} y={-17} width={788} height={34} rx={10} fill={LOOK.inside} opacity={0.85} />
      <path d={PLACE_GLYPH[place]} transform="translate(-368 0)" fill="none" stroke={LOOK.cream} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" opacity={0.85} />
      {cells.map((c, i) => {
        const p = clamp01(shown - i)
        const ch = changed.includes(i)
        const set = ch ? BEAD.amber : BEAD.pale
        return (
          <g key={i} transform={`translate(${c} 0)`}>
            <circle r={9} fill={BEAD.slot} />
            {p > 0 && <circle r={14} fill={set[1]} opacity={0.18 * p} />}
            {p > 0 && <circle r={9} fill={`url(#${id}${ch ? 'amber' : 'pale'})`} opacity={p} />}
          </g>
        )
      })}
      {count !== undefined && (
        <g transform="translate(346 0)">
          <path d="M-36 14 V-8 L-20 -16 H20 L36 -8 V14 Z" fill={LOOK.night} />
          {Array.from({ length: 6 }, (_, i) => {
            const wx = -24 + (i % 3) * 18, wy = -6 + Math.floor(i / 3) * 10
            const on = clamp01(lit - i)
            return <rect key={i} x={wx - 6} y={wy - 3.5} width={12} height={7} rx={1.5} fill={on > 0 ? tint(LOOK.beadOff[1], LOOK.lampOn, on) : LOOK.darkLit} />
          })}
          {lit > 0 && <Glow x={0} y={0} r={56} color={LOOK.lampOn} k={Math.min(1, 0.25 + 0.12 * lit)} />}
        </g>
      )}
    </g>
  )
}

// ------------------------------------------------------------------ the models

/**
 * A model as a lantern, 76 x 120 about its centre, hanging from its hook (60 above): demand ("How many reports
 * tonight?") a round globe with its agent's icon; ttf ("How long to fix?") a tall lantern with the icon inside a ring of
 * clock ticks; doubt ("Is this report real?") a diamond with an eye. An iron frame, warm light inside in its agent's
 * colour. lit 0..1; k 0..1 the lantern forming (it grows and fades in); swing: degrees it swings on its hook as it
 * settles (follow-through).
 */
export function Lantern({ x, y, s = 1, o, kind, agent, lit = 1, k = 1, swing = 0 }: At & { kind: 'demand' | 'ttf' | 'doubt'; agent?: AgentId; lit?: number; k?: number; swing?: number }) {
  const p = clamp01(k)
  if (p <= 0) return null
  const l = clamp01(lit)
  const col = agent ? AGENT_COLOR[agent] : MODEL.deep
  const warm = MODEL.glow
  const glass = tint(MODEL.dim, tint(MODEL.glass, MODEL.core, 0.45), l)
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2
    return `M${(Math.sin(a) * 20).toFixed(1)} ${(-Math.cos(a) * 20).toFixed(1)}L${(Math.sin(a) * 25).toFixed(1)} ${(-Math.cos(a) * 25).toFixed(1)}`
  }).join('')
  const body = kind === 'demand' ? 'M0 -38 C24 -38 34 -20 34 0 C34 20 24 38 0 38 C-24 38 -34 20 -34 0 C-34 -20 -24 -38 0 -38 Z' : kind === 'ttf' ? box(-30, -38, 60, 76, 14) : 'M0 -40 L34 0 L0 40 L-34 0 Z'
  const ink = agent ? tint(col, LOOK.night, 0.25) : MODEL.deep
  return (
    <g transform={`${tf(x, y, s * mix(0.6, 1, p))} rotate(${swing.toFixed(2)} 0 -64)`} opacity={(o ?? 1) * p}>
      {l > 0 && <Glow x={0} y={0} r={LIGHT.glow.lantern.r * 1.8} color={warm} k={LIGHT.glow.lantern.k * l} />}
      <path d="M0 -62 V-46" stroke={LOOK.dark} strokeWidth={3} />
      <circle cx={0} cy={-64} r={4} fill="none" stroke={LOOK.dark} strokeWidth={2.5} />
      <path d="M-20 -40 L-14 -48 H14 L20 -40 Z" fill={LOOK.dark} />
      <RimShape d={body} fill={glass} rim={LOOK.rimMachine} w={rimW(s)} light={265} />
      {l > 0 && <ellipse rx={18} ry={22} fill={MODEL.core} opacity={0.5 * l} />}
      <path d="M0 -38 V38" stroke={LOOK.dark} strokeWidth={2} opacity={kind === 'doubt' ? 0 : 0.5} />
      {kind === 'ttf' && <path d={ticks} stroke={ink} strokeWidth={2.2} strokeLinecap="round" />}
      {agent && kind !== 'doubt' && <Icon d={AGENT_ICON[agent]} size={kind === 'ttf' ? 22 : 30} color={ink} w={2} />}
      {kind === 'doubt' && (
        <g>
          <path d="M-17 0 Q0 -13 17 0 Q0 13 -17 0 Z" fill={l > 0.4 ? MODEL.core : MODEL.dim} />
          <circle r={6} fill={MODEL.deep} />
        </g>
      )}
      <path d="M-14 38 H14 L18 46 H-18 Z" fill={LOOK.dark} />
    </g>
  )
}

// ------------------------------------------------------------------ the forecast

/** Light falling on the map where a report is likely, about its centre: a soft pool whose area is in proportion to
 * `chance` (radius 140 at a chance of 1, to where it fades); k 0..1 grows it from nothing; tilt 0..1 lays it on the
 * ground (an ellipse). */
export function Pool({ x, y, s = 1, o, chance, k = 1, tilt = 0, color = LIGHT.glow.forecast.color }: At & { chance: number; k?: number; tilt?: number; color?: string }) {
  const r = 140 * Math.sqrt(clamp01(chance)) * clamp01(k)
  if (r <= 0) return null
  const sy = 1 - 0.6 * clamp01(tilt)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <g transform={`scale(1 ${sy.toFixed(3)})`}>
        <Glow x={0} y={0} r={r * 1.5} color={color} k={0.9} />
        <circle r={r} fill={color} opacity={0.1} />
        <circle r={r * 0.3} fill={color === LIGHT.glow.forecast.color ? LIGHT.glow.forecast.core : LOOK.lampHot} opacity={0.4} />
      </g>
    </g>
  )
}

/** An evening's light: the models' violet-white (a forecast) or the citizen's amber (what a report changed). */
export type EveningTone = 'model' | 'amber'
const EVENING: Record<EveningTone, { sky: string[]; head: string; glow: string }> = {
  model: { sky: [MODEL.dim, MODEL.deep, MODEL.glass, MODEL.glow], head: MODEL.core, glow: MODEL.glow },
  amber: { sky: TIME.dusk.sky.map((q) => q[1]), head: LAMP.glass, glow: LAMP.pool },
}

/**
 * A chance as a count: ten small evenings, each a little sky over a street lamp, 44 x 52 each, in a block of two rows
 * by five (rows 1: one row of ten) about the block's centre. It fills from the left, column by column: `lit` of them
 * have their lamp on (fractional: the next one warming). `tone` lights them in the models' violet-white (default: a
 * forecast) or the citizen's amber; `tones[i]` overrides one evening (amber where a report changed it). `color`, if
 * given, replaces the lamp's glow and pool colour.
 */
export function TenEvenings({ x, y, s = 1, o, lit, rows = 2, tone = 'model', tones, color }: At & { lit: number; rows?: 1 | 2; tone?: EveningTone; tones?: (EveningTone | undefined)[]; color?: string }) {
  const id = uid(useId())
  const cols = rows === 2 ? 5 : 10
  const w = 48, h = 58
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <defs>
        <VGrad id={`${id}model`} c={EVENING.model.sky} />
        <VGrad id={`${id}amber`} c={EVENING.amber.sky} />
        <VGrad id={`${id}d`} c={[TIME.machine.sky[0][1], TIME.machine.far, TIME.night.ground]} />
      </defs>
      {Array.from({ length: 10 }, (_, i) => {
        const col = rows === 2 ? Math.floor(i / 2) : i
        const row = rows === 2 ? i % 2 : 0
        const cx = (col - (cols - 1) / 2) * w
        const cy = rows === 2 ? (row - 0.5) * h : 0
        const l = clamp01(lit - i)
        const t = tones?.[i] ?? tone
        const E = EVENING[t]
        const glow = color ?? E.glow
        return (
          <g key={i} transform={`translate(${cx} ${cy})`}>
            <rect x={-21} y={-26} width={42} height={52} rx={6} fill={`url(#${id}d)`} />
            {l > 0 && <rect x={-21} y={-26} width={42} height={52} rx={6} fill={`url(#${id}${t})`} opacity={l} />}
            {l > 0 && <ellipse cx={4} cy={22} rx={14} ry={4} fill={glow} opacity={0.6 * l} />}
            <path d="M-6 26 V-6 Q-6 -12 0 -12 H4" stroke={LOOK.dark} strokeWidth={2.6} fill="none" />
            <path d="M0 -12 L8 -12 L7 -2 H1 Z" fill={l > 0 ? tint(LOOK.lampOff, E.head, l) : LOOK.lampOff} />
            {l > 0 && <circle cx={4} cy={-7} r={10} fill={glow} opacity={0.3 * l} />}
          </g>
        )
      })}
    </g>
  )
}

/** A report's pin on the map, 48 x 66, its tip at the origin: a drop of light in its colour while open, with its bright
 * heart; closed 0..1 turns it the chief's green and draws its tick; squash: KIT's k about its tip as it lands on the map. */
export function Pin({ x, y, s = 1, o, closed = 0, color = LOOK.amber, squash = 0 }: At & { closed?: number; color?: string; squash?: number }) {
  const id = uid(useId())
  const d = 'M0 0 C-12 -18 -24 -30 -24 -44 A24 24 0 1 1 24 -44 C24 -30 12 -18 0 0 Z'
  const c = clamp01(closed)
  const col = tint(color, CHIEF_COLOR, c)
  const [sx, sy] = squashOf(squash, 0.18)
  return (
    <g transform={`${tf(x, y, s)} scale(${sx.toFixed(3)} ${sy.toFixed(3)})`} opacity={o}>
      <defs>
        <radialGradient id={`${id}p`} cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor={tint(col, LOOK.white, 0.45)} />
          <stop offset="0.6" stopColor={col} />
          <stop offset="1" stopColor={tint(col, LOOK.night, 0.45)} />
        </radialGradient>
      </defs>
      <ellipse rx={12} ry={3.5} fill={LOOK.shadow} opacity={0.6} />
      <Glow x={0} y={-44} r={60} color={col} k={0.5} />
      <path d={d} fill={`url(#${id}p)`} />
      <circle cy={-44} r={9} fill={LOOK.lampHot} opacity={0.9 * (1 - c)} />
      {c > 0 && <path d="M-11 -44 L-3 -35 L12 -53" fill="none" stroke={LOOK.night} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - c} />}
    </g>
  )
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * A page of the city's tear-off calendar, 160 x 180 about its centre: warm paper giving a soft light, the month large on
 * its rani band (64 units, as a tear-off calendar's band is), the day larger under it (80 units). Two words only and
 * both big, so neither falls under 18 px wherever a beat puts the page (gate M3: at s 0.42 in beat 2's room the month is
 * about 19 px at 1280x720). Defaults to the summit's evening (loop.figs.json). `weekday` is accepted and not drawn (a
 * weekday small enough to fit was a 7 px word). mark 0..1 rings the day, drawn on like a pen, in `ring` (default the
 * citizen's amber, LAMP.amber; red is only ever a report's mark).
 */
export function CalendarPage({ x, y, s = 1, o, r = 0, day, month, mark = 0, ring = LAMP.amber }: At & { r?: number; day?: string; month?: string; weekday?: string; mark?: number; ring?: string }) {
  const id = uid(useId())
  const date = summit.evening.date
  const dd = day ?? (date ? String(Number(date.slice(8, 10))) : '')
  const mm = month ?? (date ? MONTHS[Number(date.slice(5, 7)) - 1] : '')
  const m = clamp01(mark)
  return (
    <g transform={tf(x, y, s, r)} opacity={o}>
      <defs>
        <VGrad id={`${id}p`} c={[LOOK.paper, LOOK.paperShade]} />
      </defs>
      <Glow x={0} y={0} r={170} color={LOOK.lampOn} k={0.35} />
      <rect x={-74} y={-80} width={160} height={180} rx={12} fill={LOOK.shadow} opacity={0.35} />
      <rect x={-80} y={-90} width={160} height={180} rx={12} fill={`url(#${id}p)`} />
      <path d="M-80 -18 V-78 Q-80 -90 -68 -90 H68 Q80 -90 80 -78 V-18 Z" fill={LOOK.rani} />
      {[-44, 44].map((rx) => <rect key={rx} x={rx - 5} y={-102} width={10} height={24} rx={5} fill={LOOK.dark} />)}
      {mm && <text x={0} y={-32} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={64} fill={LOOK.cream}>{mm}</text>}
      {m > 0 && <circle cx={0} cy={38} r={50} fill="none" stroke={ring} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - m} strokeLinecap="round" transform="rotate(-90 0 38)" />}
      {dd && <text x={0} y={66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill={LOOK.paperInk}>{dd}</text>}
    </g>
  )
}

// ------------------------------------------------------------------ the loop's stops

/** The five stops' marks (Report, Signals, History, Models, Forecast), 48 across, about their centre, drawn in light: a
 * phone with a rising spark; beads into a vessel; a wall of lit nights; a tree; light on the map. on 0..1 lights it. */
const STOP_MARK = [
  'M-9 -6 H9 V20 H-9 Z M0 -12 V-22',
  'M-16 4 Q-16 20 0 20 Q16 20 16 4 Z M-8 -14 V-8 M0 -20 V-12 M8 -14 V-8',
  'M-20 -16 H20 V18 H-20 Z M-20 -4 H20 M-20 8 H20 M-7 -16 V18 M7 -16 V18',
  'M0 20 V2 M0 2 L-12 -8 M0 2 L12 -8 M0 -4 V-16 M-12 -8 L-16 -18 M12 -8 L16 -18',
  'M-20 14 L-6 6 L6 12 L20 4 M0 -20 V-2',
]

export function StopIcon({ x, y, s = 1, o, stop, color = LOOK.cream, on = 0 }: At & { stop: 0 | 1 | 2 | 3 | 4; color?: string; on?: number }) {
  const l = clamp01(on)
  const c = tint(color, LOOK.amber, l)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      {l > 0 && <Glow x={0} y={0} r={46} color={LOOK.amber} k={0.7 * l} />}
      <path d={STOP_MARK[stop]} fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      {stop === 0 && <circle cy={-24} r={4} fill={LOOK.amber} />}
      {stop === 1 && [-8, 0, 8].map((dx) => <circle key={dx} cx={dx} cy={10} r={3.5} fill={c} />)}
      {stop === 3 && [-16, 16, 0].map((dx, i) => <circle key={i} cx={dx} cy={i === 2 ? -18 : -20} r={3.5} fill={c} />)}
      {stop === 4 && <circle cy={-2} r={5} fill={LOOK.amber} />}
    </g>
  )
}
