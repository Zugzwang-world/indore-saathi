// "The economics of the model" (B18 ECON; beat 6's second screen; docs/briefs/B18-final-polish.md, R100). It says: one
// query costs about one rupee of AI, and here is where it goes. On a calm dark ground (the street has left, so the figure is
// the one bright thing), block 1 lands the figure, "₹X per query", the largest thing on any screen, with what it is, what it
// was measured on, and its sum in dollars at the 13 Dec rate (no source named, [F]). Under it a thin bar is the whole
// figure. Blocks 2 to 4 bring its parts one a press ([F]: "it should come on the screen, go back, and it should surround
// this figure"): a part comes on large at the centre, is held, goes back to its place round the figure (Hears on the left,
// Understands and replies below, Speaks on the right), its share of the bar fills, and a thin line joins it to that share.
// C106's fallback (no measurement): the same, the parts named with their tech and no amounts, the bar left whole.
// Every time from cues.ts; every figure a string from round5.cost (data.ts); every word from loop.json through say().
import type { ReactElement } from 'react'
import { alpha } from '../../../art'
import { LAMP } from '../../../art/tokens'
import { round5, type R5CostPart } from '../../../data'
import type { Part } from '../../../engine/parts'
import { C } from '../../../engine/kit'
import type { SceneArgs } from '../../../engine/types'
import { stepsOf } from '../../../figs'
import { PT, WEIGHT, Words, Cell, est, write } from '../../../kit/plain'
import { BLOCKS, BLOCK_OF, FIGURE, LEN, PART, PART_IDS, START, type PartId } from './cues'
import { Bubble, Mic, Speaker } from './marks'

type Say = (k: string) => string
/** A word from loop.json, or the first of its stand-ins that exists, or ''. New keys of appendix A reach loop.json when
 *  FIGS merges; until then (and in production if one is missing) the old key or nothing is drawn, never a throw. */
const word = (say: Say, ...keys: string[]) => {
  for (const k of keys) {
    try {
      const s = say(k)
      if (s) return s
    } catch { /* not there yet */ }
  }
  return ''
}
/** The block's own name in loop.json (the part's heading until `part_*` lands). */
const nameOfBlock = (id: string) => stepsOf(6).find((s) => s.id === id)?.name ?? ''

/** In development only, `?econ=fallback` draws C106's fallback (no amounts) so both states can be looked at. */
const DEV_FALLBACK = import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).get('econ') === 'fallback'
const COST = round5.cost
/** C106: one measurement gives every amount on the screen, or none of them shows. */
const MEASURED = !DEV_FALLBACK && COST.ok && COST.parts.length === 3 && COST.parts.every((p) => p.rupees != null && p.rupees !== '')
const partOf = (id: PartId): R5CostPart | undefined => COST.parts.find((p) => p.id === id)

// ---- places (stage units, the 1600 x 900 safe area) ----------------------------------------------------------------------

/** The figure, "₹X", centred; "per query" under it; then the small print and the sum. */
export const FIG = { x: 800, y: 250, size: 210 }
const PER = { y: 328, size: 56 }
const UNDER = { y: 392, size: PT.body }
const SUM = { y: 444, size: PT.head }
/** The bar that is the whole figure, split into its parts' shares as they land. */
const BAR = { x: 480, y: 484, w: 640, h: 22, gap: 6 }

/** A part's card at rest: its place round the figure. Rows: icon and heading; the tech; the rupees (measured only); the
 *  Hears part's "voice note to pin: T s". Side cards share one height (like things alike). */
const PAD = 28
const ROW = { head: 66, tech: 52, rupees: 68, pin: 50, foot: 30 }
const rowsOf = (id: PartId) => ({ rupees: MEASURED, pin: id === 'hear' })
function cardH(id: PartId): number {
  const r = rowsOf(id)
  return ROW.head + ROW.tech + (r.rupees ? ROW.rupees : 0) + (r.pin ? ROW.pin : 0) + ROW.foot
}
/** The three cards stand on one row under the bar, one height, equal gaps (the lead's round 2 list, item 1). */
const CARD_H = Math.max(...PART_IDS.map(cardH))
const CARD_Y = 590
const SLOT: Record<PartId, { x: number; y: number; w: number; h: number }> = {
  hear: { x: 0, y: CARD_Y, w: 420, h: CARD_H },
  think: { x: 480, y: CARD_Y, w: 640, h: CARD_H },
  speak: { x: 1180, y: CARD_Y, w: 420, h: CARD_H },
}
/** Where a part sits large, held at the centre before it goes back: just above the bar, so its own share, lit under it,
 *  shows which part of the figure it is. */
