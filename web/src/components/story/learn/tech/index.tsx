// B12 BUILT: chapter 6's last two frames (docs/briefs/B12-stage-round-1.md, "BUILT: how it is built, and the
// closing"). Frame 8, how it is built (R38); frame 9, the closing (R18's statement). LEARN renders them last in
// LearnPanel. Contract placeholder: today's journey and closing inside a Frame.
import type { JSX } from 'react'
import { Frame } from '../Frame'
import { Journey } from '../journey/Journey'
import { ClosingPlate } from '../Closing'

/** Frame 8: how it is built. */
export function BuiltFrame(): JSX.Element {
  return (
    <Frame id="built" title="How one report travels" line="AI reads and words it; code places, merges, routes and checks it.">
      <Journey />
    </Frame>
  )
}

/** Frame 9: the closing. `room` only picks the live map's link; it defaults to the story's demo room. */
export function ClosingFrame({ room = 'demo' }: { room?: string } = {}): JSX.Element {
  return (
    <Frame id="closing" title="Indore Saathi">
      <ClosingPlate room={room} />
    </Frame>
  )
}
