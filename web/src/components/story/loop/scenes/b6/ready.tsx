// Beat 6, step 3, "In place before the first report" (B14 S4). It says: at the next summit at BCC, before the crowd, the
// crews the forecast asked for are already in place; the crowd arrives and nobody has to report. The plan is the forecast
// turned into crews by the model code's own rule (C31): how many of each exactly summit.plan.crews, in the model's order
// (summit.plan.shown), each figure small beside its action (C30). Never "the chief's answer".
import type { ReactElement } from 'react'
import type { CitizenWho } from '../../cast'
import { C, GROUND, SAFE_W } from '../../engine/kit'
import type { View } from '../../engine/kit'
import type { Summit } from '../../data'
import { BCC_ANCHORS, BCC_CROWD, BccSet } from '../../sets'
import { Bin, Cart, Cone, Crew, Person } from './cast'
import { ARRIVE, CAM, LEAVE, SMALL, clamp01, landing, mix, ph, rush, shown, sway } from './ease'
import { Label, WORLD, archPath, sAt } from './props'
import { ARCH, ARCH_X, Day90People, FOCUS, INSIDE } from './question'
import { R } from './time'

const A = BCC_ANCHORS
const WS = WORLD.s

/** How far the camera has pushed through Day 90's arch: 0 the arch as step 2 left it, 1 BCC filling the stage. */
export const openOf = (t: number) => ph(t, R.open, 1200, CAM)

/** The push: the transform that carries BCC from inside the arch to the whole stage. */
function pushOf(t: number): string {
  const p = openOf(t)
  const s = Math.exp(mix(Math.log(INSIDE.k), 0, p))
  const fx = mix(FOCUS.x, SAFE_W / 2, p), fy = FOCUS.y
  const ax = mix(ARCH_X[1], SAFE_W / 2, p), ay = mix(INSIDE.ground, GROUND, p)
  return `translate(${ax.toFixed(2)} ${ay.toFixed(2)}) scale(${s.toFixed(5)}) translate(${(-fx).toFixed(2)} ${-fy})`
}

/** Half a label each side of the space nearest its middle, for a long one. */
function twoLines(s: string): [string, string] {
  if (s.length < 30) return [s, '']
  const mid = s.length / 2
  let at = -1
  for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (at < 0 || Math.abs(i - mid) < Math.abs(at - mid))) at = i
  return at < 0 ? [s, ''] : [s.slice(0, at), s.slice(at + 1)]
}

/** A lamp coming on: two short flickers, then a warm-up a little past full that settles. */
function lampOn(t: number, at: number): number {
  const u = t - at
  if (u < 0) return 0
  if (u < 60) return 0.7
  if (u < 120) return 0.05
  if (u < 180) return 0.8
  if (u < 240) return 0.1
  const w = clamp01((u - 240) / 600)
  return w < 0.6 ? ARRIVE(w / 0.6) * 1.1 : 1.1 - 0.1 * SMALL((w - 0.6) / 0.4)
}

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
  const lamp = order.includes('light') ? lampOn(t, R.light + 520) : 0
  const scale = Math.exp(mix(Math.log(INSIDE.k), 0, p))
  return (
    <g>
      <defs>
        <clipPath id={`${uid}-open`}><path d={clip} /></clipPath>
      </defs>
      <g transform={pushOf(t)}>
        <g clipPath={p < 1 ? `url(#${uid}-open)` : undefined}>
          <BccSet time="dawn" lamp={lamp} calm={1} view={view} uid={`${uid}-dawn`} />
          {night > 0.001 && <g opacity={night}><BccSet time="night" lamp={1} calm={1} view={view} uid={`${uid}-a1`} /></g>}
          <Day90People t={Math.min(t, R.open)} life={life} fig={fig} summit={summit} o={1 - ph(t, R.open, 500, LEAVE)} />
          <Arrivals t={t} life={life} />
          {order.includes('garbage') && <Garbage t={t} n={crews.sanitation ?? 1} breath={breath} />}
          {order.includes('traffic') && <Traffic t={t} n={crews.traffic ?? 1} breath={breath} />}
          {order.includes('crowd') && <Volunteers t={t} n={crews.event_ops ?? 1} breath={breath} />}
          {order.includes('light') && <Light t={t} nE={crews.streetlights ?? 1} nP={crews.women_safety ?? 1} breath={breath} />}
        </g>
        {p < 1 && <path d={clip} fill="none" stroke="#e9c98f" strokeWidth={9 / scale} opacity={1 - ph(t, R.open + 500, 600, LEAVE)} />}
      </g>
      <Figures t={t} say={say} order={order} />
      <Words t={t} say={say} />
    </g>
  )
}

