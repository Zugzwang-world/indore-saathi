// Press 9, "The result, today" (B16 RESULT; beat 6 step 2, `result`; docs/briefs/B16-loop-round-4.md, press 9). It says:
// these are the results: how fast a report reaches the map, how much better the model does than a simple rule, how much
// sooner things get fixed, and what one query costs. Over the calm street of round 3's last scene (the crews in place, the
// summit running, alive on `life`, dimmed to about 45%), three tiles land one at a time (KIT's Tile), then the cost sum,
// one line at a time: thirty test reports go through speech to text, Claude and voice into the app's spend ledger,
// ÷ 30 = 0.0132 USD, × 92.48 = ₹1.22 per query (the largest figure), × 1,00,000 an assumed month. Along the bottom, the
// simulated history it stands on. Every time from cues.ts; every number a string from round4.result; every word say().
import { memo, type ReactElement } from 'react'
import { alpha } from '../../../art'
import { CHIEF } from '../../../art/tokens'
import { round4, type Summit } from '../../../data'
import type { Part } from '../../../engine/parts'
import { C, clamp01, type View } from '../../../engine/kit'
import type { SceneArgs } from '../../../engine/types'
import { Bar, Slip, Tile, tileSlot } from '../../../kit/info'
import { Cell, PT, WEIGHT, Words, est, write } from '../../../kit/plain'
import { MemorySky } from '../memory'
import { Ready } from '../ready'
import { END } from '../time'
import { AT, COST_RATE, DUR, SHEET, TILES, TILE_DUR, TILE_PRE, type TileBar, type TileWords } from './cues'
import { Ledger, Phone, Pin } from './marks'

const COST = round4.result.cost
const CS = COST.s
/** When a cue's words are whole on screen: its at + dur (the probe reads a landing there). */
const LAND = (id: string) => AT[id] + DUR[id]
/** How long a piece of words takes to write in (it ends on its cue's landing). */
const WR = 450

// ---- the street behind ---------------------------------------------------------------------------------------------------

/** Round 3's last frame, the next summit at BCC with every crew in place and the crowd in, held at its end and alive on
 *  `life` only; its own words off (R79: none of its captions stay). `k` 0..1 brings it up; the scrim keeps it at 45%. */
export function Street({ view, uid, fig, summit, k = 1, dim = 0.55 }: { life?: number; view: View; uid: string; fig: (k: string) => string; summit: Summit; k?: number; dim?: number }): ReactElement {
  return (
    <g>
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={C.bg} />
      <g opacity={k}>
        <StreetArt view={view} uid={uid} crowd={fig('PLAN_DAY90_CROWD_TIMES')} summit={summit} />
      </g>
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="#0d0a1a" opacity={1 - k * (1 - dim)} />
    </g>
  )
}

/** The street's picture, drawn once (gate Q7's frame budget, lead 01:47): its `life` held at one value (it sits at 45%
 *  under 94% panels, so the motion is not missed) and memoized, so React skips it on every later frame. */
const STREET_LIFE = 0
const noWords = () => ''
const StreetArt = memo(function StreetArt({ view, uid, crowd, summit }: { view: View; uid: string; crowd: string; summit: Summit }): ReactElement {
  // Ready's crowd is sized by the crowd figure; every other word it would write is off here.
  const figOnly = (key: string) => (key === 'PLAN_DAY90_CROWD_TIMES' ? crowd : '')
  return (
    <g>
      <MemorySky view={view} uid={`${uid}-sky`} />
      <Ready t={END[2]} life={STREET_LIFE} view={view} uid={`${uid}-st`} fig={figOnly} say={noWords} summit={summit} clock={false} />
    </g>
  )
}, (a, b) => a.uid === b.uid && a.crowd === b.crowd && a.summit === b.summit
  && a.view.x === b.view.x && a.view.y === b.view.y && a.view.w === b.view.w && a.view.h === b.view.h && a.view.narrow === b.view.narrow)

// ---- the tiles -----------------------------------------------------------------------------------------------------------

/** The three tiles in a row along the top: widths by their labels (KIT's Tile writes the label at PT.head, one line). */
export const TILE_BOX = { y: 16, h: 330, size: 72, xs: [0, 465, 1040], ws: [450, 560, 560] }
const TILE_AT: Record<TileWords['id'], string> = { pin: 'pin', named: 'named', fix: 'fix' }

/** Tile 1's origin: a phone, a line and a pin; the voice note (one report slip) travels from the phone to the pin as
 *  the tile lands, and the pin lights as the figure is born (KIT's Tile writes it at 25% + 500 ms of its landing). */
