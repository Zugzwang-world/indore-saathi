// A report's card in the machine (B14 S2): where it stands at t, its place and time drawn on its top band (so each can
// light red and lift off from exactly where it is), its words (CAST-T's ReportCard, which marks and lifts words from
// their measured spots), and the pieces in flight to their jars. Beat 2 step 1 runs the dark road's pass slowly; step 2
// the bins' and the jam's, faster. Pure: a picture of t.
import type { Summit, SummitReportId } from '../../data'
import { CardWords, ReportCard, cardGeom, cardSpanAt, measure } from '../../cast'
import { PAL } from '../../cast/things/base'
import { FONT_DISPLAY, tf } from '../../engine/kit'
import { phase, track } from '../../kit'
import { ARRIVE, CARD, CARD2, PASSES, PERCH, TARGET, arcPt, fall, flyEnd, mouth, rowHead, type Pass, type Piece } from './model'
import { INK, RED, VIOLET } from './props'

const TOP = { size: 26, y: 40, pad: 34, right: 22 }
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

/** The words a report's text sets a signal from (true to the code: only "lights out nearby", from the dark road's words). */
export function wordsRange(id: SummitReportId, text: string): [number, number] | null {
  if (id !== 'dark') return null
  const ws = text.split(/\s+/).filter(Boolean).map((w) => w.toLowerCase().replace(/[^a-z]/g, ''))
  const at = ws.findIndex((w, i) => w === 'lights' && ws[i + 2] === 'off')
  if (at < 0) return null
  const from = at > 0 && ws[at - 1] === 'street' ? at - 1 : at
  return [from, at + 3]
}

/** Where the card stands at t (centre, scale, tilt) and how open it is (0 the small card on the perch, 1 full). */
export function cardAt(t: number, pass: Pass): { x: number; y: number; s: number; r: number; open: number; o: number; fold: number } {
  const head = rowHead(pass.id)
  const fold = phase(t, pass.foldAt, 500, 'inOut')
  let x: number, y: number, s: number, r: number, open: number
  if (pass.id === 'dark') {
    const k = phase(t, 0, 500, 'soft')
    x = CARD.x; y = CARD.y; s = lerp(1.26, CARD.s, k); r = lerp(-3, 0, k); open = 1
  } else {
    const a = ARRIVE[pass.id as 'garbage' | 'traffic']
    const p = phase(t, a.at, a.dur, 'out')
    const from = PERCH[pass.id as 'garbage' | 'traffic']
    const pt = arcPt(from, CARD2, p, 0.18)
    x = pt.x; y = pt.y; s = lerp(0.6, CARD2.s, p); r = lerp(-6, 0, p); open = phase(t, a.at + a.dur * 0.35, a.dur * 0.65, 'out')
  }
  if (fold > 0) {
    const pt = arcPt({ x, y }, head, fold, 0.1)
    x = pt.x; y = pt.y; s = lerp(s, 0.78, fold); r = lerp(r, 0, fold); open = 1 - fold
  }
  return { x, y, s, r, open, o: 1, fold }
}

interface PieceView { text: string; x: number; y: number; size: number; hot: number; o: number; r: number; anchor: 'start' | 'middle' | 'end' }

/** A piece of the card at t: on the card (marked red as it is chosen), dipping, in flight, then gone into its beads. */
function pieceAt(t: number, pass: Pass, pc: Piece, sm: Summit, card: ReturnType<typeof cardAt>): PieceView | null {
  const rep = sm.reports.find((r) => r.id === pass.id)
  if (!rep) return null
  const g = cardGeom(pass.id, rep.text, '')
  const hot = phase(t, pc.red, pc.redDur, 'out')
  const land = flyEnd(pc)
  if (t >= land + 120) return null
  // its place on the card, in the scene
  let sx: number, sy: number, text: string, size = TOP.size * card.s, anchor: PieceView['anchor'] = 'middle'
  if (pc.from === 'place' || pc.from === 'time') {
    text = pc.from === 'place' ? rep.place : rep.at
    const w = measure(text, TOP.size, 800)
    const lx = pc.from === 'place' ? -g.w / 2 + TOP.pad + w / 2 : g.w / 2 - TOP.right - w / 2
    sx = card.x + lx * card.s
    sy = card.y + (-g.h / 2 + TOP.y) * card.s
  } else {
    const rg = wordsRange(pass.id, rep.text)
    if (!rg) return null
    const sp = cardSpanAt(g, rg[0], rg[1], { x: card.x, y: card.y, s: card.s })
    text = sp.text
    sx = sp.x + sp.w / 2
    sy = sp.y
    size = sp.size
  }
  if (t < pc.lift) return { text, x: sx, y: sy, size, hot, o: 1, r: 0, anchor }
  // the dip, then the arc to its jar's mouth (up slowly, down fast), shrinking a little; tilted into the turn
  const m = mouth(TARGET[pc.from])
  const dip = t < pc.lift + pc.dip ? Math.sin(Math.PI * ((t - pc.lift) / pc.dip)) * 6 : 0
  const p = Math.max(0, Math.min(1, (t - pc.lift - pc.dip) / pc.fly))
  const u = fall(p)
  const a = arcPt({ x: sx, y: sy }, m, u, pc.arc)
  const b = arcPt({ x: sx, y: sy }, m, Math.min(1, u + 0.02), pc.arc)
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  const tilt = Math.max(-8, Math.min(8, 0.3 * (ang > 90 ? ang - 180 : ang < -90 ? ang + 180 : ang)))
  const shrink = pc.from === 'words' ? lerp(1, 0.62, u) : lerp(1, 0.8, u)
  const gone = t > land ? 1 - (t - land) / 120 : 1
  return { text, x: a.x, y: a.y + dip, size: size * shrink * (t > land ? gone : 1), hot: 1, o: Math.max(0, gone), r: tilt, anchor }
}

