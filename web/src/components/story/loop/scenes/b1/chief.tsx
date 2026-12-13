// Beat 1, step 2: "One chief, four agents" (7 s). One chief hands each report to the right AI agents.
// The camera rises from BCC's hold into the night above it, where the chief stands, large, the focal point, with the eight
// agents round him (as at the loop's centre); BCC sinks to a lit strip at the foot of the frame. The three cards lift on
// arcs and gather in a fan at his side; he reads each (its telling words light), then hands it on. Each agent takes its card
// with a gesture (a dip, a reach, a small hop on the catch, then holds it up); the dark road's card is torn in two in plain
// sight and goes two ways, to Women safety on the left and Streetlights on the right. The four that wait are unlit but
// alive: they breathe and glance at what passes. Timeline: docs/loop2/lanes/S1.md.
import type { AgentId } from '../../../../../../shared/types'
import type { SummitReportId } from '../../data'
import type { SceneArgs } from '../../engine/types'
import { C } from '../../engine/kit'
import { LAMP, Label, PAPER, REPORT_LIGHT, TIME } from '../../art'
import { AGENT_COLOR, Agent, Chief, ReportCard, agentAct, agentHold, chiefHandAt, chiefThrow } from '../../cast'
import { Camera, Glow, lensAt, phase, pose, sway, track, type Shot } from '../../kit'
import { Bcc } from './bcc'
import { LEN as STEP1, WORD, evening } from './reports'
import { railEdgeOnStage } from '../../engine/stage'
import { CARD, FRAME, onFrame } from './staging'
import { OLD_END, WARP, newOf, oldOf, oldOf1 } from './cues'

/** B16 (R81): the step on stage, at rate 1. Its choreography stays in its old ms (round 3's, below); oldOf() (cues.ts) maps
 *  the step's clock onto it, slower where a card is thrown and pausing where words are read, so it passes the pacing
 *  rule without a single pose being redrawn. */
export const LEN = WARP[WARP.length - 1][0]
export const FIGURE_AT = newOf(6300)
export const KEYS = [newOf(1200), newOf(3620), newOf(6300)]
/** The old clock's moment the step's figure stands (the camera's drift starts there): the last landing. */
const OLD_FIG = 6300

/** The rise: from step 1's hold up into the night above BCC; the chief large, BCC a lit strip at the foot. */
export const SHOTS: Shot[] = [
  { at: 0, ...FRAME.hold1 },
  { at: 450, ...FRAME.hold1 },
  { at: 1200, x: 800, y: -250, zoom: 1.12, ease: 'inOut' },
  // list 10: the pull back begins as the dark road's halves fly, so Streetlights' catch at the right stays in frame
  { at: 4400, x: 800, y: -250, zoom: 1.12 },
  // B16: the first pull back ends as the dark road's halves land (5050), so the two names land on a still frame
  { at: 5050, x: 803, y: -282, zoom: 0.97, ease: 'inOut' },
  { at: 5300, x: 803, y: -282, zoom: 0.97 },
  // addendum A: the end frame pulls back to the whole flow (reports, the chief, all eight agents in two ranks)
  { at: 6100, x: 805, y: -314, zoom: 0.92, ease: 'inOut' },
]

export const CHIEF = { x: 800, y: -230, s: 1.35 }
/** Addendum A: the poster's lens, and the four that wait as a back rank either side of the chief (world units). */
// B16 round 2: round 3's moment again (the dark road's two act as the camera pulls back); the warp no longer pauses
const POSTER_AT = 5300
/** B15 (C46, R66): at the end of 1.2 the jam's and the dark road's cards and their agents step back to about 40%; the bins
 *  card and Sanitation stay bright, and one label lands: "We follow this one." */
// B16 round 2: "We follow this one." lands with the agents' label and the dark road's two names: the step's one last landing
const FOLLOW_AT = POSTER_AT + 300
const FOLLOW_DIM = 0.6
/** How far a card's things step back at u (1 the bins, the one we follow). */
const keepOf = (u: number, id: SummitReportId) => (id === 'garbage' ? 1 : 1 - FOLLOW_DIM * phase(u, FOLLOW_AT, 500, 'inOut'))
const BACK: Partial<Record<AgentId, { x: number; y: number }>> = {
  water: { x: 434, y: -385 }, roads: { x: 601, y: -385 }, emergency: { x: 1070, y: -385 }, event_ops: { x: 1261, y: -385 },
}
const BACK_S = 0.78
/** The sample tag's place on the end frame (stage units): right-aligned just left of the first card, level with the row. */
const SAMPLE_AT = { x: 184, y: 670 }
/** Gate 2's left pillar top in step 1's hold (world units): the chief stands on it, solid, before he rises. */
const GATE_LAMP = { x: 850, y: 510 - 252 * 0.34 }
const S0 = 0.34
/** The four that light stand at the front, the dark road's two at the outer ends (so its card goes two ways); the four
 * that wait stand behind, smaller. */
