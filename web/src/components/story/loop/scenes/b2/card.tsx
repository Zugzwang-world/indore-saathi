// A report's card in the machine (B14 S2): where it stands at t, its place and time drawn on its top band (so each can
// light red and lift off from exactly where it is), its words (CAST-T's ReportCard, which marks and lifts words from
// their measured spots), and the pieces in flight to their vessels: marked red, a dip, a lift off the paper, a hang,
// then an arc down into the vessel (up slowly, down fast), trailing light. Once its pieces have gone the paper settles
// and dims; in step 2 it folds into the row's head chip. Pure: a picture of t.
import type { Summit, SummitReportId } from '../../data'
import { AGENT_COLOR, Bin, Car, CardWords, ReportCard, StreetLamp, cardGeom, cardSpanAt, measure } from '../../cast'
import { PAL } from '../../cast/things/base'
import { PAPER } from '../../art'
import { FONT_DISPLAY, tf } from '../../engine/kit'
import { phase, track } from '../../kit'
import { ARRIVE, CARD, CARD2, PASSES, PERCH, ROW, SLIP, TARGET, arcPt, fall, flyEnd, flyStart, mouth, passT, rowHead, type Pass, type Piece } from './model'
import { LABEL } from '../../art'
import { BRASS, INK, Label, RED, SHADOW, VIOLET } from './props'

const TOP = { size: 26, y: 40, pad: 34, right: 22 }
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)

/** The words a report's text sets a signal from (true to the code: only "lights out nearby", from the dark road's words). */
export function wordsRange(id: SummitReportId, text: string): [number, number] | null {
  if (id !== 'dark') return null
  const ws = text.split(/\s+/).filter(Boolean).map((w) => w.toLowerCase().replace(/[^a-z]/g, ''))
  const at = ws.findIndex((w, i) => w === 'lights' && ws[i + 2] === 'off')
  if (at < 0) return null
  const from = at > 0 && ws[at - 1] === 'street' ? at - 1 : at
  return [from, at + 3]
}

/** The agent whose colour a report wears (its row's agent). */
const agentOf = (sm: Summit, id: SummitReportId) => {
  const r = sm.reports.find((q) => q.id === id)
  return r?.row_agent ?? r?.agents[0] ?? 'women_safety'
}

/** Where the card stands at t (centre, scale, tilt), how far it has folded into its head chip (0..1), and its light. */
export function cardAt(t: number, pass: Pass): { x: number; y: number; s: number; r: number; fold: number; dim: number } {
  const head = rowHead(pass.id)
  const fold = phase(t, pass.foldAt, 520, 'inOut')
  let x: number, y: number, s: number, r: number
  let dim = 1
  if (pass.id === 'dark') {
    const k = phase(t, 0, 500, 'soft')
    x = CARD.x; y = CARD.y; s = lerp(1.26, CARD.s, k); r = lerp(-3, 0, k)
    // its pieces gone, the paper settles a little and dims
    const settle = phase(t, flyEnd(pass.pieces[2]), 600, 'inOut')
    y += 14 * settle; dim = 1 - 0.65 * settle
  } else {
    const a = ARRIVE[pass.id as 'garbage' | 'traffic']
    const p = phase(t, a.at, a.dur, 'out')
    const from = PERCH[pass.id as 'garbage' | 'traffic']
    const to = { x: SLIP.x, y: ROW.y[pass.id] - 10 }
    const pt = arcPt(from, to, p, 0.18)
    x = pt.x; y = pt.y; s = lerp(0.6, CARD2.s, p); r = lerp(-6, 0, p)
    const settle = phase(t, flyEnd(pass.pieces[pass.pieces.length - 1]) + 100, 400, 'inOut')
    dim = 1 - 0.4 * settle
  }
  if (fold > 0) {
    const pt = arcPt({ x, y }, head, fold, 0.1)
    x = pt.x; y = pt.y; r = lerp(r, 0, fold)
  }
  return { x, y, s, r, fold, dim }
}

