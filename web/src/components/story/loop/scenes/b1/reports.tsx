// Beat 1, step 1: "Three reports" (8 s). On summit night three people at BCC report three different problems.
// The camera travels right to left along BCC's near ground with the evening's clock: the food court (19:10), Gate 2 (21:40),
// then in close on the woman under the dead lamp (22:05); then back to the hold, where the three cards hang over their three
// places. Each report leaves its phone's glow as a light, flies on an arc and opens into its card beside the one who wrote
// it; in the pull back each card glides to its place in the hold, tied to its phone by a thread of light. The woman is the
// near, warm focal point (the stage cheat, CHEAT). Timeline: docs/loop2/lanes/S1.md.
import type { SummitReportId } from '../../data'
import type { SceneArgs } from '../../engine/types'
import { LAMP, LIGHT, Label, NIGHT, PHONE, REPORT_LIGHT } from '../../art'
import { AGENT_COLOR, POSE, ReportCard, glanceBack, recoilFromBin, walk, type Pose } from '../../cast'
import { Camera, Glow, Layer, lensAt, phase, pose, sway, track, type Shot } from '../../kit'
import { Bcc, type BccState } from './bcc'
import { SET_HOURS } from '../../sets'
import { Carry } from './carry'
import { CARD, DEPTH, FRAME, SPOT, onFrame } from './staging'
import { railEdgeOnStage } from '../../engine/stage'
import { WARP1, newOf1, oldOf1 } from './cues'
import { say } from '../../figs'

/** The agent each report goes to (the dark road's goes to two; its card glows in Women safety's colour). */
const AGENT_OF = { garbage: 'sanitation', traffic: 'traffic', dark: 'women_safety' } as const

// B15 (C53): 8,500 to 8,000; B16 (R81): the step's clock is cues.ts WARP1 over round 3's (below, in round 3's ms): the
// hold's three words land at 5.55 s; B18 (rule 1): the block ends 300 ms after its last motion, 5.85 s, and holds
export const LEN = WARP1[WARP1.length - 1][0]
/** Round 3's ms of the hold (the camera's drift starts there). */
const OLD_FIG = 7950
export const FIGURE_AT = newOf1(OLD_FIG)
export const KEYS = [800, 2950, 4600].map(newOf1)
const IDS = ['garbage', 'traffic', 'dark'] as const

/** In on the overflowing bin first (S1 list 4, item 5): its lid up, the bags spilled, the vendor recoiling. */
const BIN_IN = { x: SPOT.bins.x + 40, y: SPOT.bins.y - 40, zoom: FRAME.food.zoom * 1.9 }
const shot = (at: number, f: { x: number; y: number; zoom: number }, ease?: Shot['ease']): Shot => ({ at, ...f, ease })
/** Right to left with the clock, in close on her, back for the three. */
export const SHOTS: Shot[] = [
  shot(0, BIN_IN), shot(800, BIN_IN), shot(1800, FRAME.food, 'inOut'), shot(2800, FRAME.gate, 'inOut'), shot(3600, FRAME.gate),
  shot(4700, FRAME.close, 'inOut'), shot(7050, FRAME.close), shot(7950, FRAME.hold1, 'inOut'),
]
/** The pull back to the hold: the cards shrink down to their places as it runs. */
const BACK = { at: 7050, dur: 900 }

/** Each report's light: it leaves the phone (dip, then rise), flies `dur` on an arc, and opens into its card. */
const FLIGHT: Record<SummitReportId, { dip: number; rise: number; dur: number }> = {
  garbage: { dip: 1000, rise: 1080, dur: 450 },
  traffic: { dip: 2950, rise: 3030, dur: 350 },
  dark: { dip: 6050, rise: 6130, dur: 420 },
}
const OPEN = 260
export const OPENED: Record<SummitReportId, number> = {
  garbage: FLIGHT.garbage.rise + FLIGHT.garbage.dur + OPEN,
  traffic: FLIGHT.traffic.rise + FLIGHT.traffic.dur + OPEN,
  dark: FLIGHT.dark.rise + FLIGHT.dark.dur + OPEN,
}

/** S1 list 6: the near cars crawl stop-start through the food court and the gate, and stop for good on screen at 3,300
 * (their brake lights come on each time they stop); 0 is where they stand jammed. */
