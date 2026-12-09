// The three places (B14 contract; SETS). BCC on summit night (bcc.tsx), Indore at night (city.tsx), the machine (machine.tsx).
// Units are the safe area's (1600 x 900, ground at 760); each set is painted far past a fifth wider and taller than it, in
// depth layers for KIT's Camera. Every set exports its anchors (where things stand) and suggested shots. docs/loop2/lanes/SETS.md
// lists the anchors' names and what they mean.
export { BccSet, BCC_ANCHORS, BCC_CROWD, BCC_SHOTS } from './bcc'
export { CitySet, CITY_ANCHORS, CITY_SHOTS, CITY_SQUASH, cityPoint } from './city'
export { MachineSet, MACHINE_ANCHORS, MACHINE_BAYS, MACHINE_SHOTS, SHEET_BOX, machineAnchor, type MachinePart } from './machine'
export { PERSON_H, SET_GROUND, SET_H, SET_W, zoomFor, type SetAnchor, type SetShot } from './common'
