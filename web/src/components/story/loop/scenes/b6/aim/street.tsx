// The street behind "By 2036" (round 4's, moved here from result/ by B18 ECON: the economics screen's ground went dark).
// Round 3's last frame, the next summit at BCC with every crew in place and the crowd in, held still (life 0) and memoized,
// its own words off. `k` 0..1 brings it up; the scrim keeps it dim.
import { memo, type ReactElement } from 'react'
import type { Summit } from '../../../data'
import { C, type View } from '../../../engine/kit'
import { MemorySky } from '../memory'
import { Ready } from '../ready'
import { END } from '../time'

export function Street({ view, uid, fig, summit, k = 1, dim = 0.55 }: { view: View; uid: string; fig: (k: string) => string; summit: Summit; k?: number; dim?: number }): ReactElement {
  return (
    <g>
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={C.bg} opacity={k} />
      <g opacity={k}>
        <StreetArt view={view} uid={uid} crowd={fig('PLAN_DAY90_CROWD_TIMES')} summit={summit} />
      </g>
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="#0d0a1a" opacity={k * dim} />
    </g>
  )
}

const noWords = () => ''
const StreetArt = memo(function StreetArt({ view, uid, crowd, summit }: { view: View; uid: string; crowd: string; summit: Summit }): ReactElement {
  const figOnly = (key: string) => (key === 'PLAN_DAY90_CROWD_TIMES' ? crowd : '')
  return (
    <g>
      <MemorySky view={view} uid={`${uid}-sky`} />
      <Ready t={END[2]} life={0} view={view} uid={`${uid}-st`} fig={figOnly} say={noWords} summit={summit} clock={false} />
    </g>
  )
}, (a, b) => a.uid === b.uid && a.crowd === b.crowd && a.summit === b.summit
  && a.view.x === b.view.x && a.view.y === b.view.y && a.view.w === b.view.w && a.view.h === b.view.h && a.view.narrow === b.view.narrow)
