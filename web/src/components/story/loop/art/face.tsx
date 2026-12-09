// B14 ART: the reference face (ART.md, "Faces"). Direction 3's acting (a large head, eyes with whites and pupils, brows
// and a mouth that act) in direction 1's light (no outline; skin tones; a rim on the lit side; the phone's warm light
// from below). CAST-P draws the cast's own faces; this is the model they match. Drawn about the head's centre in a
// head 100 units tall (s scales it). Pure: no clock.
import { FACE, PHONE, SKIN, TIME, inLight, mixLab, type TimeOfDay } from './tokens'

export type Mood = 'neutral' | 'worry' | 'look' | 'ease'

export interface FaceProps {
  x: number
  y: number
  /** The head is 100 units tall at s = 1. */
  s?: number
  mood?: Mood
  /** -1 turned to her right (our left) .. 1 to our right; features slide round the head as on a sphere. */
  yaw?: number
  /** Where she looks, -1..1 each. */
  gaze?: [number, number]
  /** 0 open .. 1 shut. */
  blink?: number
  /** SKIN index, 0 light .. 4 deep. */
  tone?: number
  /** The phone's light on her face from below and in front, 0..1. */
  lit?: number
  time?: TimeOfDay
  /** The side the key light comes from: 1 our right, -1 our left. */
  key?: 1 | -1
}

/** Brow and mouth shapes by mood: inner and outer brow lift (units), mouth curve (+ smiles), mouth open. */
const MOOD: Record<Mood, { inner: number; outer: number; curve: number; open: number; eyeH: number }> = {
  neutral: { inner: 0, outer: 0, curve: 0.6, open: 0, eyeH: 1 },
  worry: { inner: 5, outer: -2.5, curve: -2.2, open: 2.2, eyeH: 1.12 },
  look: { inner: 1.5, outer: 1, curve: -0.6, open: 0, eyeH: 1.08 },
  ease: { inner: -0.5, outer: 1.2, curve: 3.2, open: 0, eyeH: 0.86 },
}

