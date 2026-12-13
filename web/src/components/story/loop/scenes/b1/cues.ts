// Beat 1's cue sheets (B16 EDGE; docs/briefs/B16-loop-round-4.md, "Pacing", R81). Both steps keep round 3's choreography
// and play it through a time warp (knots of [step ms, round 3 ms]), so no pose, shot or card path is redrawn; what changed
// is when things land. Round 2 (the 46 s budget, the lead 00:28): 1.1 plays round 3's evening about 1.4 times as fast
// between the three reports (round 3 played it at 1.3), and lands its three words in the hold; 1.2 throws each card in
// 0.9 s with no pause on a name, and ends on one landing: the dark road's two agents, the label and "We follow this one."
// The four that wait are labels on figures (press 6 names them again): data-pace="off", like the citizens' card words.
import { paceOf, type CueSheet } from '../../kit/info'

type Knots = [number, number][]
/** Round 3's ms for a ms of the step's clock: piecewise linear through the knots, 1:1 past the last. */
function toOld(k: Knots, ms: number): number {
  if (ms <= 0) return ms
  for (let i = 1; i < k.length; i++) {
    const [n1, o1] = k[i], [n0, o0] = k[i - 1]
    if (ms <= n1) return o0 + ((o1 - o0) * (ms - n0)) / (n1 - n0)
  }
  const [n, o] = k[k.length - 1]
  return o + (ms - n)
}
/** The step's ms for a ms of round 3's clock (the first moment it is reached). */
function toNew(k: Knots, old: number): number {
  for (let i = 1; i < k.length; i++) {
    const [n1, o1] = k[i], [n0, o0] = k[i - 1]
    if (old <= o1 && o1 > o0) return Math.round(n0 + ((n1 - n0) * Math.max(0, old - o0)) / (o1 - o0))
  }
  const [n, o] = k[k.length - 1]
  return n + (old - o)
}

/** 1.1's warp. B18 (rule 1, the lead 22:59): round 4's warp at 0.66 of its length, so the block's motion is under 4 s
 *  (its three reports at about 2x round 3, the pull back to the hold at 1.5x). Round 4's words: the hold's three words land at 5.55 s; B18 (rule 1, R99): the block ends 300 ms after
 *  its last motion (5.85 s) and holds there, at rest: the evening's world at old 8,290 is the one 1.2 rises from. */
export const WARP1: Knots = [
  [0, 0], [400, 1000], [1120, 2500], [1290, 2950], [1910, 4150], [2570, 6050], [3070, 7050], [3660, 7990], [3960, 8290],
]
export const oldOf1 = (ms: number) => toOld(WARP1, ms)
export const newOf1 = (old: number) => toNew(WARP1, old)

/** 1.2's warp. B18 (rule 1): the gaps between the throws close up (the read-time rule is retired inside a block), the
 *  rise, the throws and the pull back near round 3's own pace; the last landing at 3.6 s, the block's end 300 ms after.
 *  Round 4's words: the rise and each throw take 0.9 s; the chief reads the bins card while his name is read; the poster pull
 *  back runs a little faster than round 3's; the last landing at 7.17 s; B18 (rule 1): the block ends 300 ms after it (7.47 s). */
export const WARP: Knots = [
  [0, 0], [150, 450], [750, 1200], [1050, 2250], [1550, 2900], [1700, 3120], [1800, 3330], [2050, 3620], [2200, 3840],
  [2400, 4600], [2750, 5050], [3600, 6300], [3900, 6600],
]
/** The old clock's last moment (the camera and every pose are at rest well before it). */
export const OLD_END = WARP[WARP.length - 1][1]
export const oldOf = (ms: number) => toOld(WARP, ms)
export const newOf = (old: number) => toNew(WARP, old)

/** 1.1, on its own clock. */
export const CUES_11: CueSheet = {
  id: '1.1',
  len: WARP1[WARP1.length - 1][0],
  cues: [
    { at: newOf1(1350), dur: newOf1(1800) - newOf1(1350), words: 'Sample reports', kind: 'text', note: 'the sample tag' },
    { at: newOf1(1080), dur: newOf1(1790) - newOf1(1080), words: '', kind: 'shape', off: true, note: "the bins report leaves the phone and opens (the citizen's words)" },
    { at: newOf1(3030), dur: newOf1(3640) - newOf1(3030), words: '', kind: 'shape', off: true, note: "the jam's report" },
    { at: newOf1(6130), dur: newOf1(6810) - newOf1(6130), words: '', kind: 'shape', off: true, note: "the dark road's report" },
    { at: newOf1(7500), dur: newOf1(7990) - newOf1(7500), words: 'Bins overflowing Jam at Gate 2 Dark road', kind: 'text', note: 'the hold: the three, over their places' },
  ],
}

/** 1.2, on the step's clock (newOf the old moments). */
export const CUES_12: CueSheet = {
  id: '1.2',
  len: WARP[WARP.length - 1][0],
  cues: [
    { at: newOf(450), dur: newOf(1200) - newOf(450), words: '', kind: 'travel', note: 'the three cards rise to the chief' },
    { at: newOf(1000), dur: newOf(1300) - newOf(1000), words: 'The chief', kind: 'text', note: 'lands with the rise' },
    { at: newOf(2250), dur: newOf(2900) - newOf(2250), words: '', kind: 'travel', note: 'the bins card to Sanitation' },
    { at: newOf(2900), dur: newOf(3120) - newOf(2900), words: 'Sanitation', kind: 'text' },
    { at: newOf(3330), dur: newOf(3620) - newOf(3330), words: '', kind: 'travel', note: "the jam's card to Traffic" },
    { at: newOf(3620), dur: newOf(3840) - newOf(3620), words: 'Traffic', kind: 'text' },
    { at: newOf(4600), dur: newOf(5050) - newOf(4600), words: '', kind: 'travel', note: "the dark road's halves to Women safety and Streetlights" },
    { at: newOf(5300), dur: newOf(6200) - newOf(5300), words: '', kind: 'shape', note: 'the pull back: the four that wait step in (their names off), the others step back' },
    { at: newOf(5850), dur: newOf(6300) - newOf(5850), words: "Women safety Streetlights Eight AI agents · Four on tonight's reports We follow this one.", kind: 'text', note: 'the last landing' },
  ],
}

if (import.meta.env?.DEV) { for (const s of [CUES_11, CUES_12]) { const p = paceOf(s); if (p.length) console.warn(`[pace ${s.id}]`, p) } }
