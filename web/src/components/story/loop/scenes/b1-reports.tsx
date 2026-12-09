// Beat 1. Reports come in (B13, lane S1; 12 s; stop: Report; no figure). People all over Indore report from their
// phones, and one chief hands each report to the right AI agents. Dusk: the 56 real places light as lamps, Rajwada
// among them; five citizens lift their phones and the screens glow amber. His report opens with his words, closes, and
// falls on an arc to the chief below; the other reports follow from the other phones. The chief splits into the eight
// agents and hands each chip down its line; each agent lights as its chip arrives; one chip splits in two. Poster: the
// city above, the chief, the eight agents lit, his chip at rest on its agent. Timeline: docs/loop/lanes/s1.md.
import type { ReactElement } from 'react'
import { AGENT_IDS, type AgentId } from '../../../../../shared/types'
import { AgentNode, Chief, Citizen, ReportChip } from '../cast'
import { Big } from '../engine/common'
import { C, FONT_TEXT, arc, cam, lerp, ph, shown, smooth } from '../engine/kit'
import type { SceneArgs, SceneModule } from '../engine/types'
import { CHIEF_AT, CITY_BOX, CityMap, camEnd, mapFit, RAJWADA, type OnMap } from './map'

const DURATION = 12000
const FIT = mapFit(CITY_BOX)
// the city's light is Rajwada's: each figure's warm rim is on the side facing it
const LIT_X = FIT.at(RAJWADA)?.x ?? 600
const CHIEF = CHIEF_AT
const ROW_Y = 792
const agentX = (i: number) => 600 + (i - 3.5) * 132
/** The row of agents, his first: his chip always comes to rest at the row's left end, where the next beat takes it up. */
function rowOf(agents: AgentId[]): Map<AgentId, number> {
  const his = AGENT_IDS.filter((a) => agents.includes(a))
  return new Map([...his, ...AGENT_IDS.filter((a) => !his.includes(a))].map((id, i) => [id, agentX(i)]))
}
const PUSH = 0.03
const CHIP_S = 0.6
const WORDS_S = 1.1
/** Where his report opens with its words: in the band between the city and the chief, right of the chief. */
const OPEN: [number, number] = [894, 506]
const REST_S = 0.82
const CIT_S = 0.38
/** The four other citizens stand at true places spread over the city. */
const OTHERS = ['bapat-square', 'phoenix-citadel', 'rajendra-nagar', 'super-corridor']
const LOOKS: (0 | 1 | 2 | 3)[] = [0, 1, 2, 3, 1]
/** Lamps light in a ripple out from Rajwada. */
const RIPPLE = (() => {
  const r = FIT.at(RAJWADA) ?? FIT.all[0]
  const order = [...FIT.all].sort((a, b) => Math.hypot(a.x - (r?.x ?? 0), (a.y - (r?.y ?? 0)) * 2) - Math.hypot(b.x - (r?.x ?? 0), (b.y - (r?.y ?? 0)) * 2))
  return new Map(order.map((p, i) => [p.id, i]))
})()

/** His place on the map: the thread's place by id or name; Rajwada's stalls when it is not one of the 56. */
function placeOf(name: string): OnMap | undefined {
  const n = name.trim().toLowerCase()
  return FIT.all.find((p) => p.id === n || p.name.toLowerCase() === n) ?? FIT.all.find((p) => n.includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(n)) ?? FIT.at('rajwada-stalls') ?? FIT.at(RAJWADA)
}

/** Seven chips, each with the agents it goes to: his first (split in two when it names two agents), then six plain
 *  ones; when his names one agent, one plain chip splits instead, so all eight agents light. */
function plan(agents: AgentId[]): AgentId[][] {
  const his = (agents.length ? agents : (['sanitation'] as AgentId[])).slice(0, 2)
  const rest = AGENT_IDS.filter((a) => !his.includes(a))
  if (his.length >= 2) return [his, ...rest.map((a) => [a])]
  const pair: AgentId[] = rest.includes('women_safety') && rest.includes('streetlights') ? ['women_safety', 'streetlights'] : rest.slice(0, 2)
  return [his, pair, ...rest.filter((a) => !pair.includes(a)).map((a) => [a])]
}
/** Which citizen sends each chip (his is citizen 0); two of the others send twice. */
const FROM = [0, 1, 2, 3, 4, 1, 3]
const leaveAt = (k: number) => (k === 0 ? 3600 : 3800 + (k - 1) * 130)
const FLY = 1100
/** The pile beside the chief: his on top. */
const pile = (k: number): [number, number] => {
  const j = k === 0 ? 6 : k - 1
  return [CHIEF[0] + 112 + j * 5, CHIEF[1] + 4 - j * 9]
}
const downAt = (k: number) => 7700 + k * 150
const DOWN = 700
const LINE_TOP: [number, number] = [CHIEF[0], CHIEF[1] + 60]

