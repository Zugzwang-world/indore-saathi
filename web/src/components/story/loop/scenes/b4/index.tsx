// Beat 4, "Decision trees learn the patterns" (B16 TREE; docs/briefs/B16-loop-round-4.md, presses 4 and 5; lane file
// docs/loop4/lanes/TREE.md). Two steps on a quiet dark backdrop:
//   one-tree  the strip's three counts, the tree read check by check on five gauges, the answer (one.tsx)
//   climb     the answer becomes a priority; our row climbs the chief's list (climb.tsx)
// Every time is the cue sheet's (cues.ts): one source, paceOf [] on both.
import { TIME } from '../../art'
import type { SceneArgs, SceneModule } from '../../engine/types'
import { Climb } from './climb'
import { CLIMB, ONE } from './cues'
import { OneTree } from './one'

const S2 = ONE.len

function Scene({ t, view: v, uid, say }: SceneArgs) {
  const sky = TIME.machine.sky
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
          {sky.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
        </linearGradient>
      </defs>
      <rect x={v.x} y={v.y} width={v.w} height={v.h} fill={`url(#${uid}-bg)`} />
      {t <= S2 ? <OneTree t={t} say={say} /> : <Climb t={t - S2} say={say} />}
    </g>
  )
}

const mod: SceneModule = {
  steps: [
    { id: 'one-tree', end: ONE.len, keys: [ONE.end('strip') + 600, ONE.end('check2') + 400, ONE.len], figureAt: ONE.end('answer') },
    { id: 'climb', end: S2 + CLIMB.len, keys: [S2 + CLIMB.end('sum') + 400, S2 + CLIMB.end('list') + 600, S2 + CLIMB.len], figureAt: S2 + CLIMB.end('arrive') },
  ],
  Scene,
}

export default mod