function carsAt(t: number) {
  return track(t, [[0, -330], [700, -250, 'inOut'], [1100, -240], [1700, -150, 'inOut'], [2100, -140], [2700, -50, 'inOut'], [2950, -40], [3300, 0, 'out']])
}

/** Two poses mixed, k of the way from a to b. */
function blend(a: Pose, b: Pose, k: number): Pose {
  if (k <= 0) return a
  if (k >= 1) return b
  const out: Pose = {}
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) out[key] = (a[key] ?? 0) * (1 - k) + (b[key] ?? 0) * k
  return out
}

/** A stride added over a pose (CAST's walk), faded by `amount`. */
function striding(p: Pose, phaseRad: number, amount: number): Pose {
  if (amount <= 0) return p
  const w = walk(phaseRad, amount)
  const base: Pose = { armF: 6, elbowF: 8, armB: -6, elbowB: 6 }
  const out: Pose = { ...p }
  for (const k in w) out[k] = (out[k] ?? base[k] ?? 0) + w[k]
  return out
}

/** The evening at t (step 1's ms). Step 2 reads it at LEN for the world it rises from. */
export function evening(t: number, life: number, view: BccState['view']): BccState {
  // She walks in at a stride of 1,000 ms, slowing to 1,400 under the dead lamp.
  const stride = 2 * Math.PI * ((Math.min(Math.max(t, 3300), 4100) - 3300) / 1000 + Math.max(0, Math.min(t, 4500) - 4100) / 1400)
  const going = t < 3300 ? 0 : 1 - phase(t, 4100, 400, 'out')
  // S1 list 5: her lamp is the last one lit as the camera pans to her; it flickers and dies on screen (dead by 4,290),
  // then she looks up and back
  const FLICK: [number, number][] = [[4350, 0.8], [4450, 0.15], [4560, 0.7], [4680, 0.1], [4760, 0.55], [4840, 0]]
  const flick = t >= 4840 ? 0 : (FLICK.filter(([at]) => t >= at).pop()?.[1] ?? 0.8)
  const manPhone = pose(t, [
    [0, { lean: 0, phone: 0, glow: 0, brow: 0, mouth: 0, eyes: 0, legF: 0, legB: 0, armF: 6, elbowF: 8, armB: -6, elbowB: 6 }],
    [150, {}],
    [300, { lean: 6 }, 'in'],
    [380, { brow: 0.8, mouth: -0.7, eyes: 0.6 }, 'snap'],
    [650, { ...POSE.recoil, brow: 0.8, mouth: -0.7 }, 'snap'],
    [700, { phone: 0 }],
    [1000, { phone: 1, glow: 1, eyesY: 0.6, tilt: 6 }, 'snap'],
    [1400, { lean: -4 }, 'inOut'],
  ], { elbowF: 80, tilt: 60 })
  const man = blend(recoilFromBin(t, life), manPhone, phase(t, 700, 280, 'inOut'))
  const passenger = pose(t, [
    [0, { lean: 0, phone: 0, glow: 0, brow: 0, mouth: 0 }],
    [2400, {}],
    [2550, { lean: -4 }, 'in'],
    [2640, { brow: 0.6, mouth: -0.4 }, 'snap'],
    [2950, { ...POSE.leanOut }, 'snap'],
  ], { elbowB: 80 })
  const womanIn = pose(t, [
    [0, { turn: 0, eyes: 0, shrug: 0, brow: 0, mouth: 0.1, hip: 0, tilt: 0, phone: 0, glow: 0, eyesY: 0 }],
    [4850, {}],
    [5250, { shrug: 0.3, brow: 0.3, mouth: 0 }, 'inOut'],
    [5350, { brow: 1, mouth: -0.5 }, 'snap'],
    [5650, { ...POSE.lookBack }, 'snap'],
    [5900, {}],
    [6200, { ...POSE.phoneInDark, turn: 0, eyes: 0, hip: 0 }, 'snap'],
  ], { turn: 60, tilt: 90, shrug: 120 })
  // CAST-P's glanceBack, from 4,000 at 1.4 times its pace: eyes back as she slows, head and shoulders round, a pause,
  // back to the phone, the taps (her report leaves at 5,650)
  // list 9: the glance comes after the lamp dies (4,840): over her shoulder, the bag pulled in, then the phone
  const glanced = blend(womanIn, glanceBack((t - 4850) * 1.8, life), phase(t, 4850, 250, 'inOut'))
  const clutch = phase(t, 5000, 280, 'inOut') * (1 - phase(t, 5800, 300, 'inOut'))
  const woman = clutch > 0 ? { ...glanced, armB: (glanced.armB ?? -6) + 28 * clutch, elbowB: (glanced.elbowB ?? 6) + 70 * clutch, shrug: (glanced.shrug ?? 0) + 0.25 * clutch } : glanced
  return {
    night: phase(t, 0, 6200, 'smooth'),
    lamp: flick,
    heap: 1,
    roll: 0,
    rollCars: carsAt(t),
    brakes: 1 - Math.max(0, Math.min(1, (carsAt(t + 60) - carsAt(t)) / 3)),
    life,
    view,
    man: { pose: man, dx: track(t, [[300, SPOT.man.x - 45 - SPOT.bins.x], [650, SPOT.manBack.x - SPOT.bins.x, 'snap']]) },
    passenger: { pose: passenger, dx: track(t, [[2400, 0], [2550, -4, 'in'], [2950, 10, 'snap']]) },
    woman: { pose: { ...striding(woman, stride, going), cloth: 10 * going + 4 * Math.sin(stride) * going }, dx: track(t, [[3300, SPOT.womanFrom.x - SPOT.woman.x], [4100, -60, 'linear'], [4500, 0, 'out']]),
      light: flick > 0 ? { k: 0.42 + 0.33 * flick, side: 1, color: LAMP.warm, rim: 0.6 + 0.3 * flick } : undefined },
    lampHour: t > 7050 ? SET_HOURS.dusk + (SET_HOURS.night - SET_HOURS.dusk) * (1 - phase(t, 7050, 900, 'inOut')) : undefined,
  }
}