function Reports(a: SceneArgs): ReactElement {
  const { t, view: v, say, thread, uid } = a
  const mine = (thread.place_id && FIT.at(thread.place_id)) || placeOf(thread.place)
  const people = [mine, ...OTHERS.map((id) => FIT.at(id))].map((p, i) => {
    if (!p) return null
    const r = FIT.at(RAJWADA)
    // his citizen stands beside Rajwada, not on it
    const nudge = i === 0 && r && Math.abs(p.x - r.x) < 60 && Math.abs(p.y - r.y) < 40 ? 84 : 0
    const s = CIT_S * FIT.depthS(p.d)
    const up = ph(t, 1000 + i * 120, 500)
    const glow = ph(t, 1200 + i * 120, 400)
    const lamp = ph(t, 200 + (RIPPLE.get(p.id) ?? 0) * 22, 300)
    return { x: p.x + nudge, y: p.y, s, up, glow, lamp, phone: [p.x + nudge + 40 * s * up + 26 * s * (1 - up), p.y - lerp(112, 204, up) * s] as [number, number] }
  })
  const chips = plan(thread.agents)
  const AGENT_AT = rowOf(chips[0])

  // the chips' journeys: phone, pile, then down the lines (a split chip goes down two lines at once)
  const arrive = new Map<AgentId, number>()
  chips.forEach((to, k) => to.forEach((id) => arrive.set(id, Math.min(arrive.get(id) ?? Infinity, downAt(k) + DOWN))))

  const chipEls: ReactElement[] = []
  const restEls: ReactElement[] = []
  chips.forEach((to, k) => {
    const who = people[FROM[k]]
    if (!who) return
    const own = k === 0
    const leave = leaveAt(k)
    if (t < (own ? 2400 : leave)) return
    to.forEach((id, n) => {
      const ax = AGENT_AT.get(id) ?? CHIEF[0]
      const end: [number, number] = [ax, ROW_Y - 54]
      const d = lin01(t, downAt(k), DOWN)
      let x: number, y: number, s: number, o = 1
      if (d <= 0) {
        if (n > 0) return // the copy appears only when the chip splits on its way down
        if (own && t < leave) {
          // his report opens out of his phone with his words
          const out = smooth(t, 2400, 600)
          ;[x, y] = arc(t, 2400, 600, who.phone, OPEN, 20)
          s = lerp(0.2, WORDS_S, out)
          o = ph(t, 2400, 200)
        } else {
          const from: [number, number] = own ? OPEN : who.phone
          ;[x, y] = arc(t, leave, own ? 1200 : FLY, from, pile(k), own ? 30 : 46)
          s = own ? lerp(WORDS_S, CHIP_S, ph(t, leave, 500)) : lerp(0.25, CHIP_S, ph(t, leave, 300))
          o = own ? 1 : ph(t, leave, 150)
        }
      } else {
        // down: off the pile to the head of the lines, then down its line
        const q = d < 0.25 ? smooth(d, 0, 0.25) : 1
        const r = d < 0.25 ? 0 : smooth(d, 0.25, 0.75)
        const p0 = pile(k)
        x = lerp(lerp(p0[0], LINE_TOP[0], q), end[0], r)
        y = lerp(lerp(p0[1], LINE_TOP[1], q), end[1], r)
        s = CHIP_S
        if (own) {
          // his chip comes to rest on its agent, a little larger, with its amber tag
          const rest = smooth(t, downAt(0) + DOWN, 700)
          y = lerp(y, ROW_Y - 78, rest)
          s = lerp(CHIP_S, REST_S, rest)
        } else {
          const sink = ph(t, downAt(k) + DOWN + 150, 450)
          s = lerp(CHIP_S, 0.2, sink)
          o = 1 - sink
          y += sink * 30
        }
      }
      if (o <= 0) return
      const words = own && t < leave + 120 && t >= 2400 ? thread.words : undefined
      const el = <ReportChip key={`${k}-${n}`} x={x} y={y} s={s} own={own} words={words} tags={own && (words || d >= 1) ? to : undefined} />
      ;(own ? restEls : chipEls).push(o < 1 ? <g key={`${k}-${n}`} opacity={o}>{el}</g> : el)
    })
  })

  const chiefIn = ph(t, 0, 600)
  const busy = ph(t, 4800, 800)
  const agentsOut = AGENT_IDS.map((id) => {
    const ax = AGENT_AT.get(id) ?? CHIEF[0]
    const p = smooth(t, 6600 + Math.round((ax - agentX(0)) / 132) * 90, 900)
    return { id, p, x: lerp(CHIEF[0], ax, p), y: lerp(CHIEF[1], ROW_Y, p), lit: ph(t, arrive.get(id) ?? Infinity, 300) }
  })
  const mineAt = people[0]
  const west = people[4]
  const sample = thread.sample ? say('sample') : ''

  return (
    <g transform={cam(t, v, DURATION, 600, PUSH)}>
      <CityMap fit={FIT} uid={uid} lamp={(p) => ph(t, 200 + (RIPPLE.get(p.id) ?? 0) * 22, 300)} rajwada={ph(t, 300, 800)} glow={ph(t, 400, 1600)} names={ph(t, 600, 600)} />
      {people
        .map((c, i) => ({ c, i }))
        .filter((x): x is { c: NonNullable<(typeof people)[number]>; i: number } => !!x.c)
        .sort((p, q) => p.c.y - q.c.y)
        .map(({ c, i }) => (
          <g key={i}>
            {c.glow > 0 && <circle cx={c.phone[0]} cy={c.phone[1]} r={90 * c.s} fill={`url(#${uid}-phone)`} opacity={c.glow} />}
            <Citizen x={c.x} y={c.y} s={c.s} look={LOOKS[i]} phone={c.up} glow={c.glow} rim={c.x < LIT_X ? 1 : -1} lamp={c.lamp} spot />
          </g>
        ))}
      <defs>
        <radialGradient id={`${uid}-phone`}>
          <stop offset="0" stopColor={C.accent} stopOpacity={0.45} />
          <stop offset="1" stopColor={C.accent} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* the lines from the chief to the agents, drawn as each agent comes out of him */}
      {agentsOut.map((g) => (g.p > 0 ? <path key={g.id} d={`M${LINE_TOP[0]} ${LINE_TOP[1]} L${g.x.toFixed(1)} ${(g.y - 36).toFixed(1)}`} stroke={g.lit > 0 ? C.fg : C.ring} strokeOpacity={0.22 + 0.2 * g.lit} strokeWidth={3} strokeLinecap="round" /> : null))}
      <g opacity={lerp(0.75, 1, ph(t, 4300, 500)) * chiefIn}>
        <Chief x={CHIEF[0]} y={CHIEF[1]} s={1} busy={busy} />
      </g>
      {agentsOut.map((g) => (g.p > 0 ? <AgentNode key={g.id} x={g.x} y={g.y} s={lerp(0.4, 1, g.p)} id={g.id} lit={g.lit} /> : null))}
      {chipEls}
      <g data-hand="out">{restEls}</g>
      {west && <Big x={west.x + 10} y={west.y + 52} text={say("citizens")} v={v} o={shown(t, 1400, 500)} color={C.fg} />}
      <Big x={CHIEF[0] - 90} y={CHIEF[1] + 14} text={say('chief')} v={v} o={shown(t, 5200, 500)} anchor="end" />
      <Big x={600} y={ROW_Y + (v.narrow ? 104 : 80)} text={say("agents")} v={v} o={shown(t, 9000, 500)} />
      {sample && mineAt && (
        <text x={OPEN[0]} y={OPEN[1] + 112} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={700} fontSize={30} fill={C.accent} stroke={C.bg} strokeWidth={7} paintOrder="stroke" opacity={shown(t, 2700, 300, 3600, 300)}>
          {sample}
        </text>
      )}
      {sample && (
        <text x={AGENT_AT.get(chips[0][0]) ?? 0} y={ROW_Y - 118} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={700} fontSize={30} fill={C.accent} stroke={C.bg} strokeWidth={7} paintOrder="stroke" opacity={ph(t, 9100, 500)}>
          {sample}
        </text>
      )}
    </g>
  )
}

function lin01(t: number, start: number, dur: number): number {
  return Math.max(0, Math.min(1, (t - start) / dur))
}

const mod: SceneModule = {
  duration: DURATION,
  Scene: Reports,
  keys: [1800, 3000, 6000, 9600, DURATION],
  // his chip at rest on his agent, at the row's left end, as the last frame draws it (after the camera's push)
  handOut: camEnd(agentX(0), ROW_Y - 78, REST_S, PUSH),
}
export default mod
