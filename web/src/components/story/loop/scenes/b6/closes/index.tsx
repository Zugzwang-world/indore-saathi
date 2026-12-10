// Press 8, "The loop closes" (B16 CLOSE; beat 6 step 1, `closes`). The lead's stand-in at T+0: CLOSE replaces this file and
// keeps the export `part` (engine/parts.tsx's Part, id 'closes'). Its `ring` grows the loop large for the closing lap.
import { stubPart } from '../../../engine/parts'

export const part = stubPart('closes', 20000, 'The loop closes', { large: true, at: 12000, dur: 1200 })
