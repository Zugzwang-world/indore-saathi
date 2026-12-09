// The phone's list (B14 ENGINE; docs/briefs/B14-loop-round-2.md, "Sizes"): under 700 px wide, the six beats' last frames one
// under the other, each with its title and its last step's line; the closing page follows (LoopPanel). No blank screen, no
// sideways scroll. Each frame is drawn at its beat's end with life at 0: a still.
import { BeatDrawing, stageView, useBox } from './engine/drawing'
import { EdgeBox, GrainBox } from './engine/skin'
import { beatOf, lengthOf, lineOf, titleOf } from './engine/store'
import { EDGE } from './art'

function Poster({ at }: { at: number }) {
  const [ref, [w, h]] = useBox<HTMLDivElement>()
  const b = beatOf(at)
  const last = b ? b.steps.length - 1 : 0
  return (
    <li className="lp-poster">
      <h3 className="lp-title"><span>{at}</span>{titleOf(at)}</h3>
      <p className="lp-line">{lineOf(at, last)}</p>
      <div ref={ref} className="lp-poster-art">
        {b && w > 0 && <BeatDrawing at={at} t={lengthOf(at)} step={last} life={0} view={stageView(w, h).view} uid={`lpp${at}`} />}
        {b && w > 0 && <><EdgeBox k={EDGE.o} /><GrainBox /></>}
      </div>
    </li>
  )
}

export default function Posters() {
  return (
    <ol className="lp-posters">
      {[1, 2, 3, 4, 5, 6].map((at) => <Poster key={at} at={at} />)}
    </ol>
  )
}
