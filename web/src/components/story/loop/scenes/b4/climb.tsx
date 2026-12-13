// B18 LIST: "The forecast moves the chief's list" (beat 4's second screen). Stand-in while LIST builds it; imports only
// ANSWER_AT from ./cues and nothing from ./one, so TREE can rewrite its files.
import { stubScreen, type Part } from '../../engine/parts'
import { ANSWER_AT } from './cues'
import { BLOCKS } from './climb.cues'

void ANSWER_AT
export const part: Part = stubScreen(BLOCKS.map((b) => b.id), 'The chief\'s list', 2450)
