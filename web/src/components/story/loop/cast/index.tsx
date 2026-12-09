// The shared cast (B13 CAST), drawn once in the chosen style: lamp-lit cut paper (picked by the lead at 18:35). Flat
// shapes, no outlines; people in a light mid violet, always lighter than the city behind them, with a warm rim on the side
// of the light; faces plain cream with two dots; the phone and its hand one amber spot; the city in the map's tones.
// Each piece is drawn about its own origin (the feet, or a thing's centre), takes { x, y, s } and its own few props, and
// never reads the clock: a scene gives it poses and progress. Nothing carries text except ReportChip (and a SignalToken's
// optional number, which the beat writes through fig()). Glows are gradients, never filters.
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../../shared/types'
import type { BucketId } from '../data'
import { C, FONT_TEXT, clamp01, lerp, tf } from '../engine/kit'
import { BinG, CHIEF_ICON, ChipG, CitizenG, iconOf, LampG, RajwadaG, StallG, type Look } from './draw'
import { box, circ, CUT, Glow, Limb, Part, RIM, RIM_SOFT, RIM_SOFT_O } from './paint'

export { box, circ, CUT, Glow, Limb, Part, RIM, RIM_SOFT, RIM_SOFT_O }
export { wrap } from './draw'

export interface At { x: number; y: number; s?: number }

const rad = (d: number) => (d * Math.PI) / 180

// ------------------------------------------------------------------ people

/**
 * A citizen, feet at the origin, facing right (flip: left), about 236 units tall (48 px at s 0.25 on a 1280 x 720 stage).
 * look 0 kurta and pyjama, 1 saree, 2 salwar kameez with a dupatta, 3 shirt and satchel. phone 0..1 lifts the phone from
 * the hip to beside the face; glow 0..1 lights its screen, and its light rims the person amber on the phone's side.
 * rim: the side a soft cream rim sits on (-1 left, 1 right, 0 none); lamp 0..1 warms that rim to amber (a lit lamp there).
 * walk: a stride's phase in radians (undefined: standing; the kit's stride()); nophone: empty hands. spot: a small patch
 * of ground under the feet, for a person standing on the map with no street under them.
 */
export function Citizen({ x, y, s = 1, look, phone = 1, glow = 0, flip, rim = -1, lamp = 0, walk, nophone, spot, o }: At & { look: Look; phone?: number; glow?: number; flip?: boolean; rim?: -1 | 0 | 1; lamp?: number; walk?: number; nophone?: boolean; spot?: boolean; o?: number }): ReactElement {
  const side = flip ? -1 : 1
  const g = nophone ? 0 : clamp01(glow) * clamp01(phone)
  const pose = { look, phone: nophone ? 0 : phone, walk, nophone }
  const at = (dx: number) => tf(x + dx * 4 * s, y - 2 * s, s, 0, flip)
  return (
    <g opacity={o}>
      {spot && <ellipse cx={x + 2 * s} cy={y} rx={46 * s} ry={11 * s} fill={C.map.lit} opacity={0.55} />}
      {rim !== 0 && lamp < 1 && <g transform={at(rim)} opacity={RIM_SOFT_O}><CitizenG p={RIM_SOFT} {...pose} /></g>}
      {rim !== 0 && lamp > 0 && <g transform={at(rim)} opacity={clamp01(lamp)}><CitizenG p={RIM} {...pose} /></g>}
      {g > 0 && <g transform={at(side)} opacity={g}><CitizenG p={RIM} {...pose} /></g>}
      <g transform={tf(x, y, s, 0, flip)}><CitizenG p={CUT} {...pose} glow={glow} /></g>
    </g>
  )
}

