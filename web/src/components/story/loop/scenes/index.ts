// The six beats in order (B13; the lead's registry). Each lane owns its beat's file and keeps its default export.
import type { SceneModule } from '../engine/types'
import b1 from './b1-reports'
import b2 from './b2-signals'
import b3 from './b3-history'
import b4 from './b4-trees'
import b5 from './b5-crews'
import b6 from './b6-ninety'

export const BEATS: SceneModule[] = [b1, b2, b3, b4, b5, b6]
