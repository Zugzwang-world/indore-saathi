// CAST-P's throwaway page for the crews' actions and the phone's spot (never in the production build).
// ?page=act&act=bin|gate|lamp|lamp-tall|beside|ready|cone|guide|vendor|crowd|dawn&t=ms ; ?page=spot
import type { ReactElement, ReactNode } from 'react'
import { Bin, Cone, CrewCart, StreetLamp } from '../../things'
import { SHOT } from '../../things/base'
import {
  BinBag, Citizen, Crowd, EMPTY_BIN, Electrician, Ladder, Patrol, POSE, RELIGHT, SanitationCrew, TrafficPolice, VendorAtStall,
  Volunteer, crowdPhones, emptyBin, guideAtGate, inPool, openGate, phoneSpot, relight, roadWoman, roadWomanAtEase, setCone,
  standReady, walkBeside, type Light,
} from '..'

const FONT = 'Nunito, system-ui, sans-serif'
const G = 800
const night: Light = { time: 'night', side: 1 }

function Back({ title, children }: { title: string; children: ReactNode }) {
  return (
    <g>
      <defs>
        <linearGradient id="pa-sky" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#120C26" />
          <stop offset={0.6} stopColor="#2A1840" />
          <stop offset={0.86} stopColor="#4A2443" />
          <stop offset={1} stopColor="#6A3040" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-100} width={2000} height={1100} fill="url(#pa-sky)" />
      <rect x={-200} y={G} width={2000} height={300} fill="#1A1328" />
      <text x={32} y={52} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#FFF3E6">{title}</text>
      {children}
    </g>
  )
}

