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
import { GROUND, SAFE_W } from '../../engine/kit'
import type { View } from '../../engine/kit'
import type { Summit } from '../../data'
import { Glow, Lights, warmUp } from '../../kit'
import { Haze, LAMP, RimFilter, TIME } from '../../art'
import { BCC_ANCHORS, BCC_CROWD, BccSet } from '../../sets'
import { Bin, Cart, Cone, Crew, LightOf, Person, type Light } from './cast'
import { ARRIVE, CAM, LEAVE, SMALL, landing, mix, ph, rush, shown, sway } from './ease'
import { Label, WORLD, archPath, sAt } from './props'
import { ARCH, ARCH_X, Day90People, FOCUS, INSIDE } from './question'
import { R } from './time'

const A = BCC_ANCHORS
const WS = WORLD.s
/** The crowd's stage cheat: the forecourt's people drawn this much larger than true, so they read as a crowd. */
const CHEAT = 1.6

/** Where the camera rests at the end: BCC at 1.5, the gate a little right of centre, the sky kept for the lamp. */
export const SHOT3 = { x: 820, y: 700, zoom: 1.5, ax: SAFE_W / 2, ay: 540 }
/** A BCC point on screen in the resting shot (labels and their lines live on screen, at one size). */
const cam = (x: number, y: number): [number, number] => [(x - SHOT3.x) * SHOT3.zoom + SHOT3.ax, (y - SHOT3.y) * SHOT3.zoom + SHOT3.ay]

/** How far the camera has pushed through Day 90's arch: 0 the arch as step 2 left it, 1 the resting shot. */
export const openOf = (t: number) => ph(t, R.open, 1200, CAM)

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

/** ART's first gold, its sun (BCC units: low behind the hall, right of the gate, so it backlights the crews and leaves
 * the relit lamp on the left the warmest point of light), and where the sky meets the far city. */
const GOLD = TIME.gold
const HORIZON = 560
const SUN = { x: 1180, y: 548, light: 300 }
/** Where the sky grade ends (of its run from the top of the resting shot to the ground): it fades out below the horizon, no edge. */
const SKY_TOP = 330
const FADE = (HORIZON - SKY_TOP) / (GROUND - SKY_TOP)
/** The people at the first gold: the low sun behind the hall rims them (one RimFilter for the frame), colours a little lit. */
const GOLD_LIGHT: Light = { time: 'gold', angle: SUN.light, k: 0.5, rim: 0.85 }
/** In the relit lamp's pool: lit from above in the lamp's amber, raised to 0.75 (CAST-P: people read dark otherwise). */
const POOL_LIGHT: Light = { time: 'gold', angle: 270, k: 0.75, rim: 0.9, color: LAMP.amber }

/** The relit lamp: the light leaving its head (BCC units). */
const BULB = { x: A.deadLampHead.x, y: A.deadLampHead.y + 16 }
const lampOf = (t: number) => warmUp(t, R.light + 380, 1000, 6)

export interface RArgs { t: number; life: number; view: View; uid: string; fig: (k: string) => string; say: (k: string) => string; summit: Summit }
type Breath = (seed: number) => number

