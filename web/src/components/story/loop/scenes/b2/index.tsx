// Beat 2: "Each report becomes signals" (B15 SIG, docs/briefs/B15-loop-round-3.md, press 2; docs/loop3/lanes/SIG.md).
// One step. The bins report's card at the top left; "Claude reads the words": three plain chips come out of it (where,
// when, what); then the 18 signals in five groups, left to right, each under its name and the reason it is there; the 7
// the report changed are bright and show before → after. A stranger should say: the report was read and turned into a
// list of plain facts about the place and the evening. No dot, bead or orb: words, numbers, cells and lines (C48).
import type { SceneArgs, SceneModule } from '../../engine/types'
import { C } from '../../engine/kit'
import { LAMP, TIME, alpha } from '../../art'
import { ReportCard, cardGeom } from '../../cast'
import { say as sayBeat, stepsOf } from '../../figs'
import { Cell, WEIGHT, Words, write } from '../../kit/plain'
import { CARD, CHIPS, LEGEND, SAMPLE_Y, SZ, T, groupAt, layout, mw } from './lay'
import { Chip, GroupView, Legend } from './parts'

const ids = stepsOf(2).map((s) => s.id)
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

/** "Claude reads the words": a soft amber band passes under the card's lines, once, then fades. */
function Sweep({ t }: { t: number }) {
  const total = LINES.reduce((s, l) => s + l.w, 0)
  let left = total * write(t, T.sweep[0], T.sweep[1])
  const o = 1 - write(t, T.chips + 900, 600)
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

function Scene({ t, view: v, say, fig, summit: sm, uid }: SceneArgs) {
  const rep = sm.reports[0]
  const groups = layout(sm)
  // the three chips: built from the summit and the figures, never typed
  const chips = [
    { label: say('where'), value: rep?.place ?? '' },
    { label: say('when'), value: [fig('SUMMIT_WEEKDAY'), fig('SUMMIT_DAY')].join(' ') + (fig('SUMMIT_GARBAGE_SLOT') ? `, ${fig('SUMMIT_GARBAGE_SLOT')}` : '') },
    { label: say('what'), value: rep ? `${rep.kind ?? ''}, to ${sayBeat(1, `agent_${rep.agents[0]}`)}` : '' },
  ].filter((c) => c.label && c.value)
  const labelW = Math.max(...chips.map((c) => mw(c.label, SZ.chip, true)))
  const chipW = CHIPS.pad * 2 + labelW + 16 + Math.max(...chips.map((c) => mw(c.value, SZ.chip)))
  const firstMoved = groups.find((g) => g.sigs.some((s) => s.changed))
  const legendAt = firstMoved ? groupAt(firstMoved.order, groups.length) + 600 + firstMoved.sigs.findIndex((s) => s.changed) * 130 : T.end
  // the figure's first line at 46 units if it fits the first column, else one step down
  const colW = groups[0]?.w ?? 650
  const end = say('end')
  const cut = end.indexOf('. ')
  const [endA, endB] = cut > 0 ? [end.slice(0, cut + 1), end.slice(cut + 2)] : [end, '']
  const cardIn = write(t, T.card, 400)
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-b2g`} x1="0" y1="0" x2="0" y2="1">
          {TIME.machine.sky.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
        </linearGradient>
        <radialGradient id={`${uid}-b2p`}>
          <stop offset="0" stopColor={LAMP.warm} stopOpacity={0.13} />
          <stop offset="1" stopColor={LAMP.warm} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* the room, quiet: a plain dark ground and the lamp's pool behind the card; nothing here stands for data */}
      <rect x={v.x} y={v.y} width={v.w} height={v.h} fill={`url(#${uid}-b2g)`} />
      <ellipse cx={CARD.x + 120} cy={CARD.y + 40} rx={720} ry={420} fill={`url(#${uid}-b2p)`} />

      {/* what Claude read: the header, then each chip slides out from under the card */}
      <Cell t={t} at={T.reads} dur={600} x={CHIPS.x} y={CHIPS.head} text={say('reads')} w={mw(say('reads'), SZ.chip, true)} size={SZ.chip} weight={WEIGHT.head} />
      {chips.map((c, i) => <Chip key={c.label} i={i} label={c.label} value={c.value} w={chipW} labelW={labelW} t={t} at={T.chips + i * T.chipGap} />)}
      <ReportCard id="garbage" x={CARD.x} y={CARD.y + 14 * (1 - cardIn)} s={CARD.s} o={cardIn} />
      <Sweep t={t} />
      <Words x={0} y={SAMPLE_Y} text={say('sample')} size={SZ.sig} tone="quiet" o={write(t, T.sample, 400)} />

      {/* the signals, group by group, left to right */}
      {groups.map((g) => <GroupView key={g.id} g={g} name={say(g.id)} why={say(`why_${g.id}`)} t={t} at={groupAt(g.order, groups.length)} />)}
      {firstMoved && <Legend x={LEGEND.x} y={LEGEND.y} text={say('legend')} t={t} at={legendAt} />}

      {/* the figure: 18 signals, the same 18 for every report */}
      <Cell t={t} at={T.end} dur={T.endDur} x={0} y={800} text={endA} w={mw(endA, SZ.end, true)} size={mw(endA, SZ.end, true) <= colW ? SZ.end : SZ.endLine} weight={WEIGHT.big} />
      <Cell t={t} at={T.end + 250} dur={T.endDur} x={0} y={852} text={endB} w={mw(endB, SZ.endLine)} size={SZ.endLine} fill={alpha(C.fg, 0.86)} />
    </g>
  )
}

const beat: SceneModule = {
  steps: [{ id: ids[0] ?? 'signals', end: T.stepEnd, keys: [2600, 6200, T.stepEnd], figureAt: T.figure }],
  Scene,
  handIn: { x: CARD.x, y: CARD.y, s: CARD.s },
  handOut: { x: CARD.x, y: CARD.y, s: CARD.s },
}
export default beat