/** A Sanitation crew worker: cap, a vest with its band, and the long broom. walk: a phase in radians (undefined: still). */
export function CrewWorker({ x, y, s = 1, walk, broom = true, flip, spot, o }: At & { walk?: number; broom?: boolean; flip?: boolean; spot?: boolean; o?: number }): ReactElement {
  const sw = walk === undefined ? 0 : Math.sin(walk)
  const bob = walk === undefined ? 0 : -Math.abs(Math.cos(walk)) * 4
  const leg = (k: number) => {
    const a = rad(22 * k * sw)
    return `M${k * 8} -100 L${(k * 8 + Math.sin(a) * 96).toFixed(1)} ${(-100 + Math.cos(a) * 96).toFixed(1)}`
  }
  const body = (p: typeof CUT) => (
    <g>
      <Limb p={p} r="legs" d={leg(-1)} w={15} />
      <Limb p={p} r="legs" d={leg(1)} w={15} />
      <Part p={p} r="dark" d={circ(-8 + Math.sin(rad(-22 * sw)) * 96 + 5, -3, 10, 4)} />
      <Part p={p} r="dark" d={circ(8 + Math.sin(rad(22 * sw)) * 96 + 5, -3, 10, 4)} />
      <Limb p={p} r="cloth" d="M-12 -180 Q-18 -150 -12 -122" w={12} />
      <Part p={p} r="cloth" d="M-20 -190 Q0 -198 20 -190 L23 -98 L-23 -98 Z" />
      <Part p={p} r="drape" d="M-20 -186 L-8 -188 L-4 -104 L-22 -104 Z M20 -186 L8 -188 L4 -104 L22 -104 Z" />
      <Part p={p} r="bristle" d={box(-22, -146, 44, 14, 2)} />
      <Part p={p} r="skin" d={box(-4, -200, 11, 14)} />
      <Part p={p} r="skin" d={circ(4, -212, 18.5)} />
      <Part p={p} r="hair" d="M-16 -208 Q-17 -218 -12 -224 L-14 -212 Z" />
      <Part p={p} r="drape" d="M-17 -220 Q-14 -242 6 -242 Q24 -241 24 -222 L38 -220 Q40 -214 30 -214 L-17 -214 Z" />
      <Part p={p} r="eye" d={circ(11, -212, 2.3)} />
      <Part p={p} r="eye" d={circ(19.5, -211, 2.3)} />
      {broom && (
        <>
          <Limb p={p} r="stick" d="M18 -176 L66 -14" w={6} />
          <Part p={p} r="bristle" d="M58 -26 L80 -30 L92 0 L48 0 Z" />
        </>
      )}
      <Limb p={p} r="cloth" d={broom ? 'M14 -180 L26 -150 L30 -140' : 'M12 -180 Q18 -150 16 -120'} w={12} />
      <Part p={p} r="skin" d={circ(broom ? 30 : 16, broom ? -138 : -116, 6.5)} />
      {broom && <Part p={p} r="skin" d={circ(48, -78, 6.5)} />}
      {broom && <Limb p={p} r="cloth" d="M-6 -176 Q20 -120 46 -82" w={11} />}
    </g>
  )
  return (
    <g opacity={o}>
      {spot && <ellipse cx={x + 12 * s * (flip ? -1 : 1)} cy={y} rx={60 * s} ry={12 * s} fill={C.map.lit} opacity={0.55} />}
      <g transform={tf(x - 4 * s, y + (bob - 2) * s, s, 0, flip)} opacity={RIM_SOFT_O}>{body(RIM_SOFT)}</g>
      <g transform={tf(x, y + bob * s, s, 0, flip)}>{body(CUT)}</g>
    </g>
  )
}

// ------------------------------------------------------------------ the city

/** Rajwada: seven storeys, three of stone under four of wood, the great arch, the wings. Base at the origin, 520 x 485. */
export const Rajwada = ({ x, y, s = 1, lit = 0.5, o }: At & { lit?: number; o?: number }) => (
  <g transform={tf(x, y, s)} opacity={o}><RajwadaG p={CUT} lit={lit} /></g>
)

/** The old city's street lamp: plinth, fluted post, lantern. Base at the origin, 320 tall. on 0..1 lights it. */
export const Lamp = ({ x, y, s = 1, on = 1, o }: At & { on?: number; o?: number }) => (
  <g transform={tf(x, y, s)} opacity={o}><LampG p={CUT} on={on} /></g>
)

/** A food stall at night: counter, posts, the striped awning with its scalloped edge, one bulb. Base at the origin, 172 x 205. */
export const Stall = ({ x, y, s = 1, bulb = 1, o, bin }: At & { bulb?: number; o?: number; bin?: boolean }) => (
  <g opacity={o}>
    <g transform={tf(x - 3 * s, y - s, s)} opacity={RIM_SOFT_O}><StallG p={RIM_SOFT} bulb={0} /></g>
    <g transform={tf(x, y, s)}><StallG p={CUT} bulb={bulb} /></g>
    {bin && <g transform={tf(x + 122 * s, y, s)}><BinG p={CUT} /></g>}
  </g>
)

