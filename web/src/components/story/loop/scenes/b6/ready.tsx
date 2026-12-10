// Beat 6, step 3, "In place before the first report" (B14 S4). It says: at the next summit at BCC, before the crowd, the
// crews the forecast asked for are already in place; the crowd arrives and nobody has to report. The plan is the forecast
// turned into crews by the model code's own rule (C31): how many of each exactly summit.plan.crews, in the model's order
// (summit.plan.shown), each figure small beside its own thing, tied to it by a short line of light (C30).
// The poster: a middle shot on Gate 2. One focal point, the volunteers in place at the gate before the crowd; set in
// depth: the traffic officer and his cone in the foreground on the road, the crews at the gate, the bins and the relit
// lamp in the middle, the crowd behind on the forecourt (lifted by the stage cheat so it reads as a crowd). The relit
// lamp is the warmest light in the dawn, so the eye starts there; the woman of beat 1 stands in its pool.
import type { ReactElement } from 'react'
import type { CitizenWho } from '../../cast'
import { GROUND, SAFE_H, SAFE_W } from '../../engine/kit'
import type { View } from '../../engine/kit'
import type { Summit } from '../../data'
import { Glow, Lights } from '../../kit'
import { LAMP, RimFilter, TIME } from '../../art'
import { BCC_ANCHORS, BCC_CROWD, BccSet } from '../../sets'
import { Bin, Cart, Cone, Crew, LightOf, Person, type Light } from './cast'
import { Crowd, Ladder, WalkingCrowd, guideAtGate, relight, relightPlan, roadWomanAtEase, setCone, standReady, walkBeside } from '../../cast'
import { ARRIVE, CAM, LEAVE, SMALL, landing, mix, ph, rush, shown, sway } from './ease'
import { Label, WORLD, archPath, sAt } from './props'
import { ARCH, ARCH_X, Day90People, FOCUS, INSIDE } from './question'
import { R } from './time'

const A = BCC_ANCHORS
const WS = WORLD.s
/** The crowd's stage cheat: the forecourt's people drawn this much larger than true, so they read as a crowd. */
const CHEAT = 1.35
/** The crews are the picture: they, their things, the woman and the patrol are drawn this much larger than true. */
const CREW = 1.4
const WC = WS * CREW

/** Where the camera rests at the end: BCC at 1.5, the gate a little right of centre, the sky kept for the lamp. */
export const SHOT3 = { x: 820, y: 700, zoom: 1.5, ax: SAFE_W / 2, ay: 540 }
/** A BCC point on screen in the resting shot (labels and their lines live on screen, at one size). */
const cam = (x: number, y: number): [number, number] => [(x - SHOT3.x) * SHOT3.zoom + SHOT3.ax, (y - SHOT3.y) * SHOT3.zoom + SHOT3.ay]

/** How far the camera has pushed through Day 90's arch: 0 the arch as step 2 left it, 1 the resting shot. */
export const openOf = (t: number) => ph(t, R.open, R.open_ms, CAM)

/** The push: from the arch's view of BCC (Gate 2 at its centre, at INSIDE.k) to the resting shot. */
function pushOf(t: number): string {
  const p = openOf(t)
  const s = Math.exp(mix(Math.log(INSIDE.k), Math.log(SHOT3.zoom), p))
  const fx = mix(FOCUS.x, SHOT3.x, p), fy = mix(FOCUS.y, SHOT3.y, p)
  const ax = mix(ARCH_X[1], SHOT3.ax, p), ay = mix(INSIDE.ground, SHOT3.ay, p)
  return `translate(${ax.toFixed(2)} ${ay.toFixed(2)}) scale(${s.toFixed(5)}) translate(${(-fx).toFixed(2)} ${(-fy).toFixed(2)})`
}

/** Half a label each side of the space nearest its middle, for a long one. */
function twoLines(s: string): [string, string] {
  if (s.length < 26) return [s, '']
  // The figure stays whole on the first line ("Crowd at BCC: 12.6 times" / "a usual evening"), when there is one.
  const fig = /^(.*?\d[\d.,]*\s+times)\s+(.+)$/.exec(s)
  if (fig && fig[1].length <= 30) return [fig[1], fig[2]]
  const mid = s.length / 2
  let at = -1
  for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (at < 0 || Math.abs(i - mid) < Math.abs(at - mid))) at = i
  return at < 0 ? [s, ''] : [s.slice(0, at), s.slice(at + 1)]
}

/** ART's first gold (SETS draws its sky and its sun, low behind the city on the left: TIME.gold.key at x 0.25). The
 * people's rim comes from there: low, from the left (ART's degrees: 180 the left, 270 above). */