export const AGENTS: { id: AgentId; x: number; y: number; s: number; front: boolean }[] = [
  // the agents that wait: faint silhouettes far off, behind and to the sides (S1 list 3: four must read as four)
  { id: 'water', x: 150, y: -330, s: 0.55, front: false },
  { id: 'roads', x: 330, y: -360, s: 0.55, front: false },
  { id: 'emergency', x: 1270, y: -360, s: 0.55, front: false },
  { id: 'event_ops', x: 1450, y: -330, s: 0.55, front: false },
  // stepped down (ART, 00:35): smaller than round 1's 1.25, so the chief leads
  // the four that light: one ground line, closer to the chief, larger than the waiting ones but under him
  // S1 list 4: twice round 2's size, down in the lower third of the frame
  // S1 list 5: staggered in depth (the outer two nearer and larger, the inner two a step back)
  { id: 'women_safety', x: 230, y: 70, s: 2.2, front: true },
  { id: 'sanitation', x: 600, y: 10, s: 1.9, front: true },
  { id: 'traffic', x: 1010, y: 20, s: 1.95, front: true },
  { id: 'streetlights', x: 1380, y: 60, s: 2.15, front: true },
]
const at = (id: AgentId) => AGENTS.find((a) => a.id === id)!
/** The four names on one baseline (list 6), under the nearest's feet. */
const NAME_Y = 112
/** An agent's front hand holding a card up (Agent's armF 100: hand at 30 + 45, -96 - 8), with the card above it. */
const handOf = (id: AgentId) => { const a = at(id); return { x: a.x + 75 * a.s, y: a.y - 104 * a.s - 30 * a.s } }

const ORDER: SummitReportId[] = ['garbage', 'traffic', 'dark']
/** The fan at the chief's side where the cards gather, and the place at his other side where he reads one. */
const FAN: Record<SummitReportId, { x: number; y: number; r: number }> = {
  garbage: { x: 700, y: -400, r: -10 },
  traffic: { x: 726, y: -388, r: -4 },
  dark: { x: 752, y: -376, r: 2 },
}
const READ = { x: 1080, y: -440, s: 1.0 }
const FAN_S = 0.5
const HOLD_S = 0.8

/** Each card's moments (step 2's ms): leave, reach the fan, go to the reading place, read, hand on, land. */
const PLAN: Record<SummitReportId, { lift: number; fan: number; toRead: number; read: number; hand: number; land: number; to: AgentId[] }> = {
  // S1 list 7 (truth): each card is read, thrown and lands, and its agent lights, before the next card comes up
  garbage: { lift: 120, fan: 1150, toRead: 1760, read: 1900, hand: 2250, land: 2900, to: ['sanitation'] },
  traffic: { lift: 200, fan: 1250, toRead: 3050, read: 3150, hand: 3330, land: 3620, to: ['traffic'] },
  dark: { lift: 280, fan: 1350, toRead: 3700, read: 3800, hand: 4600, land: 5050, to: ['women_safety', 'streetlights'] },
}
/** List 5: the dark road's card is thrown whole towards the two, and splits mid-air (at SPLIT of its flight), each half
 * going on to its own agent. */
const SPLIT = 0.02
/** The hold: his hand raised over his head, where every route leaves from (M7 #7). */
const HOLD_POSE = { armF: 178, look: 0, glow: 0.95 }
const HELD: [AgentId, SummitReportId][] = [['women_safety', 'dark'], ['sanitation', 'garbage'], ['traffic', 'traffic'], ['streetlights', 'dark']]
/** M7 #8: the dark road's two slips each carry that agent's part of her one report ("Street lights are off on the BCC
 * parking road. It feels unsafe to walk."), on two lines; the others their one line. */
