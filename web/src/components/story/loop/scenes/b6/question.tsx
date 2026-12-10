// Beat 6, step 2, "The same question, day 1 and day 90" (B14 S4). It says: asked the same question, the model on day 1,
// which has seen one event night at BCC, expects one report and sends one crew, and guesses; on day 90, having seen
// thirteen, it expects nineteen reports and sends three crews. Two arches onto the same BCC at the same scale (Gate 2 at
// their centre): things and people in proportion, never bars. Every count from the files: the nights by date
// (summit.plan.train), the people from PLAN_DAY1_CROWD and PLAN_DAY90_CROWD, the crews from PLAN_DAY1_CROWD_CREWS and PLAN_DAY90_CROWD_CREWS.
import type { ReactElement, ReactNode } from 'react'
import type { CitizenWho } from '../../cast'
import { C, GROUND, SAFE_W } from '../../engine/kit'
import type { View } from '../../engine/kit'
import type { Summit } from '../../data'
import { BCC_ANCHORS, BccSet } from '../../sets'
import { Bin, Chief, Crew, LightOf, Person, type Light } from './cast'
import { Crowd, Pin, StreetLamp, ThoughtDots, chiefHeadAt, chiefLook, crowdPhones, type CrowdProps } from '../../cast'
import { Glow, Lights, anticipate } from '../../kit'
import { ARCH as ART_ARCH, BRASS, LAMP, mixLab } from '../../art'
import { ARRIVE, CAM, LEAVE, SMALL, arcAt, clamp01, landing, mix, ph, rand, rush, shown, sway } from './ease'
import { Label, NIGHTS, NIGHTS_N, NightSky, NightWindow, REST, TILE, SEEN1, SEEN90, WORLD, archPath, orbitAt, sAt, RING_SCALE } from './props'
import { RING_STAGE } from '../../engine/types'
import { Q } from './time'

/** The two arches, in safe units. Their insides show BCC at INSIDE.k of full size, FOCUS (Gate 2) at the arch's centre. */
export const ARCH = { w: 530, h: 410, foot: GROUND, crown: GROUND - 410 }
export const ARCH_X = [SAFE_W * 0.2625, SAFE_W * 0.7375] as const
export const INSIDE = { k: 0.88, ground: GROUND - 34 }
export const FOCUS = { x: BCC_ANCHORS.gate2.x, y: GROUND }
const WS = WORLD.s

/** The crews each side sends for the crowd, as FIGS read them from the model code's crews_for (model/write_decisions.py). */
const crewsOf = (fig: (k: string) => string, key: string, fallback?: number) => Math.max(1, int(fig(key)) || fallback || 1)
const int = (s: string) => Math.round(Number(String(s).replace(/,/g, ''))) || 0

/** The transform that puts BCC's safe-area picture inside arch `side` (0 Day 1, 1 Day 90). */
export const insideOf = (side: 0 | 1) => `translate(${ARCH_X[side]} ${INSIDE.ground}) scale(${INSIDE.k}) translate(${-FOCUS.x} ${-FOCUS.y})`

