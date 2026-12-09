// B14 trial, direction 1 "Lamp-light" (docs/loop2/trial/d1.md). One evening in one light, in full colour.
// TrialFrame is a pure picture of t (ms) and life (ms, idle motion only): no clock, no Math.random, no CSS animation.
//   frame 'a': beat 1 step 1, 22:05 on the BCC parking road: the dead lamp, the look back, the phone, the spark.
//   frame 'b': beat 2 step 1, the dark-road report taken apart into the machine's five vessels.
import { FrameA } from './a'
import { FrameB } from './b'
import { Defs, Grain } from './kit'

export default function TrialFrame({ frame, t, life }: { frame: 'a' | 'b'; t: number; life?: number }) {
  const l = life ?? t
  return (
    <svg viewBox="0 0 1600 900" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', background: '#0E0A1C' }}>
      <defs>
        <Defs />
      </defs>
      {frame === 'a' ? <FrameA t={t} life={l} /> : <FrameB t={t} life={l} />}
      <Grain />
    </svg>
  )
}
