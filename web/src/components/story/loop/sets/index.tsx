// The three places (B14 contract; SETS). BCC on summit night (bcc.tsx), Indore at night (city.tsx), the machine (machine.tsx).
// Units are the safe area's (1600 x 900, ground at 760); each set is painted far past a fifth wider and taller than it, in
// depth layers for KIT's Camera. Every set exports its anchors (where things stand) and suggested shots; each has a *Lights
// export with its light sources alone, for the scene's KIT `Lights`. docs/loop2/lanes/SETS.md lists every anchor.
export { BccSet, BccLights, BCC_ANCHORS, BCC_CROWD, BCC_SHOTS } from './bcc'
export { CitySet, CityLights, CITY_ANCHORS, CITY_SHOTS, CITY_SQUASH, cityPoint } from './city'
export { GROVE, MachineSet, MachineLights, MACHINE_ANCHORS, MACHINE_BAYS, MACHINE_SHOTS, NICHE_BOX, SHEET_BOX, groveDepth, grovePoint, machineAnchor, type MachinePart } from './machine'
export { SET_HOURS, SET_PERSON_H, SET_GROUND, SET_H, SET_W, TIME_ORDER, castS, palette as setPalette, zoomFor, type SetAnchor, type SetShot, type Time as SetTime } from './common'
