// Beat 4 (B18; docs/briefs/B18-final-polish.md, "Decision trees learn the patterns" and "The forecast moves the chief's
// list"). Two screens on one quiet dark backdrop, composed by the lead (engine/parts.tsx):
//   tree  6 blocks, TREE: `export const part: Part` from one.tsx (blocks tree-q1 .. tree-q5, tree-answer)
//   list  4 blocks, LIST: `export const part: Part` from climb.tsx (blocks list-arrive, list-severity, list-priority,
//         list-climb)
// The backdrop (the machine sky) is drawn here, behind both: a screen's Scene draws no backdrop of its own. Until a lane
// exports its `part`, round 4's step stands in, cut into loop.json's blocks (asScreen).
import type { ReactElement } from 'react'
import { TIME } from '../../art'
import { asScreen, beatOfParts, type Part } from '../../engine/parts'
import type { SceneArgs, SceneModule } from '../../engine/types'
import * as climbMod from './climb'
import { CLIMB, ONE } from './cues'
import * as oneMod from './one'

const legacyTree: Part = { id: 'one-tree', len: ONE.len, Scene: ({ t, say }: SceneArgs) => <oneMod.OneTree t={t} say={say} /> }
const legacyList: Part = { id: 'climb', len: CLIMB.len, Scene: ({ t, say }: SceneArgs) => <climbMod.Climb t={t} say={say} /> }
const tree = (oneMod as unknown as { part?: Part }).part ?? legacyTree
const list = (climbMod as unknown as { part?: Part }).part ?? legacyList

function Sky({ v, uid }: { v: SceneArgs['view']; uid: string }) {
  const sky = TIME.machine.sky
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
          {sky.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
        </linearGradient>
      </defs>
      <rect x={v.x} y={v.y} width={v.w} height={v.h} fill={`url(#${uid}-bg)`} />
    </>
  )
}

const inner = beatOfParts([asScreen(tree, 4, 'tree'), asScreen(list, 4, 'list')])

function Scene(a: SceneArgs): ReactElement {
  return (
    <g>
      <Sky v={a.view} uid={a.uid} />
      <inner.Scene {...a} />
    </g>
  )
}

const mod: SceneModule = { steps: inner.steps, Scene }

export default mod
