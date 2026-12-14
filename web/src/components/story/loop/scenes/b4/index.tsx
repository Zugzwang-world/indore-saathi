// Beat 4 (B18; docs/briefs/B18-final-polish.md, "Decision trees learn the patterns" and "The forecast moves the chief's
// list"). Two screens on one quiet dark backdrop, composed by the lead (engine/parts.tsx):
//   tree  6 blocks, TREE: `export const part: Part` from one.tsx (blocks tree-q1 .. tree-q5, tree-answer)
//   list  4 blocks, LIST: `export const part: Part` from climb.tsx (blocks list-arrive, list-severity, list-priority,
//         list-climb)
// The backdrop (the machine sky) is drawn here, behind both: a screen's Scene draws no backdrop of its own. This file
// imports only `part` from each; until a lane's part has its blocks, asScreen cuts it into loop.json's.
import type { ReactElement } from 'react'
import { TIME } from '../../art'
import { asScreen, beatOfParts } from '../../engine/parts'
import type { SceneArgs, SceneModule } from '../../engine/types'
import { part as list } from './climb'
import { part as tree } from './one'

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