/** The overflowing bin by the stalls (the sample report). Base at the origin. */
export const Bin = ({ x, y, s = 1, o }: At & { o?: number }) => <g transform={tf(x, y, s)} opacity={o}><BinG p={CUT} /></g>

const SPOKES = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * 2 * Math.PI
  return `M0 0L${(Math.sin(a) * 18).toFixed(1)} ${(-Math.cos(a) * 18).toFixed(1)}`
}).join('')

/** The Sanitation crew's hand cart: a tub on two wheels with its handle. Base at the origin, about 200 x 120. roll: degrees. */
export function CrewCart({ x, y, s = 1, roll = 0, flip, o }: At & { roll?: number; flip?: boolean; o?: number }): ReactElement {
  const wheel = (wx: number) => (
    <g transform={`translate(${wx} -24) rotate(${roll.toFixed(1)})`}>
      <Part p={CUT} r="wheel" d={circ(0, 0, 24)} />
      <Part p={CUT} r="legs" d={circ(0, 0, 17)} />
      <path d={SPOKES} stroke={C.bezel} strokeWidth={3} strokeLinecap="round" />
      <Part p={CUT} r="cart" d={circ(0, 0, 6)} />
    </g>
  )
  return (
    <g transform={tf(x, y, s, 0, flip)} opacity={o}>
      <Limb p={CUT} r="stick" d="M58 -64 L104 -84" w={7} />
      <Part p={CUT} r="cart" d="M-66 -118 L66 -118 L58 -42 L-58 -42 Z" />
      <Part p={CUT} r="trim" d={box(-72, -126, 144, 12, 4)} />
      <Part p={CUT} r="drape" d="M-52 -126 Q-38 -148 -16 -136 Q2 -152 24 -134 Q44 -146 56 -126 Z" />
      {wheel(-36)}
      {wheel(36)}
    </g>
  )
}

/** A place on the city's map, as a lamp: a dim dot, or lit amber with its halo (one shared gradient). About its centre. */
export function PlaceLamp({ x, y, s = 1, on = 0 }: At & { on?: number }): ReactElement {
  const l = clamp01(on)
  return (
    <g transform={tf(x, y, s)}>
      {l < 1 && <circle r={5.5} fill={C.map.lit} opacity={1 - l} />}
      {l > 0 && (
        <g opacity={l}>
          <Glow x={0} y={0} r={28} k={1.3} />
          <circle r={7} fill={C.accent} />
          <circle r={2.6} cx={-1.5} cy={-1.5} fill={C.fg} />
        </g>
      )}
    </g>
  )
}

/** A report's pin on the map, origin at its tip: amber while open; closed 0..1 turns it to the places' green with a tick. */
export function Pin({ x, y, s = 1, closed = 0, o }: At & { closed?: number; o?: number }): ReactElement {
  const d = 'M0 0C-12 -16 -22 -28 -22 -42A22 22 0 1 1 22 -42C22 -28 12 -16 0 0Z'
  const c = clamp01(closed)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <path d={d} fill={C.accent} />
      {c > 0 && <path d={d} fill={C.kind.place} opacity={c} />}
      <circle cy={-42} r={8} fill={C.accentInk} opacity={1 - c} />
      {c > 0 && <path d="M-10 -42 L-3 -34 L11 -50" fill="none" stroke={C.bg} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - c} />}
    </g>
  )
}

const GULAL = [C.kind.event, C.kind.safety, C.kind.water, C.kind.place, C.kind.crowd, C.kind.garbage, C.kind.event, C.kind.water]
const PUFFS: [number, number, number][] = [[-170, -60, 140], [40, -140, 160], [190, -50, 130], [-40, -10, 110], [-250, 50, 105], [270, 50, 115], [110, 20, 105], [-120, -170, 105]]

/** Rang Panchami's colour over Rajwada (beat 6): clouds of gulal in the look's kind colours, blooming one after another,
 * each a soft glow with a few denser puffs in it, and specks rising. About its centre, about 640 x 420. k 0..1. The one
 * moment the chapter leaves amber and violet. */
