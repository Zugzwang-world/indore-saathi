// Beat 6 (B16; docs/briefs/B16-loop-round-4.md, presses 8 to 10). Three steps, each its own lane's part:
//   closes  BCC as forecast, the fixes return to the chief, the model improves, the loop closes (CLOSE, b6/closes/)
//   result  three figures and the cost sum over the living street (RESULT, b6/result/)
//   aim     today → 2036 (RESULT, b6/aim/)
// The lead composes them (engine/parts.tsx). Round 3's memory.tsx, question.tsx, ready.tsx, props.tsx, cast.tsx stay as
// material until the cleanup at T+125.
import { beatOfParts } from '../../engine/parts'
import { part as aim } from './aim'
import { part as closes } from './closes'
import { part as result } from './result'

export default beatOfParts([closes, result, aim])