const GOLD = TIME.gold
const SUN = { light: 196 }
/** The people at the first gold: the low sun rims them (one RimFilter for the frame, named in each figure's Light). */
const GOLD_LIGHT: Light = { time: 'gold', angle: SUN.light, k: 0.5, rim: 0.85 }
/** The crews lit full in the gold (the frame's subject); the crowd behind them a step down. */
const CREW_LIGHT: Light = { time: 'gold', angle: SUN.light, k: 0.74, rim: 0 } // no rim at the wide shot (KIT's frame budget)
const CROWD_LIGHT: Light = { time: 'gold', side: -1, k: 0.5, rim: 0, color: '#9FB0CC' } // list 11: the crowd a cooler neutral, behind the warm crews; // no rim on the crowd (KIT's frame budget: thirty rim filters)
/** In the relit lamp's pool: lit from above in the lamp's amber, raised to 0.75 (CAST-P: people read dark otherwise). */
const POOL_LIGHT: Light = { time: 'gold', angle: 270, k: 0.75, rim: 0.9, color: LAMP.amber }

/** The relit lamp: the light leaving its head (BCC units). */
const BULB = { x: A.deadLampHead.x, y: A.deadLampHead.y + 16 }
/** relight's clock: once the electrician has walked in to the ladder's foot, brisker than CAST-P's (1.6), so the lamp is lit before the crowd. */
const WALK_IN = 700
const RELIGHT_AT = R.light + WALK_IN
const RELIGHT_K = 1.6
const relightT = (t: number) => Math.max(0, (t - RELIGHT_AT) * RELIGHT_K)
/** The ladder rests on the lamp's arm just under its head: CAST-P's plan for that arm's height (true 36-unit rungs). */
const LADDER = (() => {
  const y = A.ladder.y, s = WC * sAt(A.ladder.y)
  const armY = (y - (BULB.y + 44)) / s
  const plan = relightPlan(armY)
  return { x: BULB.x - 30 - plan.rest.x * s, y, s, armY, plan }
})()
const lampOf = (t: number) => Math.min(1.1, relight(relightT(t), 0, { armY: LADDER.armY }).lamp)
/** setCone: where he ends (body units from his start) and when the cone touches the ground. */
const CONE_END = setCone(4000).x
const CONE_SET = 2000

export interface RArgs { t: number; life: number; view: View; uid: string; fig: (k: string) => string; say: (k: string) => string; summit: Summit
  /** false: no corner clock (B16 press 9 draws this street behind its tiles). */
  clock?: boolean }
type Breath = (seed: number) => number

export function Ready({ t, life, view, uid, fig, say, summit, clock = true }: RArgs): ReactElement {
  const p = openOf(t)
  const night = 1 - ph(t, R.open + 100, 650, SMALL)
  // The arch passes beyond the frame faster than the picture grows: we go through it. The clip lives in BCC's units.
  const g = mix(1, 3.6, p * p)
  const footB = FOCUS.y + (ARCH.foot - INSIDE.ground) / INSIDE.k
  const footY = FOCUS.y + (footB - FOCUS.y) * g
  const clip = archPath(FOCUS.x, footY,(ARCH.w / INSIDE.k) * g, (ARCH.h / INSIDE.k) * g)
  const crews = summit.plan.crews
  const order = summit.plan.shown.length ? summit.plan.shown : ['crowd', 'garbage', 'light', 'traffic']
  const breath: Breath = (seed) => (life > 0 ? 0.5 + 0.5 * sway(seed, life, 0.35) : 0)
  const lamp = order.includes('light') ? lampOf(t) * (life > 0 ? 1 + 0.03 * sway(61, life, 3) : 1) : 0
  const scale = Math.exp(mix(Math.log(INSIDE.k), Math.log(SHOT3.zoom), p))
  return (
    <g>
      <defs>
        <clipPath id={`${uid}-open`}>
          <path d={clip} />
          {/* The doorway opens to the floor as we go through: its jambs run on down, so no sill crosses the frame. */}
          <rect x={FOCUS.x - (ARCH.w / INSIDE.k) * g / 2} y={footY - 1} width={(ARCH.w / INSIDE.k) * g} height={2000 * ph(t, R.open + 100, 500, SMALL)} />
        </clipPath>
        <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LAMP.glass} stopOpacity={0.5} />
          <stop offset="1" stopColor={LAMP.glass} stopOpacity={0} />
        </linearGradient>
        <RimFilter id={`${uid}-rim`} rim={GOLD.rim} w={1.8} light={SUN.light} />
      </defs>
      <g transform={nudgeOf(t)}>
      <g transform={pushOf(t)}>
        <g clipPath={p < 1 ? `url(#${uid}-open)` : undefined}>
          <BccSet time="dawn" lamp={Math.min(1, lamp)} calm={1} view={view} uid={`${uid}-dawn`} />
          {night > 0.001 && <g opacity={night}><BccSet time="night" lamp={1} calm={1} view={view} uid={`${uid}-a1`} /></g>}
          <Day90People t={Math.min(t, R.open)} life={life} fig={fig} summit={summit} o={1 - ph(t, R.open, 220, LEAVE)} />
          {/* The gate's own soft light, behind the volunteers: the focal point, a step below the lamp. */}
          <Glow x={A.gate2.x + 20} y={GROUND - 40} r={260} color={GOLD.rim} k={0.32 * shown(t, R.crowd, 600)} />
          <Stage t={t} uid={uid} />
          <LampLight lamp={lamp} uid={uid} />
          <LightOf.Provider value={CREW_LIGHT}>
            <Arrivals t={t} life={life} times={Number(fig('PLAN_DAY90_CROWD_TIMES')) || 1} />
            {order.includes('crowd') && <Volunteers t={t} life={life} n={crews.event_ops ?? 1} breath={breath} />}
            {order.includes('garbage') && <Garbage t={t} life={life} n={crews.sanitation ?? 1} breath={breath} />}
            {order.includes('light') && <Light t={t} life={life} nE={crews.streetlights ?? 1} nP={crews.women_safety ?? 1} lamp={lamp} />}
            <Safe t={t} life={life} nP={order.includes('light') ? crews.women_safety ?? 1 : 0} lamp={lamp} />
            {order.includes('traffic') && <Traffic t={t} life={life} n={crews.traffic ?? 1} />}
          </LightOf.Provider>
          <Lights blur={16} strength={0.42 * Math.min(1, lamp)} mode="add">
            {/* An empty square widens the blur's box, so the bloom is never cut square. */}
            <rect x={BULB.x - 160} y={BULB.y - 160} width={320} height={320} fill="none" />
            <circle cx={BULB.x} cy={BULB.y} r={16} fill="#FFE2A8" />
          </Lights>
        </g>
        {p < 1 && <path d={clip} fill="none" stroke="#e9c98f" strokeWidth={9 / scale} opacity={1 - ph(t, R.open + 300, 450, LEAVE)} />}
      </g>
      {/* The time is in the world: a clock on BCC's gate, until the corner clock lifts off it. */}
      {t >= R.place && liftOf(t) < 1 && <ClockFace {...GATE_CLOCK} m={minuteOf(t)} o={shown(t, R.place, 380) * (1 - ph(t, R.crowd, 160))} />}
      </g>
      {t >= R.open + 400 && <Dusk t={t} uid={uid} />}
      <Figures t={t} say={say} order={order} />
      <Words t={t} say={say} fig={fig} clock={clock} />
    </g>
  )
}

