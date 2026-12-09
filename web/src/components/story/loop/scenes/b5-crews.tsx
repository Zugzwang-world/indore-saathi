// Beat 5. Crews go out before the complaints (B13, lane S1; 12 s; stop: Forecast). Tonight's forecast tells the chief
// where trouble is likely, crews are placed there first, and what they fix comes back into the loop. The seals (beat 4's
// models) face the city; tonight's likeliest spots glow as violet halos sized by their chance; the chief's list forms
// from the brightest, his place's row amber with its chance before and after his report (it moves only if its rank
// did); crews leave the list's top rows for their spots while the phones there are still dark; the replay's time to fix
// lands; a pin closes with a tick and its token rides off toward the dial's first stop. Timeline: docs/loop/lanes/s1.md.
import type { ReactElement } from 'react'
import { AGENT_IDS, type RiskSlot } from '../../../../../shared/types'
import { fixtureForecast } from '../../../../../shared/storyFixtures'
import { Chief, Citizen, CrewCart, CrewWorker, Pin, Seal } from '../cast'
import { Big, twoLines } from '../engine/common'
import { C, FONT_DISPLAY, FONT_TEXT, arc, cam, lerp, lin, ph, shown, smooth } from '../engine/kit'
import type { SceneArgs, SceneModule } from '../engine/types'
import { CHIEF_AT, CITY_BOX, CityMap, camBack, camEnd, mapFit, RAJWADA, type OnMap } from './map'

const DURATION = 12000
const FIGURE_AT = 9700
const FIT = mapFit(CITY_BOX)
// the city's light is Rajwada's: each figure's warm rim is on the side facing it
const LIT_X = FIT.at(RAJWADA)?.x ?? 600
/** The lamps stay on but low under the forecast's violet; a person by one is warmed as much. */
const LAMP = 0.45
const LIST = { x: 30, y: 548, w: 490, row: 52, gap: 8, line: 34, bottom: 884 }
const SEAL_Y = 760
const BAR = { x: 772, w: 250, y: 610 }
const TXT = { fontFamily: FONT_TEXT, fontWeight: 700, stroke: C.bg, strokeWidth: 7, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const }

/** The 17 seals in their three groups, as beat 4 leaves them: eight demand, eight time to fix, one doubt. */
const SEALS = [
  ...AGENT_IDS.map((agent, i) => ({ kind: 'demand' as const, agent, x: 64 + i * 34 })),
  ...AGENT_IDS.map((agent, i) => ({ kind: 'ttf' as const, agent, x: 356 + i * 34 })),
  { kind: 'doubt' as const, agent: undefined, x: 642 },
]

/** Where each of the three crews stops beside its spot: right, left, right (Rajwada and Sarafa are neighbours). */
const CREW_DX = [52, -76, 52]
/** The closed pin's token: it lifts off the pin with the tick and rides to the scene's left edge, where it meets the
 *  stage's dot at HAND_AT (the handOut) and fades as that dot takes it round the dial. */
const PUSH = 0.02
const HAND_OUT = camEnd(24, 300, 1, PUSH)
const RIDE = { start: 10300, end: 11000, fade: 150 }
const TOKEN_END = camBack(HAND_OUT.x, HAND_OUT.y, PUSH, RIDE.end / DURATION)
const TRAIL = 6

interface Spot { key: string; id: string; name: string; at: OnMap; chance: number }

/** Tonight's top slots: the thread's (the live forecast's top five), else the fixture's. */
function spotsOf(a: SceneArgs): RiskSlot[] {
  return a.thread.spots ?? fixtureForecast('loop').slots
}