interface PieceView { text: string; x: number; y: number; size: number; hot: number; o: number; r: number; trail: { x: number; y: number }[] }

/** A piece of the card at t: on the card (marked red as it is chosen), lifting and hanging, in flight, then gone into its beads. */
function pieceAt(t: number, pass: Pass, pc: Piece, sm: Summit, card: ReturnType<typeof cardAt>): PieceView | null {
  const rep = sm.reports.find((r) => r.id === pass.id)
  if (!rep) return null
  const g = cardGeom(pass.id, rep.text, '')
  const hot = phase(t, pc.red, pc.redDur, 'out')
  const land = flyEnd(pc)
  if (t >= land + 100) return null
  let sx: number, sy: number, text: string, size = TOP.size * card.s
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
  if (t < pc.lift) return { text, x: sx, y: sy, size, hot, o: 1, r: 0, trail: [] }
  // anticipation: a dip of 6; then it lifts 34 off the paper, growing 6 %, and hangs there a beat (a breath of bob)
  const dipK = c01((t - pc.lift) / pc.dip)
  const riseK = c01((t - pc.lift - pc.dip) / pc.rise)
  const hangK = c01((t - pc.lift - pc.dip - pc.rise) / pc.hang)
  const lifted = { x: sx, y: sy + Math.sin(Math.PI * dipK) * 6 * (riseK > 0 ? 0 : 1) - 34 * (1 - (1 - riseK) ** 3) - 3 * Math.sin(Math.PI * hangK) }
  const grow = 1 + 0.06 * riseK
  const fs = flyStart(pc)
  if (t < fs) return { text, x: lifted.x, y: lifted.y, size: size * grow, hot: 1, o: 1, r: -2 * riseK, trail: [] }
  // the flight: an arc to the vessel's mouth, up slowly and down fast, tilting into the turn, shrinking towards a bead
  const m = mouth(TARGET[pc.from], passT(pass.id))
  const p = c01((t - fs) / pc.fly)
  const u = fall(p)
  // up over the card's edge and down round its side, never across its words: a curve out past the paper's nearer side
  const half = (g.w / 2) * card.s
  const side = m.x < card.x - half * 0.2 ? -1 : 1
  const edge = card.x + side * (half + 90)
  const c1 = { x: edge + side * 50, y: lifted.y - 70 }, c2 = { x: edge + side * 10, y: Math.max(card.y + (g.h / 2) * card.s + 40, m.y - 220) }
  const path = (v: number) => {
    const w = 1 - v
    return { x: w * w * w * lifted.x + 3 * w * w * v * c1.x + 3 * w * v * v * c2.x + v * v * v * m.x, y: w * w * w * lifted.y + 3 * w * w * v * c1.y + 3 * w * v * v * c2.y + v * v * v * m.y }
  }
  const a = path(u)
  const b = path(Math.min(1, u + 0.02))
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  const tilt = Math.max(-8, Math.min(8, 0.3 * (ang > 90 ? ang - 180 : ang < -90 ? ang + 180 : ang)))
  const shrink = lerp(grow, pc.from === 'words' ? 0.5 : 0.62, u)
  const trail = Array.from({ length: 8 }, (_, i) => path(fall(c01(p - (i + 1) * 0.045))))
  const gone = t > land ? 1 - (t - land) / 100 : 1
  return { text, x: a.x, y: a.y, size: size * shrink, hot: 1, o: Math.max(0, gone), r: tilt, trail }
}