export function Colour({ x, y, s = 1, k }: At & { k: number }): ReactElement | null {
  if (k <= 0) return null
  return (
    <g transform={tf(x, y, s)}>
      {PUFFS.map(([px, py, r], i) => {
        const p = clamp01((k - i * 0.07) / 0.5)
        if (p <= 0) return null
        const e = 1 - (1 - p) * (1 - p)
        const cy = py - 30 * e
        const rr = r * (0.35 + 0.65 * e)
        return (
          <g key={i}>
            <Glow x={px} y={cy} r={rr * 1.15} color={GULAL[i]} k={2} o={Math.min(1, e * 1.4)} />
            <g opacity={0.42 * e} fill={GULAL[i]}>
              <circle cx={px - rr * 0.3} cy={cy + rr * 0.05} r={rr * 0.3} />
              <circle cx={px + rr * 0.06} cy={cy - rr * 0.16} r={rr * 0.34} />
              <circle cx={px + rr * 0.34} cy={cy + rr * 0.06} r={rr * 0.26} />
            </g>
          </g>
        )
      })}
      {PUFFS.map(([px, py], i) => {
        const p = clamp01((k - 0.15 - i * 0.05) / 0.6)
        return p > 0 ? (
          <g key={`d${i}`} fill={GULAL[(i + 1) % GULAL.length]} opacity={0.95 * (1 - p * 0.5)}>
            <circle cx={px * 0.8 + 20} cy={py - 70 - 110 * p} r={6} />
            <circle cx={px * 0.8 - 26} cy={py - 40 - 80 * p} r={4} />
          </g>
        ) : null
      })}
    </g>
  )
}

/** Rain: a cloud and its streaks (a rule card's first picture: rain, then a pothole). About the cloud's centre, 120 wide. */
export function Rain({ x, y, s = 1, o }: At & { o?: number }): ReactElement {
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <path d="M-52 10a22 22 0 0 1 8 -42a30 30 0 0 1 56 6a20 20 0 0 1 16 36Z" fill={C.haze} />
      <path d="M-30 22l-8 20 M-8 22l-8 20 M14 22l-8 20 M-20 50l-7 17 M2 50l-7 17 M24 50l-7 17" stroke={C.map.label} strokeWidth={6} strokeLinecap="round" />
    </g>
  )
}

/** A pothole in the road: a slab of road, the dark hole, a crack or two. About its centre, 140 wide. */
export function Pothole({ x, y, s = 1, o }: At & { o?: number }): ReactElement {
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <path d={box(-70, -22, 140, 44, 8)} fill={C.map.major} />
      <path d="M-40 -2q8 -14 26 -10q16 -10 30 0q18 2 18 12q-4 12 -30 12q-36 4 -44 -14Z" fill={C.bezel} />
      <path d="M-62 -14l12 8l-6 8 M60 -16l-12 10l8 6" fill="none" stroke={C.map.minor} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

// ------------------------------------------------------------------ the system

/** A report chip, about its centre. own: amber, with its agents' tags and his words (420 wide with words, else 92).
 * Plain (another citizen's): haze, no words. */
export const ReportChip = ({ x, y, s = 1, own, words, tags, r = 0, o }: At & { own?: boolean; words?: string; tags?: AgentId[]; r?: number; o?: number }) => (
  <g transform={tf(x, y, s, r)} opacity={o}>
    {own && <Glow x={0} y={0} r={words ? 300 : 90} ry={words ? 120 : 60} o={0.55} />}
    <ChipG p={CUT} own={own} words={words} tags={tags} />
  </g>
)

/** An agent's icon (agents.json, a 16-unit line drawing) set in a disc of radius r, about its centre. */
function Icon({ d, r, color, w = 1.4 }: { d: string; r: number; color: string; w?: number }) {
  const k = (r * 1.25) / 16
  return <path d={d} transform={`translate(${(-8 * k).toFixed(2)} ${(-8 * k).toFixed(2)}) scale(${k.toFixed(3)})`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
}

/** The chief: the one that sorts every report, in its own icon and colour (agents.json). About its centre, radius 64.
 * busy 0..1: its glow, and a ring that fills as it hands reports on. */
export function Chief({ x, y, s = 1, busy = 0, o }: At & { busy?: number; o?: number }): ReactElement {
  const col = C.kind.place
  const b = clamp01(busy)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <Glow x={0} y={0} r={150} color={col} o={0.35 + 0.65 * b} />
      <circle r={64} fill={C.map.minor} />
      <circle r={64} fill={col} opacity={0.3 + 0.25 * b} />
      <circle r={54} fill={C.bg} />
      {b > 0 && <circle r={59} fill="none" stroke={col} strokeWidth={5} pathLength={1} strokeDasharray={`${b} 1`} transform="rotate(-90)" strokeLinecap="round" />}
      <Icon d={CHIEF_ICON} r={46} color={col} w={1.15} />
    </g>
  )
}

/** An AI agent: its own icon in its own colour (agents.json), in a disc of radius 36. lit 0..1: dim haze to its colour. */
export function AgentNode({ x, y, s = 1, id, lit = 0, o }: At & { id: AgentId; lit?: number; o?: number }): ReactElement {
  const col = C.agent[id]
  const l = clamp01(lit)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      {l > 0 && <Glow x={0} y={0} r={84} color={col} o={l * 0.8} />}
      <circle r={36} fill={C.map.minor} />
      {l > 0 && <circle r={36} fill={col} opacity={0.28 * l} />}
      <circle r={30} fill={C.bg} />
      <g opacity={1 - l}><Icon d={iconOf(id)} r={25} color={C.haze} /></g>
      {l > 0 && <g opacity={l}><Icon d={iconOf(id)} r={25} color={col} /></g>}
    </g>
  )
}

