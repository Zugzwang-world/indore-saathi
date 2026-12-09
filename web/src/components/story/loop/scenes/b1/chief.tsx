// Beat 1, step 2: "One chief, four agents" (7 s). One chief hands each report to the right AI agents.
// The camera rises from BCC into the night above it, where the chief stands with the eight agents round him (as at the
// loop's centre); BCC sinks to a lit roof at the foot of the frame. The three cards lift on arcs and gather by him; he reads
// each (its telling words light), then hands it on: the bins to Sanitation, the jam to Traffic, the dark road, divided in
// two, to Women safety and Streetlights. Four agents lit, each holding its card; four wait. Timeline: docs/loop2/lanes/S1.md.
import type { AgentId } from '../../../../../../shared/types'
import type { SummitReportId } from '../../data'
import type { SceneArgs } from '../../engine/types'
import { C, FONT_DISPLAY } from '../../engine/kit'
import { AGENT_NAME, Agent, Chief, ReportCard } from '../../cast'
import { Camera, lensAt, phase, pose, sway, track, type Shot } from '../../kit'
import { Bcc } from './bcc'
import { LEN as STEP1, SHOTS as R1_SHOTS, evening } from './reports'
import { CARD, SPOT, onFrame } from './staging'

export const LEN = 7000
export const FIGURE_AT = 4900
export const KEYS = [1600, 3600]

/** The rise: from step 1's hold up into the night above BCC, wider, BCC a lit strip at the foot of the frame. */
const HOLD = R1_SHOTS[R1_SHOTS.length - 1]
export const SHOTS: Shot[] = [
  { at: 0, x: HOLD.x, y: HOLD.y, zoom: HOLD.zoom },
  { at: 200, x: HOLD.x, y: HOLD.y, zoom: HOLD.zoom },
  { at: 1700, x: 800, y: -170, zoom: 0.8, ease: 'inOut' },
]

export const CHIEF = { x: SPOT.chief.x, y: SPOT.chief.y, s: 1 }
/** The eight round him on a ring seen in perspective: the four that light at the front, the four that wait behind. */
export const AGENTS: { id: AgentId; x: number; y: number; s: number }[] = [
  { id: 'water', x: 300, y: -250, s: 0.8 },
  { id: 'roads', x: 500, y: -290, s: 0.8 },
  { id: 'emergency', x: 1100, y: -290, s: 0.8 },
  { id: 'event_ops', x: 1300, y: -250, s: 0.8 },
  { id: 'sanitation', x: 420, y: -96, s: 1 },
  { id: 'traffic', x: 650, y: -60, s: 1 },
  { id: 'women_safety', x: 950, y: -60, s: 1 },
  { id: 'streetlights', x: 1180, y: -96, s: 1 },
]
const at = (id: AgentId) => AGENTS.find((a) => a.id === id)!
/** An agent's front hand holding a card up (Agent's armF 100), in the scene. */
const handOf = (id: AgentId) => { const a = at(id); return { x: a.x + 75 * a.s, y: a.y - 104 * a.s - 28 * a.s } }

const ORDER: SummitReportId[] = ['garbage', 'traffic', 'dark']
/** The fan by the chief's side where the cards gather, and the place beside him where he reads one. */
const FAN: Record<SummitReportId, { x: number; y: number; r: number }> = {
  garbage: { x: 520, y: -520, r: -9 },
  traffic: { x: 548, y: -500, r: -3 },
  dark: { x: 576, y: -480, r: 3 },
}
const READ = { x: 1070, y: -520, s: 0.8 }
const FAN_S = 0.5

/** Each card's moments (step 2's ms): leave, reach the fan, go to the reading place, read, hand on. */
const PLAN: Record<SummitReportId, { lift: number; fan: number; toRead: number; read: number; hand: number; land: number; to: AgentId[] }> = {
  garbage: { lift: 120, fan: 1300, toRead: 1700, read: 1900, hand: 2200, land: 2520, to: ['sanitation'] },
  traffic: { lift: 220, fan: 1450, toRead: 2520, read: 2640, hand: 2840, land: 3160, to: ['traffic'] },
  dark: { lift: 360, fan: 1600, toRead: 3160, read: 3320, hand: 4160, land: 4460, to: ['women_safety', 'streetlights'] },
}