function PieceText({ v }: { v: PieceView }) {
  if (v.o <= 0 || v.size <= 1) return null
  const w = measure(v.text, 100, 800) * (v.size / 100)
  return (
    <g>
      {v.trail.map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={Math.max(1, 7 - i * 0.8)} fill={RED} opacity={v.o * (1 - i / 8) * 0.45} />)}
      <g transform={tf(v.x, v.y - v.size * 0.32, 1, v.r)} opacity={v.o}>
        {v.hot > 0 && <ellipse cx={0} cy={0} rx={w * 0.75 + 20} ry={v.size * 1.1} fill={RED} opacity={0.22 * v.hot} />}
        {v.hot > 0 && <rect x={-w / 2 - 8} y={-v.size * 0.58} width={(w + 16) * v.hot} height={v.size * 1.16} rx={v.size * 0.3} fill={RED} />}
        <text x={0} y={v.size * 0.32} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={v.size} fill={v.hot > 0.4 ? '#FFFFFF' : PAL.paperInk}>{v.text}</text>
      </g>
    </g>
  )
}

/** A row's head: the report's own thing (the bin, the stuck car, the dark lamp) on a small plate in its agent's colour, so
 *  three different problems are seen giving the same shape. */
/** A report's own words, two lines at most (its first sentence when the whole will not fit), for its slip. */
export function slipLines(text: string, max = 26): string[] {
  const wrap = (s: string) => {
    const out: string[] = []
    for (const w of s.split(/\s+/).filter(Boolean)) {
      const last = out[out.length - 1]
      if (last !== undefined && (last + ' ' + w).length <= max) out[out.length - 1] = last + ' ' + w
      else out.push(w)
    }
    return out
  }
  const all = wrap(text)
  if (all.length <= 2) return all
  const first = text.split(/(?<=\.)\s+/)[0]
  return wrap(first).slice(0, 2)
}
/** The report as a small slip of the card's paper at its row's start, its words readable (M7 #6). */
export function Slip({ x, y, o = 1, text }: { x: number; y: number; o?: number; text: string }) {
  if (o <= 0) return null
  const ls = slipLines(text)
  const size = 29, lead = 33
  const top = y - (lead * (ls.length - 1)) / 2 + 10
  return (
    <g opacity={o}>
      <rect x={x - SLIP.w / 2 + 5} y={y - SLIP.h / 2 + 6} width={SLIP.w} height={SLIP.h} rx={4} fill={SHADOW} opacity={0.5} />
      <rect x={x - SLIP.w / 2} y={y - SLIP.h / 2} width={SLIP.w} height={SLIP.h} rx={4} fill={PAPER.base} />
      <text fontFamily={LABEL.font} fontWeight={700} fontSize={size} fill="#2A1D14" textAnchor="start">
        {ls.map((l, i) => <tspan key={i} x={x - SLIP.w / 2 + 16} y={top + i * lead}>{l}</tspan>)}
      </text>
    </g>
  )
}

export function HeadChip({ x, y, o = 1, id, color }: { x: number; y: number; o?: number; id: SummitReportId; color: string }) {
  if (o <= 0) return null
  return (
    <g transform={tf(x, y)} opacity={o}>
      {/* a brass plate at the rail's end, the report's thing painted on it (ART: an icon is painted on a thing) */}
      <rect x={-46} y={-23} width={96} height={54} rx={3} fill={SHADOW} opacity={0.5} />
      <rect x={-50} y={-27} width={96} height={54} rx={3} fill={BRASS.base} />
      <rect x={-50} y={-27} width={96} height={4} rx={2} fill={BRASS.lit} opacity={0.8} />
      <rect x={30} y={-27} width={16} height={54} fill={BRASS.shade} opacity={0.4} />
      <rect x={-50} y={-27} width={6} height={54} fill={color} opacity={0.9} />
      {id === 'garbage' && <Bin x={-2} y={22} s={0.3} full={1} />}
      {id === 'traffic' && <Car x={-2} y={15} s={0.18} lights={1} />}
      {id === 'dark' && <StreetLamp x={-2} y={24} s={0.15} on={0} pool={false} face={false} />}
    </g>
  )
}

