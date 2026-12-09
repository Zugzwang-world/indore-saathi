// Beat 5. Crews go out before the complaints (B13, lane S1; 12 s; stop: Forecast). Tonight's forecast tells the chief
// where trouble is likely, crews are placed there first, and what they fix comes back into the loop. The seals (beat 4's
// models) face the city; tonight's likeliest spots glow as violet halos sized by their chance; the chief's list forms
// from the brightest, his place's row amber with its chance before and after his report (it moves only if its rank
// did); crews leave the list's top rows for their spots while the phones there are still dark; the replay's time to fix
// lands; a pin closes with a tick and its token rides off toward the dial's first stop. Timeline: docs/loop/lanes/s1.md.
import type { ReactElement } from 'react'
import { AGENT_IDS, type ForecastResponse, type RiskSlot } from '../../../../../shared/types'
import { fixtureForecast } from '../../../../../shared/storyFixtures'
import { Chief, Citizen, CrewCart, CrewWorker, Pin, Seal } from '../cast'
import { Big } from '../engine/common'
import { C, FONT_DISPLAY, FONT_TEXT, arc, cam, lerp, ph, shown, smooth } from '../engine/kit'
import type { SceneArgs, SceneModule } from '../engine/types'
import type { Thread } from '../data'
import { CityMap, mapFit, type OnMap } from './map'

const DURATION = 12000
const FIGURE_AT = 9000
const FIT = mapFit({ x: 30, y: 80, w: 660, h: 400 })
const LIST = { x: 712, y: 214, w: 470, row: 56, gap: 10 }
const rowY = (i: number) => LIST.y + i * (LIST.row + LIST.gap)
const SEAL_Y = 590
const BAR = { x: 640, w: 400, y: 676 }
const TXT = { fontFamily: FONT_TEXT, fontWeight: 700, stroke: C.bg, strokeWidth: 7, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const }

/** The 17 seals in their three groups, as beat 4 leaves them: eight demand, eight time to fix, one doubt. */
const SEALS = [
  ...AGENT_IDS.map((agent, i) => ({ kind: 'demand' as const, agent, x: 60 + i * 34 })),
  ...AGENT_IDS.map((agent, i) => ({ kind: 'ttf' as const, agent, x: 360 + i * 34 })),
  { kind: 'doubt' as const, agent: undefined, x: 660 },
]

/** Where each of the three crews stops beside its spot: right, left, right (Rajwada and Sarafa are neighbours). */
const CREW_DX = [40, -64, 40]

interface Spot { slot: RiskSlot; at: OnMap; chance: number }

/** Tonight's top slots: the thread's when it carries them, the live forecast handed to the beat, else the fixture's. */
function spotsOf(a: SceneArgs): RiskSlot[] {
  const fromThread = (a.thread as Thread & { spots?: RiskSlot[] }).spots
  const fc = (a as SceneArgs & { forecast?: ForecastResponse }).forecast
  return fromThread ?? fc?.slots ?? fixtureForecast('loop').slots
}

const pct = (p: number) => `${Math.round(p * 100)}%`
const same = (a: string, b: string) => {
  const x = a.trim().toLowerCase(), y = b.trim().toLowerCase()
  return !!x && !!y && (x === y || x.includes(y) || y.includes(x))
}

