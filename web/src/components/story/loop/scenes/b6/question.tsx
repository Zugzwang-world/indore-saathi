// Beat 6, step 2, "The same question, day 1 and day 90" (B14 S4). It says: asked the same question, the model on day 1,
// which has seen one event night at BCC, expects one report and sends one crew, and guesses; on day 90, having seen
// thirteen, it expects nineteen reports and sends three crews. Two arches onto the same BCC at the same scale (Gate 2 at
// their centre): things and people in proportion, never bars. Every count from the files: the nights by date
// (summit.plan.train), the people from PLAN_DAY1_CROWD and PLAN_DAY90_CROWD, the crews by crews_for's rule.
import type { ReactElement, ReactNode } from 'react'
import type { CitizenWho } from '../../cast'
import { C, GROUND, SAFE_W } from '../../engine/kit'
import type { View } from '../../engine/kit'
import type { Summit } from '../../data'
import { BCC_ANCHORS, BccSet } from '../../sets'
import { Chief, Crew, Person } from './cast'
import { ARRIVE, CAM, LEAVE, SMALL, arcAt, clamp01, mix, ph, rand, rush, shown, sway } from './ease'
import { Label, NIGHTS, NightWindow, SEEN1, SEEN90, WORLD, archPath, orbitAt, sAt } from './props'
import { Q } from './time'

/** The two arches, in safe units. Their insides show BCC at INSIDE.k of full size, FOCUS (Gate 2) at the arch's centre. */
export const ARCH = { w: 560, h: 410, foot: GROUND, crown: GROUND - 410 }
export const ARCH_X = [SAFE_W * 0.2625, SAFE_W * 0.7375] as const
export const INSIDE = { k: 0.75, ground: GROUND - 40 }
export const FOCUS = { x: BCC_ANCHORS.gate2.x, y: GROUND }
const WS = WORLD.s

/** crews_for's rule (model code; the brief's appendix B): min(3, max(1, ceil(evening reports / 2))). */
export const crewsFor = (n: number) => Math.min(3, Math.max(1, Math.ceil(n / 2)))
const int = (s: string) => Math.round(Number(String(s).replace(/,/g, ''))) || 0

/** The transform that puts BCC's safe-area picture inside arch `side` (0 Day 1, 1 Day 90). */
export const insideOf = (side: 0 | 1) => `translate(${ARCH_X[side]} ${INSIDE.ground}) scale(${INSIDE.k}) translate(${-FOCUS.x} ${-FOCUS.y})`

/** The camera leaning in to Day 90 as it answers (step 2), and back to rest as step 3 opens the arch. */
export function leanOf(t: number, open = 0): string {
  const k = ph(t, Q.lean, 3000, CAM) * (1 - open)
  const zoom = 1 + 0.035 * k
  const cx = SAFE_W / 2 + 60 * k
  return `translate(${SAFE_W / 2} ${GROUND}) scale(${zoom.toFixed(4)}) translate(${(-cx).toFixed(2)} ${-GROUND})`
}

/** Where the expected crowd stands before Gate 2 (BCC units): three rows on the near ground, the nearest lowest. */
export function crowdSpot(j: number, n: number): { x: number; y: number; s: number; from: number } {
  const r = rand(4100 + j)
  const row = j % 3
  const inRow = Math.floor(j / 3), perRow = Math.ceil(n / 3)
  const span = 640
  const x = FOCUS.x - span / 2 + (span * (inRow + 0.5 + (row === 1 ? 0.35 : 0) + (r() - 0.5) * 0.35)) / perRow
  const y = GROUND - 12 + row * 22
  return { x, y, s: WS * sAt(y), from: x < FOCUS.x ? -1 : 1 }
}

export interface QArgs { t: number; life: number; view: View; uid: string; fig: (k: string) => string; say: (k: string) => string; summit: Summit }

const breathOf = (seed: number, life: number) => (life > 0 ? 0.5 + 0.5 * sway(seed, life, 0.35) : 0)