const BIG_K = 1.6
const BIG = { x: 800, y: Math.round(BAR.y - 18 - (CARD_H * BIG_K) / 2), from: 1.5, k: BIG_K }

/** Each part's share of the bar, left to right in the order a query goes through them (Hears, Understands and replies,
 *  Speaks). The rupees are read as numbers only for the lengths; what is drawn is the string. */
const SHARES: Record<PartId, { x0: number; x1: number }> = (() => {
  const vals = PART_IDS.map((id) => (MEASURED ? Math.max(0, Number(partOf(id)?.rupees ?? 0)) : 1))
  const sum = vals.reduce((a, b) => a + b, 0) || 1
  const inner = BAR.w - BAR.gap * (PART_IDS.length - 1)
  let x = BAR.x
  const out = {} as Record<PartId, { x0: number; x1: number }>
  PART_IDS.forEach((id, i) => {
    const w = Math.max(6, (inner * vals[i]) / sum)
    out[id] = { x0: x, x1: x + w }
    x += w + BAR.gap
  })
  return out
})()
/** Where the side cards' lines turn, between the bar and the cards. */
const ELBOW_Y = Math.round((BAR.y + BAR.h + CARD_Y) / 2)
/** A part's line: it leaves its own share's centre, under the bar, and meets its card's top. The middle card's runs
 *  straight down; the side cards' turn once each way (down, across, down to the card's centre). Unmeasured: the bar's
 *  two ends and its middle, so nothing suggests an amount. */
function lineOf(id: PartId): [number, number][] {
  const s = SLOT[id]
  const mid = MEASURED ? (SHARES[id].x0 + SHARES[id].x1) / 2 : id === 'hear' ? BAR.x + 24 : id === 'speak' ? BAR.x + BAR.w - 24 : BAR.x + BAR.w / 2
  const y0 = BAR.y + BAR.h + 2
  if (id === 'think' && mid > s.x + 30 && mid < s.x + s.w - 30) return [[mid, y0], [mid, s.y]]
  const cx = s.x + s.w / 2
  return [[mid, y0], [mid, ELBOW_Y], [cx, ELBOW_Y], [cx, s.y]]
}
/** The first `k` (0..1) of a polyline, by length. */
function partial(pts: [number, number][], k: number): string {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]))
  let left = segs.reduce((x, y) => x + y, 0) * k
  const out: [number, number][] = [pts[0]]
  for (let i = 0; i < segs.length && left > 0; i++) {
    const u = Math.min(1, left / (segs[i] || 1))
    out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u])
    left -= segs[i]
  }
  return out.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
}

// ---- one part ------------------------------------------------------------------------------------------------------------

const ICON: Record<PartId, (p: { x: number; y: number; s?: number }) => ReactElement | null> = {
  hear: (p) => <Mic {...p} />,
  think: (p) => <Bubble {...p} />,
  speak: (p) => <Speaker {...p} />,
}
const HEAD_KEY: Record<PartId, string> = { hear: 'part_hear', think: 'part_think', speak: 'part_speak' }

/** The card's face at its own origin (top left), w x h. */
function CardFace({ id, w, h, say }: { id: PartId; w: number; h: number; say: Say }): ReactElement {
  const p = partOf(id)
  const r = rowsOf(id)
  const head = word(say, HEAD_KEY[id]) || nameOfBlock(BLOCK_OF[id])
  const yHead = ROW.head
  const yTech = yHead + ROW.tech
  const yRupees = yTech + ROW.rupees
  const yPin = (r.rupees ? yRupees : yTech) + ROW.pin
  const pinWords = word(say, 'to_pin', 'tile_pin')
  const secs = COST.to_pin ? (/[a-z]/i.test(COST.to_pin) ? COST.to_pin : `${COST.to_pin} s`) : ''
  return (
    <g>
      <rect x={0} y={0} width={w} height={h} rx={18} fill={C.bezel} stroke={alpha(C.fg, 0.16)} strokeWidth={2} />
      {ICON[id]({ x: PAD + 22, y: yHead - 16, s: 0.82 })}
      <Words x={PAD + 60} y={yHead} text={head} size={PT.big} weight={WEIGHT.head} />
      <Words x={PAD} y={yTech} text={p?.tech ?? ''} size={PT.head} weight={WEIGHT.body} />
      {r.rupees && p?.rupees && <Words x={PAD} y={yRupees} text={`₹${p.rupees}`} size={56} weight={900} />}
      {r.pin && pinWords && secs && (
        <g>
          <Words x={PAD} y={yPin} text={`${pinWords}:`} size={PT.body} weight={WEIGHT.body} />
          <Words x={PAD + est(`${pinWords}:`, PT.body, WEIGHT.body) + PT.body * 0.34} y={yPin} text={secs} size={PT.body} weight={WEIGHT.head} />
        </g>
      )}
    </g>
  )
}

