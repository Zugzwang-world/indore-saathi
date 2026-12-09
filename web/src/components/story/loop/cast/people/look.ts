// The people's colours and light (B14 CAST-P). Direction 1's rendering (lamp-light: no ink outlines, cut shapes each in
// its own colour, a rim on the lit side, a soft contact shadow, the phone's light on the face) with direction 3's faces.
// Colours are d1's (loop/trial/d1/) until ART's tokens land in loop/art/; then this file reads them from there.
// Pure: no clock.
import { C } from '../../engine/kit'

export const LOOK = {
  /** What every colour sinks towards in the dark (night 1). */
  night: '#140E24',
  /** The lamp's rim on the lit side of a figure. */
  rim: '#FFC27A',
  /** A phone's screen and its light on a face. */
  screen: '#FFE9DA',
  screenHot: '#FFF8F0',
  shadow: '#05030A',
  hair: ['#140D19', '#24161E', '#3A2A2E', '#B8B0B4'],
  lip: '#7A3440',
  mouth: '#3A1218',
  tongue: '#B4505A',
  eyeWhite: '#FBF3EA',
  iris: '#3A2014',
  pupil: '#100806',
  blush: '#E36F7E',
  gold: '#E0B060',
  /** Skin, light to deep: Indore's range. */
  skin: ['#E2AE85', '#CC9066', '#B57A52', '#9A6240', '#7E4D31', '#653B25'],
  /** Cloth, in the look's kind colours. */
  teal: '#1C5458',
  rose: '#D4567A',
  roseDeep: '#8E2F55',
  print: '#E8A548',
  cream: '#F3E7D3',
  white: '#ECE6DE',
  khaki: '#B49A6E',
  navy: '#26304A',
  plum: '#5A2E5E',
  leaf: '#3F7A4A',
  marigold: '#F0A030',
  indigo: '#33358A',
  brown: '#6E4428',
  shoe: '#2A1A14',
  agent: C.agent,
} as const

const hex = (c: string): [number, number, number] => {
  const n = parseInt(c.slice(1, 7), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Two hex colours mixed, k 0 (a) to 1 (b). */
export function mixC(a: string, b: string, k: number): string {
  if (k <= 0) return a
  if (k >= 1) return b
  const x = hex(a)
  const y = hex(b)
  let s = '#'
  for (let i = 0; i < 3; i++) s += Math.round(x[i] + (y[i] - x[i]) * k).toString(16).padStart(2, '0')
  return s
}

/** The side of a shape away from the light. */
export const shadeOf = (c: string, k = 0.3) => mixC(c, LOOK.night, k)
/** The side of a shape towards the light. */
export const liftOf = (c: string, rim: string = LOOK.rim, k = 0.22) => mixC(c, rim, k)
