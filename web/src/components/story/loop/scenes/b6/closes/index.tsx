// "The loop closes" (B18 CLOSE; R98 [F]; docs/briefs/B18-final-polish.md, "The loop closes"). The conclusion of the loop,
// simple and crisp: one ring in the centre, its five stations evenly round it (Report at the top, then clockwise), and
// outside each station a recap card of one size with the station's name as its heading. One block a station: the light
// comes along the ring, the station lights and its card lands. The last block: a light runs one lap and home, and "The
// loop, closed." lands in the middle, the only thing ever there. No street behind, no cast in the middle, nothing flying
// into or out of the loop. Every time from ./cues.ts; every word from loop.json through say(); every figure a string from
// round5 (loop/data.ts). A picture of `t` only: nothing moves between presses.
//
// The ring is drawn here, flat and centred. The floating Ring (the thumbnail by the title) hides on this screen through
// its `quiet` (ring/index.tsx: a quiet near 1 hides it), so the frame shows exactly one loop.
import type { ReactElement } from 'react'
import type { SceneArgs } from '../../../engine/types'
import type { Part } from '../../../engine/parts'
import { C } from '../../../engine/kit'
import { NIGHT, alpha, mixLab } from '../../../art'
import { Glow, phase } from '../../../kit'
import { Tick } from '../../../kit/info'
import { PT, RULE_HEAD, WEIGHT, Words, est } from '../../../kit/plain'
import { round5, type R5Row } from '../../../data'
import { figs, say, words } from '../../../figs'
import { stopDeg } from '../../../ring/geom'
import { STATIONS } from '../../../ring/stations'
import { RC } from '../../../ring/palette'
import { ENDS, IDS, LAP_LEG, LEN, T } from './cues'

// ---- words (loop.json) and figures (round5) ----------------------------------------------------------------------------

/** A label that may not be in loop.json yet (appendix A's words land with FIGS): '' rather than a throw. */
const sayOr = (beat: number, key: string): string => { try { return say(beat, key) } catch { return '' } }
const STOP = (words as unknown as { stops?: string[] }).stops ?? []
const W = {
  stop: [0, 1, 2, 3, 4].map((i) => STOP[i] ?? ''),
  sample: sayOr(2, 'sample'),
  samples: sayOr(1, 'sample'),
  where: sayOr(2, 'where'),
  when: sayOr(2, 'when'),
  what: sayOr(2, 'what'),
  fixed: sayOr(6, 'fixed_head'),
  expected: sayOr(4, 'expected_here'),
  closed: sayOr(6, 'closed'),
}
const R = round5.recap
const FORECAST: R5Row[] = R.forecast.map((i) => round5.rows[i]).filter(Boolean)
const RED = C.kind.emergency

// ---- the layout (stage units, 1600x900) --------------------------------------------------------------------------------

