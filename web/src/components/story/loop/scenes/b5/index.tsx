// Beat 5 (B16; docs/briefs/B16-loop-round-4.md, presses 6 and 7). Two steps, each its own lane's part:
//   answers  every department answers the two questions for tonight (ANSWER, b5/answers/)
//   crews    the rows sort by priority; four crews go out (CREWS, b5/cover/)
// The lead composes them (engine/parts.tsx). Round 3's forecast.tsx, crews.tsx and home.tsx stay as material until the
// cleanup at T+125.
import { beatOfParts } from '../../engine/parts'
import { part as answers } from './answers'
import { part as crews } from './cover'

export default beatOfParts([answers, crews], { handIn: { x: 800, y: 200, s: 1 }, handOut: { x: 800, y: 450, s: 1 } })
