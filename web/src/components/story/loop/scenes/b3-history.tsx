// Beat 3 (B13, lane S2), "Six months of Indore, simulated", 15 s. Beat 2's tokens leave their buckets and line up into
// one row ("One row: a place, a time slot, a night"); the row rises to the head of the sheet, the beat's hero, and real
// rows stack under it, the five buckets as column groups and "Reports that night" last; over it the calendar from 3 Jun
// to 29 Nov, the monsoon a hatched band, the festivals marks; to its right the counts climb: 180 days, 56 places, 20,155
// reports. Three rule cards (pairs of the cast's pictures) are held large, turn face down and slide under the sheet as
// the stage comes back; a cover slides over the last 28 nights.
import type { ReactElement } from 'react'
import { SignalToken } from '../cast'
import { cam } from '../engine/common'
import { C, FONT_DISPLAY, FONT_TEXT, lerp, lin, ph, shown, smooth } from '../engine/kit'
import type { SceneArgs, SceneModule } from '../engine/types'
import { say as sayAt } from '../figs'
import { BUCKETS, BucketIcon, MIN_U, ModelGlow, NAME_U, TOKEN_S, Tray, TrayLip, grouped, safe, signalsOf, slotOf, splitCount, trayLines } from './b2-parts'
import { BIG, CAL, CAL_U, CARD, Calendar, H, LAST_X, Rows, RuleCard, SHEET, cellX, monsoonMid, tailX } from './b3-parts'

const DURATION = 15000
/** The big row the tokens line up into first, across the stage. */
const ROW = { y: 470, pitch: 56, gap: 12, s: 0.68, lastGap: 16, lastW: 66 }
const ROW_W = 18 * ROW.pitch + 4 * ROW.gap + ROW.lastGap + ROW.lastW
const ROW_X0 = 600 - ROW_W / 2
const bigX = (i: number, b: number) => ROW_X0 + i * ROW.pitch + b * ROW.gap + ROW.pitch / 2
const HEAD_S = 0.36
const COUNTS_X = 1000
/** The rule cards: held large at least 600 ms after the 9.2 s key before they turn. */
const FLIP_AT = 9900
const COVER_AT = 12200
/** The face-down cards sink under the sheet's rows once the veil has lifted. */
const SINK_AT = 11750
/** The camera's push at the end, about its fixed point (600, 720): the hand-off anchors are drawn through it. */
const PUSH = 1.03
const SHEET_CX = (SHEET.x0 + SHEET.x1) / 2
const SHEET_CY = (SHEET.top + SHEET.bottom) / 2
/** Beat 4's sheet (`b4-trees.tsx` on loop): its frame is 432 units wide at s 1, and its handIn (250, 510) sits 14 units
 * under the frame's centre. */
const B4 = { w: 432, dy: 14 }
const HAND_S = (PUSH * (SHEET.x1 - SHEET.x0)) / B4.w