/** The card and its pieces for one report, at t. `reads` (0..1): the violet glint reading its words. */
export function PassCard({ t, id, sm, reads, show = 1, readsLabel = '' }: { t: number; id: SummitReportId; sm: Summit; reads: number; show?: number; readsLabel?: string }) {
  const pass = PASSES[id]
  const rep = sm.reports.find((r) => r.id === id)
  if (!rep || show <= 0) return null
  const card = cardAt(t, pass)
  const g = cardGeom(id, rep.text, '')
  const views = pass.pieces.map((pc) => ({ pc, v: pieceAt(t, pass, pc, sm, card) }))
  const lifted = (from: Piece['from']) => { const pc = pass.pieces.find((q) => q.from === from); return pc ? t >= pc.lift : false }
  const rg = wordsRange(id, rep.text)
  const wordsPc = pass.pieces.find((q) => q.from === 'words')
  // the dark road's card keeps its words unchanged and stays to the end (the lead's list 5): its tag flies, a copy
  const emptyK = 0
  const restText: string | undefined = undefined
  const gone: [number, number][] = []
  const hot = rg && wordsPc && t >= wordsPc.red && !lifted('words') ? rg : undefined
  const hotK = wordsPc ? phase(t, wordsPc.red, wordsPc.redDur, 'out') : 0
  const paper = 1 - c01(card.fold / 0.6)
  const chip = c01((card.fold - 0.35) / 0.65)
  const head = rowHead(id)
  const color = AGENT_COLOR[agentOf(sm, id)]
  const readsX = (g.w / 2) * card.s
  // the full card becomes its slip as it folds
  const fs = lerp(card.s, 0.95, card.fold)
  return (
    <g opacity={show}>
      {paper > 0 && (
        <g opacity={paper * (id === 'dark' ? 1 : card.dim)}>
          {emptyK < 1 && (
            <g opacity={1 - c01((emptyK - 0.55) / 0.45)}
              transform={`translate(0 ${70 * emptyK}) translate(${card.x} ${card.y + (g.h / 2) * fs}) scale(1 ${1 - 0.97 * emptyK}) translate(${-card.x} ${-(card.y + (g.h / 2) * fs)})`}>
              <ReportCard x={card.x} y={card.y} s={fs} r={card.r} id={id} time="" words={restText} hot={hot} hotK={hotK} gone={gone} />
            </g>
          )}
          {/* place and time on the card's top band, until they lift */}
          {views.map(({ pc, v }) => v && t < pc.lift && <PieceText key={pc.from} v={{ ...v, x: card.x + (v.x - card.x) * (fs / card.s), y: card.y + (v.y - card.y) * (fs / card.s), size: v.size * (fs / card.s) }} />)}
          {/* Claude reads the words: a violet glint passes along them */}
          {reads > 0 && reads < 1 && (
            <rect x={card.x - readsX + 2 * readsX * reads - 40} y={card.y - (g.h / 2) * card.s + 50 * card.s} width={80} height={(g.h - 70) * card.s}
              fill={VIOLET} opacity={0.3 * Math.sin(Math.PI * reads)} rx={30} />
          )}
          {/* the brief's small label, beside the card while it is read (the lead's list 7: in 2.1, not in 2.2's end) */}
          {id === 'dark' && (
            <Label x={card.x - readsX} y={card.y - (g.h / 2) * card.s - 18} text={readsLabel} size={30} weight={800} anchor="start"
              o={phase(t, 1800, 400, 'out') * (1 - phase(t, 7600, 400, 'in'))} />
          )}
        </g>
      )}
      {chip > 0 && <Slip x={head.x} y={head.y} o={chip} text={rep.text} />}
      {views.map(({ pc, v }) => v && t >= pc.lift && (pc.from === 'words' && t < flyStart(pc)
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
  const start = wordsPc ? wordsPc.red - (id === 'dark' ? 800 : 320) : pass.pieces[0].red
  return track(t, [[start, 0], [start + (id === 'dark' ? 1100 : 520), 1, 'linear']])
}

export { INK }