// One grid (the lead's round 2): five cards of one size; the side columns two cards each with one gap, the same gap as
// between the Report card and its neighbours; the Report card above the ring; the ring between the columns.
const CX = 800, CY = 580, RAD = 180, NODE = 46
const CW = 510, CH = 340, PAD = 24, GAP_C = 35
/** Each station's card (top-left corner), by station: Report above, Signals and History right, Models and Forecast left. */
const CARD: { x: number; y: number }[] = [
  { x: CX - CW / 2, y: 0 },
  { x: 1600 - CW, y: 900 - 2 * CH - GAP_C },
  { x: 1600 - CW, y: 900 - CH },
  { x: 0, y: 900 - CH },
  { x: 0, y: 900 - 2 * CH - GAP_C },
]
const rad = (d: number) => (d * Math.PI) / 180
const onRing = (deg: number, r = RAD) => ({ x: CX + r * Math.cos(rad(deg)), y: CY + r * Math.sin(rad(deg)) })
const stopAt = (i: number) => onRing(stopDeg(i))
/** Where the leader line from station i meets its card: the card's near edge, level with the station (Report: straight up). */
function leader(i: number): { x1: number; y1: number; x2: number; y2: number } {
  const s = stopAt(i), c = CARD[i]
  if (i === 0) return { x1: s.x, y1: s.y - NODE, x2: s.x, y2: c.y + CH }
  const right = c.x > CX
  // level with the station where the card's edge is straight; clamped clear of its rounded corners otherwise
  const y2 = Math.max(c.y + 40, Math.min(c.y + CH - 40, s.y))
  return { x1: s.x + (right ? NODE : -NODE), y1: s.y, x2: right ? c.x : c.x + CW, y2 }
}
/** The half-gap a node leaves in the track, in degrees. */
const GAP = (Math.asin(NODE / RAD) * 180) / Math.PI
/** The arc from a to b degrees, clockwise, as a path (b > a). */
function arc(a: number, b: number, r = RAD): string {
  const p = onRing(a, r), q = onRing(b, r)
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${q.x.toFixed(1)} ${q.y.toFixed(1)}`
}

/** A text split into lines no wider than `w` at `size` (est's widths), at spaces. */
function wrap(text: string, w: number, size: number, weight: number = WEIGHT.body): string[] {
  const out: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && est(next, size, weight) > w) { out.push(line); line = word } else line = next
  }
  if (line) out.push(line)
  return out
}

// ---- the ring -----------------------------------------------------------------------------------------------------------

/** Where the travelling light is (degrees), and how bright: the leg into station i in block i, then the lap. */
function lightAt(t: number): { deg: number; o: number } | null {
  if (t >= T.lap.at) {
    if (t > T.lap.at + T.lap.dur + 300) return null
    const p = phase(t, T.lap.at, T.lap.dur, 'inOut')
    return { deg: -90 + 360 * p, o: 1 - phase(t, T.lap.at + T.lap.dur, 300, 'out') }
  }
  for (let i = 4; i >= 1; i--) {
    const tr = T.travel[i]
    if (tr && t >= tr.at) {
      if (t > tr.at + tr.dur + 250) return null
      const p = phase(t, tr.at, tr.dur, 'inOut')
      return { deg: stopDeg(i - 1) + 72 * p, o: 1 - phase(t, tr.at + tr.dur, 250, 'out') }
    }
  }
  return null
}

function Ring({ t }: { t: number }): ReactElement {
  const draw = phase(t, T.draw.at, T.draw.dur, 'inOut')
  const full = `M${CX} ${CY - RAD} A${RAD} ${RAD} 0 1 1 ${CX} ${CY + RAD} A${RAD} ${RAD} 0 1 1 ${CX} ${CY - RAD}`
  // the arcs the report has come along (Report → Signals → ... → Forecast), and the return arc lit by the lap
  const lit = [1, 2, 3, 4].map((i) => { const tr = T.travel[i]; return tr ? phase(t, tr.at, tr.dur, 'inOut') : 0 })
  const ret = phase(t, T.lap.at + 4 * LAP_LEG, LAP_LEG, 'inOut')
  const light = lightAt(t)
  const head = light ? onRing(light.deg) : null
  return (
    <g>
      <path d={full} fill="none" stroke={RC.track} strokeWidth={18} pathLength={1} strokeDasharray={`${draw} 1`} strokeLinecap="round" />
      <path d={full} fill="none" stroke={RC.trackEdge} strokeWidth={3} pathLength={1} strokeDasharray={`${draw} 1`} opacity={0.7} />
      {lit.map((k, j) => k > 0 && (
        <path key={j} d={arc(stopDeg(j) + GAP, stopDeg(j) + GAP + (72 - 2 * GAP) * k)} fill="none" stroke={C.accent} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
      ))}
      {ret > 0 && <path d={arc(stopDeg(4) + GAP, stopDeg(4) + GAP + (72 - 2 * GAP) * ret)} fill="none" stroke={C.accent} strokeWidth={6} strokeLinecap="round" opacity={0.85} />}
      {/* the way round: one clear arrowhead between each pair of stations, in the lit colour, pointing clockwise
          (Report → Signals → History → Models → Forecast → Report) */}
      {[0, 1, 2, 3, 4].map((i) => {
        const m = stopDeg(i) + 36
        const p = onRing(m)
        return <path key={i} d="M-13 -17 L15 0 L-13 17 L-6 0 Z" fill={C.accent} stroke={NIGHT} strokeWidth={2} strokeLinejoin="round"
          opacity={0.95 * phase(t, T.draw.at + T.draw.dur * ((i + 0.5) / 5), 150, 'out')} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(m + 90).toFixed(1)})`} />
      })}
      {head && light && (
        <g opacity={light.o}>
          <Glow x={head.x} y={head.y} r={60} color={C.accent} k={0.9} />
          <circle cx={head.x} cy={head.y} r={11} fill={mixLab(C.accent, '#FFFFFF', 0.45)} />
        </g>
      )}
    </g>
  )
}