/** The word ranges [from, to) that tell what is wrong in a report's words. */
const TELLING: Record<SummitReportId, string[][]> = {
  garbage: [['bins'], ['overflowing']],
  traffic: [['stuck'], ['nothing', 'is', 'moving']],
  dark: [['street', 'lights', 'are', 'off'], ['unsafe', 'to', 'walk']],
}
function telling(id: SummitReportId, text: string): [number, number][] {
  const ws = text.toLowerCase().split(/\s+/).map((w) => w.replace(/[^a-z0-9]/g, ''))
  const out: [number, number][] = []
  for (const ph of TELLING[id]) {
    const i = ws.findIndex((_, k) => ph.every((p, j) => ws[k + j] === p))
    if (i >= 0) out.push([i, i + ph.length])
  }
  return out
}

function quad(p: number, a: { x: number; y: number }, b: { x: number; y: number }, lift: number) {
  const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - lift
  const u = 1 - p
  return { x: u * u * a.x + 2 * u * p * cx + p * p * b.x, y: u * u * a.y + 2 * u * p * cy + p * p * b.y }
}

/** Card `id` at u (step 2's ms): where, how large, how tilted, how lit; `twin` the dark road's second copy. */
function cardAt(id: SummitReportId, u: number, twin = false) {
  const P = PLAN[id]
  const home = { x: CARD[id].x, y: CARD[id].y }
  const fan = FAN[id]
  if (u < P.toRead) {
    const dip = u < P.lift ? 6 * Math.sin(Math.PI * (u / Math.max(1, P.lift))) : 0
    const p = phase(u, P.lift, P.fan - P.lift, 'inOut')
    const q = quad(p, home, fan, 260)
    const s0 = 1 / R1_SHOTS[R1_SHOTS.length - 1].zoom
    return { x: q.x, y: q.y + dip, s: s0 + (FAN_S - s0) * p, r: fan.r * p, compact: false }
  }
  if (u < P.hand) {
    const p = phase(u, P.toRead, P.read - P.toRead, 'snap')
    const q = quad(p, fan, READ, 60)
    return { x: q.x, y: q.y, s: FAN_S + (READ.s - FAN_S) * p, r: fan.r * (1 - p), compact: false }
  }
  const target = handOf(P.to[twin ? 1 : 0])
  const split = id === 'dark' ? phase(u, P.hand - 200, 200, 'out') * (twin ? 1 : -1) * 40 : 0
  const from = { x: READ.x + split, y: READ.y - Math.abs(split) * 0.3 }
  const p = phase(u, P.hand, P.land - P.hand, 'snap')
  const q = quad(p, from, target, 140)
  return { x: q.x, y: q.y, s: READ.s + (0.8 - READ.s) * p, r: (twin ? 6 : -6) * Math.sin(Math.PI * p), compact: p > 0.5 }
}