function PieceText({ v }: { v: PieceView }) {
  if (v.o <= 0 || v.size <= 1) return null
  const w = measure(v.text, 100, 800) * (v.size / 100)
  return (
    <g transform={tf(v.x, v.y, 1, v.r)} opacity={v.o}>
      {v.hot > 0 && <rect x={-w / 2 - 7} y={-v.size * 0.86} width={(w + 14) * v.hot} height={v.size * 1.16} rx={v.size * 0.28} fill={RED} />}
      <text x={0} y={0} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={v.size} fill={PAL.paperInk}>{v.text}</text>
    </g>
  )
}

/** The card and its pieces for one report, at t. `reads` (0..1): the violet glint reading its words. */
export function PassCard({ t, id, sm, reads, show = 1 }: { t: number; id: SummitReportId; sm: Summit; reads: number; show?: number }) {
  const pass = PASSES[id]
  const rep = sm.reports.find((r) => r.id === id)
  if (!rep || show <= 0) return null
  const card = cardAt(t, pass)
  const g = cardGeom(id, rep.text, '')
  const views = pass.pieces.map((pc) => ({ pc, v: pieceAt(t, pass, pc, sm, card) }))
  const onCard = views.filter(({ pc, v }) => v && t < pc.lift)
  const lifted = (from: Piece['from']) => { const pc = pass.pieces.find((q) => q.from === from); return pc ? t >= pc.lift : false }
  const rg = wordsRange(id, rep.text)
  const wordsPc = pass.pieces.find((q) => q.from === 'words')
  const gone: [number, number][] = rg && lifted('words') ? [rg] : []
  const hot = rg && wordsPc && t >= wordsPc.red && !lifted('words') ? rg : undefined
  const hotK = wordsPc ? phase(t, wordsPc.red, wordsPc.redDur, 'out') : 0
  // the card drains to an outline once all its pieces have gone (the dark road's), or stays (the bins, the jam)
  const empty = id === 'dark' ? phase(t, 5310, 500, 'inOut') : 0
  const compact = card.open < 0.5
  const readsX = (g.w / 2) * card.s
  return (
    <g opacity={show}>
      <g>
        <ReportCard x={card.x} y={card.y} s={card.s * (compact ? 1 : 1)} r={card.r} id={id} time="" compact={compact}
          hot={hot} hotK={hotK} gone={gone} empty={empty} />
        {/* place and time on the card's top band, until they lift */}
        {!compact && onCard.map(({ pc, v }) => v && (pc.from === 'place' || pc.from === 'time') && <PieceText key={pc.from} v={{ ...v, hot: v.hot }} />)}
        {!compact && (pass.pieces.every((q) => q.from !== 'time')) && null}
        {compact && card.fold > 0.5 && (
          <text x={card.x} y={card.y + 11} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={30} fill={PAL.paperInk}
            opacity={(card.fold - 0.5) * 2} style={{ fontVariantNumeric: 'tabular-nums' }}>{rep.at}</text>
        )}
        {/* Claude reads the words: a violet glint passes along them */}
        {!compact && reads > 0 && reads < 1 && (
          <rect x={card.x - readsX + 2 * readsX * reads - 40} y={card.y - (g.h / 2) * card.s + 50 * card.s} width={80} height={(g.h - 70) * card.s}
            fill={VIOLET} opacity={0.28 * Math.sin(Math.PI * reads)} rx={30} />
        )}
      </g>
      {views.map(({ pc, v }) => v && t >= pc.lift && (pc.from === 'words'
        ? <CardWords key={pc.from} x={v.x - (measure(v.text, 28, 800) * (v.size / 28)) / 2} y={v.y} s={v.size / 28} r={v.r} text={v.text} hot={1} o={v.o} />
        : <PieceText key={pc.from} v={v} />))}
    </g>
  )
}

/** The small cards waiting on the perch (the bins and the jam), until each is called. */
export function Perch({ t, dim }: { t: number; dim: number }) {
  return (
    <g>
      {(['garbage', 'traffic'] as const).map((id, i) => {
        const a = ARRIVE[id]
        if (t >= a.at) return null
        const p = PERCH[id]
        const arrive = phase(t, 0 + i * 90, 500, 'out')
        const x = lerp(p.x - 60, p.x, arrive), y = lerp(p.y - 140, p.y, arrive)
        return <ReportCard key={id} x={x} y={y} s={0.6} id={id} compact o={dim * arrive} />
      })}
    </g>
  )
}

/** "Claude reads the words": when the glint passes for each report (0..1), from the passes' timing. */
export function readsAt(t: number, id: SummitReportId): number {
  const pass = PASSES[id]
  const wordsPc = pass.pieces.find((q) => q.from === 'words')
  const start = wordsPc ? wordsPc.red - 320 : pass.pieces[0].red
  return track(t, [[start, 0], [start + 520, 1, 'linear']])
}

export { INK }