/** Each station picture's scale and its drop (it is drawn about its base, up is -y), so it fills its circle. */
const PIC: { s: number; dy: number }[] = [
  { s: 0.62, dy: 40 },
  { s: 0.54, dy: 38 },
  { s: 0.54, dy: 40 },
  { s: 0.6, dy: 42 },
  { s: 0.6, dy: 40 },
]
/** Station i: its node and its picture (ring/stations.tsx, the loop's own five, held still). */
function Station({ i, t, uid }: { i: number; t: number; uid: string }): ReactElement | null {
  const s = stopAt(i)
  const come = phase(t, T.draw.at + T.draw.dur * (i / 5), 200, 'out')
  if (come <= 0) return null
  const lit = phase(t, T.light[i].at, T.light[i].dur, 'inOut')
  const cur = lit * (1 - phase(t, T.back[i].at, T.back[i].dur, 'inOut'))
  // the lap: each station answers as the light reaches it (Report again when it comes home)
  const reach = (k: number) => Math.sin(Math.PI * phase(t, T.lap.at + k * LAP_LEG - 120, 520, 'linear'))
  const pulse = Math.max(reach(i), i === 0 ? reach(5) : 0)
  const Pic = STATIONS[i]
  const edge = lit > 0 ? mixLab(RC.trackEdge, C.accent, Math.min(1, 0.55 * lit + 0.45 * cur + 0.45 * pulse)) : RC.trackEdge
  return (
    <g opacity={come}>
      <Glow x={s.x} y={s.y} r={NODE * 2.6} color={C.accent} k={0.6 * cur + 0.15 * lit + 0.5 * pulse} />
      <circle cx={s.x} cy={s.y} r={NODE} fill={mixLab(C.surface, NIGHT, 0.35)} stroke={edge} strokeWidth={3 + 2 * Math.max(cur, pulse)} />
      {/* the station's own picture, large in its circle and clipped to it, so it reads from the back */}
      <clipPath id={`${uid}-cl-n${i}`}><circle cx={s.x} cy={s.y} r={NODE - 3} /></clipPath>
      <g clipPath={`url(#${uid}-cl-n${i})`}>
      <g transform={`translate(${s.x.toFixed(1)} ${(s.y + PIC[i].dy).toFixed(1)}) scale(${PIC[i].s})`} opacity={0.6 + 0.4 * Math.max(lit, 0.2)}>
        <Pic l={0} lit={0.2 + 0.8 * Math.max(cur, 0.5 * lit, pulse)} />
      </g>
      </g>
    </g>
  )
}

// ---- the five cards -----------------------------------------------------------------------------------------------------

/** The card's face as it shows over the night (its fill is a little see-through). */
const CARD_FILL = mixLab(C.surface, NIGHT, 0.1)
function CardFrame({ i, t, children }: { i: number; t: number; children: ReactElement }): ReactElement | null {
  const land = phase(t, T.card[i].at, T.card[i].dur, 'out')
  if (land <= 0) return null
  const cur = land * (1 - phase(t, T.back[i].at, T.back[i].dur, 'inOut'))
  const c = CARD[i], s = stopAt(i), l = leader(i)
  // a short rise from the station's side
  const dx = (s.x - (c.x + CW / 2)) * 0.03 * (1 - land), dy = (s.y - (c.y + CH / 2)) * 0.03 * (1 - land)
  const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1)
  return (
    <g opacity={land}>
      <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={mixLab(C.fg, C.accent, cur)} strokeOpacity={0.35 + 0.4 * cur} strokeWidth={2.5}
        strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - land)} />
      <g transform={dx || dy ? `translate(${dx.toFixed(1)} ${dy.toFixed(1)})` : undefined}>
        <rect x={c.x} y={c.y} width={CW} height={CH} rx={16} fill={CARD_FILL} stroke={RULE_HEAD} strokeWidth={2} />
        {/* the current card's edge in amber (RULE_HEAD is a see-through colour, so the two are laid over, not mixed) */}
        {cur > 0.01 && <rect x={c.x} y={c.y} width={CW} height={CH} rx={16} fill="none" stroke={C.accent} strokeOpacity={0.75 * cur} strokeWidth={3} />}
        <Words x={c.x + PAD} y={c.y + 46} text={W.stop[i]} size={PT.head} weight={WEIGHT.head} tone="plain" />
        {cur > 0.01 && <Words x={c.x + PAD} y={c.y + 46} text={W.stop[i]} size={PT.head} weight={WEIGHT.head} tone="bright" o={cur} />}
        {children}
      </g>
    </g>
  )
}

