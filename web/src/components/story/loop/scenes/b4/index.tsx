// Beat 4, "Decision trees learn the patterns" (B15 TREE; docs/briefs/B15-loop-round-3.md, presses 4 and 5; lane file
// docs/loop3/lanes/TREE.md). Two steps on a quiet dark backdrop, words and lines only (C48):
//   one-tree   tonight's row walks down the first Sanitation tree; every question stays (tree.tsx)
//   seventeen  the 17 models as one table: 8 departments x 2 questions, and one more under them (models.tsx)
// B14's grove, candelabra, "each corrects", error curve, lanterns and tree counts are gone (C51, R68, R69).
import { TIME } from '../../art'
import type { SceneArgs, SceneModule } from '../../engine/types'
import { write } from '../../kit/plain'
import { Seventeen, T2 } from './models'
import { OneTree, T1 } from './tree'

const S2 = T1.end

function Scene({ t, view: v, uid, say, fig }: SceneArgs) {
  const sky = TIME.machine.sky
  const out = 1 - write(t, S2, 500)
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
          {sky.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
        </linearGradient>
      </defs>
      <rect x={v.x} y={v.y} width={v.w} height={v.h} fill={`url(#${uid}-bg)`} />
      {t < S2 + 500 && <OneTree t={t} o={out} say={say} fig={fig} />}
      {t >= S2 && <Seventeen t={t} S={S2} say={say} />}
    </g>
  )
}

const mod: SceneModule = {
  steps: [
    { id: 'one-tree', end: T1.end, keys: [T1.W0 + 900, T1.W0 + 3 * T1.Q + 900, T1.end], figureAt: T1.figureAt },
    { id: 'seventeen', end: S2 + T2.len, keys: [S2 + T2.demand + 1200, S2 + T2.doubt + 600, S2 + T2.len], figureAt: S2 + T2.figureAt },
  ],
  Scene,
}

export default mod