export function RefFace({ x, y, s = 1, mood = 'neutral', yaw = 0, gaze = [0, 0], blink = 0, tone = 2, lit = 0, time = 'night', key = 1 }: FaceProps) {
  const m = MOOD[mood]
  const sk = SKIN[Math.max(0, Math.min(SKIN.length - 1, tone))]
  const T = TIME[time]
  const base = inLight(sk.base, time, 0.45 + 0.3 * lit)
  const litSkin = mixLab(base, PHONE.onFace, 0.55 * lit)
  const R = 38
  const fx = (th: number, r = R) => r * Math.sin(yaw * 0.8 + th)
  const vis = (th: number) => Math.cos(yaw * 0.8 + th)
  const eyes = [-0.42, 0.42].map((th) => ({ th, x: fx(th, 34), c: vis(th) })).filter((e) => e.c > 0.1)
  const noseX = fx(0, 42)
  const mouthX = fx(0, 34)
  const dir = yaw < 0 ? -1 : 1
  const mw = 9 + 6 * Math.cos(yaw * 0.8)
  const gx = gaze[0] * 2.6
  const gy = gaze[1] * 2
  const id = `rf${Math.round(x)}x${Math.round(y)}`
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={`${id}c`}>
          <ellipse cx={0} cy={2} rx={38} ry={46} />
        </clipPath>
        <radialGradient id={`${id}l`} cx="0.5" cy="0.85" r="0.75">
          <stop offset="0" stopColor={PHONE.onFace} stopOpacity={0.85 * lit} />
          <stop offset="1" stopColor={PHONE.onFace} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}s`} x1={key > 0 ? 0 : 1} y1="0" x2={key > 0 ? 1 : 0} y2="0">
          <stop offset="0" stopColor={inLight(sk.shade, time, 0.5)} stopOpacity="0.6" />
          <stop offset="0.45" stopColor={inLight(sk.shade, time, 0.5)} stopOpacity="0.12" />
          <stop offset="0.7" stopColor={inLight(sk.shade, time, 0.5)} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Hair behind (a bun or a braid hangs from here), then the face: a cut shape, the rim on the key's side. */}
      <ellipse cx={-dir * 4} cy={-6} rx={44} ry={48} fill={FACE.hair} />
      <ellipse cx={key * 2.5} cy={2} rx={38} ry={46} fill={T.rim} opacity={0.85} />
      <ellipse cx={0} cy={2} rx={38} ry={46} fill={base} />
      <g clipPath={`url(#${id}c)`}>
        <ellipse cx={0} cy={2} rx={38} ry={46} fill={`url(#${id}l)`} />
        {/* Away from the key, the face turns into shade. */}
        <rect x={-40} y={-46} width={80} height={96} fill={`url(#${id}s)`} />
        {/* Hair over the brow, parted towards the turn. */}
        <path d={`M-44 -4 C-44 -66 46 -66 46 -4 C32 -24 ${fx(0, 20) + 10} -30 ${fx(0, 20)} -22 C${fx(0, 20) - 12} -30 -28 -26 -44 -4 Z`} fill={FACE.hair} />
        <path d={`M${fx(0, 20) - 4} -46 Q${fx(0, 20) + 16} -42 30 -28`} stroke={FACE.hairSheen} strokeWidth={3} fill="none" opacity={0.8} />
      </g>
      {/* Cheeks. */}
      {eyes.map((e, i) => <ellipse key={`c${i}`} cx={e.x} cy={16} rx={8} ry={4.5} fill={FACE.cheek} opacity={0.14 + 0.12 * lit} />)}
      {eyes.map((e, i) => {
        const w = (5 + 6.5 * e.c) * 1.05
        const h = 8.5 * m.eyeH * (1 - blink)
        const inner = e.th < 0 ? 1 : -1
        const ey = 0
        const browIn = -15 - m.inner
        const browOut = -15 - m.outer
        const bL = inner > 0 ? browOut : browIn
        const bR = inner > 0 ? browIn : browOut
        return (
          <g key={i}>
            {/* The eye: a white with a lid line, an iris, a pupil and a catchlight. */}
            <path d={`M${e.x - w} ${ey} Q${e.x} ${ey - h - 1} ${e.x + w} ${ey} Q${e.x} ${ey + h * 0.8} ${e.x - w} ${ey} Z`} fill={mixLab(FACE.white, base, 0.12 - 0.1 * lit)} />
            {h > 1.2 && <circle cx={e.x + gx} cy={ey + gy * 0.5} r={Math.min(5.4, h * 0.7)} fill={FACE.iris} />}
            {h > 1.2 && <circle cx={e.x + gx} cy={ey + gy * 0.5} r={Math.min(3, h * 0.4)} fill={FACE.pupil} />}
            {h > 1.2 && <circle cx={e.x + gx + 1.6} cy={ey + gy * 0.5 - 1.8} r={1.5} fill={FACE.catch} opacity={0.6 + 0.4 * lit} />}
            <path d={`M${e.x - w - 1} ${ey - 0.5} Q${e.x} ${ey - h - 2.2} ${e.x + w + 1} ${ey - 1.5}`} stroke={FACE.lid} strokeWidth={2.8} fill="none" strokeLinecap="round" />
            {/* The brow: the acting. Worry lifts the inner end; ease lifts the outer. */}
            <path d={`M${e.x - w - 1} ${bL} Q${e.x} ${-19 - (m.inner + m.outer) / 2} ${e.x + w + 1} ${bR}`} stroke={FACE.brow} strokeWidth={3.2} fill="none" strokeLinecap="round" />
          </g>
        )
      })}
      {/* Nose: one hooked line. Mouth: a curve that smiles or falls, and opens a little when she is afraid. */}
      <path d={`M${fx(0, 34)} -2 Q${noseX + dir * 3.5} 14 ${noseX - dir * 2} 17`} stroke={mixLab('#3E2630', litSkin, 0.25)} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      {m.open > 0 ? (
        <ellipse cx={mouthX} cy={30} rx={mw * 0.32} ry={m.open} fill={FACE.mouth} />
      ) : (
        <path d={`M${mouthX - mw / 2} 30 Q${mouthX} ${30 + m.curve} ${mouthX + mw / 2} 30`} stroke={mixLab(FACE.lips, base, 0.2)} strokeWidth={2.8} fill="none" strokeLinecap="round" />
      )}
      {/* The ears and a gold stud, on the side that shows. */}
      {[-1.55, 1.55].map((th, i) => vis(th) > 0.05 && (
        <g key={`e${i}`}>
          <ellipse cx={fx(th, 40)} cy={4} rx={4 * vis(th) + 1.5} ry={8} fill={base} />
          <circle cx={fx(th, 40)} cy={18} r={3.4} fill={FACE.gold} />
        </g>
      ))}
    </g>
  )
}