const pct = (p: number) => `${Math.round(p * 100)}%`
const CHANCE_W = 120
const ROW_FLY = 700
const lin01 = (t: number, start: number, dur: number) => Math.max(0, Math.min(1, (t - start) / dur))
/** A place's full name in lines of at most n characters (about 15 units each at 30 units): never cut, a long one wraps. */
function wrapName(name: string, n: number): string[] {
  const lines: string[] = []
  for (const w of name.trim().split(/\s+/)) {
    const last = lines[lines.length - 1]
    if (last !== undefined && last.length + 1 + w.length <= n) lines[lines.length - 1] = `${last} ${w}`
    else lines.push(w)
  }
  return lines
}
const same = (a: string, b: string) => {
  const x = a.trim().toLowerCase(), y = b.trim().toLowerCase()
  return !!x && !!y && (x === y || x.includes(y) || y.includes(x))
}

function Crews(a: SceneArgs): ReactElement {
  const { t, view: v, say, fig, thread, uid } = a
  const spots: Spot[] = spotsOf(a)
    .map((slot) => ({ key: slot.key, id: slot.place_id, name: slot.place_name, at: FIT.at(slot.place_id) as OnMap, chance: slot.p_any }))
    .filter((s) => !!s.at)
    .slice(0, 5)

  // the list: his place's row amber; it moves only if his rank did
  let mine = spots.findIndex((s) => (!!thread.place_id && s.id === thread.place_id) || same(s.name, thread.place))
  const hisAt = thread.place_id ? FIT.at(thread.place_id) : undefined
  if (mine < 0 && thread.chance && hisAt) {
    // his place is not among tonight's top five: his row takes the last line, so it still shows what his report changed
    spots.splice(Math.min(4, spots.length), 1, { key: 'his', id: hisAt.id, name: thread.place, at: hisAt, chance: thread.chance.after })
    mine = spots.length - 1
  }
  const rank = thread.rank
  const finalIdx = spots.map((_, i) => i)
  let fromIdx = finalIdx.slice()
  if (mine >= 0 && rank && rank.before !== rank.after) {
    const to = Math.min(spots.length - 1, rank.after - 1)
    const from = Math.min(spots.length, rank.before - 1)
    // his row sits at `to`; the rows it passed sat one higher before
    const order = spots.map((_, i) => i).filter((i) => i !== mine)
    order.splice(to, 0, mine)
    order.forEach((row, j) => (finalIdx[row] = j))
    fromIdx = finalIdx.map((j, row) => (row === mine ? from : from > to && j > to && j <= from ? j - 1 : from < to && j < to && j >= from ? j + 1 : j))
  }
  const move = smooth(t, 4500, 600)
  // each row as tall as its name needs; the list's lines stacked from the top, lifted only if it would pass the bottom
  const names = spots.map((s, i) => wrapName(s.name, i === mine && thread.chance ? 20 : 21))
  const hOf = names.map((l) => LIST.row + (l.length - 1) * LIST.line)
  const total = hOf.reduce((a, h) => a + h + LIST.gap, -LIST.gap)
  const listTop = Math.min(LIST.y, LIST.bottom - total)
  const topsBy = (lineOf: number[]) => {
    const rowAt = lineOf.map((_, row) => row).sort((a, b) => lineOf[a] - lineOf[b])
    const tops: number[] = []
    let y = listTop
    for (const row of rowAt) { tops[row] = y; y += hOf[row] + LIST.gap }
    return tops
  }
  const fromTop = topsBy(fromIdx)
  const finalTop = topsBy(finalIdx)

  const sealsIn = ph(t, 0, 500)
  const face = smooth(t, 300, 800)
  const wash = shown(t, 500, 600, 2200, 800)
  const chiefIn = lerp(0.8, 1, ph(t, 2300, 500)) * ph(t, 0, 500)
  const fcfs = Number.parseFloat(fig('REPLAY_DAY90_FCFS_TTF_H'))
  const chief = Number.parseFloat(fig('REPLAY_DAY90_CHIEF_TTF_H'))
  const bar1 = ph(t, 8100, 800)
  const bar2 = ph(t, 8500, 800)
  const top = spots[0]
  const close = ph(t, 10300, 600)

  return (
    <g transform={cam(t, v, DURATION, 600, PUSH)}>
      <defs>
        <radialGradient id={`${uid}-halo`}>
          <stop offset="0" stopColor={C.model} stopOpacity={0.75} />
          <stop offset="0.45" stopColor={C.model} stopOpacity={0.32} />
          <stop offset="1" stopColor={C.model} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${uid}-token`}>
          <stop offset="0" stopColor={C.accent} stopOpacity={0.85} />
          <stop offset="0.35" stopColor={C.accent} stopOpacity={0.35} />
          <stop offset="1" stopColor={C.accent} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${uid}-wash`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={C.model} stopOpacity={0.3} />
          <stop offset="1" stopColor={C.model} stopOpacity={0} />
        </linearGradient>
      </defs>
      <CityMap fit={FIT} uid={uid} lamp={() => LAMP} dim={1} glow={0.3} />
      {/* the seals face the city, and their light rises over it */}
      {wash > 0 && <path d={`M60 ${SEAL_Y} L600 ${SEAL_Y} L964 40 L236 40 Z`} fill={`url(#${uid}-wash)`} opacity={wash} />}
      <g opacity={sealsIn * (1 - ph(t, 2200, 700))}>
        {SEALS.map((s, i) => (
          <g key={i} transform={`translate(${s.x} ${SEAL_Y}) scale(1 ${lerp(1, 0.82, face).toFixed(3)}) translate(${-s.x} ${-SEAL_Y})`}>
            <Seal x={s.x} y={SEAL_Y - face * 6} s={0.36} kind={s.kind} agent={s.agent} k={1} />
          </g>
        ))}
      </g>
      {/* tonight's likeliest spots, brightest first, sized by their chance */}
      {spots.map((s, i) => {
        const p = ph(t, 900 + i * 120, 600)
        return p > 0 ? <circle key={s.key} cx={s.at.x} cy={s.at.y} r={(26 + 74 * s.chance) * p} fill={`url(#${uid}-halo)`} /> : null
      })}
      {/* the people at the top spots: their phones still dark */}
      {spots.slice(0, 3).map((s, i) => (
        <Citizen key={`c${i}`} x={s.at.x - 20} y={s.at.y + 4} s={0.34 * FIT.depthS(s.at.d)} look={((i + 1) % 4) as 0 | 1 | 2 | 3} phone={0} glow={0} rim={s.at.x - 20 < LIT_X ? 1 : -1} lamp={LAMP} spot />
      ))}
      {/* crews leave the chief for the list's top three spots */}
      {spots.slice(0, 3).map((s, i) => {
        const go = 5800 + i * 150
        if (t < go) return null
        const fromRow: [number, number] = [CHIEF_AT[0], CHIEF_AT[1] - 40]
        const p = smooth(t, go, 1300)
        const [x, y] = [lerp(fromRow[0], s.at.x + CREW_DX[i], p), lerp(fromRow[1], s.at.y + 2, p)]
        const o = ph(t, go, 200)
        return (
          <g key={`k${i}`} opacity={o}>
            <CrewCart x={x} y={y} s={0.3} roll={(t - go) * 0.3} />
            <CrewWorker x={x + 40} y={y + 2} s={0.3} walk={t < go + 1300 ? (t - go) / 1000 * 2.2 * Math.PI : undefined} broom spot />
          </g>
        )
      })}
      {top && t > 7100 && (
        <g opacity={ph(t, 7100, 300)}>
          <Pin x={top.at.x} y={top.at.y - 6} s={0.9} closed={close} />
        </g>
      )}
      {/* the chief and his list */}
      <g opacity={chiefIn}>
        <Chief x={CHIEF_AT[0]} y={CHIEF_AT[1]} s={1} busy={ph(t, 2300, 600)} />
      </g>
      {spots.map((s, i) => ({ s, i })).sort((p, q) => Number(p.i === mine) - Number(q.i === mine)).map(({ s, i }) => {
        const go = 2700 + i * 150
        if (t < go) return null
        const ry = lerp(fromTop[i], finalTop[i], move)
        const rh = hOf[i]
        const lines = names[i]
        const own = i === mine
        const fly = smooth(t, go, ROW_FLY)
        if (fly < 1) {
          // a small pill leaves its halo; it opens into its row when it lands
          const [x, y] = arc(t, go, ROW_FLY, [s.at.x, s.at.y], [LIST.x + 30, ry + rh / 2], 50)
          return <rect key={s.key} x={x - 30} y={y - 10} width={60} height={20} rx={10} fill={own ? C.accent : C.model} opacity={ph(t, go, 150)} />
        }
        const open = smooth(t, go + ROW_FLY, 400)
        const words = ph(t, go + ROW_FLY + 200, 300)
        const ch = own && thread.chance ? thread.chance : undefined
        return (
          <g key={s.key} transform={`translate(${LIST.x} ${ry.toFixed(1)})`}>
            <rect x={0} y={0} width={lerp(60, LIST.w, open)} height={rh} rx={14} fill={own ? C.accentInk : C.surface} stroke={own ? C.accent : C.line} strokeWidth={own ? 3 : 2} />
            <g opacity={words}>
              <text x={18} y={rh / 2 + 11 - ((lines.length - 1) * LIST.line) / 2} fontSize={30} fill={own ? C.accent : C.fg} {...TXT}>
                {lines.map((l, j) => <tspan key={j} x={18} dy={j ? LIST.line : 0}>{l}</tspan>)}
              </text>
              {ch ? (
                // before and after only when his report moved the chance as shown; else the one number, no arrow
                pct(ch.before) !== pct(ch.after) ? (
                  <g>
                    <text x={LIST.w - 104} y={rh / 2 + 11} textAnchor="end" fontSize={30} fill={C.muted} {...TXT}>{pct(ch.before)}</text>
                    <path d={`M${LIST.w - 96} ${rh / 2} h14 m-6 -7 l7 7 l-7 7`} stroke={C.accent} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    <text x={LIST.w - 14} y={rh / 2 + 11} textAnchor="end" fontSize={30} fill={C.accent} {...TXT}>{pct(ch.after)}</text>
                  </g>
                ) : (
                  <text x={LIST.w - 14} y={rh / 2 + 11} textAnchor="end" fontSize={30} fill={C.accent} {...TXT}>{pct(ch.after)}</text>
                )
              ) : (
                // fixtures' chances are placeholders: a bar sized by the chance, never its digits
                <g>
                  <rect x={LIST.w - 14 - CHANCE_W} y={rh / 2 - 7} width={CHANCE_W} height={14} rx={7} fill={C.map.minor} />
                  <rect x={LIST.w - 14 - CHANCE_W} y={rh / 2 - 7} width={Math.max(14, CHANCE_W * s.chance * lin01(t, go + ROW_FLY + 300, 500))} height={14} rx={7} fill={own ? C.accent : C.model} />
                </g>
              )}
            </g>
          </g>
        )
      })}
      <Big x={460} y={v.narrow ? 118 : 64} text={say('crews')} v={v} o={shown(t, 6600, 500)} anchor="end" />
      {/* the figure: time to fix, first come first served against placed by the chief */}
      {fcfs > 0 && chief > 0 && (
        <g>
          {/* the heading: a clock and "Time to fix", above the two bars */}
          <g opacity={ph(t, 7900, 400)}>
            <g transform={`translate(${BAR.x + 22} ${BAR.y - 78})`}>
              <circle r={22} fill={C.surface} stroke={C.fg} strokeWidth={4} />
              <path d="M0 -12 V0 L8 6" stroke={C.fg} strokeWidth={4} strokeLinecap="round" fill="none" />
            </g>
            <text x={BAR.x + 56} y={BAR.y - 67} fontSize={32} fill={C.fg} {...TXT} fontWeight={800}>{say('ttf')}</text>
          </g>
          {[
            { label: say('fcfs'), v: fcfs, text: `${fig('REPLAY_DAY90_FCFS_TTF_H')} h`, p: bar1, color: C.rule, y: BAR.y },
            { label: say('chief'), v: chief, text: `${fig('REPLAY_DAY90_CHIEF_TTF_H')} h`, p: bar2, color: C.model, y: BAR.y + 88 },
          ].map((b, i) => {
            const w = (BAR.w * b.v) / Math.max(fcfs, chief)
            return (
              <g key={i} opacity={ph(t, 8100 + i * 400, 300)}>
                <text x={BAR.x} y={b.y - 14} fontSize={30} fill={C.fg} {...TXT}>{b.label}</text>
                <rect x={BAR.x} y={b.y} width={Math.max(0.1, w * b.p)} height={34} rx={8} fill={b.color} />
                <text x={BAR.x + w * b.p + 14} y={b.y + 30} fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={40} fill={i === 1 ? C.fg : C.muted} stroke={C.bg} strokeWidth={7} paintOrder="stroke" opacity={ph(t, 8600 + i * 400, 300)}>{b.text}</text>
              </g>
            )
          })}
          <text x={BAR.x - 80} y={BAR.y + 88 + 86} fontSize={30} fill={C.fg} {...TXT} opacity={ph(t, 9300, 500)}>
            {twoLines(say('nights'), true).map((line, i) => <tspan key={i} x={BAR.x - 80} dy={i ? 36 : 0}>{line}</tspan>)}
          </text>
        </g>
      )}
      {top && t >= RIDE.start && t < RIDE.end + RIDE.fade && (() => {
        // the pin's amber lifts off its head as the tick draws, the brightest thing on the stage, with a short trail
        const head: [number, number] = [top.at.x, top.at.y - 6 - 42 * 0.9]
        // eased in and out, so the eye can pick it up off the pin and follow it to the edge
        const at = (u: number): [number, number] => {
          const p = smooth(u, RIDE.start, RIDE.end - RIDE.start)
          const c: [number, number] = [(head[0] + TOKEN_END[0]) / 2, Math.min(head[1], TOKEN_END[1]) - 70]
          const q = 1 - p
          return [q * q * head[0] + 2 * q * p * c[0] + p * p * TOKEN_END[0], q * q * head[1] + 2 * q * p * c[1] + p * p * TOKEN_END[1]]
        }
        const [x, y] = at(t)
        const o = 1 - lin(t, RIDE.end, RIDE.fade)
        const grow = ph(t, RIDE.start, 200)
        return (
          <g opacity={o}>
            <circle cx={x} cy={y} r={78 * grow} fill={`url(#${uid}-token)`} />
            {Array.from({ length: TRAIL }, (_, k) => {
              const u = t - (k + 1) * 28
              if (u < RIDE.start || t >= RIDE.end) return null
              const [tx, ty] = at(u)
              return <circle key={k} cx={tx} cy={ty} r={13 * (1 - (k + 1) / (TRAIL + 2))} fill={C.accent} opacity={0.55 * (1 - (k + 1) / (TRAIL + 1))} />
            })}
            <circle data-hand="out" cx={x} cy={y} r={14 * grow} fill={C.accent} stroke={C.bg} strokeWidth={3} />
          </g>
        )
      })()}
      <text x={BAR.x - 80} y={BAR.y + 88 + 172} fontSize={30} fill={C.fg} {...TXT} fontWeight={600} opacity={0.85 * ph(t, 8100, 600)}>{say('label')}</text>
    </g>
  )
}

const mod: SceneModule = {
  duration: DURATION,
  Scene: Crews,
  keys: [2100, 5200, 7500, FIGURE_AT, DURATION],
  figureAt: FIGURE_AT,
  // the seals, as a strip under the city; the closed pin's token leaves by the left edge toward the dial's first stop
  handIn: camEnd(353, SEAL_Y, 0.36, PUSH, 0),
  handOut: HAND_OUT,
}
export default mod