/** Day 90's answer, in BCC units: the expected crowd with its lit phones, and the crews. Step 3 draws it too, fading. */
export function Day90People({ t, life, fig, summit, o = 1 }: { t: number; life: number; fig: (k: string) => string; summit: Summit; o?: number }): ReactElement | null {
  if (o <= 0.001) return null
  const n90 = Math.max(1, int(fig('PLAN_DAY90_CROWD')))
  const c90 = summit.plan.crews.event_ops ?? crewsFor(summit.plan.day90.crowd.event)
  return (
    <g opacity={o}>
      {Array.from({ length: n90 }, (_, j) => j).sort((a, b) => crowdSpot(a, n90).y - crowdSpot(b, n90).y).map((j) => {
        const spot = crowdSpot(j, n90)
        const start = Q.day90 + 200 + rush(j, n90, 1100, 9)
        const p = ph(t, start, 700, ARRIVE)
        const up = ph(t, start + 650, 320, SMALL)
        const x = mix(FOCUS.x + spot.from * 560, spot.x, p)
        return <Person key={j} who={(j % 6) as CitizenWho} x={x} y={spot.y} s={spot.s} flip={spot.from > 0} walk={p > 0 && p < 1 ? (t - start) / 120 : undefined}
          pose={{ phone: up, glow: up, breath: breathOf(j, life) }} o={shown(t, start, 160)} />
      })}
      {Array.from({ length: c90 }, (_, j) => {
        const start = Q.crews90 + rush(j, c90, 420, 3)
        const p = ph(t, start, 560, ARRIVE)
        const x = mix(FOCUS.x + (j - 1) * 40, FOCUS.x + (j - 1) * 120, p)
        const y = mix(GROUND - 60, GROUND - 34, p)
        return <Crew key={j} kind="volunteer" x={x} y={y} s={WS * sAt(y)} walk={p > 0 && p < 1 ? (t - start) / 110 : undefined}
          pose={{ breath: breathOf(j + 30, life), wave: j === c90 - 1 ? ph(t, start + 600, 300, SMALL) : 0 }} o={shown(t, start, 160)} />
      })}
    </g>
  )
}

/** Step 2 whole. In step 3 (`away` 0..1) Day 1, the chief and the words slide off, and Day 90's arch is step 3's to open. */
export function Question({ t, life, view, uid, fig, say, summit, away = 0, step3 = false }: QArgs & { away?: number; step3?: boolean }): ReactElement {
  const n1 = Math.max(1, int(fig('PLAN_DAY1_CROWD')))
  const c1 = crewsFor(summit.plan.day1.crowd.event)
  const dim1 = mix(0.38, 0.58, ph(t, Q.lookR, 400, SMALL)) // Day 1 is dim; dimmer while Day 90 answers
  const awayT = `translate(${(-300 * away).toFixed(1)} 0)`
  const goneO = 1 - away
  return (
    <g>
      <defs>
        {[0, 1].map((side) => (
          <clipPath key={side} id={`${uid}-arch${side}`}>
            <path d={archPath(ARCH_X[side], ARCH.foot, ARCH.w, ARCH.h)} />
          </clipPath>
        ))}
        <radialGradient id={`${uid}-warm`} cx="0.5" cy="0.8" r="0.75">
          <stop offset="0" stopColor={C.accent} stopOpacity={0.3} />
          <stop offset="1" stopColor={C.accent} stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={awayT} opacity={goneO}>
        <Arch side={0} t={t} uid={uid} view={view} dim={dim1}>
          {Array.from({ length: n1 }, (_, j) => {
            const p = ph(t, Q.day1, 600, ARRIVE)
            const up = ph(t, Q.day1 + 600, 300, SMALL)
            const y = GROUND + 4
            return <Person key={j} who={4} x={mix(FOCUS.x - 420, FOCUS.x - 70, p)} y={y} s={WS * sAt(y)} walk={p > 0 && p < 1 ? (t - Q.day1) / 130 : undefined}
              pose={{ phone: up, glow: up, breath: breathOf(j, life) }} o={shown(t, Q.day1, 200)} />
          })}
          {Array.from({ length: c1 }, (_, j) => {
            const p = ph(t, Q.day1 + 450, 550, ARRIVE)
            const y = GROUND - 30
            return <Crew key={j} kind="volunteer" x={mix(FOCUS.x + 420, FOCUS.x + 80, p)} y={y} s={WS * sAt(y)} walk={p > 0 && p < 1 ? (t - Q.day1) / 120 : undefined} flip
              pose={{ breath: breathOf(j + 7, life) }} o={shown(t, Q.day1 + 450, 200)} />
          })}
        </Arch>
        <Label x={ARCH_X[0]} y={ARCH.foot + 56} size={30} color={C.muted} o={shown(t, Q.day1 + 800, 300)}>{say('crowd1')}</Label>
        <Label x={ARCH_X[0] - 30} y={ARCH.crown + 120} size={46} weight={900} color="#d8cbe6" rotate={-7} o={shown(t, Q.guesses, 260) * 0.95}>{say('guesses')}</Label>
        <Heading side={0} t={t} title={say('day1')} seen={say('seen1')} count={SEEN1.length ? 1 : 0} />
      </g>
      {!step3 && (
        <Arch side={1} t={t} uid={uid} view={view} dim={0} warm={ph(t, Q.day90, 400, SMALL)}>
          <Day90People t={t} life={life} fig={fig} summit={summit} />
        </Arch>
      )}
      <g opacity={goneO}>
        <Label x={ARCH_X[1]} y={ARCH.foot + 56} size={30} o={shown(t, Q.day90 + 1300, 300)}>{say('crowd90')}</Label>
        <Heading side={1} t={t} title={say('day90')} seen={say('seen90')} count={SEEN90.length} />
      </g>
      <g transform={awayT} opacity={goneO}>
        <Asked t={t} say={say} />
      </g>
      {!step3 ? <Letting t={t} /> : <Crowns o={goneO} shift={-300 * away} />}
    </g>
  )
}