function PinTrip({ x, y, w, t, at }: { x: number; y: number; w: number; t: number; at: number }): ReactElement | null {
  const k = write(t, at, 300)
  if (k <= 0) return null
  const px = x + 26, py = y + 28, qx = x + w - 34, qy = y + 52
  const go = clamp01((t - at) / TILE_PRE)
  const u = go * go * (3 - 2 * go)
  const lit = write(t, at + TILE_PRE - 100, 300)
  const lx0 = px + 22, lx1 = qx - 22
  return (
    <g opacity={k}>
      <line x1={lx0} x2={lx1} y1={py} y2={py} stroke={alpha(C.fg, 0.34)} strokeWidth={3} strokeDasharray="2 9" strokeLinecap="round" />
      <line x1={lx0} x2={lx0 + (lx1 - lx0) * u} y1={py} y2={py} stroke={C.accent} strokeWidth={3} strokeLinecap="round" opacity={0.85} />
      <Phone x={px} y={py} s={0.62} lit={1 - lit} />
      <Pin x={qx} y={qy} s={0.74} lit={lit} />
      {go > 0 && go < 1 && <Slip x={lx0 + (lx1 - lx0) * u - 11} y={py + 15} size={30} />}
    </g>
  )
}

/** A pair tile's two bars in proportion (zero-based, one scale), each with its name past its end; ours in the models'
 *  violet, the other in the simple rule's grey. They grow as the tile's label lands. */
function PairBars({ x, y, w, tw, t, at }: { x: number; y: number; w: number; tw: TileWords; t: number; at: number }): ReactElement | null {
  const bars = tw.bars
  if (!bars) return null
  const nameW = Math.max(...bars.map((b) => est(b.name, PT.min, WEIGHT.head)))
  const W = Math.max(60, w - nameW - 18)
  const max = Math.max(bars[0].value, bars[1].value)
  return (
    <g>
      {bars.map((b, i) => (
        <g key={i}>
          <Bar x={x} y={y + 18 + i * 38} w={W} h={18} value={b.value} max={max} t={t} at={at} dur={TILE_PRE} color={BAR_TONE[b.who]} />
          <Words x={x + W * (b.value / max) + 14} y={y + 18 + i * 38 + PT.min * 0.36} text={b.name} size={PT.min} weight={WEIGHT.head} tone="plain" o={write(t, at + TILE_PRE, 500)} />
        </g>
      ))}
    </g>
  )
}

/** One colour, one meaning (rule 4): violet only for the model, the chief's green (art CHIEF, press 7's "placed ahead")
 *  for the chief's plan, grey for the simple rules. */
const BAR_TONE: Record<TileBar['who'], string> = { model: C.model, chief: CHIEF, rule: C.rule }

/** The tile's tag ("Measured", "Simulated") where KIT's Tile puts its mark (its pad), one size up. */
const TAG = { pad: 32 }

/** One tile: KIT's Tile (mark, figure, label, origin text in its slot), with its drawing beside: the trip or the bars. */
function OneTile({ tw, i, t, newest, o = 1, carried = false }: { tw: TileWords; i: number; t: number; newest: boolean; o?: number; carried?: boolean }): ReactElement | null {
  const at = AT[TILE_AT[tw.id]]
  const x = TILE_BOX.xs[i], w = TILE_BOX.ws[i], { y, h, size } = TILE_BOX
  if (t < at || o <= 0) return null
  const slot = tileSlot({ x, y, w, h, size })
  return (
    // the three tiles are rows of one table (lead, 00:34): one shape, each lands whole
    <g opacity={o} data-pace={carried ? 'off' : 'row'}>
      <rect x={x} y={y} width={w} height={h} rx={16} fill={alpha('#0c0a18', 0.94)} opacity={write(t, at, 500)} />
      <Tile x={x} y={y} w={w} h={h} figure={tw.figure} label={tw.label} t={t} at={at + TILE_PRE} size={size} dur={0} together={false}
        tone={newest ? 'bright' : 'plain'}
        origin={<Words x={0} y={104} text={tw.origin} size={PT.body} tone="plain" />} />
      {/* the tag over KIT's panel, one size up */}
      <Words x={x + TAG.pad} y={y + TAG.pad + PT.body * 0.8} text={tw.mark} size={PT.body} weight={WEIGHT.head} tone="plain" o={write(t, at + TILE_PRE, 400)} />
      {tw.id === 'pin'
        ? <PinTrip x={slot.x} y={slot.y} w={slot.w} t={t} at={at} />
        : <PairBars x={slot.x} y={slot.y} w={slot.w} tw={tw} t={t} at={at} />}
    </g>
  )
}

// ---- the cost sum --------------------------------------------------------------------------------------------------------

/** The cost's places (stage units). Row 1: the slips, the three marks, the ledger, ÷ 30 = USD. Row 2: × the rate = ₹ per
 *  query (the largest figure). Row 3: × an assumed month. */
