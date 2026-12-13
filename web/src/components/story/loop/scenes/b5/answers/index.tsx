// "Two answers for every place tonight" (B18 SORT; beat 5, blocks answers-reports, answers-fix, answers-priority,
// answers-sort; docs/briefs/B18-final-polish.md, R96 [F], C100, C112, C113, C114). A stranger must be able to say: "Every
// department's model answers two questions for every place. Sorted by priority, the convention centre's rows show: the
// event crowd near the top, the citizen's bins lower down."
// Block 1 the rows with their reports expected; block 2 their hours to fix; block 3 their priority, each sum as written with
// its bar; block 4 the rows fly into priority order, then the centre rows turn red. Nothing is highlighted before the red.
// Times: ./cues.ts. The table: ./table.tsx (shared with the crews screen, which opens on this screen's end frame).
import type { ReactElement } from 'react'
import { LAMP, STAGE } from '../../../art'
import type { Part } from '../../../engine/parts'
import type { SceneArgs } from '../../../engine/types'
import { BLOCKS, LEN } from './cues'
import { Table, stateAt } from './table'

/** The machine's ground with the lamp's faint warmth from above (round 4's, kept: the crews screen covers its map with it). */
export function Ground({ view: v, id }: { view: SceneArgs['view']; id: string }): ReactElement {
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor={LAMP.warm} stopOpacity={0.08} />
          <stop offset="1" stopColor={LAMP.warm} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={v.x} y={v.y} width={v.w} height={v.h} fill={STAGE.machine.bg} />
      <rect x={v.x} y={v.y} width={v.w} height={v.h} fill={`url(#${id})`} />
    </g>
  )
}

function Scene({ t, view, uid }: SceneArgs): ReactElement {
  return (
    <g>
      <Ground view={view} id={`${uid}-answers-lamp`} />
      <Table s={stateAt(t)} />
    </g>
  )
}

export const part: Part = { id: BLOCKS[0].id, len: LEN, blocks: BLOCKS, Scene }
