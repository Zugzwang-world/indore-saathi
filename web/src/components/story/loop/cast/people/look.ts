// The people's colours and light (B14 CAST-P), read from ART's tokens (loop/art/, docs/loop2/ART.md) and nowhere else:
// skin, cloth, the print, the face's parts, the phone's warm light, the rim by time of day, the crews' uniforms.
// Every blend is in OKLab (mixLab, inLight). Pure: no clock.
import { CANE, CLAY, CLOTH, FACE, IRON, LAMP, LIGHT, NIGHT, PHONE, PRINT, SHADOW, SKIN, STEEL, TIME, WOOD, inLight, mixLab, uniform, type Tone, type TimeOfDay } from '../../art'

export { inLight, mixLab, type TimeOfDay }

export const LOOK = {
  /** What a shade side sinks towards. */
  night: NIGHT,
  shadow: SHADOW,
  /** The phone's screen, and its warm light on a face and a hand (the citizen's amber). */
  screen: PHONE.screen,
  onFace: PHONE.onFace,
  phoneBody: PHONE.body,
  phoneEdge: PHONE.edge,
  hair: [FACE.hair, mixLab(FACE.hair, FACE.hairSheen, 0.35), FACE.hairSheen, STEEL.lit],
  hairSheen: FACE.hairSheen,
  lip: FACE.lips,
  mouth: FACE.mouth,
  eyeWhite: FACE.white,
  iris: FACE.iris,
  pupil: FACE.pupil,
  catch: FACE.catch,
  lid: FACE.lid,
  brow: FACE.brow,
  blush: FACE.cheek,
  gold: FACE.gold,
  /** Skin, light (0) to deep (4): ART's five. */
  skin: SKIN.map((t) => t.base),
  cloth: CLOTH,
  print: PRINT,
  cream: CLOTH.cotton.lit,
  wood: WOOD,
  iron: IRON,
  steel: STEEL,
  cane: CANE,
  clay: CLAY,
  /** A crew vest's reflective bands (ART's uniform). */
  reflect: uniform('sanitation').reflect,
  lampCore: LAMP.core,
  shoe: IRON.base,
  rim: LIGHT.rim,
} as const

/** A colour's three tones: ART's own when it is one of the tokens' bases (skin, cloth), else derived in OKLab. */
const TONES: Map<string, Tone> = new Map()
for (const t of [...SKIN, ...Object.values(CLOTH), WOOD, IRON, STEEL]) TONES.set(t.base.toUpperCase(), t)
export function toneOf(c: string): Tone {
  return TONES.get(c.toUpperCase()) ?? { lit: mixLab(c, '#FFFFFF', 0.25), base: c, shade: mixLab(c, NIGHT, 0.5) }
}

/** The rim's colour at a time of day. */
export const rimAt = (time: TimeOfDay) => TIME[time].rim

/** Kept for the old name: an OKLab mix. */
export const mixC = mixLab
