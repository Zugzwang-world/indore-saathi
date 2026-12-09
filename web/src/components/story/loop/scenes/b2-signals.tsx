// Beat 2 (B13, lane S2), "Each report becomes signals", 12 s. His chip, large: his words, his place and time slot, its
// amber tag; "Claude reads it". Five buckets rise, told apart by icon and place. The signals peel off the chip and drop
// into their buckets one after another (6, 3, 3, 3, 3) while a count climbs and settles on "18 signals". The tokens the
// forecast's update names turn amber, at most three with their before and after. Poster: the chip, the buckets, the count.
import type { ReactElement } from 'react'
import { ReportChip, SignalToken } from '../cast'
import { wrap } from '../cast/draw'
import { cam, nameSize } from '../engine/common'
import { C, FONT_DISPLAY, FONT_TEXT, arc, lerp, lin, ph, smooth } from '../engine/kit'
import type { Thread } from '../data'
import type { SceneArgs, SceneModule } from '../engine/types'
import { say as sayAt } from '../figs'
import { BUCKETS, Clock, Pin, TOKEN_S, Tray, TrayLip, hoursOf, safe, signalsOf, slotOf, splitCount, trayLines, valueOf } from './b2-parts'

const DURATION = 12000
const CHIP = { x: 600, y: 200, s: 1.25 }
/** The chip arrives from beat 1 a little smaller and lower, and settles. */
const IN = { x: 600, y: 214, s: 1.05 }
const FLY = 700
const TOKENS_AT = 4300
const AMBER_AT = 8600
/** Dev only (`?beat=2&s2moved`): three tokens with a before and after, to look at the amber moment. Never in production. */
const DEV_MOVED = import.meta.env.DEV && typeof location !== 'undefined' && location.search.includes('s2moved')
const devMoved = (th: Thread): Thread => ({ ...th, signals: [{ key: 'c1', bucket: 'recent', name: 'reports here last night', before: 1, after: 2 }, { key: 'c7', bucket: 'recent', name: 'last 7 days here', before: 6, after: 7 }, { key: 'backlog', bucket: 'now', name: 'open issues here', before: 2, after: 3 }] })

/** When each token leaves the chip: 110 ms apart inside a bucket, a 250 ms pause between buckets. */
function startsOf(bs: number[]): number[] {
  const out: number[] = []
  let at = TOKENS_AT
  bs.forEach((b, i) => {
    if (i > 0) at += b !== bs[i - 1] ? 360 : 110
    out.push(at)
  })
  return out
}