/** The camera leaning in to Day 90 as it answers (step 2), and back to rest as step 3 opens the arch. */
export function leanOf(t: number, open = 0): string {
  const k = ph(t, Q.lean, 3000, CAM) * (1 - open)
  const zoom = 1 + 0.035 * k
  const cx = SAFE_W / 2 // no sideways drift: the lean is a small push-in only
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

/** Day 90's crowd in three rows, back (0) to front (2); row r holds every third of the count, and of the lit phones. */
const DAY90_ROWS = [0, 1, 2]
const rowCount = (n: number, r: number) => Math.floor(n / 3) + (r < n % 3 ? 1 : 0)
/** How many of row r's phones are lit when `lit` of the whole crowd are: the reports come in across the rows in turn. */
const litIn = (n: number, r: number, lit: number) => Math.min(rowCount(n, r), Math.floor(lit / 3) + (r < lit % 3 ? 1 : 0))

/** Day 90's answer, in BCC units: the expected crowd with its lit phones, and the crews. Step 3 draws it too, fading. */
export function Day90People({ t, life, fig, summit, o = 1 }: { t: number; life: number; fig: (k: string) => string; summit: Summit; o?: number }): ReactElement | null {
  if (o <= 0.001) return null
  const n90 = Math.max(1, int(fig('PLAN_DAY90_CROWD')))
  const c90 = crewsOf(fig, 'PLAN_DAY90_CROWD_CREWS', summit.plan.crews.event_ops)
  const lit = Math.round(n90 * ph(t, Q.day90 + 700, 1300))
  const rows = DAY90_ROWS.map((r) => {
    const y = GROUND - 12 + r * 22, s = WS * sAt(y), at = Q.day90 + 150 + (2 - r) * 160
    const props: CrowdProps = {
      x: FOCUS.x + (r - 1) * 24, y, s, count: rowCount(n90, r), seed: 90 + r, rows: 1, w: 600 / s, facing: 0,
      life: Math.max(0, t - Q.day90) + life, lit: litIn(n90, r, lit), glow: 1, light: NIGHT_LIGHT, o: shown(t, at, 300),
    }
    return { r, dy: -10 * (1 - ph(t, at, 520, ARRIVE)), props }
  })
  return (
    <LightOf.Provider value={NIGHT_LIGHT}>
    <g opacity={o}>
      {/* CAST-P's Crowd: as many people as Day 90's crowd reports, in three rows; it gathers (each row a beat after the
          one behind), then their phones light one by one in the crowd's own order, each a report. */}
      {rows.map(({ r, dy, props }) => (
        <g key={r} transform={`translate(0 ${dy.toFixed(2)})`}><Crowd {...props} /></g>
      ))}
      {/* Each lit phone is a report: its screen blooms (one Lights for the crowd, ART's phone glow). */}
      <Lights blur={7} strength={0.9} mode="add">
        {rows.flatMap(({ r, dy, props }) => crowdPhones(props).map((p, i) => <circle key={`${r}-${i}`} cx={p.x} cy={p.y + dy} r={5} fill={LAMP.amber} />))}
      </Lights>
      {/* And each report is a pin over its sender: nineteen pins on Day 90's evening. */}
      {rows.flatMap(({ r, dy, props }) => crowdPhones(props).map((p, i) => <Pin key={`p${r}-${i}`} x={p.x} y={p.y + dy - 46 - r * 4} s={0.3} />))}
      {Array.from({ length: c90 }, (_, j) => {
        const start = Q.crews90 + rush(j, c90, 420, 3)
        const p = ph(t, start, 560, ARRIVE)
        const x = mix(FOCUS.x + (j - 1) * 60, FOCUS.x + (j - 1) * 170, p)
        const y = mix(GROUND - 60, GROUND - 34, p)
        return <Crew key={j} kind="volunteer" x={x} y={y} s={WS * sAt(y) * CREW_K} walk={p > 0 && p < 1 ? (t - start) / 110 : undefined}
          pose={{ breath: breathOf(j + 30, life), wave: j === c90 - 1 ? ph(t, start + 600, 300, SMALL) : 0 }} o={shown(t, start, 160)} />
      })}
    </g>
    </LightOf.Provider>
  )
}

/** BCC at night inside the arches: the hall's glass is the key on the right; the forecourt is lit, so faces read (k 0.6). */
export const NIGHT_LIGHT: Light = { time: 'night', side: 1, k: 0.6, night: 0.1, rim: 0 } // small people: no rim (KIT's frame budget)

/** Step 2 whole. In step 3 (`away` 0..1) Day 1, the chief and the words slide off, and Day 90's arch is step 3's to open. */
export function Question({ t, life, view, uid, fig, say, summit, away = 0, step3 = false }: QArgs & { away?: number; step3?: boolean }): ReactElement {
  const n1 = Math.max(1, int(fig('PLAN_DAY1_CROWD')))
  const c1 = crewsOf(fig, 'PLAN_DAY1_CROWD_CREWS', summit.plan.crews_day1?.event_ops)
  const dim1 = mix(0.2, 0.3, ph(t, Q.lookR, 400, SMALL)) // Day 1 is grey and soft, still readable; a little dimmer while Day 90 answers
  const awayT = `translate(${(-300 * away).toFixed(1)} 0)`
  const goneO = 1 - away
  // B15 (6.2 holds, the lead 17:55): once the garbage lines are in, the question and Day 90's heading step back, so on the
  // held end frame the garbage lead is the brightest words
  const back = 1 - 0.32 * ph(t, KNOW_AT.bin + 700, 500, SMALL)
  const sky = `${uid}-qsky`
  return (
    <g>
      <NightSky id={sky} />
      <defs>
        {[0, 1].map((side) => (
          <clipPath key={side} id={`${uid}-arch${side}`}>
            <path d={archPath(ARCH_X[side], ARCH.foot, ARCH.w, ARCH.h)} />
          </clipPath>
        ))}
        <filter id={`${uid}-pencil`} colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0.06" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="0.55" intercept="0.3" />
            <feFuncG type="linear" slope="0.55" intercept="0.3" />
            <feFuncB type="linear" slope="0.55" intercept="0.33" />
          </feComponentTransfer>
        </filter>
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
            const x = mix(FOCUS.x - 420, FOCUS.x - 70, p)
            // Day 1's one report: one pin over its one sender, as the phone lights.
            const pin = ph(t, Q.day1 + 800, 260, ARRIVE)
            return (
              <g key={j}>
                <Person who={4} x={x} y={y} s={WS * sAt(y)} walk={p > 0 && p < 1 ? (t - Q.day1) / 130 : undefined}
                  pose={{ phone: up, glow: up, breath: breathOf(j, life) }} o={shown(t, Q.day1, 200)} />
                {pin > 0 && <Pin x={x} y={y - 150} s={0.42 * pin} squash={0.5 * Math.sin(Math.PI * ph(t, Q.day1 + 1060, 240))} />}
              </g>
            )
          })}
          {Array.from({ length: c1 }, (_, j) => {
            const p = ph(t, Q.day1 + 450, 550, ARRIVE)
            const y = GROUND - 30
            return <Crew key={j} kind="volunteer" x={mix(FOCUS.x + 420, FOCUS.x + 110, p)} y={y} s={WS * sAt(y) * CREW_K} walk={p > 0 && p < 1 ? (t - Q.day1) / 120 : undefined} flip
              pose={{ breath: breathOf(j + 7, life) }} o={shown(t, Q.day1 + 450, 200)} />
          })}
        </Arch>
        <Heading side={0} t={t} title={say('day1')} seen={say('seen1')} num={fig('PLAN_DAY1_NIGHTS')} count={SEEN1.length ? 1 : 0} />
      </g>
      {!step3 && (
        <Arch side={1} t={t} uid={uid} view={view} dim={0} warm={ph(t, Q.day90, 400, SMALL)}>
          <Day90People t={t} life={life} fig={fig} summit={summit} />
        </Arch>
      )}
      <g opacity={goneO}><Knows t={t} say={say} /></g>
      {/* The crowd's guess on the gold cloud once its crowd has filled: quieter than the garbage line (B15). */}
      {!step3 && <Label x={ARCH_X[1]} y={ARCH.foot - ARCH.h + 196} size={34} o={0.72 * shown(t, Q.crews90 + 400, 400)}>{`${fig('PLAN_DAY90_CROWD_TIMES')}×`}</Label>}
      <g opacity={goneO}>
        <g opacity={back}><Heading side={1} t={t} title={say('day90')} seen={say('seen90')} num={fig('PLAN_DAY90_NIGHTS')} count={SEEN90.length} /></g>
        <Answer side={0} t={t} say={say} />
        <Answer side={1} t={t} say={say} />
      </g>
      <g transform={awayT} opacity={goneO * back}>
        <Asked t={t} say={say} />
      </g>
      {!step3 ? <Letting t={t} sky={sky} /> : <Crowns o={goneO} shift={-300 * away} sky={sky} />}
    </g>
  )
}

