// The phone's list (B13 ENGINE; docs/briefs/B13-the-loop.md, "Sizes"): under 700 px wide, the six posters one under the
// other, each with its title and line; the future page follows (LoopPanel). No blank screen, no sideways scroll.
import type { Thread } from './data'
import { BeatDrawing, useBox } from './engine/drawing'
import { viewFor } from './engine/kit'
import { beatOf, lineOf, titleOf } from './engine/store'

function Poster({ at, thread }: { at: number; thread: Thread }) {
  const [ref, [w, h]] = useBox<HTMLDivElement>()
  const b = beatOf(at)
  return (
    <li className="lp-poster">
      <h3 className="lp-title"><span>{at}</span>{titleOf(at)}</h3>
      <p className="lp-line">{lineOf(at)}</p>
      <div ref={ref} className="lp-poster-art">
        {b && w > 0 && <BeatDrawing at={at} t={b.duration} thread={thread} view={viewFor(w, h)} uid={`lpp${at}`} />}
      </div>
    </li>
  )
}

export default function Posters({ thread }: { thread: Thread }) {
  return (
    <ol className="lp-posters">
      {[1, 2, 3, 4, 5, 6].map((at) => <Poster key={at} at={at} thread={thread} />)}
    </ol>
  )
}