function SignalsScene(a: SceneArgs): ReactElement {
  const { t, view: v, say, thread, uid } = a
  const ns = nameSize(v)
  const sigs = signalsOf(DEV_MOVED ? devMoved(thread) : thread)
  const starts = startsOf(sigs.map((s) => s.b))
  const lastLand = starts[starts.length - 1] + FLY

  // the chip: arrives, settles, is read
  const settle = smooth(t, 0, 900)
  const cx = lerp(IN.x, CHIP.x, settle)
  const cy = lerp(IN.y, CHIP.y, settle)
  const cs = lerp(IN.s, CHIP.s, settle)
  const placeO = ph(t, 500, 500)
  const readsO = ph(t, 900, 400)
  const sweep = lin(t, 1000, 1000)
  const sweepO = sweep > 0 && sweep < 1 ? Math.sin(sweep * Math.PI) : 0

  // the count: steps up as each token lands, then settles on the label
  const landed = starts.filter((s) => t >= s + FLY).length
  const full = safe(() => say('signals'))
  const { unit } = splitCount(full)
  const countText = t >= lastLand && full ? full : `${landed} ${unit || 'signals'}`
  const countO = ph(t, 4100, 300)

  // the tokens the update moved: amber one after another; three at most with their numbers
  const moved = sigs.filter((s) => s.moved)
  const shownN = moved.slice(0, 3)
  // each callout over its own token, spread so none overlaps (330 apart), inside the stage
  const cxs = shownN.map((s) => slotOf(s)[0])
  for (let i = 1; i < cxs.length; i++) cxs[i] = Math.max(cxs[i], cxs[i - 1] + 330)
  const over = Math.max(0, cxs[cxs.length - 1] ?? 0) - 1020
  for (let i = 0; i < cxs.length; i++) cxs[i] -= over
  for (let i = 0; i < cxs.length; i++) cxs[i] = Math.max(cxs[i], 180 + i * 330)

  const place = thread.place
  const slot = hoursOf(thread.slot)
  const w1 = place.length * ns * 0.52
  const w2 = slot.length * ns * 0.5
  const lineW = 34 + w1 + 44 + 34 + w2
  const lx = CHIP.x - lineW / 2
  const chipH = (wrap(thread.words).length * 34 + 34) * CHIP.s
  const ly = CHIP.y + chipH / 2 + 50

  const sample = thread.sample ? safe(() => sayAt(0, 'sample')) : ''

  return (
    <g transform={cam(t, v, DURATION, 600, 0.03)}>
      <defs>
        <linearGradient id={`${uid}-sweep`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={C.accent} stopOpacity={0} />
          <stop offset="0.5" stopColor={C.fg} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.accent} stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* the five buckets rise, one after another */}
      {BUCKETS.map((id, b) => {
        const r = ph(t, 2600 + b * 140, 700)
        return <Tray key={id} b={b} o={r} rise={(1 - r) * 60} names={trayLines(safe(() => say(id)))} ns={ns * 0.9} />
      })}

      {/* his chip */}
      <ReportChip x={cx} y={cy} s={cs} own words={thread.words} tags={thread.agents} />
      {sweepO > 0 && <rect x={CHIP.x - 300 + sweep * 600 - 80} y={CHIP.y - chipH / 2} width={160} height={chipH} fill={`url(#${uid}-sweep)`} opacity={sweepO} />}
      {sample && <text x={CHIP.x} y={CHIP.y - chipH / 2 - 22} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={700} fontSize={ns * 0.9} fill={C.accent2} opacity={placeO}>{sample}</text>}
      <g opacity={placeO}>
        <Pin x={lx + 14} y={ly - 10} />
        <text x={lx + 34} y={ly} fontFamily={FONT_TEXT} fontWeight={700} fontSize={ns} fill={C.fg}>{place}</text>
        <Clock x={lx + 34 + w1 + 44 + 14} y={ly - 10} />
        <text x={lx + 34 + w1 + 44 + 34} y={ly} fontFamily={FONT_TEXT} fontWeight={700} fontSize={ns} fill={C.fg}>{slot}</text>
      </g>
      <text x={150} y={CHIP.y + 10} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={700} fontSize={ns} fill={C.fg} opacity={readsO}>{safe(() => say('reads'))}</text>

      {/* the count, beside the chip */}
      {countO > 0 && (
        <text x={1050} y={CHIP.y + 16} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={ns * 1.3} fill={C.fg} opacity={countO}>{countText}</text>
      )}

      {/* the signals: off the chip, into their buckets */}
      {sigs.map((s, i) => {
        const st = starts[i]
        if (t < st) return null
        const from: [number, number] = [CHIP.x + ((i + 0.5) / sigs.length - 0.5) * 440, CHIP.y + 34]
        const to = slotOf(s)
        const [x, y] = arc(t, st, FLY, from, to, 70)
        const k = moved.indexOf(s)
        const amber = k >= 0 ? ph(t, AMBER_AT + k * 150, 400) : 0
        return <SignalToken key={s.key} x={x} y={y} s={lerp(0.55, TOKEN_S, ph(t, st, FLY))} bucket={s.bucket} changed={amber} />
      })}

      {BUCKETS.map((id, b) => {
        const r = ph(t, 2600 + b * 140, 700)
        return <TrayLip key={id} b={b} o={r} rise={(1 - r) * 60} />
      })}

      {/* before and after, for at most three */}
      {shownN.map((s, k) => {
        const o = ph(t, AMBER_AT + 200 + k * 150, 500)
        if (o <= 0) return null
        const x = cxs[k]
        const [tx, ty] = slotOf(s)
        const lead = ph(t, AMBER_AT + 200 + k * 150, 700)
        return (
          <g key={s.key} opacity={o}>
            <path d={`M${x} 462 L${tx} ${ty - 24}`} stroke={C.accent} strokeWidth={2.5} strokeOpacity={0.7} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lead} />
            {s.name && <text x={x} y={392} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={700} fontSize={ns * 0.9} fill={C.fg}>{s.name}</text>}
            <text x={x - 26} y={444} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={ns * 1.1} fill={C.muted}>{valueOf(s.before ?? 0)}</text>
            <path d={`M${x - 16} 432 H${x + 14} M${x + 5} 423 L${x + 15} 432 L${x + 5} 441`} stroke={C.accent} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <text x={x + 26} y={444} textAnchor="start" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={ns * 1.25} fill={C.accent}>{valueOf(s.after ?? 0)}</text>
          </g>
        )
      })}
    </g>
  )
}

const mod: SceneModule = {
  duration: DURATION,
  Scene: SignalsScene,
  keys: [2000, 3900, 8000, 9800, DURATION],
  figureAt: 8000,
  handIn: { x: IN.x, y: IN.y, s: IN.s },
  handOut: { x: 600, y: 650, s: 1 },
}
export default mod