const SLIP: Partial<Record<AgentId, [string, string]>> = { women_safety: ['Dark road:', 'unsafe to walk'], streetlights: ['Dark road:', 'lights off'] }
const slipW = (ag: AgentId, id: SummitReportId) => { const two = SLIP[ag]; return two ? Math.max(...two.map((l) => l.length)) * 16 + 40 : WORD[id].length * 17 + 40 }
const slipH = (ag: AgentId) => (SLIP[ag] ? 96 : 64)
/** The city's far line behind the forecourt (world units): low roofs, a dome and a tower, standing on its horizon. */
const FAR_LINE = (() => {
  const H = -410
  const tops = [[-1400, 40], [-1150, 70], [-950, 52], [-700, 90], [-480, 60], [-260, 110], [-60, 64], [160, 84], [380, 58], [560, 120], [760, 70], [980, 96], [1180, 62], [1420, 104], [1640, 66], [1880, 88], [2120, 56], [2400, 76], [2700, 50], [3000, 0]]
  let d = `M-1600 ${H} V${H - 40}`
  for (const [x, h] of tops) d += ` H${x - 40} V${H - h}`
  d += ` V${H} Z M520 ${H - 120} A44 44 0 0 1 608 ${H - 120} Z M1440 ${H - 104} V${H - 168} H1458 V${H - 104} Z`
  return d
})()
// list 10: the tear is the beat: in his hands (from TEAR, over TEAR_DUR), the two halves held apart a beat, then thrown
const TEAR = 4000
const TEAR_DUR = 320
const SEP = 46
void SPLIT
/** The tear's ragged line through the card's middle (card units), and the two halves it leaves. */
const RAG = 'L6 -300 L-7 -70 L8 -36 L-6 -2 L9 30 L-5 64 L4 300'
void RAG

/** The word ranges that tell what is wrong in a report's words. */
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

/** Card `id` at u (step 2's ms): where, how large, how tilted; `twin` the dark road's second half. */
function cardAt(id: SummitReportId, u: number, twin = false) {
  const P = PLAN[id]
  const fan = FAN[id]
  if (u < P.toRead) {
    // step 1's hold ends with each report as its slip (0.95 on the frame); it flies as the slip, growing to the full
    // card's width, and opens into the card in his hands
    const s0 = (0.95 * CARD[id].s) / FRAME.hold.zoom
    const dip = u < P.lift ? 6 * Math.sin(Math.PI * (u / Math.max(1, P.lift))) : 0
    // list 5: they rise with the tilt, a little ahead of it (30 ms), so they lead the camera and stay in frame
    const p = phase(u + 30, 450 + (P.lift - 120) * 0.5, 750, 'inOut')
    const q = quad(p, CARD[id], fan, 20)
    // S1 list 5 (item 4): they stay slips in the fan (no words too small to read); one opens to be read
    const sc = s0 + ((FAN_S * 400) / 120 - s0) * p
    return { x: q.x, y: q.y + dip, s: sc, r: fan.r * p, compact: true }
  }
  const side = twin ? 1 : -1
  if (u < P.hand) {
    const p = phase(u, P.toRead, P.read - P.toRead, 'snap')
    const q = quad(p, fan, READ, 60)
    const tk = id === 'dark' ? phase(u, TEAR, TEAR_DUR, 'inOut') : 0
    return { x: q.x + side * SEP * tk * READ.s, y: q.y + 6 * tk, s: FAN_S + (READ.s - FAN_S) * p, r: fan.r * (1 - p) + side * 6 * tk, compact: false }
  }
  if (id === 'dark') {
    const p = phase(u, P.hand, P.land - P.hand, 'inOut')
    const o = { x: READ.x + side * SEP * READ.s, y: READ.y + 6 }
    const q = quad(p, o, handOf(twin ? P.to[1] : P.to[0]), 140)
    return { x: q.x, y: q.y, s: READ.s + (HOLD_S - READ.s) * p, r: side * 6 * (1 - p) + 6 * Math.sin(Math.PI * p), compact: p > 0.55 }
  }
  const p = phase(u, P.hand, P.land - P.hand, 'inOut')
  const q = quad(p, READ, handOf(P.to[0]), 140)
  return { x: q.x, y: q.y, s: READ.s + (HOLD_S - READ.s) * p, r: -6 * (1 - p) + 6 * Math.sin(Math.PI * p), compact: p > 0.55 }
}

/** An agent that takes its card: a dip (anticipation), a reach up and lean towards it, a small hop on the catch, then it
 * holds the card up. Before and after, it breathes. */