export function Ready({ t, life, view, uid, fig, say, summit }: RArgs): ReactElement {
  const p = openOf(t)
  const night = 1 - ph(t, R.open + 150, 900, SMALL)
  // The arch passes beyond the frame faster than the picture grows: we go through it. The clip lives in BCC's units.
  const g = mix(1, 3.6, p * p)
  const footB = FOCUS.y + (ARCH.foot - INSIDE.ground) / INSIDE.k
  const clip = archPath(FOCUS.x, FOCUS.y + (footB - FOCUS.y) * g, (ARCH.w / INSIDE.k) * g, (ARCH.h / INSIDE.k) * g)
  const crews = summit.plan.crews
  const order = summit.plan.shown.length ? summit.plan.shown : ['crowd', 'garbage', 'light', 'traffic']
  const breath: Breath = (seed) => (life > 0 ? 0.5 + 0.5 * sway(seed, life, 0.35) : 0)
  const lamp = order.includes('light') ? lampOf(t) * (life > 0 ? 1 + 0.03 * sway(61, life, 3) : 1) : 0
  const scale = Math.exp(mix(Math.log(INSIDE.k), Math.log(SHOT3.zoom), p))
  return (
    <g>
      <defs>
        <clipPath id={`${uid}-open`}><path d={clip} /></clipPath>
        <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LAMP.glass} stopOpacity={0.5} />
          <stop offset="1" stopColor={LAMP.glass} stopOpacity={0} />
        </linearGradient>
        <RimFilter id={`${uid}-rim`} rim={GOLD.rim} w={1.8} light={SUN.light} />
      </defs>
      <g transform={pushOf(t)}>
        <g clipPath={p < 1 ? `url(#${uid}-open)` : undefined}>
          <BccSet time="dawn" lamp={lamp} calm={1} view={view} uid={`${uid}-dawn`} />
          {night > 0.001 && <g opacity={night}><BccSet time="night" lamp={1} calm={1} view={view} uid={`${uid}-a1`} /></g>}
          <FirstGold k={1 - night} uid={uid} />
          <Day90People t={Math.min(t, R.open)} life={life} fig={fig} summit={summit} o={1 - ph(t, R.open, 500, LEAVE)} />
          {/* The gate's own soft light, behind the volunteers: the focal point, a step below the lamp. */}
          <Glow x={A.gate2.x + 20} y={GROUND - 40} r={260} color={GOLD.rim} k={0.32 * shown(t, R.crowd, 600)} />
          <Stage t={t} uid={uid} />
          <LampLight lamp={lamp} uid={uid} />
          <LightOf.Provider value={{ ...GOLD_LIGHT, filter: `${uid}-rim` }}>
            <Arrivals t={t} life={life} />
            {order.includes('crowd') && <Volunteers t={t} n={crews.event_ops ?? 1} breath={breath} />}
            {order.includes('garbage') && <Garbage t={t} n={crews.sanitation ?? 1} breath={breath} />}
            {order.includes('light') && <Light t={t} nE={crews.streetlights ?? 1} nP={crews.women_safety ?? 1} breath={breath} />}
            <Woman t={t} />
            {order.includes('traffic') && <Traffic t={t} n={crews.traffic ?? 1} breath={breath} />}
          </LightOf.Provider>
          <Lights blur={16} strength={0.85 * Math.min(1, lamp)} mode="add">
            {/* An empty square widens the blur's box, so the bloom is never cut square. */}
            <rect x={BULB.x - 160} y={BULB.y - 160} width={320} height={320} fill="none" />
            <circle cx={BULB.x} cy={BULB.y} r={16} fill="#FFE2A8" />
          </Lights>
        </g>
        {p < 1 && <path d={clip} fill="none" stroke="#e9c98f" strokeWidth={9 / scale} opacity={1 - ph(t, R.open + 500, 600, LEAVE)} />}
      </g>
      <Figures t={t} say={say} order={order} />
      <Words t={t} say={say} />
    </g>
  )
}

/**
 * The first gold (ART's `gold`, held back until here): the sky graded to TIME.gold, the sun about to rise low behind the
 * hall (the key light: it rims everyone from behind and lays long warm light down the road), haze at the horizon.
 * SETS's dawn is drawn beneath; this is laid over it in BCC's units, so it moves with the push.
 */
