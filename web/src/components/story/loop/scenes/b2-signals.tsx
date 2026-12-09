// Beat 2 (B13, lane S2), "Each report becomes signals", 12 s. His chip is the hero, about a third of the stage: his
// words large, his place and time slot over it, its amber tag; "Claude reads it" beside it. Five big buckets rise across
// the bottom, told apart by icon and place. The signals peel off the chip and drop into their buckets one after another
// (6, 3, 3, 3, 3) while the count beside the chip climbs and settles on "18 signals". The tokens the forecast's update
// names turn amber, at most three with their before and after (where "Claude reads it" stood). Poster: the chip, the
// count, the five buckets with their tokens, which beat 3 takes up exactly as they are.
import type { ReactElement } from 'react'
import { SignalToken, wrap } from '../cast'
import { cam } from '../engine/common'
import { C, FONT_DISPLAY, FONT_TEXT, arc, lerp, lin, ph, smooth } from '../engine/kit'
import type { Thread } from '../data'
import type { SceneArgs, SceneModule } from '../engine/types'
import { say as sayAt } from '../figs'
import { FEAT_COLUMN } from '../words'
import { BUCKETS, Clock, HeroChip, MIN_U, ModelGlow, NAME_U, Pin, TOKEN_S, Tray, TrayLip, heroSize, hoursOf, safe, signalsOf, slotOf, splitCount, trayLines, valueOf } from './b2-parts'

const DURATION = 12000
const CHIP = { x: 600, y: 278, s: 1 }
/** The chip arrives from beat 1 a little smaller and lower, and settles. */
const IN = { x: 600, y: 292, s: 0.9 }
/** The side columns: "Claude reads it" (or the before and after) on the left, the count on the right. */
const LEFT_X = 160
const COUNT_X = 1040
const FLY = 700
const TOKENS_AT = 4300
const AMBER_AT = 8600
/** The models' violet rises in the filled buckets, one after another, left to right. */
const TO_MODELS = 9900
/** Dev only (`?beat=2&s2moved`): three tokens with a before and after, to look at the amber moment. Never in production. */
const DEV_MOVED = import.meta.env.DEV && typeof location !== 'undefined' && location.search.includes('s2moved')
const devMoved = (th: Thread): Thread => ({ ...th, signals: [{ key: 'c1', bucket: 'recent', name: 'reports here last night', before: 1, after: 2 }, { key: 'c7', bucket: 'recent', name: 'last 7 days here', before: 6, after: 7 }, { key: 'backlog', bucket: 'now', name: 'open issues here', before: 2, after: 3 }] })