/** One arch: its outline drawn on, and through it BCC on a summit evening, at one scale for both sides. */
function Arch({ side, t, uid, view, dim, warm = 0, children }: { side: 0 | 1; t: number; uid: string; view: View; dim: number; warm?: number; children: ReactNode }): ReactElement {
  // Day 1 puffs out with an overshoot; Day 90 a beat later.
  const at = Q.arches + side * Q.archGap
  const draw = ph(t, at, 500, SMALL)
  // Day 1's grey cloud forms slowly; Day 90's warm one sharpens a step with each of its thirteen nights as it lands.
  const fill = side === 0 ? ph(t, at + 150, 1100, SMALL) : ph(t, at + 150, 300, SMALL) * (0.3 + 0.7 * Math.min(1, Math.max(0, Math.floor((t - Q.lookR - 520) / 120) + 1) / Math.max(1, SEEN90.length)))
  // No pop from nothing: both clouds come out of the chief's head (they are his thoughts), each growing to its place,
  // then a squash on arrival and a settle.
  const u = ph(t, at, 640)
  const g = u >= 1 ? 1 : ARRIVE(u)
  const o0 = side === 0 ? LAMP_TOP : { x: SAFE_W / 2 - 20, y: GROUND - 150 } // Day 1 out of his raised lamp, Day 90 out of his head
  const mid = ARCH.foot - ARCH.h / 2
  const puff = u >= 1 ? 1 : mix(0.04, 1, g)
  const sq = 0.07 * Math.sin(Math.PI * ph(t, at + 560, 320))
  const bx = mix(o0.x, ARCH_X[side], g), by = mix(o0.y, mid, g)
  return (
    <g transform={puff === 1 && sq === 0 ? undefined : `translate(${bx.toFixed(1)} ${by.toFixed(1)}) scale(${(puff * (1 + sq)).toFixed(4)} ${(puff * (1 - sq)).toFixed(4)}) translate(${-ARCH_X[side]} ${-mid})`}>
      <g clipPath={`url(#${uid}-arch${side})`} opacity={fill}>
        {/* Day 1 half-sketched: BCC in pencil grey (no colour, lifted toward paper), its lamp unlit. */}
        <g transform={insideOf(side)} filter={side === 0 ? `url(#${uid}-pencil)` : undefined}>
          <BccSet time="night" lamp={side === 1 ? warm : 0} calm={1} view={view} uid={`${uid}-a${side}`} />
        </g>
        {warm > 0 && <rect x={ARCH_X[side] - ARCH.w / 2} y={ARCH.crown - 80} width={ARCH.w} height={ARCH.h + 80} fill={`url(#${uid}-warm)`} opacity={warm} />}
        {/* Day 1 is cool and dim: the set behind a blue veil, its one person and one crew in front of it, readable. */}
        {dim > 0 && <rect x={ARCH_X[side] - ARCH.w / 2} y={ARCH.crown - 80} width={ARCH.w} height={ARCH.h + 80} fill="#8E8C9C" opacity={dim} />}
        <g transform={insideOf(side)}><LightOf.Provider value={NIGHT_LIGHT}>{children}</LightOf.Provider></g>
      </g>
      <ArchFrame side={side} draw={draw} />
    </g>
  )
}

