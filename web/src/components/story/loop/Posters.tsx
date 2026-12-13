// The phone's list (B14 ENGINE; docs/briefs/B14-loop-round-2.md, "Sizes"): under 700 px wide, the chapter's last frames one
// under the other, each with its title and its line; the closing page follows (LoopPanel). No blank screen, no sideways
// scroll. Each frame is drawn at its end with life at 0: a still. B18: one poster a SCREEN (its last block), not a beat.
import { BeatDrawing, stageView, useBox } from './engine/drawing'
import { EdgeBox, GrainBox } from './engine/skin'
import { beatOf, lineOf, screensOf, spanOf, titleOf } from './engine/store'
import { EDGE } from './art'

function Poster({ at, step, n }: { at: number; step: number; n: number }) {
  const [ref, [w, h]] = useBox<HTMLDivElement>()
  const b = beatOf(at)
  return (
    <li className="lp-poster">
      <h3 className="lp-title"><span>{n}</span>{titleOf(at, step)}</h3>
      <p className="lp-line">{lineOf(at, step)}</p>
      <div ref={ref} className="lp-poster-art">
        {b && w > 0 && <BeatDrawing at={at} t={spanOf(at, step)[1]} step={step} life={0} view={stageView(w, h).view} uid={`lpp${at}-${step}`} />}
        {b && w > 0 && <><EdgeBox k={EDGE.o} /><GrainBox /></>}
      </div>
    </li>
  )
}

export default function Posters() {
  const list: { at: number; step: number }[] = []
  for (const at of [1, 2, 3, 4, 5, 6]) for (const sc of screensOf(at)) list.push({ at, step: sc[sc.length - 1] })
  return (
    <ol className="lp-posters">
      {list.map((p, i) => <Poster key={`${p.at}-${p.step}`} at={p.at} step={p.step} n={i + 1} />)}
    </ol>
  )
}