/** Card `id` at t: its light (`spark`, 0..1 while it flies) and its card (where, its size on the frame, tilt, how open). */
export function cardAt(id: SummitReportId, t: number) {
  const f = FLIGHT[id]
  if (t < f.dip) return null
  const c = CARD[id]
  const [x0, y0] = c.phone
  const dip = t < f.rise ? 5 * Math.sin(Math.PI * Math.min(1, (t - f.dip) / (f.rise - f.dip))) : 0
  const p = phase(t, f.rise, f.dur + OPEN, 'out')
  const u = 1 - p
  const cx = x0, cy = c.near.y
  let x = u * u * x0 + 2 * u * p * cx + p * p * c.near.x
  let y = u * u * y0 + 2 * u * p * cy + p * p * c.near.y + dip
  const open = p
  const back = phase(t, BACK.at, BACK.dur, 'inOut')
  x += (c.x - c.near.x) * back
  y += (c.y - c.near.y) * back
  const r = 0
  return { x, y, s: c.near.s + (1 - c.near.s) * back, r, open, back, spark: Math.max(0, 1 - p * 4) }
}

/** The report's own opening words, for its slip in the hold (S1 list 3, item 1): word ranges of its text, joined by "…". */
const OPENING: Record<SummitReportId, [number, number][]> = { garbage: [[0, 2], [-2, 0]], traffic: [[0, 3]], dark: [[0, 4]] }
export function openingWords(id: SummitReportId, text: string): string {
  const ws = text.trim().split(/\s+/)
  const rs = OPENING[id]
  const parts = rs.map(([a, b]) => ws.slice(a < 0 ? ws.length + a : a, b <= 0 ? ws.length + b : b).join(' '))
  return parts.join(' … ') + (rs[rs.length - 1][1] === 0 ? '' : '…')
}
/** Each report's one word in the hold: the step line's own words ("Bins at the food court. A jam at Gate 2. A dark parking
 * road."). It sits in the dark sky over its writer (frame units, y), above the lamps, never over them. */