/** The arch's own stone frame, drawn on as a stroke. */
/** The arch's brass frame (ART's ARCH): a band of brass, no outline; Day 90's catches the light on its inner edge. */
export function ArchFrame({ side, draw = 1, o = 1 }: { side: 0 | 1; draw?: number; o?: number }): ReactElement {
  const d = archPath(ARCH_X[side], ARCH.foot, ARCH.w, ARCH.h)
  const dash = { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw, strokeLinejoin: 'round' as const, fill: 'none' }
  const lit = side === 1
  return (
    <g opacity={o}>
      <path d={d} {...dash} stroke={lit ? BRASS.base : mixLab(BRASS.shade, '#2E3A7A', 0.35)} strokeWidth={16} />
      <path d={d} {...dash} stroke={lit ? ART_ARCH.rim : BRASS.base} strokeOpacity={lit ? 0.9 : 0.35} strokeWidth={3} transform="translate(0 2)" />
    </g>
  )
}

/** Above each arch: its title, the event nights it has seen (the very tiles from the orbit), and the words for them. */
function Heading({ side, t, title, seen, count, num }: { side: 0 | 1; t: number; title: string; seen: string; count: number; num: string }): ReactElement {
  const x = ARCH_X[side]
  return (
    <g>
      <Label x={x - 16} y={TITLE_Y} size={50} anchor="end" dim={side === 0} o={t >= Q.arches + side * Q.archGap + 380 ? 1 : 0}>{title}</Label>
      {/* The pile named as nights in words (FIGS's seen1 / seen90), so nobody reads 13 as crews. */}
      {count > 0 && <Label x={x + 16} y={SEEN_Y} size={30} anchor="start" dim={side === 0} o={shown(t, side ? Q.lookR + 120 * SEEN90.length + 500 : Q.nights + 600, 300)}>{seen}</Label>}
      {/* The count in large type beside its pile: one against thirteen. */}
      {count > 0 && (() => { return <Label x={ARCH_X[side] + FAN.dx} y={COUNT_Y} size={60} dim={side === 0} o={shown(t, side ? Q.lookR + 120 * SEEN90.length + 500 : Q.nights + 600, 300)}>{num}</Label> })()}
    </g>
  )
}

