// The signals and their buckets (B14 CAST-T, the pick of 23:38): a signal is a bead of light whose brightness is its
// value, amber when this report moved it, pale violet otherwise; it lands with a small squash (STUDY.md move 10). The
// five buckets are five everyday vessels, told apart by shape, lit only by the beads inside them: a woven basket
// (Recent reports), a brass lota (Time), a wooden box (The city's calendar), a clay pot (Weather) and a glass jar (The
// city right now). Each vessel stands on its feet at the origin; a bead is drawn about its centre. No clock, no text.
import { useId, type ReactNode } from 'react'
import type { BucketId } from '../../data'
import { Glow, Shadow, squash as squashOf } from '../../kit'
import { BEAD, Bead, LIGHT, Label, RimShape } from '../../art'
import { box, circ, clamp01, LOOK, tf, tint, uid, type At, rimW } from '../things/base'

const FONT = "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"

/** A bead's radius at s 1 (its glow reaches about twice that). */
export const BEAD_R = 15

/**
 * A signal: one bead of light, 30 across (its glow about 60), about its centre. `value` 0..1 is how bright it is (0 a
 * dark glass bead); `changed` 0..1 turns it amber (this report moved it); `squash` is KIT's squash k about the bead's
 * foot (1 a full landing, -1 the stretch of a fall; feed it kit `impact(t, landedAt)`); `label` a figure the beat
 * writes (fig()), set to its right. `bucket` is kept for the contract and no longer changes the drawing.
 */
export function Token({ x, y, s = 1, o, value = 1, changed = 0, squash = 0, label }: At & { bucket?: BucketId; value?: number; changed?: number; squash?: number; label?: string }) {
  const v = clamp01(value)
  const c = clamp01(changed)
  const [sx, sy] = squashOf(squash)
  const R = BEAD_R
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      {v > 0.02 && <Glow x={0} y={0} r={R * 2.8} color={c > 0.5 ? BEAD.amber[1] : BEAD.pale[1]} k={LIGHT.glow.bead.k * v} />}
      <g transform={`translate(0 ${R}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(0 ${-R})`}>
        {v < 0.98 && <circle r={R} fill={BEAD.slot} />}
        {c < 1 && <Bead x={0} y={0} r={R} k={v} />}
        {c > 0 && <g opacity={c}><Bead x={0} y={0} r={R} amber k={v} /></g>}
        <circle cx={-R * 0.38} cy={-R * 0.45} r={R * 0.16} fill={LOOK.white} opacity={0.3 + 0.6 * v} />
      </g>
      {label && <Label x={R + 12} y={10} text={label} size={30} tone={c > 0.5 ? 'amber' : 'cream'} />}
    </g>
  )
}

/** A vessel's measure, in its own units (feet at the origin): its width and height, where beads drop in, and how they rest. */
export interface VesselGeom { w: number; h: number; mouth: { x: number; y: number }; floor: number; pitch: number; cols: number; heap: boolean }

/** The five vessels' measures. `heap`: beads pile in the open mouth (a pyramid, the light shows above the rim); else they fill a glass from the bottom. */
export const VESSEL_GEOM: Record<BucketId, VesselGeom> = {
  recent: { w: 224, h: 128, mouth: { x: 0, y: -116 }, floor: -124, pitch: 27, cols: 4, heap: true },
  time: { w: 164, h: 186, mouth: { x: 0, y: -180 }, floor: -190, pitch: 25, cols: 3, heap: true },
  calendar: { w: 196, h: 206, mouth: { x: 0, y: -120 }, floor: -126, pitch: 27, cols: 4, heap: true },
  weather: { w: 200, h: 176, mouth: { x: 0, y: -170 }, floor: -178, pitch: 26, cols: 3, heap: true },
  now: { w: 164, h: 188, mouth: { x: 0, y: -188 }, floor: -24, pitch: 29, cols: 3, heap: false },
}

/** Where bead i rests in bucket `id` (bucket units, feet at the origin). Without an id: the glass jar's. */
export function bucketSlot(i: number, id: BucketId = 'now'): { x: number; y: number } {
  const g = VESSEL_GEOM[id]
  const b = g.pitch * 0.8 // a bead's size inside a vessel (s 0.8)
  if (!g.heap) {
    const row = Math.floor(i / g.cols)
    const col = i % g.cols
    return { x: (col - (g.cols - 1) / 2) * g.pitch + (row % 2 ? 4 : -4), y: g.floor - row * b * 1.05 }
  }
  // A pyramid: cols, then cols - 1, ... then one at a time on top.
  let k = i
  let row = 0
  let n = g.cols
  while (k >= n && n > 1) {
    k -= n
    row++
    n--
  }
  if (n === 1) row += k
  const col = n === 1 ? 0 : k
  return { x: (col - (n - 1) / 2) * g.pitch, y: g.floor - row * b * 0.92 }
}