export function ActPage({ act, t }: { act: string; t: number }): ReactElement {
  const life = t
  const s = 1.3
  if (act === 'bin') {
    const x0 = 560
    const a = emptyBin(t, life)
    return (
      <Back title={`Emptying a bin, t ${t}`}>
        <Bin x={x0 + EMPTY_BIN.bin * s} y={G} s={s} full={a.binFull} />
        <SanitationCrew x={x0 + a.x * s} y={G} s={s} pose={a.pose} bag={a.bag?.held ? 1 : 0} broom={false} light={night} />
        {a.bag && !a.bag.held && <BinBag x={x0 + a.bag.x * s} y={G + a.bag.y * s} s={s} r={a.bag.r} o={a.bag.o} />}
        <CrewCart x={x0 + EMPTY_BIN.cart * s} y={G} s={s} load={a.cartLoad} />
      </Back>
    )
  }
  if (act === 'gate') {
    const x0 = 700
    const a = openGate(t, life)
    return (
      <Back title={`Opening Gate 2, t ${t} (the barrier stands in for the set's)`}>
        <g transform={`translate(${x0 + 260} ${G - 100})`}>
          <rect x={-10} y={0} width={20} height={100} fill="#3A2E40" />
          <g transform={`rotate(${-80 * a.gate})`}><rect x={0} y={-6} width={360} height={12} rx={6} fill="#C9BFAE" /></g>
        </g>
        <TrafficPolice x={x0} y={G} s={s} pose={a.pose} light={night} />
      </Back>
    )
  }
  if (act === 'lamp') {
    const x0 = 640
    const a = relight(t, life)
    const lit = a.lamp > 0.05
    return (
      <Back title={`Relighting the lamp, t ${t}`}>
        <StreetLamp x={x0 + RELIGHT.lamp * s} y={G} s={s} on={Math.min(1, a.lamp)} flip={RELIGHT.lampFlip} />
        <Ladder x={x0 + RELIGHT.ladder.x * s} y={G} s={s} h={RELIGHT.ladder.h} lean={RELIGHT.ladder.lean} />
        <Electrician x={x0 + a.x * s} y={G + a.y * s} s={s} pose={a.pose} ladder={0} lift={-a.y} light={lit ? inPool(night, 0.35 + 0.4 * Math.min(1, a.lamp)) : night} />
      </Back>
    )
  }
  if (act === 'lamp-tall') {
    // a lamp 3.6 people tall (SETS's): relight builds the ladder and the climb to its arm; CAST-T's StreetLamp scaled to it
    const armY = 790
    const sp = 0.75
    const x0 = 700
    const a = relight(t, life, { armY })
    const k = armY / 400
    const lit = a.lamp > 0.05
    const lampX = x0 + (a.plan.rest.x + 122 * k) * sp
    return (
      <Back title={`relight(t, life, { armY: 790 }): ${a.plan.rungs} rungs at 36, ${Math.round(a.plan.step)} ms a rung, t ${t}`}>
        <StreetLamp x={lampX} y={G} s={sp * k} on={Math.min(1, a.lamp)} flip />
        <Ladder x={x0} y={G} s={sp} h={a.plan.ladder.h} lean={a.plan.ladder.lean} />
        <Electrician x={x0 + a.x * sp} y={G + a.y * sp} s={sp} pose={a.pose} ladder={0} lift={-a.y} light={lit ? inPool({ time: 'night', keyX: x0 + a.plan.rest.x * sp }, 0.35 + 0.4 * Math.min(1, a.lamp)) : night} />
      </Back>
    )
  }
  if (act === 'beside') {
    const easeAt = 900
    const w = roadWomanAtEase(t, easeAt, life)
    const p = walkBeside(t, easeAt, life)
    const L = inPool(night, 0.7)
    return (
      <Back title={`Walking beside her, t ${t} (both on the same stride; here in place)`}>
        <Patrol x={800} y={G - 16} s={s * 0.97} pose={p.pose} torch={0.8} light={L} />
        <Citizen who="road" x={720} y={G} s={s} pose={w.pose} light={L} />
      </Back>
    )
  }
  if (act === 'ready') {
    return (
      <Back title={`Standing ready at the hall, t ${t}`}>
        {[0, 1, 2].map((i) => {
          const a = standReady(t - i * 160, life, i + 1)
          const x = 300 + i * 420 + a.x * s
          return i === 0 ? <Volunteer key={i} x={x} y={G} s={s} pose={a.pose} light={night} />
            : i === 1 ? <SanitationCrew key={i} x={x} y={G} s={s} pose={a.pose} broom={false} light={night} />
            : <Electrician key={i} x={x} y={G} s={s} pose={a.pose} ladder={0} light={night} />
        })}
      </Back>
    )
  }
  if (act === 'cone') {
    const x0 = 520
    const a = setCone(t, life)
    return (
      <Back title={`Setting a cone, t ${t}`}>
        {!a.cone.held && <Cone x={x0 + a.cone.x * s} y={G + a.cone.y * s} s={s} />}
        <TrafficPolice x={x0 + a.x * s} y={G} s={s} pose={a.pose} cone={a.cone.held} light={night} />
      </Back>
    )
  }
  if (act === 'guide') {
    return (
      <Back title={`Volunteers at Gate 2, life ${t}`}>
        {[0, 1, 2].map((i) => <Volunteer key={i} x={360 + i * 440} y={G} s={s} pose={guideAtGate(life, i + 1)} light={night} />)}
      </Back>
    )
  }
  if (act === 'vendor') {
    return (
      <Back title={`The vendor at his stall, life ${t}`}>
        <VendorAtStall x={500} y={G} s={1.4} life={life} light={night} />
        <VendorAtStall x={1180} y={G} s={0.8} life={life} seed={2} light={night} />
      </Back>
    )
  }
  if (act === 'crowd' || act === 'dawn') {
    const dawn = act === 'dawn'
    const L: Light = dawn ? { time: 'gold', side: -1 } : night
    const P = { x: 800, y: G, s: 0.85, count: dawn ? 24 : 19, seed: dawn ? 5 : 3, life, lit: dawn ? 0 : 19, w: 1300, rows: dawn ? 3 : 2, light: L }
    return (
      <Back title={dawn ? `A dawn crowd: 24, seed 5, life ${t}` : `Day 90: nineteen with lit phones, life ${t}`}>
        <Crowd {...P} />
        {crowdPhones(P).map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={9} fill="#FFE7B8" opacity={0.35} />)}
      </Back>
    )
  }
  return <Back title="?act=bin|gate|lamp|beside|ready|cone|guide|vendor|crowd|dawn">{null}</Back>
}

/** The phone's spot: a dot where phoneSpot says the screen is, at the middle and close shots, phone up and halfway. */
export function SpotPage(): ReactElement {
  const cases = [
    { x: 260, s: SHOT.middle, p: POSE.phoneInDark, flip: false },
    { x: 560, s: SHOT.middle, p: { ...POSE.phoneInDark, phone: 0.5 }, flip: true },
    { x: 900, s: SHOT.close, p: roadWoman(4500).pose, flip: false },
    { x: 1360, s: SHOT.close, p: { ...POSE.leanOut }, flip: true },
  ]
  return (
    <Back title="phoneSpot: the dot should sit on the screen">
      {cases.map((c, i) => {
        const d = phoneSpot({ x: c.x, y: G, s: c.s, pose: c.p, flip: c.flip })
        return (
          <g key={i}>
            <Citizen who={i % 2 ? 'auto' : 'road'} x={c.x} y={G} s={c.s} pose={c.p} flip={c.flip} light={night} />
            <circle cx={d.x} cy={d.y} r={4} fill="none" stroke="#5EC4F2" strokeWidth={2} />
            <circle cx={d.x} cy={d.y} r={1.2} fill="#5EC4F2" />
          </g>
        )
      })}
    </Back>
  )
}