function FirstGold({ k, uid }: { k: number; uid: string }): ReactElement | null {
  if (k <= 0.01) return null
  const sky = GOLD.sky
  return (
    <g opacity={k} pointerEvents="none">
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0" y1={SKY_TOP} x2="0" y2={GROUND} gradientUnits="userSpaceOnUse">
          {sky.map(([o, c], i) => <stop key={i} offset={o * FADE} stopColor={c} />)}
          <stop offset={1} stopColor={sky[sky.length - 1][1]} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${uid}-road`} x1="0" y1={HORIZON} x2="0" y2="920" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={GOLD.rim} stopOpacity={0.5} />
          <stop offset="1" stopColor={GOLD.rim} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* The sky's colour, graded to the first gold (the set's light and shade kept: a colour blend). */}
      <rect x={-600} y={-400} width={2800} height={GROUND + 400} fill={`url(#${uid}-gold)`} style={{ mixBlendMode: 'color' }} opacity={0.85} />
      {/* The sun, low behind the hall: a wide soft glow that the far city stands against. */}
      <g style={{ mixBlendMode: 'screen' }}>
        <Glow x={SUN.x} y={SUN.y} r={720} color={GOLD.key.color} k={0.4} />
        <Glow x={SUN.x} y={SUN.y} r={220} color="#FFF1C8" k={0.5} />
      </g>
      <Haze time="gold" y={HORIZON + 20} h={240} o={0.2} x={-600} w={2800} />
      {/* Long warm light down the road from the sun. */}
      <rect x={-600} y={HORIZON + 60} width={2800} height={920 - HORIZON - 60} fill={`url(#${uid}-road)`} style={{ mixBlendMode: 'soft-light' }} opacity={0.8} />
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
      <Glow x={BULB.x} y={BULB.y} r={300} color="#FFC46B" k={k} />
      <path d={`M${BULB.x - 14} ${BULB.y} L${BULB.x - 170} ${GROUND + 10} L${BULB.x + 170} ${GROUND + 10} L${BULB.x + 14} ${BULB.y} Z`} fill={`url(#${uid}-beam)`} opacity={0.55 * k} />
      <ellipse cx={BULB.x} cy={GROUND + 8} rx={200} ry={34} fill="#FFC46B" opacity={0.28 * k} />
    </g>
  )
}

/** Crowd: the volunteers come out to Gate 2's mouth and take their places in a loose line, the last one late. */
function Volunteers({ t, n, breath }: { t: number; n: number; breath: Breath }): ReactElement {
  return (
    <g>
      {Array.from({ length: n }, (_, j) => {
        const start = R.crowd + rush(j, n, 520, 2)
        const q = ph(t, start, 640, ARRIVE)
        const x = mix(A.gate2.x + 30 + j * 20, A.gate2.x + 20 + (j - (n - 1) / 2) * 110, q)
        const y = mix(GROUND - 30, GROUND + 6 + (j % 2) * 10, q)
        return <Crew key={j} kind="volunteer" x={x} y={y} s={WS * sAt(y)} walk={t > start && q < 1 ? (t - start) / 115 : undefined} o={shown(t, start, 140)}
          pose={{ breath: breath(40 + j), wave: j === n - 1 ? ph(t, start + 700, 320, SMALL) * (1 - ph(t, start + 1500, 400, SMALL)) : 0 }} />
      })}
    </g>
  )
}

/** Garbage: the bin crew wheels an extra bin to the food court and sets it down beside the first. */
function Garbage({ t, n, breath }: { t: number; n: number; breath: Breath }): ReactElement {
  const bx = A.bins.x, by = A.bins.y
  const q = ph(t, R.garbage, 600, ARRIVE)
  const cx = mix(bx + 420, bx + 120, q)
  const down = R.garbage + 640
  const set = ph(t, down, 160, SMALL)
  const [sx, sy] = landing(t, down + 160)
  const bs = WS * sAt(by)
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
        <Crew key={j} kind="sanitation" x={cx - 70 - j * 50} y={by + 14} s={WS * sAt(by + 14)} flip walk={q > 0 && q < 1 ? (t - R.garbage) / 120 : undefined}
          o={shown(t, R.garbage, 160)} pose={{ breath: breath(50 + j) }} />
      ))}
    </g>
  )
}

/** The light: the electrician props his ladder on the parking road's lamp and reaches; the patrol walks in under it. */
function Light({ t, nE, nP, breath }: { t: number; nE: number; nP: number; breath: Breath }): ReactElement {
  const lx = A.ladder.x, ly = A.ladder.y
  const walkE = ph(t, R.light, 450, ARRIVE)
  const reach = ph(t, R.light + 420, 300, SMALL) * (1 - ph(t, R.light + 1400, 400, SMALL))
  const walkP = ph(t, R.light + 320, 560, ARRIVE)
  return (
    <LightOf.Provider value={POOL_LIGHT}>
      {Array.from({ length: nE }, (_, j) => (
        <Crew key={`e${j}`} kind="electrician" x={mix(lx - 260, lx + 46 - j * 60, walkE)} y={ly + 8} s={WS * sAt(ly + 8)} ladder={walkE}
          walk={walkE > 0 && walkE < 1 ? (t - R.light) / 120 : undefined} o={shown(t, R.light, 140)} pose={{ reach, breath: breath(60 + j) }} />
      ))}
      {Array.from({ length: nP }, (_, j) => (
        <Crew key={`p${j}`} kind="patrol" x={mix(A.woman.x + 380, A.woman.x + 150 + j * 60, walkP)} y={A.woman.y + 10} s={WS * sAt(A.woman.y + 10)} flip
          walk={walkP > 0 && walkP < 1 ? (t - R.light - 320) / 120 : undefined} o={shown(t, R.light + 320, 140)} pose={{ breath: breath(70 + j) }} />
      ))}
    </LightOf.Provider>
  )
}

/** Traffic: in the foreground, on the road before Gate 2, an officer sets a cone and holds up a hand. */
function Traffic({ t, n, breath }: { t: number; n: number; breath: Breath }): ReactElement {
  const px = A.gate2.x - 170, py = 836
  const q = ph(t, R.traffic, 460, ARRIVE)
  const cone = ph(t, R.traffic + 320, 140, SMALL)
  const [sx, sy] = landing(t, R.traffic + 460)
  const cx = px + 90, cy = py + 14
  return (
    <g>
      {cone > 0 && (
        <g transform={`translate(${cx} ${cy}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`}>
          <Cone x={cx} y={cy - 24 * (1 - cone)} s={WS * sAt(cy)} />
        </g>
      )}
      {Array.from({ length: n }, (_, j) => (
        <Crew key={j} kind="traffic" x={mix(px - 260, px - j * 70, q)} y={py} s={WS * sAt(py)}
          walk={q > 0 && q < 1 ? (t - R.traffic) / 110 : undefined} o={shown(t, R.traffic, 140)}
          pose={{ stop: ph(t, R.traffic + 520, 260, SMALL), breath: breath(80 + j) }} />
      ))}
    </g>
  )
}