/**
 * Staging by light (ART's LIGHT.stage): while each action happens, the rest of BCC sits a little darker and the light
 * gathers on the one that moves; the spot travels crowd, garbage, light, traffic in the model's order, then opens wide
 * on the gate (the focal point) as the crowd arrives. One rect, one radial gradient, in BCC's units.
 */
function Stage({ t, uid }: { t: number; uid: string }): ReactElement | null {
  const at: [number, number, number][] = [
    [R.crowd - 300, A.gate2.x + 20, 720],
    [R.garbage - 200, A.bins.x, 720],
    [R.light - 200, BULB.x + 40, 640],
    [R.traffic - 200, A.gate2.x - 150, 790],
    [R.arrive + 200, A.gate2.x + 20, 700],
  ]
  let x = at[0][1], y = at[0][2]
  for (let i = 1; i < at.length; i++) {
    const p = ph(t, at[i][0], 420, CAM)
    x = mix(x, at[i][1], p); y = mix(y, at[i][2], p)
  }
  const k = 0.34 * ph(t, R.crowd - 300, 300, SMALL) - 0.2 * ph(t, R.arrive + 200, 900, SMALL)
  const r = mix(360, 620, ph(t, R.arrive + 200, 900, SMALL))
  if (k <= 0.01) return null
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`${uid}-stage`} cx={x} cy={y} r={r} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor={GOLD.shadowTint} stopOpacity={0} />
          <stop offset={0.55} stopColor={GOLD.shadowTint} stopOpacity={0.4} />
          <stop offset={1} stopColor={GOLD.shadowTint} stopOpacity={1} />
        </radialGradient>
      </defs>
      <rect x={-600} y={200} width={2800} height={900} fill={`url(#${uid}-stage)`} opacity={k} />
    </g>
  )
}

/** The relit lamp's light: a wide warm glow at its head, a soft beam to the ground, a pool on the road. */
function LampLight({ lamp, uid }: { lamp: number; uid: string }): ReactElement | null {
  if (lamp <= 0.01) return null
  const k = Math.min(1, lamp)
  return (
    <g>
      <Glow x={BULB.x} y={BULB.y} r={300} color="#FFC46B" k={0.5 * k} />
      <path d={`M${BULB.x - 14} ${BULB.y} L${BULB.x - 170} ${GROUND + 10} L${BULB.x + 170} ${GROUND + 10} L${BULB.x + 14} ${BULB.y} Z`} fill={`url(#${uid}-beam)`} opacity={0.55 * k} />
      <ellipse cx={BULB.x} cy={GROUND + 8} rx={200} ry={34} fill="#FFC46B" opacity={0.28 * k} />
    </g>
  )
}