const ROW1 = { y: 440, slipX: 30, slipStep: 30, slipSize: 34, rows: [430, 472], names: 514 }
const LEDGER = { x: 1060, y: 440 }
const N = Number(CS.n_reports) || COST.n_reports || 30
const PER_ROW = Math.ceil(N / 2)
const slipAt = (i: number) => ({ x: ROW1.slipX + (i % PER_ROW) * ROW1.slipStep, y: ROW1.rows[Math.floor(i / PER_ROW)] ?? ROW1.rows[1] })
/** The stream, inside cost line 1's cue: slip i leaves at usd + 150 + i * GAP and takes 900 ms (a travel, both ends on
 *  screen) to the ledger; the last arrives 150 ms before the line's words land. */
const GAP = 400 / Math.max(1, N - 1)
const leaveOf = (i: number) => AT.usd + 150 + i * GAP

function Flow({ t, say }: { t: number; say: (k: string) => string }): ReactElement | null {
  const at = AT.usd
  if (t < at) return null
  const k = write(t, at, 150)
  // where each moving slip is, and how lit each station is as slips pass through it
  const moving: { x: number; y: number }[] = []
  let arrived = 0
  for (let i = 0; i < N; i++) {
    const u = (t - leaveOf(i)) / 900
    if (u >= 1) { arrived++; continue }
    if (u <= 0) continue
    const s = slipAt(i)
    const e = u * u * (3 - 2 * u)
    const rise = clamp01(e / 0.3)
    moving.push({ x: s.x + 12 + (LEDGER.x - 30 - s.x - 12) * e, y: s.y - 17 + (ROW1.y - (s.y - 17)) * rise })
  }
  const litAt = (sx: number) => moving.reduce((m, p) => Math.max(m, clamp01(1 - Math.abs(p.x - sx) / 60)), 0)
  const done = write(t, AT.usd + 1300, 300)
  return (
    <g opacity={k}>
      {/* the line the reports travel along */}
      <line x1={ROW1.slipX + PER_ROW * ROW1.slipStep + 10} x2={LEDGER.x - 46} y1={ROW1.y} y2={ROW1.y} stroke={alpha(C.fg, 0.22)} strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" />
      {Array.from({ length: N }, (_, i) => {
        const s = slipAt(i)
        const show = write(t, at + (i / N) * 100, 50)
        const gone = t >= leaveOf(i)
        return <Slip key={i} x={s.x} y={s.y} size={ROW1.slipSize} bright={!gone} o={show * (gone ? 0.55 : 1)} />
      })}
      <Cell t={t} at={LAND('usd') - WR} dur={WR} x={ROW1.slipX} y={ROW1.names} text={`${CS.n_reports} ${say('cost_reports')}`} size={PT.body} weight={WEIGHT.head} />
      <Ledger x={LEDGER.x} y={ROW1.y} s={1} lit={Math.max(litAt(LEDGER.x), 0.6 * done)} fill={arrived / N} />
      <Cell t={t} at={LAND('usd') - WR} dur={WR} x={LEDGER.x} y={ROW1.y - 70} text={say('cost_ledger')} size={PT.body} tone="plain" anchor="middle" />
      {moving.map((p, j) => <Slip key={`m${j}`} x={p.x - 9} y={p.y + 13} size={26} />)}
    </g>
  )
}

/** A run of pieces on one baseline, left to right, each written in (Cell) at its own time. */
interface Piece { text: string; size: number; weight?: number; tone?: 'quiet' | 'plain' | 'bright'; at: number; gap?: number; fill?: string }
function Run({ x, y, pieces, t }: { x: number; y: number; pieces: Piece[]; t: number }): ReactElement {
  let cx = x
  return (
    <g>
      {pieces.map((p, i) => {
        const w = est(p.text, p.size, p.weight ?? WEIGHT.head)
        const el = <Cell key={i} t={t} at={p.at} dur={WR} x={cx} y={y} text={p.text} size={p.size} weight={p.weight ?? WEIGHT.head} tone={p.tone ?? 'plain'} fill={p.fill} />
        cx += w + (p.gap ?? p.size * 0.3)
        return el
      })}
    </g>
  )
}
/** Where a Run's piece starts (for a line placed under another's piece). */
const runX = (x: number, pieces: Pick<Piece, 'text' | 'size' | 'weight' | 'gap'>[], upto: number) =>
  pieces.slice(0, upto).reduce((cx, p) => cx + est(p.text, p.size, p.weight ?? WEIGHT.head) + (p.gap ?? p.size * 0.3), x)