export function OneChief(a: SceneArgs) {
  const u = a.t - STEP1
  const reading = ORDER.find((id) => u >= PLAN[id].toRead && u < PLAN[id].hand)
  const chief = pose(u, [
    [0, { look: 0, read: 0, armF: 12, armB: 12, glow: 0.6 }],
    [1500, { glow: 0.9 }, 'out'],
    [1700, { look: 0.6, armF: 40 }, 'inOut'],
    [2100, { armF: 30 }],
    [2200, { armF: 70, look: -0.3 }, 'snap'],
    [2520, { armF: 24, look: 0.6 }, 'inOut'],
    [2840, { armF: 70, look: -0.2 }, 'snap'],
    [3160, { armF: 30, look: 0.7 }, 'inOut'],
    [4160, { armF: 44, armB: 44 }, 'inOut'],
    [4460, { armF: 80, armB: 80, look: 0 }, 'snap'],
    [4900, { armF: 12, armB: 12, glow: 0.7 }, 'inOut'],
  ], { armF: 80, look: 60 })
  const lit = (id: AgentId) => {
    const card = ORDER.find((r) => PLAN[r].to.includes(id))
    if (!card) return 0
    const l = PLAN[card].land
    return track(u, [[l - 100, 0], [l + 220, 1, 'out']])
  }
  const named = phase(u, 1500, 400, 'out')
  const breathe = (seed: number) => 0.5 + 0.5 * sway(seed, a.life, 0.25)
  return (
    <g>
      <Camera t={u} view={a.view} shots={SHOTS} life={a.life} drift={u >= FIGURE_AT ? 3 : 0}>
        <Bcc {...evening(STEP1, a.life, a.view)} />
        <ellipse cx={CHIEF.x} cy={-170} rx={640} ry={150} fill={C.kind.place} opacity={0.06 * named} />
        {AGENTS.filter((g) => g.s < 1).map((g) => (
          <Agent key={g.id} id={g.id} x={g.x} y={g.y} s={g.s} lit={0} o={0.75} pose={{ look: 0.4 * sway(g.x, a.life, 0.1) }} />
        ))}
        <Chief x={CHIEF.x} y={CHIEF.y} s={CHIEF.s} pose={{ ...chief, glow: chief.glow + 0.08 * breathe(5) }} />
        {named > 0 && (
          <text x={CHIEF.x - 110} y={CHIEF.y - 230} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={40} fill={C.fg} opacity={named}>{a.say('chief')}</text>
        )}
        {AGENTS.filter((g) => g.s >= 1).map((g) => {
          const l = lit(g.id)
          const card = ORDER.find((r) => PLAN[r].to.includes(g.id))!
          const holds = u >= PLAN[card].land
          return (
            <g key={g.id}>
              <Agent id={g.id} x={g.x} y={g.y} s={g.s} lit={l} pose={{ armF: holds ? 100 : 14 + 80 * phase(u, PLAN[card].land - 240, 240, 'out'), look: holds ? 0.5 : 0 }}
                holding={holds ? <ReportCard id={card} x={0} y={-28} s={0.8} compact /> : undefined} />
              {l > 0 && (
                <text x={g.x} y={g.y + 46} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={34} fill={C.agent[g.id]} opacity={Math.min(1, l)}>{AGENT_NAME[g.id]}</text>
              )}
            </g>
          )
        })}
        {ORDER.flatMap((id) => {
          const rep = a.summit.reports.find((r) => r.id === id)
          if (!rep) return []
          const P = PLAN[id]
          if (u >= P.land) return []
          const copies = id === 'dark' && u >= P.hand - 200 ? [false, true] : [false]
          const dim = reading && reading !== id && u < P.toRead ? 0.6 : 1
          const hot = telling(id, rep.text)
          const hotK = phase(u, P.read, Math.max(200, (P.hand - P.read) * 0.7), 'out')
          return copies.map((twin) => {
            const c = cardAt(id, u, twin)
            return (
              <ReportCard key={`${id}${twin ? '2' : ''}`} id={id} x={c.x} y={c.y} s={c.s} r={c.r} o={dim} compact={c.compact}
                hot={u >= P.read ? hot : undefined} hotK={hotK} />
            )
          })
        })}
      </Camera>
      <text x={1560} y={876} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={28} fill={C.muted}>{a.say('sample')}</text>
    </g>
  )
}

/** Where the dark road's card sits on the last frame (in Women safety's hands): beat 2 opens on it. */
export function handOut() {
  const lens = lensAt(LEN, SHOTS)
  const h = handOf('women_safety')
  const p = onFrame(lens, 0.5, h.x, h.y)
  return { x: Math.round(p.x), y: Math.round(p.y), s: Math.round(p.z * 0.8 * 1000) / 1000 }
}