function Taker({ g, card, u, life }: { g: (typeof AGENTS)[number]; card: SummitReportId; u: number; life: number }) {
  const land = PLAN[card].land
  const dip = phase(u, land - 420, 120, 'out') * (1 - phase(u, land - 300, 160, 'out'))
  const reach = phase(u, land - 300, 220, 'out')
  const hop = Math.sin(Math.PI * phase(u, land, 260, 'out'))
  const holds = u >= land
  // a step below the chief (ART, 00:35): an agent lights to 0.7 when its card lands, never to full
  // its lamp flares on the catch, then settles a step below the chief
  const lit = track(u, [[land - 100, 0], [land + 120, 1, 'out'], [land + 650, 0.7, 'inOut']])
  const lean = (g.x < 800 ? 1 : -1) * (5 * reach * (1 - phase(u, land + 100, 300, 'inOut')))
  // it wakes as the chief turns to it (reads its card): eyes on, a small stretch
  const wakeAt = land - 120
  const wake = phase(u, wakeAt, 300, 'out')
  const stretch = Math.sin(Math.PI * phase(u, wakeAt, 520, 'inOut'))
  const breath = 1 + 0.012 * sway(g.x, life, 0.3) + 0.06 * stretch
  const arm = holds ? 150 - 50 * phase(u, land + 60, 260, 'out') : 14 + 136 * reach
  // then a second in character (CAST-T's agentAct): a broom, a whistle, a bulb up its ladder, a torch; Women safety
  // keeps the dark road's half in hand (beat 2 opens on it)
  const ACT = land + 140
  // list 6: a held action with its tool (CAST-T's agentHold after the act), so the four read as four different workers
  const act = u < ACT ? null : u < ACT + 520 ? agentAct(g.id, u, ACT) : agentHold(g.id)
  const keep = g.id === 'women_safety'
  // the report's own colour stays with it to the end of its route: an agent whose colour is not the report's (Streetlights
  // with the dark road's half) lights only a little in its own colour and glows in the report's
  const own = ({ garbage: 'sanitation', traffic: 'traffic', dark: 'women_safety' } as const)[card] === g.id
  const l0 = act ? Math.max(lit, act.flare ?? 0) : lit
  return (
    <g transform={`translate(${g.x} ${g.y + 6 * dip - 10 * hop}) rotate(${lean}) scale(1 ${breath})`}>
      {!own && lit > 0 && <Glow x={0} y={-70 * g.s} r={150 * g.s} color={REPORT_LIGHT[card]} k={0.75 * lit} />}
      <Agent id={g.id} x={0} y={0} s={g.s} lit={Math.max(0.22 * wake, own ? l0 : 0.35 * l0)} {...(act ?? {})}
        pose={act ? (keep ? { ...act.pose, armF: 100 } : act.pose) : { armF: arm, look: holds ? 0.5 : 0.3 * reach + 0.2 * stretch, brow: 0.5 * stretch }}
        holding={holds && (!act || keep) && u < POSTER_AT + 500 ? <ReportCard id={card} x={0} y={-30} s={HOLD_S / g.s} compact /> : undefined} gear />
    </g>
  )
}