/** The five buckets' marks, told apart by drawing, never by colour (a 24-unit line drawing about the centre). */
const BUCKET_MARK: Record<BucketId, string> = {
  recent: 'M-11 -9h14a3 3 0 0 1 0 6h-14a3 3 0 0 1 0-6Z M-7 -1h14a3 3 0 0 1 0 6h-14a3 3 0 0 1 0-6Z M-3 7h14a3 3 0 0 1 0 6h-14a3 3 0 0 1 0-6Z',
  time: 'M0 -11a11 11 0 1 0 0.01 0Z M0 -6V0L5 4',
  calendar: 'M-10 -7h20v17h-20Z M-10 -2h20 M-5 -11v6 M5 -11v6',
  weather: 'M-9 2a6 6 0 0 1 2-11a8 8 0 0 1 14 2a5 5 0 0 1 1 9Z M-5 7l-2 5 M1 7l-2 5 M7 7l-2 5',
  now: 'M-12 2h6l3-9 5 15 3-6h7',
}

/** A signal token, about its centre (76 x 40): the bucket's mark on a haze pill; changed 0..1 turns it amber (his report
 * moved it). label: the beat's own figure (fig()), set to its right. */
export function SignalToken({ x, y, s = 1, bucket, changed = 0, label, o }: At & { bucket: BucketId; changed?: number; label?: string; o?: number }): ReactElement {
  const c = clamp01(changed)
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      {c > 0 && <Glow x={0} y={0} r={70} ry={44} o={c * 0.7} />}
      <rect x={-38} y={-20} width={76} height={40} rx={20} fill={C.haze} />
      {c > 0 && <rect x={-38} y={-20} width={76} height={40} rx={20} fill={C.accent} opacity={c} />}
      <path d={BUCKET_MARK[bucket]} fill="none" stroke={c > 0.5 ? C.accentInk : C.bg} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
      {label && <text x={50} y={11} fontFamily={FONT_TEXT} fontWeight={800} fontSize={30} fill={c > 0.5 ? C.accent : C.fg}>{label}</text>}
    </g>
  )
}

/** A seal's scalloped rim: twelve bumps round a disc of radius 38. */
const ROSETTE = (() => {
  const R = 38
  const n = 12
  const pt = (i: number) => [R * Math.sin((i / n) * 2 * Math.PI), -R * Math.cos((i / n) * 2 * Math.PI)]
  const rr = R * Math.sin(Math.PI / n) * 1.12
  let d = `M${pt(0)[0].toFixed(1)} ${pt(0)[1].toFixed(1)}`
  for (let i = 1; i <= n; i++) d += `A${rr.toFixed(1)} ${rr.toFixed(1)} 0 0 1 ${pt(i)[0].toFixed(1)} ${pt(i)[1].toFixed(1)}`
  return d + 'Z'
})()
const CLOCK_TICKS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * 2 * Math.PI
  return `M${(Math.sin(a) * 27).toFixed(1)} ${(-Math.cos(a) * 27).toFixed(1)}L${(Math.sin(a) * 31).toFixed(1)} ${(-Math.cos(a) * 31).toFixed(1)}`
}).join('')

/** A model, as a violet seal with a scalloped rim, about its centre (radius about 46). demand: the agent's icon ("How many
 * reports tonight?"); ttf: the icon inside a clock's ticks ("How long to fix?"); doubt: a magnifier ("Is this report
 * real?"). k 0..1: the seal forming. */