function ReportCard({ t }: { t: number }): ReactElement {
  const c = CARD[0]
  const lines = wrap(R.report.words, CW - PAD * 2 - 28, PT.head)
  return (
    <CardFrame i={0} t={t}>
      <g>
        <Words x={c.x + CW - PAD} y={c.y + 46} text={W.sample} size={PT.min} tone="quiet" anchor="end" pace="off" />
        {/* the report's card, small: its department's band, its time, its own words */}
        <rect x={c.x + PAD} y={c.y + 96} width={8} height={196} rx={4} fill={C.kind.garbage} />
        <Words x={c.x + PAD + 28} y={c.y + 136} text={R.report.time} size={PT.head} weight={WEIGHT.head} tone="bright" />
        {lines.slice(0, 3).map((ln, j) => <Words key={j} x={c.x + PAD + 28} y={c.y + 196 + j * 50} text={ln} size={PT.head} tone="plain" pace="off" />)}
      </g>
    </CardFrame>
  )
}

function SignalsCard({ t }: { t: number }): ReactElement {
  const c = CARD[1]
  const rows: [string, string][] = [[W.where, R.signals.where], [W.when, R.signals.when], [W.what, R.signals.what]]
  return (
    <CardFrame i={1} t={t}>
      <g>
        {rows.map(([k, v], j) => (
          <g key={k}>
            <Words x={c.x + PAD} y={c.y + 136 + j * 66} text={k} size={PT.min} tone="plain" />
            <Words x={c.x + PAD + 108} y={c.y + 136 + j * 66} text={v} size={PT.min} weight={WEIGHT.head} tone="bright" />
          </g>
        ))}
      </g>
    </CardFrame>
  )
}

function HistoryCard({ t }: { t: number }): ReactElement {
  const c = CARD[2]
  const at = T.card[2].at
  return (
    <CardFrame i={2} t={t}>
      <g>
        <Words x={c.x + CW - PAD} y={c.y + 46} text={W.samples} size={PT.min} tone="quiet" anchor="end" pace="off" />
        <Words x={c.x + PAD} y={c.y + 120} text={W.fixed} size={PT.body} weight={WEIGHT.head} tone="plain" />
        {R.history.map((h, j) => (
          <g key={h}>
            <Tick x={c.x + PAD + 22} y={c.y + 172 + j * 54} s={0.85} t={t} at={at + 120 + j * 90} dur={260} />
            <Words x={c.x + PAD + 64} y={c.y + 183 + j * 54} text={h} size={PT.body} tone="plain" pace="off" />
          </g>
        ))}
      </g>
    </CardFrame>
  )
}

/** Tree 0 of the Sanitation model, small: its boxes as dots, tonight's path lit (the answer is beside it, never on it). */
type TNode = { id: number; level: number; yes?: number; no?: number; leaf?: number }
const NODES = (figs.tree?.nodes ?? []) as unknown as TNode[]
const BY = new Map(NODES.map((n) => [n.id, n]))
const PATH = round5.tree.path
function treeLayout(): Map<number, { x: number; y: number }> {
  const pos = new Map<number, { x: number; y: number }>()
  let leaf = 0
  const walk = (id: number, depth: number): number => {
    const n = BY.get(id)
    if (!n) return 0
    if (n.yes === undefined || n.no === undefined) { const x = leaf++; pos.set(id, { x, y: depth }); return x }
    const a = walk(n.no, depth + 1), b = walk(n.yes, depth + 1)
    const x = (a + b) / 2
    pos.set(id, { x, y: depth })
    return x
  }
  if (NODES.length) walk(NODES[0].id, 0)
  return pos
}
const TREE = treeLayout()
const TREE_COLS = Math.max(1, ...[...TREE.values()].map((p) => p.x))
const TREE_ROWS = Math.max(1, ...[...TREE.values()].map((p) => p.y))

function ModelsCard({ t }: { t: number }): ReactElement {
  const c = CARD[3]
  const box = { x: c.x + PAD + 6, y: c.y + 96, w: 184, h: 200 }
  const P = (id: number) => { const p = TREE.get(id) ?? { x: 0, y: 0 }; return { x: box.x + (box.w * p.x) / TREE_COLS, y: box.y + (box.h * p.y) / TREE_ROWS } }
  const onPath = new Set(PATH)
  const pathK = phase(t, T.card[3].at + 150, 400, 'inOut')
  const edges: ReactElement[] = []
  NODES.forEach((n) => {
    for (const kid of [n.no, n.yes]) {
      if (kid === undefined) continue
      const a = P(n.id), b = P(kid)
      edges.push(<line key={`${n.id}-${kid}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={alpha(C.fg, 0.28)} strokeWidth={2} />)
    }
  })
  const lit = PATH.slice(0, Math.max(1, Math.round(1 + (PATH.length - 1) * pathK)))
  const lines = wrap(W.expected, CW - PAD - 240, PT.min)
  return (
    <CardFrame i={3} t={t}>
      <g>
        {edges}
        {lit.slice(1).map((id, j) => { const a = P(lit[j]), b = P(id); return <line key={`p${id}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.accent} strokeWidth={4.5} strokeLinecap="round" /> })}
        {NODES.map((n) => { const p = P(n.id); const on = onPath.has(n.id) && lit.includes(n.id); return <circle key={n.id} cx={p.x} cy={p.y} r={on ? 6.5 : 4.5} fill={on ? C.accent : alpha(C.fg, 0.5)} /> })}
        <Words x={c.x + 240} y={c.y + 190} text={R.models} size={72} weight={900} tone="bright" />
        {lines.map((ln, j) => <Words key={j} x={c.x + 240} y={c.y + 240 + j * 38} text={ln} size={PT.min} tone="plain" />)}
      </g>
    </CardFrame>
  )
}