/**
 * Each cloud's answer under it, landing last (after Day 90's thirteen have arced in). The brief's step 2: the things in
 * the clouds carry it (one report and one crew against nineteen and three), so the words are few. Day 1: FIGS's
 * `day1_answer`. Day 90: `day90_answer`, then the one thing Day 1 could not know (a light out on the parking road, with
 * its times-as-much), and garbage small. Women's safety (1.4) gets no figure (C30: under 1.5 times), so it is not drawn.
 */
function Answer({ side, t, say }: { side: 0 | 1; t: number; say: (k: string) => string }): ReactElement | null {
  // Day 1 answers as soon as its one crew is in (a plain fade: it has little to say); Day 90 last, rising out of its
  // cloud once the thirteen have landed.
  // B15: after the garbage lines, a line lower, smaller and quieter (the garbage line leads)
  const at = side ? Q.crews90 + 1200 : Q.day1 + 1700
  const o = 0.78 * shown(t, at, side ? 360 : 500)
  if (o <= 0.01) return null
  const x = ARCH_X[side]
  const rise = side ? 18 * (1 - ph(t, at, 520, ARRIVE)) : 0
  return (
    <g opacity={o} transform={`translate(0 ${-rise.toFixed(1)})`}>
      <Label x={x - (side ? 24 : 0)} y={ARCH.foot + 120} size={30} dim={side === 0}>{say(side ? 'day90_answer' : 'day1_answer')}</Label>
    </g>
  )
}

/**
 * What only Day 90 knows, as things in its cloud: the light out on the parking road (a lamp, its women's-safety pins
 * round it) and the bins, each tagged with its times-as-much, small. Women's safety (1.4) gets pins but no figure (C30).
 */
const KNOWS = { lamp: { x: ARCH_X[1] - 196, y: ARCH.foot - 64 }, bin: { x: ARCH_X[1] + 206, y: ARCH.foot - 40 } }
const SAFETY_PIN = '#B79CF0'
/**
 * What Day 90 learned (the brief's step 2, item 3), B15's order: our report's thread leads. As Day 90's crowd gathers, the
 * bin in its cloud lights and the garbage line lands under each cloud, large: Day 1 "Garbage as on any evening", Day 90
 * "Garbage: 1.9 times a usual evening" (amber, the brightest words on the step). Then, quieter, the parking road's dark
 * lamp with "A light out: 1.9 times the women's safety reports" in Day 90's sky and Day 1's "A light out changes nothing"
 * across from it. They stay to the step's end and leave with Day 1 as step 3 opens. Every word and number from FIGS's keys.
 */
