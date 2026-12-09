// The loop's colours (B14 LOOP), in the chosen look: lamp-light (direction 1, with direction 3's acting). No ink outlines:
// shapes are told apart by their own colour, a rim of warm light on the lit side and a soft shadow; information is light.
// Built from the site's tokens (design/look.json: dusk violet, cream, amber). ART's tokens (loop/art/) take over when they
// land; until then these stand in.
export const RC = {
  night: '#0E0A1C',
  ink: '#140E26',
  inkSoft: '#3A2E55',
  /** the track: a road of dusk with a line of light along it */
  track: '#2B2147',
  trackEdge: '#4A3B6E',
  trackLine: '#C9AEDC',
  pad: '#251C3E',
  metal: '#5A4C78',
  metalDark: '#2E2545',
  wall: '#2A2142',
  window: '#FFD98A',
  wood: '#6B4A3A',
  brass: '#B98A3E',
  map: '#2B2448',
  mapLine: '#4A3D6C',
  cream: '#FFF3E6',
  paper: '#FFF3E6',
  muted: '#A898BC',
  dim: '#6E5F8A',
  amber: '#FFB547',
  amberHot: '#FFE2A8',
  amberDeep: '#E9784A',
  rim: '#FFC27A',
  violet: '#B89CFF',
  violetDim: '#4E3F7A',
  violetHot: '#E4D6FF',
  /** the ground the council stands on: a pool of the chief's light */
  floor: '#3A2C5E',
} as const