/** The hold's three words (B18 rule 3: loop.json beat 1 word_garbage, word_traffic, word_dark; never typed here). */
export const WORD: Record<SummitReportId, string> = { garbage: say(1, 'word_garbage'), traffic: say(1, 'word_traffic'), dark: say(1, 'word_dark') }
/** Across the width, each over its own place in the hold (frame x): the dark road at left, the gate, the stalls. */
const WORD_X: Record<SummitReportId, number> = { dark: 330, traffic: 790, garbage: 1290 }
const WORD_Y = 84
/** Where each card ends: it shrinks to a pin on its place (world, the thing it is about) before the next rises. */
const PIN_AT: Record<SummitReportId, number> = { garbage: 2500, traffic: 4150, dark: BACK.at + 150 }
const PIN_DUR = 380
const PLACE_OF: Record<SummitReportId, { x: number; y: number }> = {
  garbage: { x: SPOT.bins.x, y: SPOT.bins.y - 70 },
  traffic: { x: CARD.traffic.phone[0] + 10, y: CARD.traffic.phone[1] - 70 },
  dark: { x: SPOT.woman.x, y: SPOT.woman.y - 150 },
}
/** Where each slip's words sat in the hold (list 3; kept for the record, not drawn). */
const WORDS_AT: Record<SummitReportId, { dx: number; anchor: 'middle' | 'end' }> = {
  garbage: { dx: 80, anchor: 'end' }, traffic: { dx: 0, anchor: 'middle' }, dark: { dx: 0, anchor: 'middle' },
}
/** The frame's safe margin for a card (units): clear of the edges, and under the band's header rule. */
const MARGIN = { x: 40, top: 24, bottom: 84 }
const SLIP_S = 0.95

/**
 * The three report lights and cards at t, drawn on the frame (outside the camera, in safe-area units), so each is kept
 * inside the safe margin through the pans and its words are never under 18 px at 1280x720 (M3; 28 units a word at s 1).
 * In its own shot a card shows its full text at s 1.1 or more; as the camera pulls back it folds into its slip (CAST's
 * compact card, in its agent's colour) held close above its writer, with only its opening words, large, as a Label.
 */