/** Where beads drop into bucket `id` (bucket units). */
export const bucketMouth = (id: BucketId) => VESSEL_GEOM[id].mouth

/** The glass jar's mouth: kept from the stubs; use bucketMouth(id) for the vessel at hand. */
export const BUCKET_MOUTH = VESSEL_GEOM.now.mouth

/** A beads' row of a vessel, drawn in order. `land` gives each bead's squash k, `values` its brightness. */
function Beads({ id, n, changed, values, land }: { id: BucketId; n: number; changed: number | boolean[]; values?: number[]; land?: number[] }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const p = bucketSlot(i, id)
        const ch = Array.isArray(changed) ? (changed[i] ? 1 : 0) : i < changed ? 1 : 0
        return <Token key={i} x={p.x} y={p.y} s={0.8} value={values?.[i] ?? 1} changed={ch} squash={land?.[i] ?? 0} />
      })}
    </>
  )
}

/** A gradient from a list of colours, evenly spaced; horizontal unless v. */
function Grad({ id, c, v, o }: { id: string; c: readonly string[]; v?: boolean; o?: number[] }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={v ? 0 : 1} y2={v ? 1 : 0}>
      {c.map((col, i) => (
        <stop key={i} offset={i / (c.length - 1)} stopColor={col} stopOpacity={o?.[i] ?? 1} />
      ))}
    </linearGradient>
  )
}

/** The rim: the silhouette again in the rim colour, nudged towards the light (up), under the body. */
const Body = ({ d, fill, k, s = 1 }: { d: string; fill: string; k: number; s?: number }) => <RimShape d={d} fill={fill} rim={LOOK.rimMachine} w={rimW(s)} light={265} o={0.4 + 0.45 * k} />

/**
 * The night on a vessel: the silhouette again, lit warm at its mouth by the beads (k) and falling into the room's dark
 * towards its foot. Drawn over the body, under its lip.
 */
function Shade({ id, d, k, top, bottom = 0 }: { id: string; d: string; k: number; top: number; bottom?: number }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={LOOK.amber} stopOpacity={0.28 * k} />
          <stop offset="0.3" stopColor={LOOK.night} stopOpacity={0.12 + 0.2 * (1 - k)} />
          <stop offset="1" stopColor={LOOK.night} stopOpacity={0.62} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id}s)`} />
    </>
  )
}

// -------------------------------------------------------------- the five vessels (each: back, beads, front)

const BASKET = 'M-106 -114 Q0 -98 106 -114 L82 -8 Q80 0 70 0 L-70 0 Q-80 0 -82 -8 Z'
const LOTA = 'M-22 -168 L-24 -150 C-62 -148 -80 -120 -80 -88 C-80 -44 -56 -16 -34 -10 L-40 0 L40 0 L34 -10 C56 -16 80 -44 80 -88 C80 -120 62 -148 24 -150 L22 -168 Z'
const BOX = box(-96, -118, 192, 118, 5)
const POT = 'M-42 -160 C-92 -152 -100 -112 -100 -84 C-98 -36 -62 -2 0 -2 C62 -2 98 -36 100 -84 C100 -112 92 -152 42 -160 Z'
const JAR = 'M-58 -172 Q-80 -168 -80 -142 L-80 -20 Q-80 0 -60 0 L60 0 Q80 0 80 -20 L80 -142 Q80 -168 58 -172 Z'

function Basket({ id, k, beads, s = 1 }: { id: string; k: number; beads: ReactNode; s?: number }) {
  return (
    <>
      <defs>
        <Grad id={`${id}b`} c={[LOOK.cane[2], LOOK.cane[1], LOOK.cane[0], LOOK.cane[1], LOOK.cane[2]]} />
        <pattern id={`${id}w`} width={24} height={14} patternUnits="userSpaceOnUse" x={-12}>
          <rect x={1} y={1} width={10} height={5} rx={2.5} fill={LOOK.cane[2]} opacity={0.6} />
          <rect x={13} y={8} width={10} height={5} rx={2.5} fill={LOOK.cane[2]} opacity={0.6} />
          <rect x={13} y={1} width={10} height={5} rx={2.5} fill={LOOK.lampOn} opacity={0.16} />
          <rect x={1} y={8} width={10} height={5} rx={2.5} fill={LOOK.lampOn} opacity={0.16} />
        </pattern>
      </defs>
      {/* The mouth from inside: dark, warmed by what is in it. */}
      <ellipse cx={0} cy={-114} rx={104} ry={13} fill={tint(LOOK.night, LOOK.cane[2], k)} />
      {beads}
      <Body d={BASKET} fill={`url(#${id}b)`} k={k} s={s} />
      <path d={BASKET} fill={`url(#${id}w)`} />
      <Shade id={id} d={BASKET} k={k} top={-114} />
      {/* The rolled rim, catching the light from inside. */}
      <path d="M-110 -116 Q0 -98 110 -116 Q112 -106 104 -104 Q0 -88 -104 -104 Q-112 -106 -110 -116 Z" fill={LOOK.cane[1]} />
      <path d="M-108 -114 Q0 -97 108 -114" stroke={tint(LOOK.cane[0], LOOK.lampHot, k)} strokeWidth={3} fill="none" opacity={0.5 + 0.5 * k} />
      <path d="M-82 -8 Q0 4 82 -8" stroke={LOOK.cane[2]} strokeWidth={6} fill="none" />
    </>
  )
}

