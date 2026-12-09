// The loop's colours (B14 LOOP), every one from ART's tokens (loop/art/, docs/loop2/ART.md): lamp-light, no outlines,
// a rim on the lit side, information is light. Names are the ring's own; the values are ART's, or ART's mixed in OKLab.
import { BRASS, CHIEF, GROUND_SITE, HALL, IRON, LABEL, LAMP, MODEL, NIGHT, REPORT_LIGHT, SHADOW, TIME, WOOD, mixLab } from '../art'

export const RC = {
  night: NIGHT,
  ground: GROUND_SITE,
  shadow: SHADOW,
  ink: IRON.shade,
  inkSoft: IRON.lit,
  /** the track: a road of dusk with a line of light along it */
  track: mixLab(GROUND_SITE, MODEL.dim, 0.55),
  trackEdge: MODEL.dim,
  trackLine: mixLab(MODEL.glow, LAMP.warm, 0.3),
  pad: mixLab(GROUND_SITE, MODEL.dim, 0.35),
  metal: IRON.lit,
  metalDark: IRON.base,
  wall: HALL.wall,
  window: LAMP.glass,
  wood: WOOD.base,
  brass: BRASS.base,
  map: mixLab(TIME.late.ground, MODEL.dim, 0.45),
  mapLine: MODEL.dim,
  cream: LABEL.cream,
  paper: LABEL.cream,
  muted: mixLab(LABEL.cream, MODEL.dim, 0.5),
  dim: mixLab(LABEL.cream, GROUND_SITE, 0.62),
  amber: LAMP.amber,
  amberHot: mixLab(LAMP.glass, LAMP.core, 0.5),
  amberDeep: LAMP.ember,
  rim: LAMP.warm,
  violet: MODEL.glow,
  violetDim: MODEL.dim,
  violetHot: mixLab(MODEL.glow, MODEL.core, 0.6),
  /** the ground the council stands on: a pool of the chief's light */
  floor: mixLab(MODEL.dim, CHIEF, 0.12),
  chief: CHIEF,
  /** the sunrise's rim on the ring's near side (the closing page): TIME.sunrise's rim */
  sunrise: TIME.sunrise.rim,
  /** the three sample reports' lights, in the story's order: the bins, the jam, the dark road */
  three: [REPORT_LIGHT.garbage, REPORT_LIGHT.traffic, REPORT_LIGHT.dark] as const,
} as const