/** Crowd: the volunteers come out to Gate 2's mouth, take their places in a loose line and guide people in (guideAtGate). */
function Volunteers({ t, life, n, breath }: { t: number; life: number; n: number; breath: Breath }): ReactElement {
  return (
    <g>
      {Array.from({ length: n }, (_, j) => {
        const start = R.crowd + rush(j, n, 520, 2)
        const q = ph(t, start, 1000, ARRIVE)
        const x = mix(A.gate2.x + 560 + j * 70, A.gate2.x - 30 + (j - (n - 1) / 2) * 120, q) // from the right edge
        const y = mix(GROUND - 30, GROUND + 6 + (j % 2) * 10, q) + 26 * Math.sin(Math.PI * q) // an arc, down the forecourt and up to the gate
        const there = start + 1000
        // The stop: the last step, then a small squash and settle on the spot before the action.
        const [lx, ly] = landing(t, there)
        // Picked out by a soft glow on the vest (no per-person rim filter), once at the post.
        return <g key={j} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${lx} ${ly}) translate(${(-x).toFixed(1)} ${(-y).toFixed(1)})`}><Glow x={x} y={y - 60} r={64} color={GOLD.rim} k={0.32 * shown(t, there, 400)} /><Crew kind="volunteer" x={x} y={y} s={WC * sAt(y)} walk={t > start && q < 1 ? (t - start) / 115 : undefined} o={shown(t, start, 140)}
          pose={{ breath: breath(40 + j) }} act={t >= there ? guideAtGate(t - there + life, j + 1) : undefined} /></g>
      })}
    </g>
  )
}

/** Garbage: the bin crew wheels an extra bin to the food court, sets it down beside the first, and stands ready. */
function Garbage({ t, life, n, breath }: { t: number; life: number; n: number; breath: Breath }): ReactElement {
  const bx = A.bins.x, by = A.bins.y
  const q = ph(t, R.garbage, 600, ARRIVE)
  const [gx, gy] = landing(t, R.garbage + 600)
  const cx = mix(bx + 640, bx + 120, q) // from the right edge, braking to a stop
  const down = R.garbage + 640
  const set = ph(t, down, 160, SMALL)
  const [sx, sy] = landing(t, down + 160)
  const bs = WC * sAt(by)
  return (
    <g>
      <Bin x={bx} y={by} s={bs} full={0.12} />
      {t >= down && (
        <g transform={`translate(${bx - 46} ${by}) scale(${sx} ${sy}) translate(${-(bx - 46)} ${-by})`}>
          <Bin x={bx - 46} y={by - 24 * (1 - set)} s={bs} full={0} />
        </g>
      )}
      <Cart x={cx} y={by + 8} s={bs} roll={(cx - bx) * 0.9} load={t < down ? 1 : 0} o={shown(t, R.garbage, 160)} flip />
      {Array.from({ length: n }, (_, j) => (
        <g key={j} transform={`translate(${(cx - 84 - j * 60).toFixed(1)} ${by + 14}) scale(${gx} ${gy}) translate(${(-(cx - 84 - j * 60)).toFixed(1)} ${-(by + 14)})`}><Crew kind="sanitation" x={cx - 84 - j * 60} y={by + 14} s={WC * sAt(by + 14)} flip walk={q > 0 && q < 1 ? (t - R.garbage) / 120 : undefined}
          o={shown(t, R.garbage, 160)} pose={{ breath: breath(50 + j) }} act={t >= down + 160 ? standReady(900 + t - down - 160, life, 3 + j).pose : undefined} /></g>
      ))}
    </g>
  )
}

/**
 * The light: CAST-P's relight. The electrician is at the ladder's foot as the arch opens (the crews are there first),
 * climbs, reaches into the lamp head and the lamp comes on, warming past full and settling. SETS's lamp is tall, so
 * relight takes its arm's height (armY) and builds the ladder to rest on it, rungs at their true spacing.
 * He stands in its pool once it is lit.
 */
function Light({ t, life, nE, nP, lamp }: { t: number; life: number; nE: number; nP: number; lamp: number }): ReactElement {
  const e = relight(relightT(t), life, { armY: LADDER.armY })
  const inPool = lamp > 0.5 ? POOL_LIGHT : undefined
  const se = LADDER.s, L = LADDER.plan.ladder
  if (t < R.light) return <g />
  // He walks in from the left edge with the ladder's crew; the ladder goes up against the lamp as he reaches it.
  const w = ph(t, R.light, WALK_IN, ARRIVE)
  const from = 200 - LADDER.x
  const walking = w < 1 ? (t - R.light) / 115 : undefined
  const up = ph(t, R.light + WALK_IN - 250, 400, SMALL)
  return (
    <g>
      <g transform={`rotate(${(-(1 - up) * 18).toFixed(2)} ${LADDER.x} ${LADDER.y})`}>
        <Ladder x={LADDER.x} y={LADDER.y} s={se} h={L.h} lean={L.lean} o={up} />
      </g>
      {Array.from({ length: nE }, (_, j) => (
        j === 0
          ? <Crew key={`e${j}`} kind="electrician" x={LADDER.x + e.x * se + from * (1 - w)} y={LADDER.y + e.y * se} lift={-e.y} s={se}
              act={walking === undefined ? e.pose : undefined} walk={walking} light={inPool} />
          : <Crew key={`e${j}`} kind="electrician" x={LADDER.x - 70 * j + from * (1 - w)} y={LADDER.y + 6} s={se} light={inPool}
              walk={walking} act={walking === undefined ? standReady(1800, life, 7 + j).pose : undefined} />
      ))}
      {/* The women's-safety patrol comes with him and takes its post on the parking road, by the lamp. */}
      {Array.from({ length: nP }, (_, j) => {
        const x = LADDER.x + 150 + 56 * j + (from + 120) * (1 - w), y = A.woman.y - 4 - 6 * j
        return <Crew key={`p${j}`} kind="patrol" x={x} y={y} s={WC * sAt(y)} light={inPool} torch={0.4} flip
          walk={walking} act={walking === undefined ? { ...standReady(2400, life, 11 + j).pose, tilt: 0.3 * Math.sin(Math.PI * ph(t, SAFE.at + SAFE.stop + 550, 450)) } : undefined} />
      })}
    </g>
  )
}

/** Traffic: in the foreground, on the road before Gate 2, an officer walks in with a cone, sets it down, pats it and points the lane on (setCone). */
function Traffic({ t, life, n }: { t: number; life: number; n: number }): ReactElement {
  const px = A.gate2.x - 170, py = 836
  const sp = WC * sAt(py)
  return (
    <g>
      {Array.from({ length: n }, (_, j) => {
        const c = setCone(Math.max(0, t - R.traffic - 160 * j), life)
        const x0 = px - 70 * j - CONE_END * sp
        const [sx, sy] = landing(t, R.traffic + 160 * j + CONE_SET)
        const cx = x0 + c.cone.x * sp, cy = py + c.cone.y * sp
        return (
          <g key={j} opacity={shown(t, R.traffic + 160 * j, 140)}>
            {!c.cone.held && (
              <g transform={`translate(${cx} ${cy}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`}>
                <Cone x={cx} y={cy} s={sp} />
              </g>
            )}
            <Glow x={x0 + c.x * sp} y={py - 70} r={72} color={GOLD.rim} k={0.3 * shown(t, R.traffic + 600, 400)} />
            <Crew kind="traffic" x={x0 + c.x * sp} y={py} s={sp} act={c.pose} cone={c.cone.held} />
          </g>
        )
      })}
    </g>
  )
}

/**
 * The crowd: it waits at the frame's two edges, held, while the crews stand lit at their posts; once the lamp is lit it
 * walks into the ready street in staggered groups of three or four, each at its own pace with a step in its gait, and
 * fills the forecourt edge to edge, a few on foot leading in on the near path. Against it, a usual evening's crowd stands
 * faint at the gate: the drawn crowd over the figure (12.6 times as many).
 */
/** A usual evening's people, as a faint ghost at the gate; the crowd drawn is this times PLAN_DAY90_CROWD_TIMES. */
const USUAL = 4
/** The waves: each forecourt row sets off at its own moment and its own pace (back row 0 to front row 4). */
const WAVE = [{ at: 300, period: 950 }, { at: 100, period: 900 }, { at: 450, period: 1000 }, { at: 0, period: 850 }, { at: 200, period: 950 }]
function Arrivals({ t, life, times }: { t: number; life: number; times: number }): ReactElement {
  // No visitor before 18:00: the street is empty until the clock gets there. First the ghost of a usual evening (four
  // people), then the real crowd, the ghost's number times the figure (about 50), in waves at their own speeds.
  const total = Math.round(USUAL * times)
  const lead = Math.min(8, Math.round(total * 0.16))
  const rest = total - lead
  const rowN = FORECOURT.map((_, r) => Math.floor(rest / 5) + (r >= 5 - (rest % 5) ? 1 : 0))
  const go = R.arrive + 700 // the usual evening's four stand alone a beat, then the crowd swells in past them
  return (
    <g>
      <g opacity={0.6 * ph(t, R.arrive + 100, 400, SMALL) * (1 - 0.5 * ph(t, go + 1200, 800, SMALL))}>
        <Crowd x={A.gate2.x - 20} y={712} s={WS * sAt(712) * CHEAT} count={USUAL} seed={5} rows={1} w={90 * USUAL} facing={0} light={CROWD_LIGHT} />
      </g>
      {FORECOURT.flatMap((row, r) => ([-1, 1] as const).map((side) => {
        // CAST-P's WalkingCrowd brings each half row in from past its edge of the frame, in loose groups of two or three,
        // each walker on their own gait and straying either side, each row its own wave and pace.
        const start = go + WAVE[r].at + (side > 0 ? 260 : 0)
        const n = side < 0 ? Math.ceil(rowN[r] / 2) : Math.floor(rowN[r] / 2)
        const seed = 60 + r * 2 + (side > 0 ? 1 : 0)
        return (
          <g key={`${r}${side}`}>
            {t >= start && n > 0 && <WalkingCrowd x={row.x + (side * row.w) / 4} y={row.y} s={row.s} count={n} seed={seed} rows={1} w={(row.w * 0.46) / row.s}
              t={t - start} life={life} from={{ x: side < 0 ? 250 : 1390, y: row.y }} stagger={320} period={WAVE[r].period} cluster={3} bob={5} overshoot={12} spread={50} light={CROWD_LIGHT} />}
          </g>
        )
      }))}
      {BCC_CROWD.slice(0, lead).map((sp, j) => {
        const group = Math.floor(j / 3), side = group % 2 ? 1 : -1
        const start = R.arrive + 900 + group * 520 + (j % 3) * 210 // staggered clusters, each its own pace
        const dur = 1600 + ((group * 5) % 3) * 350 + (j % 3) * 90
        const k = ph(t, start, dur, (u) => u * (2 - u) * 0.6 + u * 0.4)
        if (k <= 0) return null
        const to = { x: mix(A.gate2.x - 200, A.gate2.x + 260, ((j * 7) % lead + 0.5) / lead), y: 708 + (j % 3) * 8 } // behind the crews' line
        // Just off either edge of the resting shot (BCC x about 290 to 1350).
        const from = { x: side < 0 ? 230 - (j % 3) * 45 : 1410 + (j % 3) * 45, y: to.y }
        const x = mix(from.x, to.x, k), y = to.y - (group % 2 ? 10 : 6) * Math.sin(Math.PI * k) - (k < 1 ? 3 * Math.abs(Math.sin(((t - start) / 125) * Math.PI)) : 0) // a walk bob on a gentle arc
        return <Person key={j} who={(j % 6) as CitizenWho} x={x} y={y} s={WS * sAt(y) * CHEAT} flip={to.x < from.x} light={CROWD_LIGHT}
          walk={k < 1 ? (t - start) / 125 : undefined} pose={{ ease: 0.7, breath: life > 0 ? 0.5 + 0.5 * sway(90 + j, life, 0.3) : 0 }} />
      })}
      {/* The rope line at the gate: the crowd is held behind it, the crews stand clear in front. */}
      <g opacity={shown(t, R.open + 500, 400)}>
        {ROPE.slice(1).map((x, j) => (
          <path key={`r${j}`} d={`M${ROPE[j]} ${ROPE_Y - 30} Q${(ROPE[j] + x) / 2} ${ROPE_Y - 14} ${x} ${ROPE_Y - 30}`} stroke="#B3263A" strokeWidth={4} fill="none" />
        ))}
        {ROPE.map((x) => (
          <g key={x}>
            <rect x={x - 3.5} y={ROPE_Y - 36} width={7} height={36} rx={2} fill="#3A2A1E" />
            <circle cx={x} cy={ROPE_Y - 37} r={5} fill={GOLD.rim} />
            <ellipse cx={x} cy={ROPE_Y} rx={10} ry={3} fill="#3A2A1E" />
          </g>
        ))}
      </g>
    </g>
  )
}

/** The rope line's posts (BCC units), in front of the forecourt and the walkers, behind the crews at the gate. */
const ROPE_Y = 762
const ROPE = [440, 600, 760, 920, 1080, 1240]

/** The forecourt's crowd, back row first: where each row stands (BCC units), its scale (with the stage cheat), its width and count. */
const FORECOURT = [0, 1, 2, 3, 4].map((r) => {
  const y = 646 + r * 15 // list 13: a plane behind the crews (the volunteers stand at 766), smaller, so they read in front
  return { x: 850 - r * 8, y, s: WS * (0.28 + (r / 4) * 0.22) * CHEAT, w: 820 - r * 24, n: 15 - r }
})

/**
 * The woman of beat 1, her own moment in the foreground once the crowd has come: she walks in, stops before the lit
 * lamp, reaches for her phone, sees the lamp and the patrol (standing by it since the set-up), puts the phone away, and
 * the patrol nods. Then the captions. The stride's clock stops on a whole stride (feet together).
 */
export const SAFE = { at: R.arrive + 1500, foreY: 800, stop: 1100, rest: 1000 }
/**
 * Acting the light: she comes in wary, stops at the pool's edge and glances up at the lamp she knows as dark; it is lit,
 * its pool warms round her, the patrol nods, and she walks on at ease (the beat's last motion). Her phone stays away.
 */
function Safe({ t, life, nP, lamp }: { t: number; life: number; nP: number; lamp: number }): ReactElement | null {
  if (t < SAFE.at || nP <= 0) return null
  const wy = SAFE.foreY, sw = WC * sAt(wy)
  const stop = SAFE.at + SAFE.stop, on = stop + SAFE.rest
  const k = t < stop ? t - SAFE.at : t < on ? SAFE.stop : SAFE.stop + (t - on)
  const w0 = roadWomanAtEase(k, SAFE.stop, life)
  const x0 = BULB.x + 60 - roadWomanAtEase(SAFE.stop).x * sw
  const up = Math.sin(Math.PI * ph(t, stop + 100, 600)) // she looks up at the lamp
  const across = Math.sin(Math.PI * ph(t, stop + 600, 400)) // and across at the patrol
  const w = { ...w0, pose: { ...w0.pose, phone: 0, glow: 0, eyes: -0.4 * up + 0.8 * across, eyesY: -0.8 * up } }
  const light = lamp > 0.5 ? POOL_LIGHT : undefined
  const x = x0 + w.x * sw
  return (
    <g opacity={shown(t, SAFE.at, 240)}>
      {/* The pool warms round her as she sees it lit. */}
      <ellipse cx={BULB.x + 60} cy={wy + 4} rx={150} ry={28} fill="#FFC46B" opacity={0.3 * ph(t, stop + 200, 500, SMALL)} />
      <Person who="road" x={x} y={wy} s={sw} act={w.pose} light={light} />
    </g>
  )
}

/** The figures' sizes (line 1, line 2): the crowd's leads; the title, the proof line and the honest line sit under all four. */
const FIG_SIZE = { lead: [40, 30], rest: [34, 28] } as const

/**
 * The four actions' figures, one at a time as each action is done, and all four stay on the hold (the brief). No leader
 * lines: each tag sits beside its action in a few words, FIGS's name and times ("Bins ×1.9", "Traffic ×1.5", "A light
 * out ×1.9"); the crowd's keeps its two lines, since its figure needs "a usual evening".
 */
function Figures({ t, say, order }: { t: number; say: (k: string) => string; order: string[] }): ReactElement {
  const at: Record<string, { p: [number, number]; t: number; anchor?: 'start' | 'end' }> = {
    light: { p: [420, 214], t: RELIGHT_AT + LADDER.plan.on / RELIGHT_K + 300 },
    traffic: { p: [785, 545], t: R.traffic + 1400, anchor: 'end' }, // left of the officer, over the empty forecourt
    garbage: { p: [1335, 455], t: R.garbage + 1500 }, // over the bins and their crew
    crowd: { p: [980, 168], t: R.arrive + 700 },
  }
  const word = (k: string) => (k === 'garbage' ? 'bins' : k)
  return (
    <g>
      {order.map((k) => {
        const a = at[k]
        if (!a) return null
        const o = shown(t, a.t, 360)
        if (k !== 'crowd') {
          // B15 (C54): the bins are our report's thread, so their figure is the amber one, at the lead's size
          return <Label key={k} x={a.p[0]} y={a.p[1]} size={k === 'garbage' ? FIG_SIZE.lead[0] : FIG_SIZE.rest[0]} tone={k === 'garbage' ? 'amber' : undefined} anchor={a.anchor} o={o}>{`${say(`${word(k)}_name`)} ${say(`${word(k)}_x`)}`}</Label>
        }
        const [l1, l2] = twoLines(say(k))
        const z = FIG_SIZE.lead
        const y1 = l2 ? a.p[1] - z[1] * 0.9 : a.p[1]
        return (
          <g key={k}>
            <Label x={a.p[0]} y={y1} size={z[0]} o={o}>{l1}</Label>
            {l2 ? <Label x={a.p[0]} y={y1 + z[0] * 0.66 + z[1] * 0.84} size={z[1]} o={o}>{l2}</Label> : null}
          </g>
        )
      })}
    </g>
  )
}

/**
 * The place, named once; a clock face that ticks from 17:30 as the crews arrive to 18:00 as the crowd sets off, so
 * "first" reads in a still, its hour named when it gets there; what the plan is; then one caption at a time in its own
 * band at the foot: the honest line, then the proof line.
 * The time is in the world: the clock hangs on BCC's gate (stage units, the camera at rest), reading 17:30 through the
 * set-up; as the crews come a small corner clock lifts off it on an eased arc and takes over, and sweeps to 18:00.
 * The captions are ART's Label, no box.
 */
const GATE_CLOCK = { x: 1062, y: 198, r: 30 }
const CORNER_CLOCK = { x: 1376, y: 182, r: 44 }
const minuteOf = (t: number) => 30 + 30 * ph(t, R.arrive - 900, 800, CAM) // 17:30 while the crews take their posts and a beat on the ready street; 18:00 as the crowd comes // 17:30 through the set-up, 18:00 as the first visitors come
const liftOf = (t: number) => ph(t, R.crowd, 800, CAM)
/** The camera pushes in on the gate's clock once, as the set-up starts, and back out before the clock lifts off. */
function nudgeOf(t: number): string {
  const z = 1 + 0.3 * ph(t, R.place + 200, 600, CAM) * (1 - ph(t, R.crowd - 650, 650, CAM))
  return `translate(${GATE_CLOCK.x} ${GATE_CLOCK.y}) scale(${z.toFixed(4)}) translate(${-GATE_CLOCK.x} ${-GATE_CLOCK.y})`
}
function ClockFace({ x, y, r, m, o = 1 }: { x: number; y: number; r: number; m: number; o?: number }): ReactElement {
  const hand = (deg: number, len: number, w: number) => {
    const a = ((deg - 90) * Math.PI) / 180
    return <path d={`M${x} ${y} L${(x + len * Math.cos(a)).toFixed(1)} ${(y + len * Math.sin(a)).toFixed(1)}`} stroke="#2A1E2E" strokeWidth={w} strokeLinecap="round" />
  }
  const k = r / 44
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r + 6 * k} fill={GOLD.rim} opacity={0.45} />
      <circle cx={x} cy={y} r={r} fill="#FFF3E6" />
      {Array.from({ length: 12 }, (_, j) => {
        const a = (j * 30 * Math.PI) / 180
        return <circle key={j} cx={x + (r - 6 * k) * Math.sin(a)} cy={y - (r - 6 * k) * Math.cos(a)} r={(j % 3 ? 1.4 : 2.4) * Math.max(0.6, k)} fill="#2A1E2E" />
      })}
      {hand(((5 + m / 60) / 12) * 360, r * 0.5, Math.max(2.5, 6 * k))}
      {hand((m / 60) * 360, r * 0.8, Math.max(1.8, 4 * k))}
      <circle cx={x} cy={y} r={3 * Math.max(0.6, k)} fill="#2A1E2E" />
    </g>
  )
}
function Words({ t, say, fig, clock = true }: { t: number; say: (k: string) => string; fig: (k: string) => string; clock?: boolean }): ReactElement {
  const hO = shown(t, R.honest, 450) // both lines on the end frame (the brief's C33 and the gate's M6)
  const pO = shown(t, R.proof, 450)
  const cO = shown(t, R.place, 380)
  const m = minuteOf(t)
  const lift = liftOf(t) // the corner clock lifts off the gate and takes over on an eased arc
  const C0 = { x: mix(GATE_CLOCK.x, CORNER_CLOCK.x, lift), y: mix(GATE_CLOCK.y, CORNER_CLOCK.y, lift) - 70 * Math.sin(Math.PI * lift), r: mix(GATE_CLOCK.r, CORNER_CLOCK.r, lift) }
  return (
    <g>
      <Label x={SAFE_W - 40} y={40} size={34} anchor="end" o={cO}>{say('next_summit')}</Label>
      <Label x={SAFE_W - 40} y={80} size={24} anchor="end" dim o={shown(t, R.words, 380)}>{say('prepare')}</Label>
      {clock && lift > 0 && <ClockFace {...C0} m={m} o={cO} />}
      <Label x={CORNER_CLOCK.x} y={CORNER_CLOCK.y + CORNER_CLOCK.r + 40} size={36} o={cO * shown(t, R.arrive - 100, 300)}>{fig('PLAN_DAY90_CROWD_FROM')}</Label>
      <Label x={SAFE_W / 2} y={GROUND + 26} size={38} tone="amber" o={hO}>{say('honest')}</Label>
      <Label x={SAFE_W / 2} y={GROUND + 70} size={32} o={pO}>{say('proof')}</Label>
    </g>
  )
}

/** Toward 18:00 the sky darkens; the whole frame leans to the colour script's sunset (panel 14), warm at the horizon. */
// Two static gradients (no stop changes per frame, for the frame budget): a warm band at the horizon, always on, and
// a violet wash over the sky whose opacity alone rises toward 18:00.
function Dusk({ t, uid }: { t: number; uid: string }): ReactElement {
  const dk = ph(t, R.traffic, R.arrive + 800 - R.traffic, SMALL)
  return (
    <g pointerEvents="none">
      <defs>
        <linearGradient id={`${uid}-warm`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF9A5C" stopOpacity={0} />
          <stop offset="0.5" stopColor="#FF9A5C" stopOpacity={0.13} />
          <stop offset="1" stopColor="#FF9A5C" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${uid}-dark`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2B1C4E" stopOpacity={0.45} />
          <stop offset="1" stopColor="#2B1C4E" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={-400} y={180} width={SAFE_W + 800} height={560} fill={`url(#${uid}-warm)`} />
      <rect x={-400} y={-200} width={SAFE_W + 800} height={560} fill={`url(#${uid}-dark)`} opacity={+(0.25 + 0.75 * dk).toFixed(3)} />
    </g>
  )
}