function Lota({ id, k, beads, s = 1 }: { id: string; k: number; beads: ReactNode; s?: number }) {
  return (
    <>
      <defs>
        <Grad id={`${id}b`} c={LOOK.brass} />
      </defs>
      <ellipse cx={0} cy={-180} rx={44} ry={8} fill={tint(LOOK.night, LOOK.brass[0], k)} />
      {beads}
      <Body d={LOTA} fill={`url(#${id}b)`} k={k} s={s} />
      {/* The flared lip, a foot ring, a soft highlight down the belly. */}
      <path d="M-46 -182 Q0 -172 46 -182 L36 -168 Q0 -162 -36 -168 Z" fill={`url(#${id}b)`} />
      <path d="M-46 -182 Q0 -172 46 -182" stroke={tint(LOOK.brass[1], LOOK.lampHot, k)} strokeWidth={2.5} fill="none" opacity={0.6 + 0.4 * k} />
      <path d="M-36 -10 Q0 -4 36 -10" stroke={LOOK.brass[3]} strokeWidth={4} fill="none" />
      <ellipse cx={-46} cy={-98} rx={9} ry={34} fill={LOOK.lampHot} opacity={0.22} transform="rotate(14 -46 -98)" />
      <Shade id={id} d={LOTA} k={k} top={-170} />
      {/* An engraved clock on the belly: the time. */}
      <g transform="translate(10 -88)" stroke={LOOK.brass[3]} fill="none" strokeLinecap="round" opacity={0.75}>
        <circle r={30} strokeWidth={3} />
        <circle r={24} strokeWidth={1.2} opacity={0.6} />
        <path d="M0 -24 V-19 M24 0 H19 M0 24 V19 M-24 0 H-19" strokeWidth={2.5} />
        <path d="M0 0 L-11 -9 M0 0 L4 -19" strokeWidth={3.5} />
      </g>
    </>
  )
}