/** The crowd comes in through Gate 2, past the volunteers, onto the forecourt: phones away, at ease. */
function Arrivals({ t, life }: { t: number; life: number }): ReactElement {
  const n = BCC_CROWD.length
  return (
    <g>
      {BCC_CROWD.map((sp, j) => {
        const start = R.arrive + rush(j, n, 1500, 11)
        const k = ph(t, start, 1000, ARRIVE)
        if (k <= 0) return null
        const from = { x: A.gate2.x + (j % 2 ? 40 : -40), y: GROUND - 18 }
        const x = mix(from.x, sp.x, k), y = mix(from.y, sp.y, k)
        const s = mix(WS * sAt(from.y), WS * sp.s * CHEAT, k)
        return <Person key={j} who={(j % 6) as CitizenWho} x={x} y={y} s={s} flip={sp.x > from.x} o={shown(t, start, 220)}
          walk={k < 1 ? (t - start) / 125 : undefined} pose={{ ease: 0.7, breath: life > 0 ? 0.5 + 0.5 * sway(90 + j, life, 0.3) : 0 }} />
      })}
    </g>
  )
}

/** The woman of beat 1 walks the parking road and stops in the relit lamp's pool. */
function Woman({ t }: { t: number }): ReactElement | null {
  const start = R.light + 900
  const q = ph(t, start, 1800, ARRIVE)
  if (q <= 0) return null
  const x = mix(A.womanFrom.x + 60, A.woman.x + 40, q)
  return <Person who="road" x={x} y={A.woman.y + 6} s={WS * sAt(A.woman.y + 6)} o={shown(t, start, 240)} light={POOL_LIGHT}
    walk={q < 1 ? (t - start) / 130 : undefined} pose={{ ease: q }} />
}

/** Each action's one figure, small, in the sky over its own thing and tied to it by a line of light; the model's order. */
function Figures({ t, say, order }: { t: number; say: (k: string) => string; order: string[] }): ReactElement {
  // Label (screen) and the thing it points at (BCC units); ART's leader joins them, from the line nearest the thing.
  const at: Record<string, { lx: number; ly: number; to: [number, number]; t: number }> = {
    crowd: { lx: 930, ly: 250, to: [870, 640], t: R.crowd + 700 },
    garbage: { lx: 1400, ly: 372, to: [A.bins.x - 20, A.bins.y - 40], t: R.garbage + 640 },
    light: { lx: 470, ly: 214, to: [BULB.x + 10, BULB.y - 4], t: R.light + 900 },
    traffic: { lx: 560, ly: 700, to: [A.gate2.x - 186, 836 - 90], t: R.traffic + 520 },
  }
  return (
    <g>
      {order.map((k) => {
        const a = at[k]
        if (!a) return null
        const [l1, l2] = twoLines(say(k))
        const o = shown(t, a.t, 320)
        const to = cam(a.to[0], a.to[1])
        const up = to[1] < a.ly
        return (
          <g key={k}>
            <Label x={a.lx} y={a.ly} size={30} o={o} to={up || !l2 ? to : undefined}>{l1}</Label>
            {l2 && <Label x={a.lx} y={a.ly + 36} size={30} o={o} to={up ? undefined : to}>{l2}</Label>}
          </g>
        )
      })}
    </g>
  )
}

/** The place, named once; what the plan is; the proof line and the honest line on the road band. */
function Words({ t, say }: { t: number; say: (k: string) => string }): ReactElement {
  return (
    <g>
      <Label x={SAFE_W - 40} y={70} size={42} weight={900} anchor="end" o={shown(t, R.place, 380)}>{say('next_summit')}</Label>
      <Label x={SAFE_W - 40} y={112} size={30} weight={700} anchor="end" dim o={shown(t, R.words, 380)}>{say('prepare')}</Label>
      <Label x={SAFE_W / 2} y={GROUND + 92} size={30} weight={700} o={shown(t, R.words + 150, 380)}>{say('proof')}</Label>
      <Label x={SAFE_W / 2} y={GROUND + 130} size={30} weight={800} tone="amber" o={shown(t, R.words + 350, 380)}>{say('honest')}</Label>
    </g>
  )
}
