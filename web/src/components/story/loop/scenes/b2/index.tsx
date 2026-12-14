// Beat 2: "Each report becomes signals" (B18 TABLES; docs/briefs/B18-final-polish.md, R91, R99, C111). One screen, seven
// blocks, one press each. Block 1, the top row: the bins report's card, a sample photo of the bins, the centre's small plan
// with one pin at the food court. Block 2: where, when, what write in beside them (the reading sweep passes under the
// card). Blocks 3 to 7: one group each, in his order (Recent reports, Time, Weather, Calendar, Right now), each with its
// icon, its name, its question and its signals: names plain, values yellow, written once as they are tonight. "18
// signals for the models" lands with the last group. A picture of t (never of the block): a merged block, ← and a press
// mid-block all draw right.
import type { SceneArgs } from '../../engine/types'
import { LAMP, TIME } from '../../art'
import { ReportCard, cardGeom } from '../../cast'
import { round5 } from '../../data'
import { words } from '../../figs'
import { beatOfParts, screenIds, type Part } from '../../engine/parts'
import { PT, WEIGHT, Words, write } from '../../kit/plain'
import { SAMPLE_PHOTO_SRC } from '../../../../issue/photo'
import { CAP_Y, CARD, PHOTO, PLAN, SZ, TOP, layout, mw } from './lay'
import { GroupView, Read } from './parts'
import { Plan } from './plan'
import { BLOCKS2, END_AT, END_DUR, GROUP_AT, IN, T2 } from './cues'
import { C } from '../../engine/kit'

const GEOM = cardGeom('garbage')
/** The card's lines of words, in scene units: the reading sweep passes under them in order. */
const LINES = (() => {
  const by = new Map<number, { x0: number; x1: number; y: number }>()
  for (const w of GEOM.words) {
    const l = by.get(w.line)
    if (l) l.x1 = Math.max(l.x1, w.x + w.width)
    else by.set(w.line, { x0: w.x, x1: w.x + w.width, y: w.y })
  }
  return [...by.values()].map((l) => ({ x: CARD.x + l.x0 * CARD.s, w: (l.x1 - l.x0) * CARD.s, y: CARD.y + l.y * CARD.s }))
})()

/** "Claude reads it": a soft amber band passes under the card's lines, once, then fades as where, when, what land. */
function Sweep({ t }: { t: number }) {
  const total = LINES.reduce((s, l) => s + l.w, 0)
  let left = total * write(t, T2.sweep, T2.sweepDur)
  const o = 1 - write(t, T2.sweepOut, 300)
  if (left <= 0 || o <= 0) return null
  const size = 28 * CARD.s
  return (
    <g opacity={o} style={{ mixBlendMode: 'multiply' }}>
      {LINES.map((l, i) => {
        const w = Math.min(l.w, left)
        left -= w
        return w > 0 ? <rect key={i} x={l.x - 4} y={l.y - size * 0.82} width={w + 8} height={size * 1.08} rx={6} fill={LAMP.amber} opacity={0.42} /> : null
      })}
    </g>
  )
}

/** The bins photo (C111): the left 55% of the picture, bottom-aligned in a rounded frame; an SVG image, never foreignObject. */
function Photo({ k, uid }: { k: number; uid: string }) {
  if (k <= 0) return null
  const { x, y, w, h, src } = PHOTO
  const s = w / (src.w * src.keep)
  const ih = src.h * s
  return (
    <g opacity={k}>
      <defs><clipPath id={`${uid}-photo`}><rect x={x} y={y} width={w} height={h} rx={16} /></clipPath></defs>
      <image href={SAMPLE_PHOTO_SRC} x={x} y={y + h - ih} width={src.w * s} height={ih} preserveAspectRatio="none" clipPath={`url(#${uid}-photo)`} />
      <rect x={x} y={y} width={w} height={h} rx={16} fill="none" stroke="rgba(255,243,230,0.34)" strokeWidth={2} />
    </g>
  )
}

/** The key's line: in the Recent reports column, under its last signal. */
const KEY_Y = (gs: ReturnType<typeof layout>) => { const g = gs.find((x) => x.id === 'recent'); const last = g?.sigs[g.sigs.length - 1]; return (last ? last.y + last.vLine * 36 : 660) + 72 }

const PN = (words as unknown as { place_names?: Record<string, string> }).place_names ?? {}