function Chest({ id, k, beads, open, s = 1 }: { id: string; k: number; beads: ReactNode; open: number; s?: number }) {
  const lid = 1 - clamp01(open)
  return (
    <>
      <defs>
        <Grad id={`${id}b`} c={LOOK.wood} v />
        <Grad id={`${id}l`} c={[LOOK.wood[2], LOOK.wood[1]]} v />
        <Grad id={`${id}x`} c={LOOK.brass} />
      </defs>
      {/* The lid, hinged at the back, standing open (open 1) or shut down over the mouth (0). */}
      <g transform={`translate(0 -124) scale(1 ${(1 - 1.85 * lid).toFixed(3)})`}>
        <path d="M-96 0 L96 0 L88 -80 L-100 -76 Z" fill={`url(#${id}l)`} />
        <path d="M-97 -38 L92 -40" stroke={LOOK.wood[2]} strokeWidth={3} opacity={0.8} />
        <path d="M-100 -76 L88 -80" stroke={tint(LOOK.woodLit, LOOK.lampHot, k)} strokeWidth={3} opacity={0.35 + 0.5 * k} />
      </g>
      <path d="M-90 -126 H90 L96 -116 H-96 Z" fill={tint(LOOK.night, LOOK.wood[1], k)} />
      {beads}
      <Body d={BOX} fill={`url(#${id}b)`} k={k} s={s} />
      <path d="M-96 -78 H96 M-96 -38 H96" stroke={LOOK.wood[2]} strokeWidth={3} opacity={0.8} />
      <Shade id={id} d={BOX} k={k} top={-118} />
      <path d="M-94 -116 H94" stroke={tint(LOOK.woodLit, LOOK.lampHot, k)} strokeWidth={3} opacity={0.5 + 0.5 * k} />
      {[[-96, -118], [84, -118], [-96, -12], [84, -12]].map(([a, b], i) => (
        <rect key={i} x={a} y={b} width={12} height={12} rx={2} fill={`url(#${id}x)`} />
      ))}
      {/* A tear-off calendar page pinned to its front: the city's calendar (no words). */}
      <g transform="translate(0 -62)" opacity={0.55 + 0.35 * k}>
        <rect x={-28} y={-34} width={56} height={62} rx={4} fill={tint(LOOK.paperShade, LOOK.wood[2], 0.35)} />
        <rect x={-28} y={-34} width={56} height={14} rx={4} fill={LOOK.rani} />
        <rect x={-16} y={-8} width={32} height={22} rx={3} fill={LOOK.paperInk} opacity={0.55} />
        <circle cx={-14} cy={-36} r={3} fill={LOOK.brass[2]} />
        <circle cx={14} cy={-36} r={3} fill={LOOK.brass[2]} />
      </g>
    </>
  )
}

function Pot({ id, k, beads, s = 1 }: { id: string; k: number; beads: ReactNode; s?: number }) {
  return (
    <>
      <defs>
        <Grad id={`${id}b`} c={LOOK.clay} />
      </defs>
      <ellipse cx={0} cy={-171} rx={50} ry={9} fill={tint(LOOK.night, LOOK.clay[0], k)} />
      {beads}
      <Body d={POT} fill={`url(#${id}b)`} k={k} s={s} />
      <Shade id={id} d={POT} k={k} top={-160} />
      <path d="M-56 -174 Q0 -162 56 -174 Q58 -164 50 -160 Q0 -150 -50 -160 Q-58 -164 -56 -174 Z" fill={LOOK.clay[2]} />
      <path d="M-56 -174 Q0 -162 56 -174" stroke={tint(LOOK.clay[1], LOOK.lampHot, k)} strokeWidth={2.5} fill="none" opacity={0.6 + 0.4 * k} />
      {/* Painted bands and the weather: a sun and a cloud, in lime-white. */}
      <g stroke={LOOK.cream} strokeWidth={3.5} fill="none" opacity={0.5} strokeLinecap="round">
        <path d="M-94 -120 Q0 -136 94 -120" />
        <path d="M-96 -52 Q0 -38 96 -52" />
      </g>
      <g transform="translate(-26 -88)">
        <circle r={13} fill={LOOK.amber} opacity={0.85} />
        <g stroke={LOOK.cream} strokeWidth={3} strokeLinecap="round" opacity={0.7}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i * Math.PI) / 4
            return <path key={i} d={`M${(Math.cos(a) * 19).toFixed(1)} ${(Math.sin(a) * 19).toFixed(1)} L${(Math.cos(a) * 25).toFixed(1)} ${(Math.sin(a) * 25).toFixed(1)}`} />
          })}
        </g>
      </g>
      <path d="M10 -80 Q8 -94 22 -96 Q28 -108 42 -102 Q56 -104 56 -90 Q64 -86 58 -80 Z" fill={LOOK.cream} opacity={0.62} />
      <ellipse cx={-58} cy={-96} rx={10} ry={30} fill={LOOK.lampHot} opacity={0.16} transform="rotate(18 -58 -96)" />
    </>
  )
}

