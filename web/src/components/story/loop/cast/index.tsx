// The shared cast (B13; CAST owns this folder). Stubs by the lead at T+0 so every beat can block: each piece is a plain
// shape of about the right size with its name. Each piece is drawn about its own origin (the feet, or a thing's centre),
// takes { x, y, s } and its own few props, and never reads the clock: a scene gives it poses and progress.
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../../shared/types'
import type { BucketId } from '../data'
import { C, FONT_TEXT, tf } from '../engine/kit'

export interface At { x: number; y: number; s?: number }

function Stub({ x, y, s = 1, w, h, name, fill = C.surface, feet = true, o = 1 }: At & { w: number; h: number; name: string; fill?: string; feet?: boolean; o?: number }): ReactElement {
  const y0 = feet ? -h : -h / 2
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <rect x={-w / 2} y={y0} width={w} height={h} rx={Math.min(10, w / 4)} fill={fill} stroke={C.ring} strokeWidth={2} />
      <text x={0} y={y0 + h / 2 + 6} textAnchor="middle" fontFamily={FONT_TEXT} fontSize={14} fill={C.fg}>{name}</text>
    </g>
  )
}

// People
export const Citizen = (p: At & { look: 0 | 1 | 2 | 3; phone?: number; glow?: number }) => <Stub {...p} w={46} h={130} name="Citizen" fill={(p.glow ?? 0) > 0.5 ? C.accentInk : C.surface} />
export const CrewWorker = (p: At & { walk?: number; broom?: boolean }) => <Stub {...p} w={46} h={130} name="Crew" />
// City
export const Rajwada = (p: At & { lit?: number }) => <Stub {...p} w={260} h={300} name="Rajwada" />
export const Lamp = (p: At & { on?: number }) => <Stub {...p} w={16} h={150} name="" fill={(p.on ?? 0) > 0.5 ? C.accent : C.surface} />
export const Stall = (p: At) => <Stub {...p} w={120} h={110} name="Stall" />
export const CrewCart = (p: At) => <Stub {...p} w={110} h={70} name="Cart" />
export const PlaceLamp = (p: At & { on?: number }) => <circle cx={p.x} cy={p.y} r={7 * (p.s ?? 1)} fill={(p.on ?? 0) > 0.5 ? C.accent : C.map.lit} />
export const Pin = (p: At & { closed?: number }) => <Stub {...p} w={34} h={46} name={(p.closed ?? 0) > 0.5 ? 'ok' : 'pin'} />
export const Colour = (p: At & { k: number }) => <circle cx={p.x} cy={p.y} r={60 * p.k * (p.s ?? 1)} fill={C.kind.event} opacity={0.4} />
// System
export const ReportChip = (p: At & { own?: boolean; words?: string; tags?: AgentId[] }) => <Stub {...p} w={p.words ? 300 : 120} h={56} feet={false} name={p.words ?? 'Report'} fill={p.own ? C.accent : C.surface} />
export const Chief = (p: At & { busy?: number }) => <Stub {...p} w={120} h={120} feet={false} name="Chief" />
export const AgentNode = (p: At & { id: AgentId; lit?: number }) => <Stub {...p} w={70} h={70} feet={false} name={p.id.slice(0, 6)} fill={(p.lit ?? 0) > 0.5 ? C.agent[p.id] : C.surface} />
export const SignalToken = (p: At & { bucket: BucketId; changed?: number; label?: string }) => <Stub {...p} w={64} h={30} feet={false} name={p.label ?? p.bucket} fill={(p.changed ?? 0) > 0.5 ? C.accent : C.surface} />
export const Seal = (p: At & { kind: 'demand' | 'ttf' | 'doubt'; agent?: AgentId; k?: number }) => <Stub {...p} w={64} h={64} feet={false} name={p.kind} fill={C.model} o={p.k ?? 1} />
export const StopIcon = (p: At & { stop: 0 | 1 | 2 | 3 | 4 }) => <Stub {...p} w={40} h={40} feet={false} name={String(p.stop)} />
