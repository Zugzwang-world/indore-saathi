// Beat 2's five group icons (B18 TABLES, R91: "a few infographics for each of the 5 buckets... time should get a clock").
// One line style, the screen's own: cream strokes, round ends, a faint fill; no text inside (a word in an icon would sit
// under the type floor). Each is `s` units square, its top left at (x, y); `k` 0..1 fades it in.
import type { BucketId } from '../../data'
import { alpha } from '../../art'
import { C } from '../../engine/kit'

const INK = alpha(C.fg, 0.9)
const FILL = alpha(C.fg, 0.08)
const SW = 3

/** Recent reports: a small stack of three report slips, the front one with its lines of words. */
function Slips() {
  return (
    <g>
      <rect x={16} y={4} width={30} height={36} rx={4} fill={FILL} stroke={alpha(C.fg, 0.45)} strokeWidth={SW} />
      <rect x={10} y={9} width={30} height={36} rx={4} fill={FILL} stroke={alpha(C.fg, 0.65)} strokeWidth={SW} />
      <rect x={4} y={14} width={30} height={36} rx={4} fill={C.bg} stroke={INK} strokeWidth={SW} />
      <path d="M10 25 H28 M10 32 H28 M10 39 H21" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  )
}

/** Time: a clock, its hands at the report's time ("19:10": the hour hand just past seven, the minute hand at two). */
function Clock({ at }: { at: string }) {
  const [h, m] = at.split(':').map(Number)
  const hh = (((h % 12) + (m || 0) / 60) / 12) * Math.PI * 2
  const mm = ((m || 0) / 60) * Math.PI * 2
  const c = 26, r = 22
  const hand = (a: number, l: number) => `M${c} ${c} L${c + Math.sin(a) * l} ${c - Math.cos(a) * l}`
  return (
    <g>
      <circle cx={c} cy={c} r={r} fill={FILL} stroke={INK} strokeWidth={SW} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2, l = i % 3 === 0 ? 5 : 3
        return <path key={i} d={`M${c + Math.sin(a) * (r - 3 - l)} ${c - Math.cos(a) * (r - 3 - l)} L${c + Math.sin(a) * (r - 3)} ${c - Math.cos(a) * (r - 3)}`} stroke={alpha(C.fg, 0.6)} strokeWidth={1.8} strokeLinecap="round" />
      })}
      {Number.isFinite(hh) && <path d={hand(hh, 11)} stroke={INK} strokeWidth={3.4} strokeLinecap="round" />}
      {Number.isFinite(mm) && <path d={hand(mm, 16)} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />}
      <circle cx={c} cy={c} r={2.6} fill={INK} />
    </g>
  )
}

/** Weather: a cloud with rain falling from it. */
function Cloud() {
  return (
    <g>
      <path d="M13 30 a9 9 0 0 1 2-17.6 a12 12 0 0 1 22.4 2.2 a8 8 0 0 1 1.6 15.4 Z" fill={FILL} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M16 37 l-3 8 M26 37 l-3 8 M36 37 l-3 8" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
    </g>
  )
}

/** Calendar: a page with its two rings and a header band, the days as a grid of dots. */
function Page() {
  const dots: [number, number][] = []
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) dots.push([13 + c * 9, 27 + r * 8])
  return (
    <g>
      <rect x={4} y={7} width={44} height={42} rx={5} fill={FILL} stroke={INK} strokeWidth={SW} />
      <path d="M4 18 H48" stroke={INK} strokeWidth={SW} />
      <path d="M15 3 V11 M37 3 V11" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
      {dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 5 ? 3.4 : 2} fill={i === 5 ? C.accent : alpha(C.fg, 0.7)} />)}
    </g>
  )
}

/** Right now: a map pin with its pulse drawn round its foot (still: nothing moves between presses). */
function Pulse() {
  return (
    <g>
      <ellipse cx={26} cy={44} rx={22} ry={6} fill="none" stroke={alpha(C.fg, 0.35)} strokeWidth={2.2} />
      <ellipse cx={26} cy={44} rx={13} ry={3.6} fill="none" stroke={alpha(C.fg, 0.6)} strokeWidth={2.2} />
      <path d="M26 44 C18 33 12 27 12 19 a14 14 0 0 1 28 0 C40 27 34 33 26 44 Z" fill={FILL} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <circle cx={26} cy={19} r={5} fill={INK} />
    </g>
  )
}

/** The icon for a group, `s` units square at (x, y). `at`: the report's time, for the clock. */
export function GroupIcon({ id, x, y, s, k, at }: { id: BucketId; x: number; y: number; s: number; k: number; at: string }) {
  if (k <= 0) return null
  const body = id === 'recent' ? <Slips /> : id === 'time' ? <Clock at={at} /> : id === 'weather' ? <Cloud /> : id === 'calendar' ? <Page /> : <Pulse />
  return <g transform={`translate(${x} ${y}) scale(${s / 52})`} opacity={k}>{body}</g>
}