function Jar({ id, k, beads }: { id: string; k: number; beads: ReactNode }) {
  return (
    <>
      <defs>
        <Grad id={`${id}g`} c={[LOOK.glass.clear, LOOK.glass.reflect, LOOK.glass.edge]} o={[0.2, 0.06, 0.24]} />
        <Grad id={`${id}x`} c={LOOK.brass} />
      </defs>
      <path d={JAR} fill={`url(#${id}g)`} />
      <Glow x={0} y={-50} r={120} color={LOOK.amber} k={k * 0.5} />
      {beads}
      {/* The glass: an outline of light, a highlight down its left, a little skyline etched on its front. */}
      <path d="M-80 -24 L-80 -142 Q-80 -168 -58 -172" fill="none" stroke={LOOK.glass.edge} strokeWidth={2.5} opacity={0.45} strokeLinecap="round" />
      <path d="M58 -172 Q80 -168 80 -142 L80 -110" fill="none" stroke={LOOK.rimMachine} strokeWidth={2} opacity={0.3 + 0.45 * k} strokeLinecap="round" />
      <path d="M-62 -140 Q-68 -86 -62 -30" stroke={LOOK.white} strokeWidth={6} opacity={0.14} fill="none" strokeLinecap="round" />
      <path d="M-50 -112 V-128 H-36 V-140 H-20 V-122 H-4 V-150 H12 V-126 H26 V-134 H40 V-112" stroke={LOOK.cream} strokeWidth={2} fill="none" opacity={0.3} strokeLinejoin="round" />
      <rect x={-62} y={-190} width={124} height={20} rx={5} fill={`url(#${id}x)`} />
      <path d="M-60 -189 H60" stroke={tint(LOOK.brass[1], LOOK.lampHot, k)} strokeWidth={2} opacity={0.5 + 0.4 * k} />
    </>
  )
}

/**
 * A bucket: its vessel, feet at the origin, about 160 to 220 wide (VESSEL_GEOM gives each one's measure). `n` beads rest
 * in it (bucketSlot(i, id) gives where); the first `changed` of them are amber (or pass one flag per bead); `values`
 * their brightness (default 1); `land` each bead's squash k (kit impact()). `lit` 0..1 is how much light is inside
 * (default: it brightens as it fills); `gulp` the vessel's own small squash k as beads land; `open` the box's lid.
 */
export function Bucket({ x, y, s = 1, o, id, n = 0, changed = 0, values, land, lit, gulp = 0, open = 1 }: At & {
  id: BucketId; n?: number; changed?: number | boolean[]; values?: number[]; land?: number[]; lit?: number; gulp?: number; open?: number
}) {
  const g = uid(useId())
  const k = clamp01(lit ?? (n > 0 ? 0.3 + 0.12 * n : 0))
  const beads = <Beads id={id} n={n} changed={changed} values={values} land={land} />
  const [sx, sy] = squashOf(gulp, 0.06)
  const V = VESSEL_GEOM[id]
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      {/* Light it spills on the wall behind and on the counter in front. */}
      <Glow x={V.mouth.x} y={id === 'now' ? -90 : V.mouth.y} r={190} color={LOOK.amber} k={k * 0.4} />
      <Shadow x={0} y={2} w={V.w * 0.95} />
      <g transform="scale(1 0.16)">
        <Glow x={0} y={60} r={V.w * 0.75} color={LOOK.amber} k={k * 0.75} />
      </g>
      <g transform={`scale(${sx.toFixed(3)} ${sy.toFixed(3)})`}>
        {id === 'recent' && <Basket id={g} k={k} beads={beads} s={s} />}
        {id === 'time' && <Lota id={g} k={k} beads={beads} s={s} />}
        {id === 'calendar' && <Chest id={g} k={k} beads={beads} s={s} open={open} />}
        {id === 'weather' && <Pot id={g} k={k} beads={beads} s={s} />}
        {id === 'now' && <Jar id={g} k={k} beads={beads} />}
      </g>
    </g>
  )
}

/** Each bucket's small outline mark (kept from the stubs, for a legend or a thumbnail): a basket, a lota, a box, a pot, a jar. */
export const BUCKET_SHAPE: Record<BucketId, string> = {
  recent: 'M-18 -8 Q0 -4 18 -8 L13 14 H-13 Z',
  time: `${circ(0, 4, 13)} M-6 -9 H6 L8 -15 H-8 Z`,
  calendar: box(-17, -10, 34, 24, 3) + ' M-17 -10 L-15 -20 H15 L17 -10',
  weather: 'M-7 -15 H7 L8 -11 C16 -9 18 -2 18 2 C18 10 10 15 0 15 C-10 15 -18 10 -18 2 C-18 -2 -16 -9 -8 -11 Z',
  now: 'M-11 -14 H11 V-10 C15 -10 15 -6 15 -4 V12 C15 15 13 16 11 16 H-11 C-13 16 -15 15 -15 12 V-4 C-15 -6 -15 -10 -11 -10 Z',
}
