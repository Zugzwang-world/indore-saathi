// What the beats share (copied from Fanproof's scenes/common.tsx at 011b2de for B13): name sizes and words set big in
// the drawing. keys, zoom and cam moved to kit.ts (the brief keeps them there); re-exported here for the reference's paths.
import type { ReactElement } from 'react'
import { C, FONT_DISPLAY, GROUND, cam, keys, zoom, type View } from './kit'

export { cam, keys, zoom, GROUND }

/** A name's size in the drawing (rule 10: nothing under 30 units, about 18 px at 1280x720). */
export const nameSize = (v: View, k = 1) => (v.narrow ? 46 : 34) * k / zoom(v)

/** One line, or two of about equal length. */
export function twoLines(text: string, two: boolean): string[] {
  if (!two) return [text]
  const words = text.split(' ')
  let best = [text]
  let diff = Infinity
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ')
    const b = words.slice(i).join(' ')
    if (Math.abs(a.length - b.length) < diff) {
      diff = Math.abs(a.length - b.length)
      best = [a, b]
    }
  }
  return best
}

/** Words set big in the drawing (a name the eye should land on). Cream or amber on the dusk ground, never haze. */
export function Big({ x, y, text, v, o = 1, color = C.fg, k = 1.3, scale = 1, anchor = 'middle' }: { x: number; y: number; text: string; v: View; o?: number; color?: string; k?: number; scale?: number; anchor?: 'start' | 'middle' | 'end' }): ReactElement | null {
  if (o <= 0) return null
  const fs = nameSize(v) * k
  const lines = twoLines(text, v.narrow && text.length > 16)
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(4)})`} opacity={o}>
      <text textAnchor={anchor} fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={fs} fill={color} stroke={C.bg} strokeWidth={8} paintOrder="stroke" strokeLinejoin="round" letterSpacing="-0.01em">
        {lines.map((line, i) => (
          <tspan key={i} x={0} y={(i - lines.length + 1) * fs}>{line}</tspan>
        ))}
      </text>
    </g>
  )
}
