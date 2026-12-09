// The future page (B13; S4 owns this file): chapter 6's last screen. A stub by the lead.
// `arrived`: he has just stepped onto it, so it builds by itself (at most 8 s). `still`: show it built, at once.
import { words } from './figs'

export default function Future(p: { arrived: boolean; still?: boolean }) {
  void p
  return (
    <div className="lp-future">
      <h2>{words.future.title}</h2>
    </div>
  )
}
