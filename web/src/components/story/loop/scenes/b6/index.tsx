// Beat 6 (B18; docs/briefs/B18-final-polish.md, "The loop closes", "The economics of the model", "By 2036"). Three screens:
// loop (6 blocks, CLOSE, b6/closes/), economics (4 blocks, ECON, b6/result/), aim (3 blocks, ECON, b6/aim/). The lead
// composes them (engine/parts.tsx); asScreen cuts a part not yet rebuilt into loop.json's blocks.
import { asScreen, beatOfParts } from '../../engine/parts'
import { part as aim } from './aim'
import { part as closes } from './closes'
import { part as result } from './result'

export default beatOfParts([asScreen(closes, 6, 'loop'), asScreen(result, 6, 'economics'), asScreen(aim, 6, 'aim')])