/** Crowd: the volunteers come down the forecourt to Gate 2's mouth and take their places, the last one late. */
function Volunteers({ t, n, breath }: { t: number; n: number; breath: Breath }): ReactElement {
  return (
    <g>
      {Array.from({ length: n }, (_, j) => {
        const start = R.crowd + rush(j, n, 520, 2)
        const q = ph(t, start, 640, ARRIVE)
        const x = mix(A.gate2.x + 40 + j * 30, A.gate2.x + 20 + (j - (n - 1) / 2) * 105, q)
        const y = mix(GROUND - 70, GROUND - 22, q)
        return <Crew key={j} kind="volunteer" x={x} y={y} s={WS * sAt(y)} walk={t > start && q < 1 ? (t - start) / 115 : undefined} o={shown(t, start, 140)}
          pose={{ breath: breath(40 + j), wave: j === n - 1 ? ph(t, start + 700, 320, SMALL) : 0 }} />
      })}
    </g>
  )
}

/** Garbage: the bin crew wheels an extra bin to the food court and sets it down beside the first. */
function Garbage({ t, n, breath }: { t: number; n: number; breath: Breath }): ReactElement {
  const bx = A.bins.x, by = A.bins.y
  const q = ph(t, R.garbage, 600, ARRIVE)
  const cx = mix(bx + 520, bx + 150, q)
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
        <Crew key={j} kind="sanitation" x={cx + 90 + j * 50} y={by + 12} s={WS * sAt(by + 12)} flip walk={q > 0 && q < 1 ? (t - R.garbage) / 120 : undefined}
          o={shown(t, R.garbage, 160)} pose={{ breath: breath(50 + j) }} />
      ))}
    </g>
  )
}

/** The light: the electrician props his ladder on the parking road's lamp and reaches; the patrol walks in under it. */
function Light({ t, nE, nP, breath }: { t: number; nE: number; nP: number; breath: Breath }): ReactElement {
  const lx = A.ladder.x, ly = A.ladder.y
  const walkE = ph(t, R.light, 450, ARRIVE)
  const reach = ph(t, R.light + 420, 300, SMALL) * (1 - ph(t, R.light + 1300, 400, SMALL))
  const walkP = ph(t, R.light + 320, 560, ARRIVE)
  return (
    <g>
      {Array.from({ length: nE }, (_, j) => (
        <Crew key={`e${j}`} kind="electrician" x={mix(lx - 420, lx + 40 - j * 60, walkE)} y={ly + 6} s={WS * sAt(ly + 6)} ladder={walkE}
          walk={walkE > 0 && walkE < 1 ? (t - R.light) / 120 : undefined} o={shown(t, R.light, 140)} pose={{ reach, breath: breath(60 + j) }} />
      ))}
      {Array.from({ length: nP }, (_, j) => (
        <Crew key={`p${j}`} kind="patrol" x={mix(A.woman.x + 420, A.woman.x + 70 + j * 60, walkP)} y={A.woman.y + 6} s={WS * sAt(A.woman.y + 6)} flip
          walk={walkP > 0 && walkP < 1 ? (t - R.light - 320) / 120 : undefined} o={shown(t, R.light + 320, 140)} pose={{ breath: breath(70 + j) }} />
      ))}
    </g>
  )
}