const KNOW_AT = { bin: Q.day90 + 400, lamp: Q.day90 + 2000 } // garbage first, then the light
const halves = (s: string): [string, string] => {
  const w = s.split(' ')
  let best = 1, diff = Infinity
  for (let i = 1; i < w.length; i++) {
    const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length)
    if (d < diff) { diff = d; best = i }
  }
  return [w.slice(0, best).join(' '), w.slice(best).join(' ')]
}
/** The first of `keys` loop.json holds (FIGS may name the day-90 garbage line `garbage_lead`; `garbage` meanwhile). */
const sayFirst = (say: (k: string) => string, keys: string[]) => {
  for (const k of keys) { try { const v = say(k); if (v) return v } catch { /* not in loop.json (yet) */ } }
  return ''
}
function Knows({ t, say }: { t: number; say: (k: string) => string }): ReactElement | null {
  const b = ph(t, KNOW_AT.bin, 420, ARRIVE), a = ph(t, KNOW_AT.lamp, 420, ARRIVE)
  if (b <= 0) return null
  const g90 = shown(t, KNOW_AT.bin + 200, 360), g1 = shown(t, KNOW_AT.bin + 500, 360)
  const light = shown(t, KNOW_AT.lamp + 200, 360), light1 = shown(t, KNOW_AT.lamp + 400, 360)
  const [l1, l2] = halves(say('light'))
  const [q1, q2] = halves(say('light1'))
  const L = { y: ARCH.crown + 72 } // in the cloud's sky, above the people, clear of the 13 and the 12.6x
  const QUIET = 0.72
  return (
    <g>
      <g opacity={b}>
        <Bin x={KNOWS.bin.x} y={KNOWS.bin.y} s={0.62} full={1} />
        <Glow x={KNOWS.bin.x} y={KNOWS.bin.y - 24} r={90} color={LAMP.amber} k={0.75 * g90} />
      </g>
      <g opacity={a}>
        <StreetLamp x={KNOWS.lamp.x} y={KNOWS.lamp.y} s={0.42} on={0} pool={false} face={false} />
        {[[-40, -10, 0], [34, -4, 1], [-8, 14, 2]].map(([dx, dy, k]) => (
          <Pin key={k} x={KNOWS.lamp.x + dx} y={KNOWS.lamp.y + dy} s={0.3 * ph(t, KNOW_AT.lamp + 250 + k * 140, 240, ARRIVE)} color={SAFETY_PIN} />
        ))}
        <Label x={ARCH_X[1] - 40} y={L.y} size={30} o={QUIET * light}>{l1}</Label>
        <Label x={ARCH_X[1] - 40} y={L.y + 46} size={30} o={QUIET * light}>{l2}</Label>
      </g>
      {/* Day 1's quiet light line, across from Day 90's. */}
      <Label x={ARCH_X[0]} y={L.y} size={30} dim o={QUIET * light1}>{q1}</Label>
      <Label x={ARCH_X[0]} y={L.y + 46} size={30} dim o={QUIET * light1}>{q2}</Label>
      {/* B15: the garbage lines lead, under each cloud, large; Day 90's is the one bright line. */}
      <Label x={ARCH_X[1] - 24} y={ARCH.foot + 77} size={42} tone="amber" o={g90}>{sayFirst(say, ['garbage_lead', 'garbage'])}</Label>
      <Label x={ARCH_X[0]} y={ARCH.foot + 77} size={42} o={0.82 * g1}>{say('garbage1')}</Label>
    </g>
  )
}

/** A crown's tile size: the nights as separate tiles, the large events larger (NightWindow is TILE.w wide at s 1). */
const CROWN_S = 4 // each night a readable tile: about 60 units wide, 40 px at 1280
const tileW = (size: number) => TILE.w * CROWN_S * (size === 3 ? 1.3 : size === 2 ? 1.15 : 1)
const CROWN_GAP = 8; const LAMP_TOP = { x: SAFE_W / 2 - 28, y: GROUND - 175 } // the chief's lamp, raised
/** The crews in the clouds, larger than the crowd so they count: one against three. */
const CREW_K = 1.6
/**
 * The nights each day has seen, fanned round the top of its cloud like a halo, upright, with room between them and
 * clear of the Day label: Day 90's thirteen along the arc, Day 1's one at the arc's top, the same size and place.
 */
export const FAN = { dx: 30, dy: 640, r: 400, span: (108 * Math.PI) / 180 } // a little right of centre, so its left end clears the chief
const TITLE_Y = 142, SEEN_Y = 140
/** The count, large, inside the halo just above the cloud's crown. */
export const COUNT_Y = 318
export function crownAt(side: 0 | 1, j: number, n: number): { x: number; y: number } {
  const a = n <= 1 ? 0 : -FAN.span / 2 + (FAN.span * j) / (n - 1)
  return { x: ARCH_X[side] + FAN.dx + FAN.r * Math.sin(a), y: FAN.dy - FAN.r * Math.cos(a) }
}
void CROWN_GAP; void tileW
/** (Was: a row of separate tiles centred over its arch.) */