/** How far a part is through its block (the lead's press read, 00:01):
 *  - `hide` 0..1: the figure, its label, its small print and its sum leave over the block's first 200 ms, before the card
 *    shows (no frame reads a part's rupees with the figure's "per query", and nothing of the figure shows round the large
 *    card), and come back only once the card is well on its way home;
 *  - `show` 0..1: the large card fades in on the cleared ground (opaque), 150 to 450 ms;
 *  - `inK` 0..1: its scale grows 1.5 to 1.6 over the first 450 ms;
 *  - the way home moves across before it moves down (side cards) or shrinks before it moves down (the middle card), so a
 *    moving card keeps at least 24 units from the cards at rest;
 *  - `big` 0..1 while it is the one on stage, `home` 0..1 overall, `line` its line to its share. */
const HOME = { side: { x: [0, 0.6], y: [0.3, 0.7], k: [0, 0.8] }, mid: { x: [0, 1], y: [0.2, 0.8], k: [0, 0.6] } } as const
function phaseOf(id: PartId, t: number) {
  const at = START[id]
  const back = at + PART.backAt
  const span = ([a, d]: readonly [number, number]) => write(t, back + a * PART.backDur, d * PART.backDur)
  const h = id === 'think' ? HOME.mid : HOME.side
  const home = write(t, back, PART.backDur)
  const inK = write(t, at, PART.in)
  const hide = write(t, at, 200) * (1 - write(t, back + PART.backDur * 0.5, 350))
  return {
    shown: t > at, inK, show: write(t, at + 150, 300), home, hx: span(h.x), hy: span(h.y), hk: span(h.k),
    big: inK * (1 - home), hide, line: write(t, at + PART.lineAt, PART.lineDur),
  }
}

/** The card's centre and scale at `t` (stage units). */
export function cardAt(id: PartId, t: number) {
  const ph = phaseOf(id, t)
  const s = SLOT[id]
  const k0 = BIG.from + (BIG.k - BIG.from) * ph.inK
  return {
    k: k0 + (1 - k0) * ph.hk,
    cx: BIG.x + (s.x + s.w / 2 - BIG.x) * ph.hx,
    cy: BIG.y + (s.y + s.h / 2 - BIG.y) * ph.hy,
    w: s.w, h: s.h,
  }
}

function OnePart({ id, t, say, dim }: { id: PartId; t: number; say: Say; dim: number }): ReactElement | null {
  const ph = phaseOf(id, t)
  if (!ph.shown || ph.show <= 0) return null
  const s = SLOT[id]
  const { k, cx, cy } = cardAt(id, t)
  const L = lineOf(id)
  const lk = ph.line
  return (
    <g>
      {lk > 0 && (
        <g opacity={dim}>
          <path d={partial(L, lk)} fill="none" stroke={alpha(C.fg, 0.5)} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          <rect x={L[0][0] - 5} y={L[0][1] - 5} width={10} height={10} rx={5} fill={alpha(C.fg, 0.75)} />
        </g>
      )}
      <g opacity={ph.show * (ph.home >= 1 ? dim : 1)} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${k.toFixed(4)}) translate(${-s.w / 2} ${-s.h / 2})`}>
        <CardFace id={id} w={s.w} h={s.h} say={say} />
      </g>
    </g>
  )
}

// ---- the figure ----------------------------------------------------------------------------------------------------------

/** The calm ground: dark, one warm pool under the figure, nothing else bright. */
export function Ground({ view, uid }: { view: SceneArgs['view']; uid: string }): ReactElement {
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-econ-pool`} cx={FIG.x} cy={FIG.y - 60} r={720} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={LAMP.pool} stopOpacity={0.13} />
          <stop offset="0.55" stopColor={LAMP.pool} stopOpacity={0.04} />
          <stop offset="1" stopColor={LAMP.pool} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="#0d0a1a" />
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={`url(#${uid}-econ-pool)`} />
    </g>
  )
}

/** A row of terms centred on x, each its own text, written in left to right over `dur`. */
function Terms({ t, at, dur, x, y, terms, size }: { t: number; at: number; dur: number; x: number; y: number; terms: string[]; size: number }): ReactElement {
  const gap = size * 0.34
  const ws = terms.map((s) => est(s, size, WEIGHT.head))
  const total = ws.reduce((a, b) => a + b, 0) + gap * (terms.length - 1)
  let cx = x - total / 2
  return (
    <g>
      {terms.map((s, i) => {
        const el = <Cell key={i} t={t} at={at + (i * dur) / (terms.length * 2)} dur={dur / 2} x={cx} y={y} text={s} size={size} weight={WEIGHT.head} />
        cx += ws[i] + gap
        return el
      })}
    </g>
  )
}