/** Traffic: an officer steps to Gate 2's pillar, sets a cone and holds up a hand. */
function Traffic({ t, n, breath }: { t: number; n: number; breath: Breath }): ReactElement {
  const px = A.police.x, py = A.police.y
  const q = ph(t, R.traffic, 420, ARRIVE)
  const cone = ph(t, R.traffic + 300, 140, SMALL)
  const [sx, sy] = landing(t, R.traffic + 440)
  const cx = px - 70, cy = py + 30
  return (
    <g>
      {cone > 0 && (
        <g transform={`translate(${cx} ${cy}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`}>
          <Cone x={cx} y={cy - 20 * (1 - cone)} s={WS * sAt(cy)} />
        </g>
      )}
      {Array.from({ length: n }, (_, j) => (
        <Crew key={j} kind="traffic" x={mix(px - 300, px - j * 60, q)} y={py} s={WS * sAt(py)}
          walk={q > 0 && q < 1 ? (t - R.traffic) / 110 : undefined} o={shown(t, R.traffic, 140)}
          pose={{ stop: ph(t, R.traffic + 480, 260, SMALL), breath: breath(80 + j) }} />
      ))}
    </g>
  )
}

/** The crowd arrives on the forecourt, phones in pockets, at ease; the woman from beat 1 walks the lit parking road. */
function Arrivals({ t, life }: { t: number; life: number }): ReactElement {
  const spots = BCC_CROWD.filter((_, i) => i % 2 === 0)
  const n = spots.length
  const q = ph(t, R.arrive + 200, 1500, ARRIVE)
  return (
    <g>
      {spots.map((sp, j) => {
        const from = sp.x < FOCUS.x ? -1 : 1
        const start = R.arrive + rush(j, n, 900, 11)
        const k = ph(t, start, 900, ARRIVE)
        const x = mix(sp.x + from * 420, sp.x, k)
        return <Person key={j} who={(j % 6) as CitizenWho} x={x} y={sp.y} s={WS * sp.s * 2} flip={from > 0} o={shown(t, start, 160)}
          walk={k > 0 && k < 1 ? (t - start) / 125 : undefined} pose={{ ease: 0.7, breath: life > 0 ? 0.5 + 0.5 * sway(90 + j, life, 0.3) : 0 }} />
      })}
      <Person who="road" x={mix(A.womanFrom.x, A.womanTo.x, q)} y={A.woman.y} s={WS * A.woman.s} o={shown(t, R.arrive + 200, 200)}
        walk={q > 0 && q < 1 ? (t - R.arrive) / 130 : undefined} pose={{ ease: 1 }} />
    </g>
  )
}

/** Each action's one figure, small beside it, landing as the action does, in the model's order. */
function Figures({ t, say, order }: { t: number; say: (k: string) => string; order: string[] }): ReactElement {
  const at: Record<string, { x: number; y: number; t: number }> = {
    crowd: { x: A.gate2.x + 30, y: GROUND - 200, t: R.crowd + 700 },
    garbage: { x: A.bins.x + 120, y: GROUND - 210, t: R.garbage + 600 },
    light: { x: A.deadLampHead.x + 150, y: A.deadLampHead.y + 40, t: R.light + 700 },
    traffic: { x: A.police.x - 120, y: GROUND - 170, t: R.traffic + 400 },
  }
  return (
    <g>
      {order.map((k) => {
        const a = at[k]
        if (!a) return null
        const [l1, l2] = twoLines(say(k))
        const o = shown(t, a.t, 320)
        return (
          <g key={k}>
            <Label x={a.x} y={a.y + 8 * (1 - o)} size={30} o={o}>{l1}</Label>
            {l2 && <Label x={a.x} y={a.y + 36 + 8 * (1 - o)} size={30} o={o}>{l2}</Label>}
          </g>
        )
      })}
    </g>
  )
}

/** The place, named once; what the plan is; the proof line and the honest line on the ground band. */
function Words({ t, say }: { t: number; say: (k: string) => string }): ReactElement {
  return (
    <g>
      <Label x={40} y={70} size={42} weight={900} anchor="start" o={shown(t, R.place, 380)}>{say('next_summit')}</Label>
      <Label x={40} y={112} size={30} weight={700} anchor="start" color={C.muted} o={shown(t, R.words, 380)}>{say('prepare')}</Label>
      <Label x={SAFE_W / 2} y={GROUND + 82} size={30} weight={700} o={shown(t, R.words + 150, 380)}>{say('proof')}</Label>
      <Label x={SAFE_W / 2} y={GROUND + 122} size={30} weight={800} color={C.accent2} o={shown(t, R.words + 350, 380)}>{say('honest')}</Label>
    </g>
  )
}