export function Cards({ t, shots, view, life, texts, o = 1 }: { t: number; shots: Shot[]; view: SceneArgs['view']; life: number; texts: Partial<Record<SummitReportId, string>>; o?: number }) {
  const lens = lensAt(t, shots, view)
  const map = (x: number, y: number) => onFrame(lens, DEPTH.near, x, y)
  const zNear = map(0, 0).z
  return (
    <g>
      <defs>
        <filter id="s1-card-dim" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="linear" slope={0.8} />
            <feFuncG type="linear" slope={0.78} />
            <feFuncB type="linear" slope={0.82} />
          </feComponentTransfer>
        </filter>
      </defs>
      {IDS.map((id) => {
        const c = cardAt(id, t)
        if (!c) return null
        const col = REPORT_LIGHT[id]
        const P = map(CARD[id].phone[0], CARD[id].phone[1])
        const raw = map(c.x, c.y)
        const full = c.open
        const slip = 0
        // the card's size on the frame now: the full card folding into its slip as the camera pulls back
        const w = (400 * (1 - slip) + 120 * SLIP_S * slip) * c.s * (0.2 + 0.8 * c.open)
        const h = (206 * (1 - slip) + 70 * SLIP_S * slip) * c.s * (0.2 + 0.8 * c.open)
        // in the pull back the card leaves its place on an arc down to its word on the road, shrinking as it goes
        const W = { x: WORD_X[id], y: WORD_Y }
        const Cn = c.spark >= 1 ? raw : {
          x: Math.max(MARGIN.x + w / 2, Math.min(1600 - MARGIN.x - w / 2, raw.x)),
          y: Math.max(MARGIN.top + h / 2, Math.min(900 - MARGIN.bottom - h / 2, raw.y)),
        }
        const b = 0
        const pin = phase(t, PIN_AT[id], PIN_DUR, 'inOut')
        const PL = map(PLACE_OF[id].x, PLACE_OF[id].y)
        const C = pin <= 0 ? Cn : { x: Cn.x + (PL.x - Cn.x) * pin, y: Cn.y + (PL.y - Cn.y) * pin - 50 * Math.sin(Math.PI * pin) }
        const word = phase(t, BACK.at + BACK.dur * 0.6, 400, 'out')
        // its word just above its thing in the hold, kept inside the frame
        const half = 0.27 * 56 * WORD[id].length
        const OFF = { dark: { dx: 215, dy: -40 }, traffic: { dx: 0, dy: -230 }, garbage: { dx: 0, dy: -80 } }[id]
        const WL = { x: Math.max(40 + half, Math.min(1560 - half, PL.x + OFF.dx)), y: PL.y + OFF.dy }
        // held at the margin through a short pan; when the camera has gone well away (her close shot), it fades out
        const off = b > 0 || pin > 0 ? 0 : Math.hypot(C.x - raw.x, C.y - raw.y)
        const edge = 1 - Math.max(0, Math.min(1, (off - 90) / 220))
        const thread = phase(t, OPENED[id] - 120, 300, 'out') * (1 - pin)
        const card0 = { x: C.x - w * 0.28 * (1 - slip), y: C.y + h / 2 }
        const word0 = 0
        const bottom = { x: card0.x + (W.x - card0.x) * word0, y: card0.y + (W.y + 14 - card0.y) * word0 }
        const bow = (bottom.y - P.y) * 0.3
        const pulse = 0.75 + 0.25 * sway(60 + id.length, life, 0.4)
        const text = texts[id] ?? ''
        const wd = WORDS_AT[id]
        return (
          <g key={id} opacity={o * edge}>
            {/* The phone's warm light; hers, on the dark road, is the warmest thing in the hold. */}
            <Glow x={P.x} y={P.y} r={LIGHT.glow.phone.r * (id === 'dark' ? 2.2 : 1) * Math.min(1, zNear / 1.5)} color={PHONE.onFace} k={LIGHT.glow.phone.k * Math.max(c.spark, (id === 'dark' ? 0.9 : 0.5) * thread)} />
            {/* A message of light: its agent's colour glowing softly behind it. */}
            {c.open > 0 && <Glow x={C.x} y={C.y} r={Math.max(w, h) * 0.75} color={AGENT_COLOR[AGENT_OF[id]]} k={0.5 * c.open} />}
            {thread > 0 && (
              <g fill="none" strokeLinecap="round" opacity={thread * pulse}>
                <path d={`M${P.x} ${P.y} Q${P.x + (bottom.x - P.x) * 0.2} ${bottom.y + bow} ${bottom.x} ${bottom.y}`} stroke={col} strokeWidth={10} opacity={0.18} />
                <path d={`M${P.x} ${P.y} Q${P.x + (bottom.x - P.x) * 0.2} ${bottom.y + bow} ${bottom.x} ${bottom.y}`} stroke={col} strokeWidth={2.6} />
              </g>
            )}
            {c.spark > 0 && (
              <g opacity={c.spark}>
                <Glow x={raw.x} y={raw.y} r={LIGHT.glow.spark.r * 3} color={col} k={LIGHT.glow.spark.k} />
                <circle cx={raw.x} cy={raw.y} r={9} fill={PHONE.screen} />
              </g>
            )}
            {/* The full card, paper dimmed (to 0.8) so the phones and the lamps lead. Its words are the citizen's sample:
                not read as they land (B16, data-pace="off"). */}
            {full > 0 && pin < 1 && <g filter="url(#s1-card-dim)" data-pace="off"><ReportCard id={id} x={C.x} y={C.y} s={c.s * (0.2 + 0.8 * c.open) * (1 - 0.94 * pin)} r={c.r * (1 - pin)} o={full * (1 - 0.3 * pin)} /></g>}
            {/* the pin: a lit spot on its place, in its colour */}
            {pin > 0.6 && (
              <g opacity={phase(pin, 0.6, 0.4, 'out')}>
                <Glow x={PL.x} y={PL.y} r={70 * Math.min(1.4, zNear / 1.5)} color={col} k={0.9 * pulse} />
                <circle cx={PL.x} cy={PL.y} r={9} fill="#FFF6E4" />
                <circle cx={PL.x} cy={PL.y} r={5} fill={col} />
              </g>
            )}
            {/* in the hold: a bright beam from its reporter's phone to its words */}
            {word > 0 && (
              <g fill="none" strokeLinecap="round" opacity={word * pulse}>
                <path d={`M${P.x} ${P.y} Q${(P.x + WL.x) / 2} ${Math.min(P.y, WL.y) - 40} ${WL.x} ${WL.y + 12}`} stroke={col} strokeWidth={16} opacity={0.3} />
                <path d={`M${P.x} ${P.y} Q${(P.x + WL.x) / 2} ${Math.min(P.y, WL.y) - 40} ${WL.x} ${WL.y + 12}`} stroke={col} strokeWidth={5} />
                <path d={`M${P.x} ${P.y} Q${(P.x + WL.x) / 2} ${Math.min(P.y, WL.y) - 40} ${WL.x} ${WL.y + 12}`} stroke="#FFF6E4" strokeWidth={1.6} opacity={0.8} />
              </g>
            )}
            {/* in the hold: its words, large, just above its thing (a soft night behind them, never a box) */}
            {word > 0 && (
              <g>
                <Glow x={WL.x} y={WL.y - 14} r={130} color={NIGHT} k={0.7 * word} />
                <Label x={WL.x} y={WL.y} text={WORD[id]} size={56} anchor="middle" o={word} />
              </g>
            )}
            {/* In the hold: its slip, and its opening words large above it. */}
            {slip > 0 && (
              <g>
                <g data-pace="off"><ReportCard id={id} x={C.x} y={C.y} s={SLIP_S * c.s} compact o={slip} /></g>
                {text && <Label x={C.x + wd.dx} y={C.y - h / 2 - 14} text={openingWords(id, text)} size={32} anchor={wd.anchor} o={phase(t, BACK.at + BACK.dur * 0.5, 400, 'out')} />}
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

/** The sparks and the phones' screens as light sources, for the set's one bloom (Bcc's glow). */
export function CardSparks({ t, shots, view }: { t: number; shots: Shot[]; view: SceneArgs['view'] }) {
  const z = lensAt(t, shots, view).zoom
  return (
    <Layer depth={0.5}>
      {IDS.map((id) => {
        const c = cardAt(id, t)
        if (!c) return null
        const [px, py] = CARD[id].phone
        return (
          <g key={id}>
            {c.spark > 0 && <circle cx={c.x} cy={c.y} r={12 / z} fill={REPORT_LIGHT[id]} opacity={c.spark} />}
            <circle cx={px} cy={py} r={8 / z} fill={PHONE.screen} opacity={Math.max(c.spark, 0.4)} />
          </g>
        )
      })}
    </Layer>
  )
}

export function ThreeReports(a: SceneArgs) {
  // B16: round 3's choreography on the step's warped clock (cues.ts)
  const t = oldOf1(a.t)
  return (
    <g>
      <Camera t={t} view={a.view} shots={SHOTS} life={a.life} drift={t >= OLD_FIG ? 3 : 0}>
        <Bcc {...evening(t, a.life, a.view)} glow={<CardSparks t={t} shots={SHOTS} view={a.view} />}
          add={<g>
            <Glow x={SPOT.bins.x + 40} y={SPOT.bins.y - 40} r={150} color={LAMP.warm} k={0.55 * (1 - phase(t, 1500, 700, 'inOut'))} />
            {/* list 7: a dead lamp post right beside her on the parking road: grey head, no glow */}
            {(() => { const fl = evening(t, a.life, a.view).lamp; return fl > 0 && (
              <g>
                <ellipse cx={SPOT.woman.x + 20} cy={SPOT.woman.y + 4} rx={170} ry={36} fill={LAMP.warm} opacity={0.32 * fl} />
                <Glow x={SPOT.woman.x + 30} y={SPOT.woman.y - 90} r={230} color={LAMP.warm} k={0.55 * fl} />
                <Glow x={SPOT.woman.x + 62 - 30} y={SPOT.woman.y - 180} r={46} color={LAMP.glass} k={fl} />
              </g>
            ) })()}
            <g transform={`translate(${SPOT.woman.x + 62} ${SPOT.woman.y})`}>
              <path d="M0 0 V-178 Q0 -196 -18 -196 H-30" stroke="#2C2A3C" strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d="M-44 -196 H-16 L-20 -184 H-40 Z" fill="#3A3848" />
              <path d="M-38 -184 H-22 L-24 -172 H-36 Z" fill="#5A586A" />
              <path d="M-33 -181 L-30 -176 L-28 -180" stroke="#2C2A3C" strokeWidth={1.2} fill="none" />
            </g>
          </g>} />
      </Camera>
      <Cards t={t} shots={SHOTS} view={a.view} life={a.life} texts={Object.fromEntries(a.summit.reports.map((r) => [r.id, r.text]))} />
      <Carry t={t} life={a.life} view={a.view} shots={SHOTS} dips={{ garbage: FLIGHT.garbage.dip, traffic: FLIGHT.traffic.dip, dark: FLIGHT.dark.dip }} />
      {/* B16 round 2: the place and the date go (the band's title says "Summit night at BCC") */}
      {/* list 10: in the foot band on the empty road, off the cars */}
      <Label x={railEdgeOnStage() + 30} y={874} text={a.say('sample')} size={30} anchor="start" o={0.85 * phase(t, 1350, 450, 'out')} />
    </g>
  )
}