/** When each token leaves the chip: 110 ms apart inside a bucket, a 360 ms pause between buckets. */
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
  const sigs = signalsOf(DEV_MOVED ? devMoved(thread) : thread)
  const starts = startsOf(sigs.map((s) => s.b))
  const lastLand = starts[starts.length - 1] + FLY
  const { w: chipW, h: chipH } = heroSize(thread.words)

  // the chip: arrives, settles, is read
  const settle = smooth(t, 0, 900)
  const cx = lerp(IN.x, CHIP.x, settle)
  const cy = lerp(IN.y, CHIP.y, settle)
  const cs = lerp(IN.s, CHIP.s, settle)
  const placeO = ph(t, 500, 500)
  const sweep = lin(t, 1000, 1000)
  const sweepO = sweep > 0 && sweep < 1 ? Math.sin(sweep * Math.PI) : 0

  // the tokens the update moved: amber one after another; three at most with their numbers, where "Claude reads it" was
  const moved = sigs.filter((s) => s.moved)
  const shownN = moved.slice(0, 3)
  const readsO = ph(t, 900, 400) * (moved.length ? 1 - ph(t, AMBER_AT - 500, 400) : 1)

  // the count, beside the chip: climbs as each token lands, then settles on the label's number
  const landed = starts.filter((s) => t >= s + FLY).length
  const full = safe(() => say('signals'))
  const { n: fullN, unit } = splitCount(full)
  const u = unit || 'signals'
  const num = t >= lastLand && Number.isFinite(fullN) ? fullN : landed
  const countO = ph(t, starts[0] + FLY - 150, 300)

  // his place and time slot over the chip, one line
  const place = thread.place
  const slot = hoursOf(thread.slot)
  const PU = 44
  const w1 = place.length * PU * 0.5
  const w2 = slot.length * PU * 0.5
  const lineW = 44 + w1 + 44 + 44 + w2
  const lx = CHIP.x - lineW / 2
  const ly = CHIP.y - chipH / 2 - 26
  const sample = thread.sample ? safe(() => sayAt(0, 'sample')) : ''
  const reads = trayLines(safe(() => say('reads')))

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
        return <Tray key={id} b={b} o={r} rise={(1 - r) * 60} names={trayLines(safe(() => say(id)))} ns={NAME_U} />
      })}
      {/* at the end the models' violet rises in the filled buckets, left to right, toward beat 3's row */}
      {BUCKETS.map((id, b) => <ModelGlow key={id} b={b} o={ph(t, TO_MODELS + b * 180, 800)} />)}

      {/* the signals: off the chip, into their buckets */}
      {sigs.map((s, i) => {
        const st = starts[i]
        if (t < st) return null
        const from: [number, number] = [CHIP.x + ((i + 0.5) / sigs.length - 0.5) * (chipW - 120), CHIP.y + chipH / 2 - 40]
        const [x, y] = arc(t, st, FLY, from, slotOf(s), 40)
        const k = moved.indexOf(s)
        const amber = k >= 0 ? ph(t, AMBER_AT + k * 150, 400) : 0
        return <SignalToken key={s.key} x={x} y={y} s={lerp(0.6, TOKEN_S, ph(t, st, FLY))} bucket={s.bucket} changed={amber} />
      })}

      {/* his chip, read by a passing light */}
      <HeroChip x={cx} y={cy} s={cs} words={thread.words} tags={thread.agents} />
      {sweepO > 0 && <rect x={CHIP.x - chipW / 2 + 20 + sweep * (chipW - 200)} y={CHIP.y - chipH / 2} width={160} height={chipH} fill={`url(#${uid}-sweep)`} opacity={sweepO} />}
      {sample && <text x={CHIP.x} y={ly - 58} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={800} fontSize={MIN_U + 2} fill={C.accent2} opacity={placeO}>{sample}</text>}
      <g opacity={placeO}>
        <Pin x={lx + 18} y={ly - 14} s={1.35} />
        <text x={lx + 44} y={ly} fontFamily={FONT_TEXT} fontWeight={800} fontSize={PU} fill={C.fg}>{place}</text>
        <Clock x={lx + 44 + w1 + 44 + 18} y={ly - 14} s={1.35} />
        <text x={lx + 44 + w1 + 44 + 44} y={ly} fontFamily={FONT_TEXT} fontWeight={800} fontSize={PU} fill={C.fg}>{slot}</text>
      </g>
      {readsO > 0 && (
        <text x={LEFT_X} y={CHIP.y - 4} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={48} fill={C.fg} opacity={readsO}>
          {reads.map((l, i) => <tspan key={i} x={LEFT_X} dy={i ? 54 : 0}>{l}</tspan>)}
        </text>
      )}

      {/* the count, beside the chip */}
      {countO > 0 && (
        <g opacity={countO}>
          <text x={COUNT_X} y={CHIP.y + 20} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={128} fill={C.fg}>{num}</text>
          <text x={COUNT_X} y={CHIP.y + 76} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={800} fontSize={46} fill={C.fg}>{num === 1 ? u.replace(/s$/, '') : u}</text>
        </g>
      )}

      {BUCKETS.map((id, b) => {
        const r = ph(t, 2600 + b * 140, 700)
        return <TrayLip key={id} b={b} o={r} rise={(1 - r) * 60} />
      })}

      {/* before and after, for at most three, in the left column */}
      {shownN.map((s, k) => {
        const o = ph(t, AMBER_AT + 200 + k * 150, 500)
        if (o <= 0) return null
        const y = CHIP.y - chipH / 2 + 30 + k * 104
        const name = FEAT_COLUMN[s.key] ?? wrap(s.name, 13, 1)[0] ?? ''
        return (
          <g key={s.key} opacity={o}>
            {name && <text x={LEFT_X} y={y} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={700} fontSize={MIN_U} fill={C.fg}>{name}</text>}
            <text x={LEFT_X - 30} y={y + 52} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={48} fill={C.muted}>{valueOf(s.before ?? 0)}</text>
            <path d={`M${LEFT_X - 18} ${y + 36} H${LEFT_X + 16} M${LEFT_X + 6} ${y + 26} L${LEFT_X + 17} ${y + 36} L${LEFT_X + 6} ${y + 46}`} stroke={C.accent} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <text x={LEFT_X + 30} y={y + 52} textAnchor="start" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={54} fill={C.accent}>{valueOf(s.after ?? 0)}</text>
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
  // the camera's fixed point, at the 3 % push the beat ends on: beat 3 takes it up at 1, so the tokens meet exactly
  handOut: { x: 600, y: 720, s: 1.03 },
}
export default mod