function Crews(a: SceneArgs): ReactElement {
  const { t, view: v, say, fig, thread, uid } = a
  const spots: Spot[] = spotsOf(a)
    .map((slot) => ({ slot, at: FIT.at(slot.place_id) as OnMap, chance: slot.p_any }))
    .filter((s) => !!s.at)
    .slice(0, 5)

  // the list: his place's row amber; it moves only if his rank did
  const mine = spots.findIndex((s) => same(s.slot.place_name, thread.place) || same(s.slot.place_id, thread.place))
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
  const move = smooth(t, 3800, 600)

  const sealsIn = ph(t, 0, 500)
  const face = smooth(t, 300, 800)
  const wash = shown(t, 500, 600, 2600, 900)
  const chiefIn = ph(t, 2000, 500)
  const fcfs = Number.parseFloat(fig('REPLAY_DAY90_FCFS_TTF_H'))
  const chief = Number.parseFloat(fig('REPLAY_DAY90_CHIEF_TTF_H'))
  const bar1 = ph(t, 7000, 800)
  const bar2 = ph(t, 7400, 800)
  const top = spots[0]
  const close = ph(t, 9300, 800)
  const ride = smooth(t, 10200, 1200)
  const back: [number, number] = [v.x + 24, 450]

  return (
    <g transform={cam(t, v, DURATION, 600, 0.02)}>
      <defs>
        <radialGradient id={`${uid}-halo`}>
          <stop offset="0" stopColor={C.model} stopOpacity={0.75} />
          <stop offset="0.45" stopColor={C.model} stopOpacity={0.32} />
          <stop offset="1" stopColor={C.model} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${uid}-wash`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={C.model} stopOpacity={0.3} />
          <stop offset="1" stopColor={C.model} stopOpacity={0} />
        </linearGradient>
      </defs>
      <CityMap fit={FIT} uid={uid} lamp={() => 1} dim={1} glow={0.5} />
      {/* the seals face the city, and their light rises over it */}
      {wash > 0 && <path d={`M40 ${SEAL_Y} L700 ${SEAL_Y} L720 60 L20 60 Z`} fill={`url(#${uid}-wash)`} opacity={wash} />}
      <g opacity={sealsIn * (1 - 0.45 * ph(t, 2600, 800))}>
        {SEALS.map((s, i) => (
          <g key={i} transform={`translate(${s.x} ${SEAL_Y}) scale(1 ${lerp(1, 0.82, face).toFixed(3)}) translate(${-s.x} ${-SEAL_Y})`}>
            <Seal x={s.x} y={SEAL_Y - face * 6} s={0.48} kind={s.kind} agent={s.agent} k={1} />
          </g>
        ))}
      </g>
      {/* tonight's likeliest spots, brightest first, sized by their chance */}
      {spots.map((s, i) => {
        const p = ph(t, 1000 + i * 150, 700)
        return p > 0 ? <circle key={s.slot.key} cx={s.at.x} cy={s.at.y} r={(26 + 74 * s.chance) * p} fill={`url(#${uid}-halo)`} /> : null
      })}
      {/* the people at the top spots: their phones still dark */}
      {spots.slice(0, 3).map((s, i) => (
        <Citizen key={`c${i}`} x={s.at.x - 24} y={s.at.y + 4} s={0.5 * FIT.depthS(s.at.d)} look={((i + 1) % 4) as 0 | 1 | 2 | 3} phone={0} glow={0} />
      ))}
      {/* crews leave the list's top rows for their spots */}
      {spots.slice(0, 3).map((s, i) => {
        const go = 4800 + i * 150
        if (t < go) return null
        const fromRow: [number, number] = [LIST.x + 12, rowY(finalIdx[i]) + LIST.row / 2]
        const [x, y] = arc(t, go, 1300, fromRow, [s.at.x + CREW_DX[i], s.at.y + 2], 70)
        const o = ph(t, go, 200)
        return (
          <g key={`k${i}`} opacity={o}>
            <CrewCart x={x} y={y} s={0.42} />
            <CrewWorker x={x + 34} y={y + 2} s={0.4} walk={t < go + 1300 ? (t - go) / 1000 * 2.2 * Math.PI : undefined} broom />
          </g>
        )
      })}
      {top && t > 6100 && (
        <g opacity={ph(t, 6100, 300)}>
          <Pin x={top.at.x} y={top.at.y - 70} s={0.7} closed={close} />
        </g>
      )}
      {top && ride > 0 && ride < 1 && (() => {
        const [x, y] = arc(t, 10200, 1200, [top.at.x, top.at.y - 80], back, 60)
        return <circle cx={x} cy={y} r={12} fill={C.accent} stroke={C.bg} strokeWidth={3} opacity={1 - ph(t, 11100, 300)} />
      })()}
      {/* the chief and his list */}
      <g opacity={chiefIn}>
        <Chief x={LIST.x + 40} y={LIST.y - 64} s={0.62} busy={1} />
      </g>
      {spots.map((s, i) => {
        const go = 2600 + i * 150
        if (t < go) return null
        const land = smooth(t, go, 800)
        const y0 = rowY(fromIdx[i]), y1 = rowY(finalIdx[i])
        const ry = lerp(y0, y1, move)
        const [x, y] = land < 1 ? arc(t, go, 800, [s.at.x, s.at.y], [LIST.x, ry], 50) : [LIST.x, ry]
        const own = i === mine
        const sc = lerp(0.3, 1, land)
        const ch = own && thread.chance ? thread.chance : undefined
        return (
          <g key={s.slot.key} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})`} opacity={ph(t, go, 200)}>
            <rect x={0} y={0} width={LIST.w} height={LIST.row} rx={14} fill={own ? C.accentInk : C.surface} stroke={own ? C.accent : C.line} strokeWidth={own ? 3 : 2} />
            <text x={18} y={LIST.row / 2 + 11} fontSize={30} fill={own ? C.accent : C.fg} {...TXT}>{s.slot.place_name.length > 20 ? `${s.slot.place_name.slice(0, 19)}…` : s.slot.place_name}</text>
            {ch ? (
              <g>
                <text x={LIST.w - 104} y={LIST.row / 2 + 11} textAnchor="end" fontSize={30} fill={C.muted} {...TXT}>{pct(ch.before)}</text>
                <path d={`M${LIST.w - 96} ${LIST.row / 2} h14 m-6 -7 l7 7 l-7 7`} stroke={C.accent} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <text x={LIST.w - 14} y={LIST.row / 2 + 11} textAnchor="end" fontSize={30} fill={C.accent} {...TXT}>{pct(ch.after)}</text>
              </g>
            ) : (
              <text x={LIST.w - 14} y={LIST.row / 2 + 11} textAnchor="end" fontSize={30} fill={own ? C.accent : C.fg} {...TXT}>{pct(s.chance)}</text>
            )}
          </g>
        )
      })}
      <Big x={360} y={66} text={say('crews')} v={v} o={shown(t, 5800, 500)} />
      {/* the figure: time to fix, first come first served against placed by the chief */}
      {fcfs > 0 && chief > 0 && (
        <g>
          {[
            { label: say('fcfs'), v: fcfs, text: `${fig('REPLAY_DAY90_FCFS_TTF_H')} h`, p: bar1, color: C.rule, y: BAR.y },
            { label: say('chief'), v: chief, text: `${fig('REPLAY_DAY90_CHIEF_TTF_H')} h`, p: bar2, color: C.model, y: BAR.y + 98 },
          ].map((b, i) => {
            const w = (BAR.w * b.v) / Math.max(fcfs, chief)
            return (
              <g key={i} opacity={ph(t, 7000 + i * 400, 300)}>
                <text x={BAR.x} y={b.y - 14} fontSize={30} fill={C.fg} {...TXT}>{b.label}</text>
                <rect x={BAR.x} y={b.y} width={Math.max(0.1, w * b.p)} height={34} rx={8} fill={b.color} />
                <text x={BAR.x + w * b.p + 14} y={b.y + 30} fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={40} fill={i === 1 ? C.fg : C.muted} stroke={C.bg} strokeWidth={7} paintOrder="stroke" opacity={ph(t, 7500 + i * 400, 300)}>{b.text}</text>
              </g>
            )
          })}
          <text x={BAR.x} y={BAR.y + 98 + 80} fontSize={30} fill={C.fg} {...TXT} opacity={ph(t, 8300, 500)}>{say('nights')}</text>
        </g>
      )}
      <text x={40} y={880} fontSize={30} fill={C.fg} {...TXT} fontWeight={600} opacity={0.85 * ph(t, 7000, 600)}>{say('label')}</text>
    </g>
  )
}

const mod: SceneModule = {
  duration: DURATION,
  Scene: Crews,
  keys: [1900, 4400, 6600, FIGURE_AT, DURATION],
  figureAt: FIGURE_AT,
  // the seals, as a strip under the city; the closed pin's token leaves by the left edge toward the dial's first stop
  handIn: { x: 360, y: SEAL_Y, s: 0.48 },
  handOut: { x: 24, y: 450, s: 1 },
}
export default mod