/** The sum: ÷ 30 = USD beside the ledger; the dollar figure carried down, × the rate = ₹ per query; × a month. */
function Sum({ t, say }: { t: number; say: (k: string) => string }): ReactElement {
  const newest = (id: string, next: string) => t >= AT[id] && t < AT[next]
  // row 1, beside the ledger: its reading once the 30 are in, average 0.0132 USD
  const u = LAND('usd') - WR
  const usd: Piece[] = [
    { text: say('cost_average'), size: PT.head, at: u, gap: 16 },
    { text: CS.per_report_usd, size: 56, weight: 900, tone: newest('usd', 'inr') ? 'bright' : 'plain', at: u },
    { text: say('cost_usd'), size: PT.head, at: u },
  ]
  // row 2: 0.0132 USD × 92.48 = ₹1.22 per query
  const q = LAND('inr') - WR, r = q
  const Y2 = 690
  const row2: Piece[] = [
    { text: CS.per_report_usd, size: 46, at: r },
    { text: `× ${CS.rate}`, size: 56, at: r, gap: 28 },
    { text: '=', size: 64, tone: 'quiet', at: q, gap: 22 },
    { text: `₹${CS.per_report_inr}`, size: 150, weight: 900, tone: 'bright', at: q, gap: 26 },
  ]
  const rateX = runX(30, row2, 1)
  const heroEnd = runX(30, row2, 4)
  // row 3, under the hero: × 1,00,000 queries a month, assumed = about ₹1,22,000 a month
  const m = LAND('month') - WR // the month line, with the rate's date, the note under ₹1.22 and the strip (on the hold)
  const row3: Piece[] = [
    { text: `₹${CS.per_report_inr}`, size: 40, at: m },
    { text: `× ${CS.volume}`, size: 40, at: m, gap: 18 },
    { text: say('cost_month'), size: PT.min, tone: 'plain', at: m, gap: 26 },
    { text: `= ${say('cost_about')}`, size: 36, tone: 'plain', at: m, gap: 14 },
    { text: `₹${CS.monthly_inr}`, size: 44, weight: 900, at: m },
    { text: say('cost_a_month'), size: PT.head, at: m },
  ]
  return (
    <g>
      <Run x={LEDGER.x + 70} y={ROW1.y + 18} pieces={usd} t={t} />
      {/* the dollar figure is carried down from beside the ledger to start the next line (both ends on screen) */}
      <Run x={30} y={Y2} pieces={row2} t={t} />
      <Cell t={t} at={m} dur={WR} x={rateX} y={Y2 + 50} text={`${COST_RATE}, ${COST.rate_date}`} size={PT.head} weight={WEIGHT.head} tone="plain" />
      <Cell t={t} at={q} dur={WR} x={heroEnd} y={Y2 - 52} text={say('cost_per_query')} size={52} weight={WEIGHT.head} />
      <Cell t={t} at={m} dur={WR} x={heroEnd} y={Y2} text={say('cost_under')} size={PT.body} tone="plain" />
      <Run x={30} y={Y2 + 118} pieces={row3} t={t} />
    </g>
  )
}

/** The ground it stands on, one strip along the bottom (press 10 keeps it, whole, below its card). */
export const BASIS_AT = { x: 800, y: 888, size: PT.body }
export function Basis({ t, say }: { t: number; say: (k: string) => string }): ReactElement | null {
  return <Cell t={t} at={LAND('month') - WR} dur={WR} x={BASIS_AT.x} y={BASIS_AT.y} text={say('basis')} size={BASIS_AT.size} tone="plain" anchor="middle" />
}

/** Everything that lands on press 9, drawn at `t` (press 10 draws it at its end, stepped back). */
export function Board({ t, say, o = 1, carried = false, basis = true }: { t: number; say: (k: string) => string; o?: number; carried?: boolean; basis?: boolean }): ReactElement | null {
  if (o <= 0) return null
  const newestTile = t < AT.named ? 0 : t < AT.fix ? 1 : t < AT.usd ? 2 : -1
  return (
    <g opacity={o}>
      {/* the cost's backing, so its figures read over the street */}
      <rect x={0} y={362} width={1600} height={492} rx={18} fill={alpha('#0c0a18', 0.94)} opacity={write(t, AT.usd, 300)} />
      {TILES.map((tw, i) => <OneTile key={tw.id} tw={tw} i={i} t={t} newest={i === newestTile} carried={carried} />)}
      <Flow t={t} say={say} />
      <Sum t={t} say={say} />
      {basis && <Basis t={t} say={say} />}
    </g>
  )
}

function Scene({ t, life, view, uid, fig, say, summit }: SceneArgs): ReactElement {
  return (
    <g>
      <Street life={life} view={view} uid={uid} fig={fig} summit={summit} k={write(t, 0, 600)} />
      <Board t={t} say={say} />
    </g>
  )
}

export const part: Part = {
  id: 'result',
  len: SHEET.len,
  keys: [AT.fix + TILE_DUR, AT.inr + DUR.inr, SHEET.len],
  figureAt: AT.month + DUR.month,
  Scene,
}