export function Seal({ x, y, s = 1, kind, agent, k = 1, o }: At & { kind: 'demand' | 'ttf' | 'doubt'; agent?: AgentId; k?: number; o?: number }): ReactElement | null {
  const p = clamp01(k)
  if (p <= 0) return null
  return (
    <g transform={tf(x, y, s * lerp(0.7, 1, p))} opacity={(o ?? 1) * p}>
      <path d={ROSETTE} fill={C.model} />
      <circle r={31} fill={C.bg} />
      {kind === 'ttf' && <path d={CLOCK_TICKS} stroke={C.model} strokeWidth={2.5} strokeLinecap="round" />}
      {kind !== 'doubt' && agent && <Icon d={iconOf(agent)} r={kind === 'ttf' ? 17 : 22} color={C.agent[agent]} w={1.5} />}
      {kind === 'demand' && !agent && <path d="M-12 12V2 M0 12V-8 M12 12V-14" stroke={C.model} strokeWidth={6} strokeLinecap="round" />}
      {kind === 'ttf' && !agent && <path d="M0 0V-14 M0 0L10 6" stroke={C.model} strokeWidth={5} strokeLinecap="round" />}
      {kind === 'doubt' && <path d="M-16 -4a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z M3 5 L13 15" fill="none" stroke={C.model} strokeWidth={5} strokeLinecap="round" />}
    </g>
  )
}

/** The dial's five stops (Report, Signals, History, Models, Forecast) as marks about their centre, 48 units across. */
const STOP_MARK = [
  'M-9 -18h18a4 4 0 0 1 4 4v28a4 4 0 0 1 -4 4h-18a4 4 0 0 1 -4 -4v-28a4 4 0 0 1 4 -4Z M-4 -8h8',
  'M-9 -19h18v10h-18Z M0 -9L-13 9 M0 -9V9 M0 -9L13 9',
  'M-18 -14h36v28h-36Z M-18 -5h36 M-18 4h36 M-6 -14v28 M6 -14v28',
  'M0 -18V-8 M0 -8L-12 4 M0 -8L12 4 M-12 4L-18 16 M-12 4L-6 16 M12 4L6 16 M12 4L18 16',
  'M0 6C-5 -1 -9 -6 -9 -11A9 9 0 1 1 9 -11C9 -6 5 -1 0 6Z M-18 12a18 6 0 1 0 36 0a18 6 0 1 0 -36 0Z',
]

/** One of the dial's stops, about its centre. color: cream by default; the dial lights the current stop amber. */
export function StopIcon({ x, y, s = 1, stop, color = C.fg, o }: At & { stop: 0 | 1 | 2 | 3 | 4; color?: string; o?: number }): ReactElement {
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <path d={STOP_MARK[stop]} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      {stop === 0 && <rect x={-6} y={-6} width={12} height={10} rx={2} fill={color} />}
      {stop === 1 && [-13, 0, 13].map((dx) => <circle key={dx} cx={dx} cy={11} r={4.5} fill={color} />)}
      {stop === 4 && <circle cy={-11} r={3.5} fill={color} />}
    </g>
  )
}

// ------------------------------------------------------------------ B14: the new cast (CAST-T)
// Round 1's pieces above stay until ENGINE's merge deletes round 1's scenes and dial; then they go, and the new pieces
// whose names they hold today (Citizen, Bin, Stall, CrewCart, Chief, Pin, StopIcon) are exported from here too. Until
// then import those from the subfolders: Citizen from './people'; Bin, Stall, CrewCart from './things'; Chief, Pin,
// StopIcon from './system'. Joint names for every Pose: docs/loop2/lanes/CAST-T.md.
export { M, PERSON_H, SHOT, type Pose } from './things/base'
export { AUTO_SEAT, Auto, Banner, CARD_W, Car, CardWords, Cone, LAMP_LIGHTS, Phone, REPORT_AGENT, ReportCard, StreetLamp, cardGeom, cardSpanAt, layoutWords, measure, type CardGeom } from './things'
export {
  AGENT_COLOR, AGENT_ICON, AGENT_NAME, Agent, BUCKET_MOUTH, BUCKET_SHAPE, Bucket, CHIEF_COLOR, CalendarPage, Icon,
  Lantern, NightTile, Pool, RowStrip, TenEvenings, Token, bucketSlot, type NightKind,
} from './system'
export {
  CITIZEN_DRESS, Electrician, Figure, Ladder, POSE, Patrol, PhoneInHand, SanitationCrew, TrafficPolice, Vendor, Volunteer, walk,
  type CitizenWho, type Dress, type PersonProps,
} from './people'