function Scene({ t, view: v, say: sayRaw, summit: sm, uid }: SceneArgs) {
  // a word not yet in loop.json is '' and draws nothing (say throws in dev)
  const say = (k: string) => { try { return sayRaw(k) } catch { return '' } }
  const groups = layout(sm)
  const rec = round5.recap.signals
  const reads = [
    { label: say('where'), value: rec.where },
    { label: say('when'), value: rec.when },
    { label: say('what'), value: rec.what },
  ]
  // the labels' column: the widest label and a clear gap
  const labelW = Math.max(...reads.map((r) => mw(r.label, SZ.label, true))) + 22
  const ours = round5.rows.find((r) => r.ours)
  const centre = PN.centre || ours?.place || ''
  const part = PN.part_food_court || ours?.part || ''
  const cardK = write(t, T2.card, T2.cardDur)
  const photoK = write(t, T2.photo, T2.inDur)
  const planK = write(t, T2.plan, T2.inDur)
  const pinK = write(t, T2.pin, T2.pinDur)
  const endA = say('end_label')
  const clock = sm.reports[0]?.at ?? ''
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-b2g`} x1="0" y1="0" x2="0" y2="1">
          {TIME.machine.sky.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
        </linearGradient>
        <radialGradient id={`${uid}-b2p`}>
          <stop offset="0" stopColor={LAMP.warm} stopOpacity={0.12} />
          <stop offset="1" stopColor={LAMP.warm} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={v.x} y={v.y} width={v.w} height={v.h} fill={`url(#${uid}-b2g)`} />
      <ellipse cx={560} cy={TOP.y + TOP.h / 2} rx={820} ry={300} fill={`url(#${uid}-b2p)`} />

      {/* block 1: the report, its picture and its place */}
      <g data-pace="off"><ReportCard id="garbage" x={CARD.x} y={CARD.y + 14 * (1 - cardK)} s={CARD.s} o={cardK} /></g>
      <Words x={0} y={CAP_Y} text={say('sample')} size={SZ.cap} tone="quiet" o={cardK} />
      <Photo k={photoK} uid={uid} />
      <Words x={PHOTO.x} y={CAP_Y} text={say('photo')} size={SZ.cap} tone="quiet" o={photoK} />
      <Plan x={PLAN.x} y={PLAN.y} w={PLAN.w} h={PLAN.h} k={planK} pin={pinK} uid={uid} label={part} />
      <Words x={PLAN.x} y={CAP_Y} text={centre} size={SZ.cap} tone="plain" o={planK} />

      {/* block 2: Claude reads it: where, when, what */}
      <Sweep t={t} />
      {reads.map((r, i) => r.label && r.value ? <Read key={r.label} i={i} label={r.label} value={r.value} t={t} at={T2.read[i]} dur={T2.readDur} labelW={labelW} /> : null)}

      {/* blocks 3 to 7: the five groups, one a press, in his order */}
      {groups.map((g) => <GroupView key={g.id} g={g} name={say(g.id)} why={say(`why_${g.id}`)} t={t} at={GROUP_AT[g.id]} clock={clock} />)}

      {/* the key to the yellow (the reads, 23:43: why are the values yellow?), with the first values; FIGS's words, nothing
          drawn until loop.json has them */}
      {(() => {
        const key = say('yellow_key') || say('values_key')
        const k = write(t, GROUP_AT.recent + IN.sig, IN.sigDur)
        if (!key || k <= 0) return null
        const c = key.indexOf(':')
        const head = c > 0 ? key.slice(0, c + 1) : ''
        const rest = c > 0 ? key.slice(c + 1).trim() : key
        const y = KEY_Y(groups)
        return (
          <g>
            {head && <Words x={0} y={y} text={head} size={SZ.sig} weight={WEIGHT.head} fill={C.accent} o={k} />}
            <Words x={head ? mw(`${head} `, SZ.sig, true) : 0} y={y} text={rest} size={SZ.sig} tone="plain" o={k} />
          </g>
        )
      })()}

      {/* the figure, with the last group */}
      {endA && <Words x={0} y={810} text={endA} size={mw(endA, SZ.end, true) <= (groups[0]?.w ?? 640) ? SZ.end : PT.head} weight={WEIGHT.big} o={write(t, END_AT, END_DUR)} />}
    </g>
  )
}

const ids = screenIds(2, 'signals')
export const part: Part = {
  id: ids[0] ?? BLOCKS2[0].id,
  len: BLOCKS2[BLOCKS2.length - 1].end,
  blocks: BLOCKS2.map((b, i) => ({ ...b, id: ids[i] ?? b.id })),
  Scene,
}

export default beatOfParts([part], { handIn: { x: CARD.x, y: CARD.y, s: CARD.s }, handOut: { x: CARD.x, y: CARD.y, s: CARD.s } })