/** The orbit letting go (the loop shrinks back), and the two memories flying to their crowns. */
function Letting({ t, sky }: { t: number; sky: string }): ReactElement {
  const go = ph(t, Q.letGo, 600, LEAVE)
  const seen90 = new Set(SEEN90.map((n) => n.i))
  const last = SEEN90.length ? SEEN90[SEEN90.length - 1].i : -1
  // The rest of the memory dims where it stands (no drift, no scatter); only BCC's thirteen stay lit in the ring.
  const plain = go < 1
    ? NIGHTS.map((n) => {
      if (seen90.has(n.i)) return null
      const q = orbitAt(n.i)
      const x = q.x, y = q.y
      return n.tonight
        ? <NightWindow key={n.i} x={x} y={y} s={q.s} tonight scene={1} o={1 - go} sky={sky} />
        : <NightWindow key={n.i} i={n.i} x={x} y={y} s={q.s} lit={REST.lit} ev={n.size > 0 ? 0.25 : 0} size={n.size} o={mix(REST.o, 0, go)} halo={0.4} sky={sky} />
    })
    : null
  const fly = (i: number, side: 0 | 1, j: number, count: number, start: number, key: string) => {
    const n = NIGHTS[i]
    const p = ph(t, start, 520, ARRIVE)
    const a = { ...LAMP_TOP, s: 0.8 } // out of the chief's lamp: the memory he carries
    const b = crownAt(side, j, count)
    const at = arcAt([a.x, a.y], [b.x, b.y], p, 0.1 + 0.03 * ((j * 5) % 3))
    const [sx, sy] = landing(t, start + 520)
    return (
      <g key={key} transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`}>
        <NightWindow i={n.i} x={0} y={0} s={mix(a.s, CROWN_S, p)} lit={1} ev={1} scene={1} size={1} halo={mix(1, 0.3, p)} sky={sky} flare={t > start + 520 ? 0.9 * (1 - ph(t, start + 520, 280)) : 0.8 * Math.sin(Math.PI * ph(t, Q.letGo + 200, 700))} />
      </g>
    )
  }
  return (
    <g>
      {plain}
      {SEEN1.length > 0 && last >= 0 && t >= Q.nights && fly(last, 0, 0, 1, Q.nights, 'd1')}
      {SEEN90.map((n, j) => fly(n.i, 1, j, SEEN90.length, Q.lookR + j * 120, `d90-${n.i}`))}
    </g>
  )
}

/** The crowns' nights once landed (step 3 draws them leaving with their arches). */
export function Crowns({ o = 1, shift = 0, sky }: { o?: number; shift?: number; sky?: string }): ReactElement | null {
  if (o <= 0.001) return null
  const last = SEEN90.length ? SEEN90[SEEN90.length - 1] : undefined
  const d1 = crownAt(0, 0, 1)
  return (
    <g opacity={o}>
      {last && SEEN1.length > 0 && <NightWindow i={last.i} x={d1.x + shift} y={d1.y} s={CROWN_S} lit={1} ev={1} scene={1} size={last.size} halo={0.3} sky={sky} />}
      {SEEN90.map((n, j) => {
        const c = crownAt(1, j, SEEN90.length)
        return <NightWindow key={n.i} i={n.i} x={c.x} y={c.y} s={CROWN_S} lit={1} ev={1} scene={1} size={n.size} halo={0.3} sky={sky} />
      })}
    </g>
  )
}

/**
 * The question, put to the chief, who stands between the windows and acts: he reads it, turns to Day 1 with an open
 * hand toward it (a small wind-up first), lets it fall, turns to Day 90 and gives it the other hand, and holds there.
 */
function Asked({ t, say }: { t: number; say: (k: string) => string }): ReactElement {
  const rise = ph(t, Q.ask, 600, ARRIVE)
  const toL = anticipate(t, Q.lookL, 520, 0.15)
  const toR = anticipate(t, Q.lookR, 560, 0.15)
  // CAST-T's chiefLook: a small turn the other way, the turn, a little past, home; his head 15 units per unit of look.
  const turn = t < Q.lookR ? chiefLook(t, Q.lookL, 0, -0.8) : chiefLook(t, Q.lookR, -0.8, 0.8)
  const look = Number(turn.look ?? 0)
  const read = ph(t, Q.ask + 300, 300, SMALL) * (1 - ph(t, Q.lookL, 300, SMALL))
  // Arms in degrees out from hanging (CAST's chief): armB is the screen-left hand, armF the screen-right.
  // He acts the comparison: to Day 1 a blank shrug (both hands up a little, palms open, and down), to Day 90 a nod.
  const shrug = Math.sin(Math.PI * ph(t, Q.lookL + 380, 700))
  const nod = Math.sin(Math.PI * ph(t, Q.lookR + 520, 420)) + 0.6 * Math.sin(Math.PI * ph(t, Q.lookR + 940, 360))
  // As the loop shrinks away he raises his lamp, and Day 1's cloud blooms out of it on that beat.
  const raise = ph(t, Q.letGo + 450, 350, SMALL) * (1 - ph(t, Q.arches + 700, 400, SMALL))
  const armB = 12 + 30 * shrug + 66 * clamp01(toL) * (1 - ph(t, Q.lookR, 360, SMALL)) * (1 - shrug) + 70 * raise
  const armF = 12 + 30 * shrug + 72 * clamp01(toR) - 22 * ph(t, Q.figure, 600, SMALL)
  // He steps out of the loop's centre as it lets go (no entrance from nowhere): from its middle down to his place, growing.
  const out = ph(t, Q.letGo + 100, 1000, CAM)
  const y = mix(RING_STAGE.y + 140, GROUND, out)
  const c = { x: mix(RING_STAGE.x, SAFE_W / 2 - 20, out), y, s: mix(0.34, 0.62, out) }
  // His thoughts: as he turns to each cloud, CAST-T's three dots rise from his head to it, so the clouds are his. Day 1's
  // stay faint once he has turned to Day 90.
  const cloud = (side: 0 | 1) => ({ x: ARCH_X[side] + (side ? -1 : 1) * ARCH.w * 0.34, y: ARCH.foot - ARCH.h * 0.42 })
  return (
    <g>
      <Label x={SAFE_W / 2} y={70 + 16 * (1 - rise)} size={Math.round(mix(56, 44, ph(t, Q.arches, 500, SMALL)))} o={shown(t, Q.ask, 350)}>{say('question')}</Label>
      <ThoughtDots t={t} start={Q.lookL + 150} from={chiefHeadAt(c, look)} to={cloud(0)} o={mix(1, 0.35, ph(t, Q.lookR, 400, SMALL))} />
      <ThoughtDots t={t} start={Q.lookR + 150} from={chiefHeadAt(c, look)} to={cloud(1)} />
      {/* The light warms on him as he turns to Day 90. */}
      {/* The loop pours into his lamp as he steps out of its centre: the frame is never empty. */}
      {(() => { const p = ph(t, Q.letGo + 60, 1000, CAM); if (p >= 1) return null; const RU = (RING_STAGE.r / 500) * RING_SCALE; return <ellipse cx={mix(RING_STAGE.x, LAMP_TOP.x, p)} cy={mix(RING_STAGE.y + 22 * RU, LAMP_TOP.y, p)} rx={410 * RU * (1 - p) + 6} ry={410 * 0.585 * RU * (1 - p) + 4} fill="none" stroke={LAMP.amber} strokeWidth={5} opacity={0.8 * (1 - p * p)} /> })()}
      <Glow x={c.x} y={y - 90} r={150} color={LAMP.amber} k={0.12 + 0.3 * ph(t, Q.lookR, 900, SMALL)} />
      {/* The lamp flares as Day 1 blooms out of it, and as each night leaves it for Day 90. */}
      <Glow x={LAMP_TOP.x} y={LAMP_TOP.y} r={90} color={LAMP.amber} k={0.6 * Math.sin(Math.PI * ph(t, Q.arches - 150, 600)) + 0.3 * Math.sin(Math.PI * ph(t, Q.lookR - 100, 120 * SEEN90.length + 300))} />
      <Chief x={c.x} y={y} s={c.s} look={look} lean={Number(turn.lean ?? 0)} dip={0.5 * nod} read={read} armF={armF} armB={armB} o={clamp01(out * 3)} />
    </g>
  )
}