export function OneChief(a: SceneArgs) {
  const u = oldOf(a.t - STEP1)
  // B16: a name the camera has moved is not a new landing for the pacing probe (it was read where it landed)
  const moved = u >= 4400
  const reading = ORDER.find((id) => u >= PLAN[id].toRead && u < PLAN[id].hand)
  const chief = pose(u, [
    [0, { look: 0, armF: 12, armB: 12, glow: 0.6 }],
    [1500, { glow: 0.9 }, 'out'],
    [1700, { look: 0.6, armF: 40 }, 'inOut'],
    [2100, { armF: 30 }],
    [2200, { armF: 70, look: -0.4 }, 'snap'],
    [2520, { armF: 24, look: 0.6 }, 'inOut'],
    [2950, { armF: 40, look: 0.6 }, 'inOut'],
    [3270, { armF: 70, look: 0.3 }, 'snap'],
    [3590, { armF: 30, look: 0.7 }, 'inOut'],
    [3950, { armF: 60, armB: 58, look: 0.5 }, 'inOut'],
    [4320, { armF: 70, armB: 80, look: 0.2 }, 'inOut'],
    [4700, { armF: 90, armB: 90, look: 0 }, 'snap'],
    [5600, { armF: 12, armB: 12, glow: 0.7 }, 'inOut'],
  ], { armF: 80, look: 60 })
  // S1 list 5: he throws each card on an arc (CAST-T's chiefThrow), one agent per beat; the dark road's goes whole
  // towards the two and splits mid-air
  let thrown = chief
  const holdK = phase(u, POSTER_AT, 700, 'inOut')
  for (const id of ORDER) {
    const P = PLAN[id]
    // M7: after the last throw his hand stays out toward the last he sent to
    const last = id === ORDER[ORDER.length - 1]
    if (u < P.hand - (last ? 200 : 300) || (!last && u > P.hand + 650)) continue
    const A = handOf(P.to[0]), B = handOf(P.to[P.to.length - 1])
    const tg = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) }
    thrown = { ...chief, ...chiefThrow(last ? Math.min(u, P.hand + 330) : u, P.hand - (last ? 200 : 300), CHIEF, tg).pose, ...(u < P.hand ? { look: tg.x < CHIEF.x ? -0.8 : 0.8 } : {}) }
  }
  if (holdK > 0) thrown = { ...thrown, armF: (thrown.armF ?? 12) * (1 - holdK) + HOLD_POSE.armF * holdK, look: (thrown.look ?? 0) * (1 - holdK) }
  // B16 round 2: his name lands as the cards reach him (with the rise: one landing)
  const named = phase(u, 1000, 300, 'out')
  // a name's centre kept right of the rail on the frame (world x), whatever the lens
  const L0 = lensAt(u, SHOTS, a.view)
  const nameMin = (text: string) => L0.x + (railEdgeOnStage() + 24 - L0.ox) / L0.zoom + 0.29 * 36 * text.length
  const rise = phase(u, 450, 750, 'inOut')
  // The four that wait: unlit, breathing, glancing at the card in the chief's hands.
  const glance = reading ? 0.6 : 0
  return (
    <g>
      <Camera t={u} view={a.view} shots={SHOTS} life={a.life} drift={u >= OLD_FIG ? 3 : 0}>
        <Bcc {...evening(oldOf1(STEP1), a.life, a.view)} />
        <linearGradient id="s1-night-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0D111C" stopOpacity={0} />
          <stop offset="0.55" stopColor="#0D111C" stopOpacity={0.3} />
          <stop offset="1" stopColor="#0D111C" stopOpacity={0.8} />
        </linearGradient>
        <rect x={-3000} y={-1400} width={7000} height={1800} fill="url(#s1-night-sky)" opacity={phase(u, 450, 750, 'inOut')} />
        {/* ART's chapter pass: the forecourt under their feet, the city's far line behind them, the same night */}
        <g opacity={phase(u, 450, 750, 'inOut')}>
          <path d={FAR_LINE} fill={TIME.night.far} />
          <linearGradient id="s1-forecourt-edge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={TIME.night.ground} stopOpacity={1} />
            <stop offset="1" stopColor={TIME.night.ground} stopOpacity={0.4} />
          </linearGradient>
          <rect x={-3000} y={-410} width={7000} height={606} fill={TIME.night.ground} />
          <rect x={-3000} y={196} width={7000} height={700} fill="url(#s1-forecourt-edge)" />
        </g>
        <ellipse cx={CHIEF.x} cy={-10} rx={740} ry={150} fill={LAMP.pool} opacity={0.15 * named} />
        {holdK > 0 && (() => {
          const h = chiefHandAt(CHIEF, HOLD_POSE, 1)
          return HELD.map(([ag, id]) => {
            const g = at(ag), e = { x: g.x + 30 * g.s - (id === 'traffic' ? (slipW(ag, id) / 2 - 30) / 0.92 : 0), y: g.y - 46 * g.s - (slipH(ag) / 2 + 2) / 0.92 }
            const top = h.y - 190
            const d = `M${h.x.toFixed(1)} ${h.y.toFixed(1)} C${h.x.toFixed(1)} ${top.toFixed(1)} ${e.x.toFixed(1)} ${top.toFixed(1)} ${e.x.toFixed(1)} ${e.y.toFixed(1)}`
            return (
              <g key={ag} fill="none" strokeLinecap="round" opacity={holdK * keepOf(u, id)}>
                <path d={d} stroke={REPORT_LIGHT[id]} strokeWidth={22} opacity={0.16} />
                <path d={d} stroke={REPORT_LIGHT[id]} strokeWidth={6} opacity={0.6} />
              </g>
            )
          })
        })()}
        <filter id="s1-far" colorInterpolationFilters="sRGB">
          <feFlood floodColor={TIME.night.far} floodOpacity={0.74} />
          <feComposite in2="SourceAlpha" operator="in" result="tint" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="tint" /></feMerge>
        </filter>
        {AGENTS.filter((g) => !g.front).map((g, i) => {
          const m = phase(u, POSTER_AT, 800, 'inOut'), B = BACK[g.id] ?? g
          const x = g.x + (B.x - g.x) * m, y = g.y + (B.y - g.y) * m, sc = g.s + (BACK_S - g.s) * m
          return (
            <g key={g.id}>
              <g filter="url(#s1-far)" transform={`translate(${x} ${y}) scale(1 ${1 + 0.012 * sway(20 + i, a.life, 0.27)})`}>
                <Agent id={g.id} x={0} y={0} s={sc} lit={0} o={m} gear={m > 0.5} pose={{ look: (g.x < 800 ? 1 : -1) * glance * 0.7 + 0.35 * sway(40 + i, a.life, 0.09) }} />
              </g>
              {/* B18: the four that wait are labels on figures, named again on the list (cues.ts CUES_12): not read as they land */}
              {m > 0 && <g data-pace="off"><Label x={B.x} y={B.y + 30} text={a.say(`agent_${g.id}`)} size={32} anchor="middle" o={0.75 * phase(u, POSTER_AT + 600, 400, 'out')} /></g>}
            </g>
          )
        })}
        {/* His own mint lamp light (pool, head, shoulders, hands) is CAST-T's Chief's own, as at the loop's centre. */}
        <Chief o={phase(u, 0, 220, 'out')} x={GATE_LAMP.x + (CHIEF.x - GATE_LAMP.x) * rise} y={GATE_LAMP.y + 252 * S0 + (CHIEF.y - GATE_LAMP.y - 252 * S0) * rise} s={S0 + (CHIEF.s - S0) * rise} pose={{ ...thrown, glow: (chief.glow ?? 0.7) + 0.08 * (0.5 + 0.5 * sway(5, a.life, 0.25)) }} />
        {named > 0 && (
          <>
            <g data-pace={moved ? 'off' : undefined}><Label x={CHIEF.x - 100} y={CHIEF.y - 300} text={a.say('chief')} size={44} anchor="end" o={named * (1 - holdK)} /></g>
            {/* his name again, moved: not a new landing */}
            <g data-pace="off"><Label x={CHIEF.x + 4} y={CHIEF.y + 52} text={a.say('chief')} size={44} anchor="middle" o={named * holdK * (1 - phase(u, FOLLOW_AT, 400, 'inOut'))} /></g>
            {/* B15: his name steps up beside his head, so "We follow this one." has the place over the bins card */}
            <g data-pace="off"><Label x={CHIEF.x + 105} y={CHIEF.y - 330} text={a.say('chief')} size={44} anchor="start" o={named * phase(u, FOLLOW_AT, 400, 'inOut')} /></g>
          </>
        )}
        {AGENTS.filter((g) => g.front).map((g, i) => {
          const card = ORDER.find((r) => PLAN[r].to.includes(g.id))!
          // B16 round 2: a name lands once its card has landed (Sanitation, Traffic); the dark road's two names land with the
          // agents' label, the step's last landing (no pause on any name)
          const l = card === 'dark' ? phase(u, POSTER_AT + 600, 400, 'out') : phase(u, PLAN[card].land, 220, 'out')
          // list 6: they step up one after another (not ghosts fading in), each landing with a small squash
          const at = -2000 + 0 * i
          const up = phase(u, at, 280, 'out') + 0.1 * Math.sin(Math.PI * phase(u, at + 200, 280, 'out'))
          const sq = 0.09 * Math.sin(Math.PI * phase(u, at + 280, 240, 'out'))
          const rim = phase(u, PLAN[card].land - 100, 200, 'out') * (1 - 0.6 * phase(u, PLAN[card].land + 300, 600, 'inOut'))
          return (
            <g key={g.id} opacity={keepOf(u, card)}>
              {rim > 0 && <Glow x={g.x} y={g.y - 80 * g.s} r={130 * g.s} color={AGENT_COLOR[g.id]} k={0.55 * rim} />}
              <g data-pace="off" opacity={phase(u, at, 140, 'out')} transform={`translate(${g.x} ${g.y + 90 * (1 - up)}) scale(${1 + sq} ${1 - sq}) translate(${-g.x} ${-g.y})`}>
                <Taker g={g} card={card} u={u} life={a.life} />
              </g>
              {l > 0 && (
                // B16: a name lands once; once the camera moves it (after its card has landed), it is not a new landing
                <g data-pace={card !== 'dark' && moved ? 'off' : undefined}>
                  <Label x={Math.max(g.x, nameMin(a.say(`agent_${g.id}`)))} y={NAME_Y} text={a.say(`agent_${g.id}`)} size={36} anchor="middle" o={l} />
                </g>
              )}
            </g>
          )
        })}
        {/* M7: each card's flight from his hand leaves a soft trail in its report's colour that stays, faint, on the hold,
            the route drawn by the throw itself; the dark road's two halves split from one point */}
        {ORDER.flatMap((id) => {
          const P = PLAN[id]
          if (u < P.hand) return []
          return (id === 'dark' ? [false, true] : [false]).map((twin) => {
            const end = Math.min(u, P.land)
            const pts: string[] = []
            for (let i = 0; i <= 28; i++) { const c = cardAt(id, P.hand + ((end - P.hand) * i) / 28, twin); pts.push(`${c.x.toFixed(1)} ${c.y.toFixed(1)}`) }
            if (u >= P.land) { const g = at(P.to[twin ? P.to.length - 1 : 0]); pts.push(`${(g.x + 30 * g.s).toFixed(1)} ${(g.y - 46 * g.s).toFixed(1)}`) }
            const k = (u < P.land ? 0.65 : 0.65 - 0.37 * phase(u, P.land, 800, 'inOut')) * (1 - phase(u, POSTER_AT, 500, 'inOut'))
            if (k <= 0) return null
            const d = `M${pts.join(' L')}`
            return (
              <g key={id + (twin ? '2' : '')} fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d={d} stroke={REPORT_LIGHT[id]} strokeWidth={22} opacity={0.22 * k} />
                <path d={d} stroke={REPORT_LIGHT[id]} strokeWidth={6} opacity={k} />
              </g>
            )
          })
        })}
        {/* the cards: the citizens' own words, not read as they land (data-pace="off") */}
        <g data-pace="off">{ORDER.flatMap((id) => {
          const rep = a.summit.reports.find((r) => r.id === id)
          if (!rep) return []
          const P = PLAN[id]
          if (u >= P.land) return []
          const copies = id === 'dark' && u >= TEAR ? [false, true] : [false]
          const dim = reading && reading !== id && u < P.toRead ? 0.6 : 1
          const hot = telling(id, rep.text)
          const hotK = phase(u, P.read, Math.max(200, (P.hand - P.read) * 0.5), 'out')
          return copies.map((twin) => {
            const c = cardAt(id, u, twin)
            // list 7: in the fan a chip is cream, like 1.1's cards; it takes its colour only when the chief throws it
            const cream = c.compact && u < P.hand
            const fly = cream ? 1 - phase(u, P.fan - 650, 250, 'inOut') : 0
            const sw = WORD[id].length * 17 + 40
            const card = cream
              ? <g opacity={dim}><g opacity={1 - fly}><rect x={-60} y={-35} width={120} height={70} rx={10} fill="#F4E6CC" stroke="#9C8668" strokeWidth={3} />
                  <path d="M-38 -10 H38 M-38 8 H22" stroke="#9C8668" strokeWidth={5} strokeLinecap="round" opacity={0.7} /></g>
                  {fly > 0 && <g opacity={fly} transform={`scale(${(1 / c.s).toFixed(3)})`}>
                    <rect x={-sw / 2} y={-32} width={sw} height={64} rx={3} fill={PAPER.base} />
                    <rect x={-sw / 2} y={-32} width={8} height={64} fill={REPORT_LIGHT[id]} />
                    <text x={4} y={11} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={32} fill="#2A1A10">{WORD[id]}</text>
                  </g>}</g>
              : <ReportCard id={id} x={0} y={0} s={1} r={0} o={dim} compact={c.compact} hot={u >= P.read ? hot : undefined} hotK={hotK} />
            // the one real decision (list 10): the card he has read tears into the two slips the agents will hold, each
            // that agent's part of her one report, with a torn inner edge; they part in his hands, then fly to the two
            if (copies.length > 1) {
              const ag = twin ? P.to[1] : P.to[0], two = SLIP[ag] ?? ['', '']
              const sw = slipW(ag, id), sh = slipH(ag), sd = twin ? 1 : -1
              const swap = phase(u, TEAR, 200, 'inOut')
              const edge = `L-6 ${-sh / 4} L4 0 L-5 ${sh / 4} L0 ${sh / 2}`
              const half = `M${sd * sw} ${-sh / 2} L0 ${-sh / 2} ${edge} L${sd * sw} ${sh / 2} Z`
              const c0 = cardAt(id, u, false)
              return (
                <g key={`${id}${twin ? '2' : ''}`}>
                  {!twin && swap < 0.56 && <g opacity={1 - 1.8 * swap} transform={`translate(${c0.x.toFixed(1)} ${c0.y.toFixed(1)}) scale(${c0.s.toFixed(3)})`}><ReportCard id={id} x={0} y={0} s={1} r={0} hot={hot} hotK={hotK} /></g>}
                  <g opacity={Math.max(0, (swap - 0.35) / 0.65)} transform={`translate(${(c.x - (twin ? sw * phase(u, P.hand, P.land - P.hand, 'inOut') : 0)).toFixed(1)} ${c.y.toFixed(1)}) rotate(${c.r.toFixed(2)})`}>
                    <path d={half} fill={PAPER.base} />
                    <rect x={twin ? sw - 8 : -sw} y={-sh / 2} width={8} height={sh} fill={REPORT_LIGHT[id]} />
                    <text textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={30} fill="#2A1A10">
                      <tspan x={sd * (sw / 2 + 2)} y={-8}>{two[0]}</tspan><tspan x={sd * (sw / 2 + 2)} y={28}>{two[1]}</tspan>
                    </text>
                  </g>
                </g>
              )
            }
            return <g key={id} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${c.r.toFixed(2)}) scale(${c.s.toFixed(3)})`}>{card}</g>
          })
        })}</g>
      </Camera>
      <Flow a={a} u={u} />
      {/* B16 round 3 (the lead's list, item 3): the sample tag stays where 1.1 left it (bottom left, clear of the story page's
          rail), then, as the camera pulls back to the end frame, it crosses to beside the card row: two lines right-aligned
          to the first card's left edge, so it labels the four cards and stays clear of the rail (gate Q7, 1440x900: the
          rail covers the scene's first ~200 units). Not read as it lands. */}
      {(() => {
        const k = phase(u, POSTER_AT, 800, 'inOut')
        const [w1, ...rest] = a.say('sample').split(' ')
        const w2 = rest.join(' ')
        return (
          <g data-pace="off">
            {k < 1 && <Label x={railEdgeOnStage() + 30} y={874} text={a.say('sample')} size={30} anchor="start" o={0.85 * (1 - k)} />}
            {k > 0 && (
              <g opacity={k}>
                <Label x={SAMPLE_AT.x} y={w2 ? SAMPLE_AT.y - 16 : SAMPLE_AT.y} text={w1} size={28} anchor="end" o={0.85} />
                {w2 && <Label x={SAMPLE_AT.x} y={SAMPLE_AT.y + 18} text={w2} size={28} anchor="end" o={0.85} />}
              </g>
            )}
          </g>
        )
      })()}
    </g>
  )
}

/** Addendum A (the gate's poster for beat 1): the whole flow on one frame. Tonight's three reports stay at the left, each
 * a small card over its place; a line from each runs to the chief, and from him on to the agents who took it, each holding
 * its chip. The words line shows once FIGS has it (hidden, never broken). Frame units. */
function Flow({ a, u }: { a: SceneArgs; u: number }) {
  const k = phase(u, POSTER_AT + 500, 500, 'out')
  if (k <= 0) return null
  const lens = lensAt(u, SHOTS, a.view)
  const F = (x: number, y: number) => onFrame(lens, 0.5, x, y)
  // B16 (R79): the label, not the sentence ("Eight AI agents · Four on tonight's reports")
  const line = a.say('agents_label')
  // list 8 (brief 1.2.4): each lit agent holds its own report card, its words large; the dark road's with both
  return (
    <g opacity={k}>
      {HELD.map(([ag, id], i) => {
        const g = at(ag), H = F(g.x + 30 * g.s, g.y - 46 * g.s)
        const up = 0 * i
        const w = slipW(ag, id), h = slipH(ag), two = SLIP[ag]
        const keep = keepOf(u, id), ours = id === 'garbage' ? phase(u, FOLLOW_AT, 500, 'inOut') : 0
        return (
          <g key={ag} transform={`translate(${H.x.toFixed(1)} ${(H.y - up).toFixed(1)})`} opacity={keep} data-pace="off">
            {ours > 0 && <Glow x={0} y={0} r={w * 0.8} color={REPORT_LIGHT.garbage} k={0.55 * ours} />}
            {up > 0 && <path d={`M0 34 V${34 + up}`} stroke="#9C8668" strokeWidth={4} />}
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} fill={PAPER.base} />
            <rect x={-w / 2} y={-h / 2} width={8} height={h} fill={REPORT_LIGHT[id]} />
            {two
              ? <text textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={30} fill="#2A1A10"><tspan x={4} y={-8}>{two[0]}</tspan><tspan x={4} y={28}>{two[1]}</tspan></text>
              : <text x={4} y={11} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={32} fill="#2A1A10">{WORD[id]}</text>}
          </g>
        )
      })}
      {/* it lands with the four that wait (one landing, cues.ts) */}
      {line && <Label x={800} y={864} text={line} size={40} anchor="middle" o={phase(u, POSTER_AT + 600, 400, 'out')} />}
      <Follow a={a} u={u} F={F} />
    </g>
  )
}

/** B15: "We follow this one." (loop.json beat 1 `follow`), amber, landing on the bins card as the others step back. It
 *  sits just over the card in Sanitation's hands, right of his face, where his name stood (it steps up beside his head). */
function Follow({ a, u, F }: { a: SceneArgs; u: number; F: (x: number, y: number) => { x: number; y: number } }) {
  const k = phase(u, FOLLOW_AT + 250, 450, 'out')
  if (k <= 0) return null
  const g = at('sanitation'), H = F(g.x + 30 * g.s, g.y - 46 * g.s)
  return <Label x={H.x + 27} y={H.y - slipH('sanitation') / 2 - 27} text={a.say('follow')} size={40} tone="amber" anchor="start" o={k} />
}

/** Where the bins card sits on the last frame (in Sanitation's hands): B15's thread, the one report beat 2 opens on. */
export function handOut() {
  const lens = lensAt(OLD_END, SHOTS)
  const g = at('sanitation')
  const p = onFrame(lens, 0.5, g.x + 30 * g.s, g.y - 46 * g.s)
  return { x: Math.round(p.x), y: Math.round(p.y), s: Math.round(p.z * HOLD_S * 1000) / 1000 }
}
