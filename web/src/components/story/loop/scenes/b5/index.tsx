// Beat 5 (B18; docs/briefs/B18-final-polish.md, "Two answers for every place tonight" and "Crews go out before the
// complaints"). Two screens, both SORT's: answers (4 blocks, b5/answers/) and crews (3 blocks, b5/cover/). The lead composes
// them (engine/parts.tsx); asScreen cuts a part not yet rebuilt into loop.json's blocks.
import { asScreen, beatOfParts } from '../../engine/parts'
import { part as answers } from './answers'
import { part as crews } from './cover'

export default beatOfParts([asScreen(answers, 5, 'answers'), asScreen(crews, 5, 'crews')], { handIn: { x: 800, y: 200, s: 1 }, handOut: { x: 800, y: 450, s: 1 } })