/** Each row's second line: its department, and a centre row's part with it (C114: "Sanitation · food court"). */
const SECOND = (r: R5Row) => (r.part ? `${r.dept} · ${r.part}` : r.dept)
/** The bars' origin: one x after the widest second line, so the four bars line up on one scale. */
const BAR_AT = Math.max(...FORECAST.map((r) => est(SECOND(r), PT.min))) + 22
function ForecastCard({ t }: { t: number }): ReactElement {
  const c = CARD[4]
  const pmax = Math.max(...FORECAST.map((r) => r.p), 0.0001)
  const full = CW - PAD * 2 - BAR_AT
  return (
    <CardFrame i={4} t={t}>
      <g>
        {FORECAST.map((r, j) => {
          // each row: the place (bold), then its department (and a centre row's part, C114) with its priority's bar after
          // it, every bar from one x on one scale; ours in amber, as the list screen writes it; a centre row's bar red (C112)
          const y1 = c.y + 88 + j * 66, y2 = y1 + 30
          const grow = phase(t, T.card[4].at + 100 + j * 60, 350, 'out')
          const w = Math.max(6, full * (r.p / pmax)) * grow
          const bx = c.x + PAD + BAR_AT
          const tone = r.ours ? 'bright' : 'plain'
          return (
            <g key={r.key}>
              <Words x={c.x + PAD} y={y1} text={r.place} size={PT.min} weight={WEIGHT.head} tone={tone} pace="row" />
              <Words x={c.x + PAD} y={y2} text={SECOND(r)} size={PT.min} tone={tone} pace="row" />
              <rect x={bx} y={y2 - 17} width={full} height={12} rx={6} fill={alpha(C.fg, 0.08)} />
              <rect x={bx} y={y2 - 17} width={w} height={12} rx={6} fill={r.centre ? RED : alpha(C.fg, 0.62)} />
            </g>
          )
        })}
      </g>
    </CardFrame>
  )
}

// ---- the screen ---------------------------------------------------------------------------------------------------------

function Scene({ t, view, uid }: SceneArgs): ReactElement {
  const words = phase(t, T.words.at, T.words.dur, 'out')
  const closed = W.closed.includes(', ') ? [W.closed.slice(0, W.closed.indexOf(', ') + 1), W.closed.slice(W.closed.indexOf(', ') + 2)] : [W.closed]
  return (
    <g>
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={NIGHT} />
      <Glow x={CX} y={CY} r={420} color={RC.violetDim} k={0.35 * phase(t, 0, 600, 'out')} />
      <Ring t={t} />
      {[0, 1, 2, 3, 4].map((i) => <Station key={i} i={i} t={t} uid={uid} />)}
      <ReportCard t={t} />
      <SignalsCard t={t} />
      <HistoryCard t={t} />
      <ModelsCard t={t} />
      <ForecastCard t={t} />
      {/* the middle stays empty until the loop has closed */}
      {words > 0 && (
        <g opacity={words} transform={`translate(0 ${(8 * (1 - words)).toFixed(1)})`}>
          <Glow x={CX} y={CY} r={130} color={C.accent} k={0.35} />
          {closed.map((ln, j) => <Words key={j} x={CX} y={CY + (closed.length === 1 ? 14 : -8 + j * 48)} text={ln} size={44} weight={900} tone="bright" anchor="middle" />)}
        </g>
      )}
    </g>
  )
}

export const part: Part = {
  id: IDS[0],
  len: LEN,
  blocks: IDS.map((id, i) => ({ id, end: ENDS[i] })),
  // the thumbnail by the title steps out on this screen (a quiet of 1 hides it, ring/index.tsx): one loop in the frame
  ring: { large: false, quiet: { at: 0, dur: 300, k: 1 } },
  Scene,
}