/** One arch: its outline drawn on, and through it BCC on a summit evening, at one scale for both sides. */
function Arch({ side, t, uid, view, dim, warm = 0, children }: { side: 0 | 1; t: number; uid: string; view: View; dim: number; warm?: number; children: ReactNode }): ReactElement {
  const draw = ph(t, Q.arches + side * 150, 700, SMALL)
  const fill = ph(t, Q.arches + side * 150 + 400, 500, SMALL)
  return (
    <g>
      <g clipPath={`url(#${uid}-arch${side})`} opacity={fill}>
        <g transform={insideOf(side)}>
          <BccSet time="night" lamp={side === 1 ? warm : 0} calm={1} view={view} uid={`${uid}-a${side}`} />
          {children}
        </g>
        {warm > 0 && <rect x={ARCH_X[side] - ARCH.w / 2} y={ARCH.crown} width={ARCH.w} height={ARCH.h} fill={`url(#${uid}-warm)`} opacity={warm} />}
        {dim > 0 && <rect x={ARCH_X[side] - ARCH.w / 2} y={ARCH.crown} width={ARCH.w} height={ARCH.h} fill="#0b1226" opacity={dim} />}
      </g>
      <ArchFrame side={side} draw={draw} />
    </g>
  )
}

/** The arch's own stone frame, drawn on as a stroke. */
export function ArchFrame({ side, draw = 1, o = 1 }: { side: 0 | 1; draw?: number; o?: number }): ReactElement {
  return (
    <path d={archPath(ARCH_X[side], ARCH.foot, ARCH.w, ARCH.h)} fill="none" stroke={side === 1 ? '#e9c98f' : '#6d6488'} strokeWidth={9} opacity={o}
      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} strokeLinejoin="round" />
  )
}

/** Above each arch: its title, the event nights it has seen (the very tiles from the orbit), and the words for them. */
function Heading({ side, t, title, seen, count }: { side: 0 | 1; t: number; title: string; seen: string; count: number }): ReactElement {
  const x = ARCH_X[side]
  return (
    <g>
      <Label x={x} y={ARCH.crown - 185} size={50} weight={900} color={side === 1 ? C.fg : C.muted} o={shown(t, Q.nights + 300 + side * 400, 300)}>{title}</Label>
      <Label x={x} y={ARCH.crown - 88} size={30} weight={700} color={side === 1 ? C.fg : C.muted} o={count > 0 ? shown(t, Q.nights + 700 + side * 400, 300) : 0}>{seen}</Label>
    </g>
  )
}

