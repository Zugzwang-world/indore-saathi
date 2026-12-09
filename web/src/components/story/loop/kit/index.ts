// B14 KIT (docs/briefs/B14-loop-round-2.md, "The contracts"): what round 1's kit lacked. All of it is a function of t:
// the same every time. Read ./README.md. The timeline bridge is apart, in ./timeline.ts, so a scene that does not use
// GSAP does not load it.
export {
  spring, anticipate, settle, squash, impact, warmUp, pose, track, rush, along, sway, burst, hash, eased, phase,
} from './move'
export type { EaseName, SpringOptions, Pose, PoseKey, BurstOptions, Mote } from './move'
export { Camera, Layer, REST, lensAt, follow, sameTree, useLens } from './Camera'
export type { Shot, Lens } from './Camera'
export { Lights, Glow, Shadow } from './Lights'
export { Count, countText } from './Count'