function Figure({ t, say, dim }: { t: number; say: Say; dim: number }): ReactElement | null {
  const rise = write(t, FIGURE.at, FIGURE.dur)
  if (rise <= 0) return null
  const per = word(say, 'per_query', 'cost_per_query')
  const under = word(say, 'cost_under')
  const date = word(say, 'rate_date') || (COST.rate_date ? `(${COST.rate_date})` : '')
  // the sum as its terms (a sum, not a sentence): U USD × R ₹ per USD (13 Dec)
  const terms = [`${COST.usd} ${word(say, 'cost_usd')}`, '×', `${COST.rate} ${word(say, 'cost_rate')}`, date].map((x) => x.trim()).filter(Boolean)
  return (
    <g opacity={dim}>
      <Words x={FIG.x} y={FIG.y + 14 * (1 - rise)} text={`₹${COST.figure}`} size={FIG.size} weight={900} tone="bright" anchor="middle" o={rise} />
      <Cell t={t} at={FIGURE.perAt} dur={FIGURE.perDur} x={FIG.x} y={PER.y} text={per} size={PER.size} weight={WEIGHT.head} anchor="middle" />
      <Cell t={t} at={FIGURE.smallAt} dur={FIGURE.smallDur} x={FIG.x} y={UNDER.y} text={under} size={UNDER.size} weight={WEIGHT.body} anchor="middle" />
      <Terms t={t} at={FIGURE.smallAt} dur={FIGURE.smallDur} x={FIG.x} y={SUM.y} terms={terms} size={SUM.size} />
    </g>
  )
}

/** The bar that is the whole figure. Its outline draws as the first part comes on; each part's share fills and lights as
 *  that part comes on large (it stands a little taller and full bright while its card is the one on stage), then settles
 *  as the card goes back to its place (the lead's round 2 list, item 2). Unmeasured: the outline alone, whole. */
function Bar({ t, dim }: { t: number; dim: number }): ReactElement | null {
  const k = write(t, START.hear, PART.in)
  if (k <= 0) return null
  return (
    <g>
      <rect x={BAR.x} y={BAR.y} width={BAR.w * k} height={BAR.h} rx={BAR.h / 2} fill="none" stroke={alpha(C.accent, 0.45)} strokeWidth={2} opacity={dim} />
      {MEASURED && PART_IDS.map((id) => {
        const ph = phaseOf(id, t)
        const f = ph.inK
        if (!ph.shown || f <= 0) return null
        const s = SHARES[id]
        const lift = 8 * ph.big
        return (
          <rect key={id} x={s.x0} y={BAR.y - lift / 2} width={Math.max(0, (s.x1 - s.x0) * f)} height={BAR.h + lift}
            rx={Math.min((BAR.h + lift) / 2, (s.x1 - s.x0) / 2)} fill={C.accent} opacity={ph.big > 0 ? 0.9 + 0.1 * ph.big : 0.9 * dim} />
        )
      })}
    </g>
  )
}

/** Everything on the screen but its ground, at `t` (By 2036 draws it at its end as its first frame, then lets it go). */
export function Board({ t, say, o = 1 }: { t: number; say: Say; o?: number }): ReactElement | null {
  if (o <= 0) return null
  // while a part is large at the centre, everything else steps back so it is the one thing to read
  const big = Math.max(0, ...PART_IDS.map((id) => phaseOf(id, t).big))
  const dim = 1 - 0.78 * big
  const hide = Math.max(0, ...PART_IDS.map((id) => phaseOf(id, t).hide))
  return (
    <g opacity={o}>
      <Figure t={t} say={say} dim={1 - hide} />
      <Bar t={t} dim={dim} />
      {PART_IDS.map((id) => {
        const mine = phaseOf(id, t)
        // the part on stage is never dimmed by itself
        return <OnePart key={id} id={id} t={t} say={say} dim={mine.big > 0 && mine.home < 1 ? 1 : dim} />
      })}
    </g>
  )
}

function Scene({ t, view, uid, say }: SceneArgs): ReactElement {
  return (
    <g>
      <Ground view={view} uid={uid} />
      <Board t={t} say={say} />
    </g>
  )
}

export const part: Part = {
  id: BLOCKS[0].id,
  len: LEN,
  blocks: BLOCKS,
  Scene,
}