/** Where night j of a crown's row lands (centred over its arch). */
export function crownAt(side: 0 | 1, j: number, n: number): { x: number; y: number } {
  const gap = 26
  return { x: ARCH_X[side] + (j - (n - 1) / 2) * gap, y: ARCH.crown - 138 }
}

/** The orbit letting go (the loop shrinks back), and the two memories flying to their crowns. */
function Letting({ t }: { t: number }): ReactElement {
  const go = ph(t, Q.letGo, 600, LEAVE)
  const seen90 = new Set(SEEN90.map((n) => n.i))
  const last = SEEN90.length ? SEEN90[SEEN90.length - 1].i : -1
  const plain = go < 1
    ? NIGHTS.map((n) => {
      if (seen90.has(n.i)) return null
      const q = orbitAt(n.i)
      const x = q.x + (q.x - SAFE_W / 2) * 0.12 * go, y = q.y + (q.y - 423) * 0.12 * go
      return n.tonight
        ? <NightWindow key={n.i} x={x} y={y} s={q.s} tonight o={1 - go} />
        : <NightWindow key={n.i} x={x} y={y} s={q.s} lit={1} ev={n.size > 0 ? 1 : 0} size={n.size} o={1 - go} />
    })
    : null
  const fly = (i: number, side: 0 | 1, j: number, count: number, start: number, key: string) => {
    const n = NIGHTS[i]
    const p = ph(t, start, 520, ARRIVE)
    const a = orbitAt(i)
    const b = crownAt(side, j, count)
    const at = arcAt([a.x, a.y], [b.x, b.y], p, 0.22)
    return <NightWindow key={key} x={at.x} y={at.y} s={mix(a.s, 1.3, p)} lit={1} ev={1} size={n.size} />
  }
  return (
    <g>
      {plain}
      {SEEN1.length > 0 && last >= 0 && t >= Q.nights && fly(last, 0, 0, 1, Q.nights, 'd1')}
      {SEEN90.map((n, j) => fly(n.i, 1, j, SEEN90.length, Q.nights + 180 + rush(j, SEEN90.length, 620, 5), `d90-${n.i}`))}
    </g>
  )
}

/** The crowns' nights once landed (step 3 draws them leaving with their arches). */
export function Crowns({ o = 1, shift = 0 }: { o?: number; shift?: number }): ReactElement | null {
  if (o <= 0.001) return null
  const last = SEEN90.length ? SEEN90[SEEN90.length - 1] : undefined
  const d1 = crownAt(0, 0, 1)
  return (
    <g opacity={o}>
      {last && SEEN1.length > 0 && <NightWindow x={d1.x + shift} y={d1.y} s={1.3} lit={1} ev={1} size={last.size} />}
      {SEEN90.map((n, j) => <NightWindow key={n.i} x={crownAt(1, j, SEEN90.length).x} y={crownAt(1, j, SEEN90.length).y} s={1.3} lit={1} ev={1} size={n.size} />)}
    </g>
  )
}

/** The question, put to the chief, who stands between the arches and turns to each. */
function Asked({ t, say }: { t: number; say: (k: string) => string }): ReactElement {
  const rise = ph(t, Q.ask, 600, ARRIVE)
  const look = t < Q.lookL ? 0 : t < Q.lookR ? -ph(t, Q.lookL, 320, SMALL) : mix(-1, 1, ph(t, Q.lookR, 380, SMALL))
  const read = ph(t, Q.ask + 300, 300, SMALL) * (1 - ph(t, Q.lookL, 300, SMALL))
  return (
    <g>
      <Label x={SAFE_W / 2} y={70 + 16 * (1 - rise)} size={42} weight={900} o={shown(t, Q.ask, 350)}>{say('question')}</Label>
      <path d={`M${SAFE_W / 2} 96 L${SAFE_W / 2} ${GROUND - 160}`} stroke={C.fg} strokeOpacity={0.22} strokeWidth={2} strokeDasharray="3 9" opacity={ph(t, Q.ask + 250, 400, SMALL)} />
      <Chief x={SAFE_W / 2} y={GROUND + 50 * (1 - rise)} s={0.55} look={look} read={read} o={clamp01(rise * 1.4)} />
    </g>
  )
}