function HistoryScene(a: SceneArgs): ReactElement {
  const { t, view: v, say, thread, uid } = a
  const sigs = signalsOf(thread)

  // the buckets fade; their tokens line up into one row, then the row rises to the head of the sheet
  const trays = 1 - ph(t, 0, 600)
  const up = smooth(t, 3000, 800)
  const frameO = ph(t, 1500, 500)
  const fx0 = lerp(ROW_X0 - 12, SHEET.x0 + 4, up)
  const fx1 = lerp(ROW_X0 + ROW_W + 12, SHEET.x1 - 4, up)
  const fy = lerp(ROW.y, SHEET.row0, up)
  const fh = lerp(70, 34, up)
  const lastX = lerp(ROW_X0 + ROW_W - ROW.lastW, LAST_X, up)
  const lastW = lerp(ROW.lastW, SHEET.lastW - 8, up)

  // the sheet, its rows, its heads; the calendar; the counts
  const sheetO = ph(t, 3200, 500)
  const rowsN = Math.max(1, H.rows.length)
  const pitch = Math.min(19, (SHEET.rowsEnd - SHEET.rows) / rowsN)
  const calWipe = lin(t, 4800, 1000)
  const counts = [
    { key: 'days', fallback: 'MODEL_HISTORY_DAYS', unit: 'days', at: 4800 },
    { key: 'places', fallback: 'MODEL_PLACES_N', unit: 'places', at: 5600 },
    { key: 'reports', fallback: 'MODEL_REPORTS_N', unit: 'reports', at: 6100 },
  ].map((c) => {
    const label = safe(() => say(c.key))
    const sp = splitCount(label)
    const n = Number.isFinite(sp.n) ? sp.n : Number(safe(() => a.fig(c.fallback)).replace(/,/g, ''))
    return { ...c, n, unit: sp.unit || c.unit, label }
  })

  // the rule cards: shown large over a veiled stage and named; held; face down; gathered over the sheet's rows (sideways
  // first, so the third clears the counts while the stage is still veiled), then sunk under the rows, where they fade out:
  // the rules are hidden inside the sheet
  const cards = [0, 1, 2].map((k) => {
    const rise = ph(t, 7700 + k * 140, 600)
    const flip = lin(t, FLIP_AT + k * 150, 500)
    const go = smooth(t, FLIP_AT + 550 + k * 120, 750)
    const gy = smooth(t, FLIP_AT + 750 + k * 120, 750)
    const sink = ph(t, SINK_AT + k * 120, 500)
    const gone = ph(t, SINK_AT + 600 + k * 120, 600)
    return {
      k, rise, sink, gone, sx: Math.abs(Math.cos(Math.PI * flip)), face: flip < 0.5,
      x: lerp(BIG.xs[k], CARD.xs[k], go), y: lerp(BIG.y + (1 - rise) * 40, CARD.y, gy) + sink * 14, s: lerp(BIG.s, CARD.s, go),
    }
  })
  const veil = shown(t, 7500, 500, FLIP_AT + 1300, 700) * 0.78
  const testDays = Number(safe(() => a.fig('MODEL_TEST_DAYS'))) || 0
  const cover = smooth(t, COVER_AT, 800)
  const cx0 = tailX(testDays)
  const mid = monsoonMid()

  const label = safe(() => say('label'))
  const [l1, ...rest] = label.split('. ')
  const l2 = rest.join('. ')
  const l2a = l2.includes(', ') ? l2.slice(0, l2.indexOf(', ') + 1) : l2
  const l2b = l2.includes(', ') ? l2.slice(l2.indexOf(', ') + 2) : ''
  const labelLines = label ? [l1 + (rest.length ? '.' : ''), l2a, l2b].filter(Boolean) : []
  const testLines = trayLines(safe(() => say('test')), 14)

  const tokenAt = (i: number, b: number, j: number): [number, number, number] => {
    const [sx, sy] = slotOf(sigs[i])
    const go = smooth(t, 300 + b * 180 + j * 60, 1000)
    const x1 = lerp(bigX(i, b), cellX(i, b) + SHEET.cell / 2, up)
    const y1 = lerp(ROW.y, SHEET.row0, up)
    const s1 = lerp(ROW.s, HEAD_S, up)
    const lift = Math.sin(go * Math.PI) * 60
    return [lerp(sx, x1, go), lerp(sy, y1, go) - lift, lerp(TOKEN_S, s1, go)]
  }

  return (
    <g transform={cam(t, v, DURATION, 600, PUSH - 1)}>
      {/* beat 2's buckets, fading as their tokens leave */}
      {trays > 0 && BUCKETS.map((id, b) => <Tray key={id} b={b} o={trays} names={trayLines(safe(() => sayAt(2, id)))} ns={NAME_U} />)}
      {trays > 0 && BUCKETS.map((id, b) => <ModelGlow key={id} b={b} o={trays} />)}

      {/* the sheet */}
      {sheetO > 0 && (
        <g opacity={sheetO}>
          <rect x={SHEET.x0} y={SHEET.top} width={SHEET.x1 - SHEET.x0} height={SHEET.bottom - SHEET.top} rx={16} fill={C.surface} />
          {/* the rule cards, sunk: under the rows, fading into the sheet */}
          {cards.map((c) => (c.sink > 0 && c.gone < 1 ? <g key={c.k} opacity={1 - c.gone}><RuleCard k={c.k} x={c.x} y={c.y} sx={1} face={false} s={c.s} uid={uid} /></g> : null))}
          {BUCKETS.map((id, b) => {
            const first = sigs.findIndex((s) => s.b === b)
            const n = sigs.filter((s) => s.b === b).length
            const gx = cellX(first, b) + (n * SHEET.cell) / 2
            return <BucketIcon key={id} id={id} x={gx} y={SHEET.icons} s={0.74} o={ph(t, 3600 + b * 100, 400)} />
          })}
          <text x={LAST_X + SHEET.lastW / 2 - 4} y={SHEET.icons - 12} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={800} fontSize={MIN_U + 2} fill={C.fg} opacity={ph(t, 4000, 400)}>
            {trayLines(safe(() => say('col'))).map((l, i) => <tspan key={i} x={LAST_X + SHEET.lastW / 2 - 4} dy={i ? MIN_U + 4 : 0}>{l}</tspan>)}
          </text>
          <Rows at={(i) => ph(t, 3500 + i * 60, 450)} pitch={pitch} />
          {[0, 1, 2].map((k) => (
            <rect key={k} x={SHEET.x0 + 4} y={SHEET.rows + rowsN * pitch + k * pitch} width={SHEET.x1 - SHEET.x0 - 8} height={pitch - 4} rx={4} fill={C.map.building} opacity={ph(t, 5000, 500) * (0.6 - k * 0.18)} />
          ))}
        </g>
      )}

      {/* the row: a panel behind the tokens, the last cell still empty */}
      {frameO > 0 && (
        <g opacity={frameO}>
          <rect x={fx0} y={fy - fh / 2} width={fx1 - fx0} height={fh} rx={lerp(16, 6, up)} fill={C.map.minor} />
          <rect x={lastX} y={fy - fh / 2 + 6} width={lastW} height={fh - 12} rx={lerp(9, 3, up)} fill={C.bezel} />
        </g>
      )}
      {sigs.map((s, i) => {
        const [x, y, sc] = tokenAt(i, s.b, s.j)
        return <SignalToken key={s.key} x={x} y={y} s={sc} bucket={s.bucket} changed={s.moved ? 1 : 0} />
      })}
      {trays > 0 && BUCKETS.map((id, b) => <TrayLip key={id} b={b} o={trays} />)}
      <text x={600} y={ROW.y - 74} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={48} fill={C.fg} opacity={shown(t, 1900, 400, 3000, 300)}>{safe(() => say('row'))}</text>

      {/* the calendar, with the monsoon and the festivals, and the cover over the test's nights */}
      {calWipe > 0 && (
        <g>
          <clipPath id={`${uid}-wipe`}><rect x={CAL.x0 - 20} y={0} width={(CAL.x1 - CAL.x0 + 40) * calWipe} height={SHEET.top - 4} /></clipPath>
          <g clipPath={`url(#${uid}-wipe)`}>
            <Calendar uid={uid} festO={(k) => ph(t, 5500 + k * 150, 350)} from={safe(() => say('from'))} to={safe(() => say('to'))} />
            {mid !== null && <text x={mid} y={CAL.y - 14} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={800} fontSize={CAL_U} fill={C.fg} opacity={ph(t, 5300, 400)}>{safe(() => say('monsoon'))}</text>}
          </g>
        </g>
      )}
      {testDays > 0 && cover > 0 && (
        <g opacity={ph(t, COVER_AT, 300)} transform={`translate(${((1 - cover) * 220).toFixed(1)} 0)`}>
          <rect x={cx0 - 2} y={CAL.y - 10} width={CAL.x1 - cx0 + 8} height={CAL.h + 20} rx={10} fill={C.bezel} />
          <g transform={`translate(${(cx0 + CAL.x1) / 2} ${CAL.y + CAL.h / 2}) scale(1.3)`}>
            <rect x={-11} y={-4} width={22} height={17} rx={3} fill={C.fg} />
            <path d="M-7 -4 v-5 a7 7 0 0 1 14 0 v5" fill="none" stroke={C.fg} strokeWidth={3.5} />
          </g>
        </g>
      )}
      <text x={CAL.x1 + 28} y={CAL.y + 14} fontFamily={FONT_TEXT} fontWeight={800} fontSize={CAL_U} fill={C.fg} opacity={ph(t, COVER_AT + 500, 400)}>
        {testLines.map((l, i) => <tspan key={i} x={CAL.x1 + 28} dy={i ? CAL_U + 4 : 0}>{l}</tspan>)}
      </text>

      {/* the counts climb, one after another, and settle */}
      {counts.map((c, i) => {
        const o = ph(t, c.at, 300)
        if (o <= 0 || !Number.isFinite(c.n) || c.n <= 0) return null
        const k = lin(t, c.at, 1000)
        const y = 334 + i * 166
        const num = k >= 1 && c.label ? splitCount(c.label).n : Math.round(c.n * k)
        return (
          <g key={c.key} opacity={o}>
            <text x={COUNTS_X} y={y} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={92} fill={C.fg}>{grouped(num)}</text>
            <text x={COUNTS_X} y={y + 50} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={800} fontSize={42} fill={C.fg} opacity={0.88}>{c.unit}</text>
          </g>
        )
      })}
      {labelLines.length > 0 && (
        <text x={COUNTS_X} y={772} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={800} fontSize={MIN_U} fill={C.accent2} opacity={ph(t, 1200, 500)}>
          {labelLines.map((l, i) => <tspan key={i} x={COUNTS_X} dy={i ? MIN_U + 5 : 0}>{l}</tspan>)}
        </text>
      )}

      {/* the rule cards: large over a veil, named; held; face down; down past the sheet's foot */}
      {veil > 0 && <rect x={v.x - 50} y={v.y - 50} width={v.w + 100} height={v.h + 100} fill={C.bg} opacity={veil} />}
      {cards.map((c) => (c.rise > 0 && c.sink < 1 ? <g key={c.k} opacity={c.rise * (1 - c.sink)}><RuleCard k={c.k} x={c.x} y={c.y} sx={c.sx} face={c.face} s={c.s} uid={uid} /></g> : null))}
      <text x={600} y={BIG.y - (CARD.h * BIG.s) / 2 - 40} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={52} fill={C.fg} opacity={shown(t, 8200, 400, FLIP_AT, 400)}>{safe(() => say('rules'))}</text>
    </g>
  )
}

const mod: SceneModule = {
  duration: DURATION,
  Scene: HistoryScene,
  keys: [2400, 7300, 9200, 13400, DURATION],
  figureAt: 7100,
  // beat 2 hands its buckets over at the camera's fixed point, pushed 3 %; this beat starts unpushed
  handIn: { x: 600, y: 720, s: 1 },
  // the poster's sheet shrinks onto the sheet beat 4 pours from: its centre as the pushed camera draws it, at its width
  // over beat 4's sheet frame, and moved by as much as beat 4's handIn sits under its frame's centre
  handOut: { x: 600 + (SHEET_CX - 600) * PUSH, y: 720 + (SHEET_CY - 720) * PUSH + B4.dy * HAND_S, s: HAND_S },
}
export default mod
