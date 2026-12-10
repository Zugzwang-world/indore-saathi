// Beat 1's cue sheets (B16 EDGE; docs/briefs/B16-loop-round-4.md, "Pacing", R81). Both steps keep round 3's choreography;
// what changed is when things land. 1.1 lasts 10 s (it was 8): its three words in the hold get their read time before 1.2
// rises. 1.2 runs its old choreography through a time warp (WARP: [step ms, old ms] knots): the throws slow to 0.9 s or
// more, and the clock pauses (the life clock still breathes) while each name is read. Every landing below is checked by
// paceOf, and by scripts/loop/pace.mjs on the page. The citizens' words on the cards are data-pace="off".
import { paceOf, type CueSheet } from '../../kit/info'

/** 1.2's warp: [ms on the step's clock, ms on round 3's clock]. Monotone; flat stretches of the old clock are pauses. */
export const WARP: [number, number][] = [
  [0, 0], [450, 450],
  // the rise, and the three cards lifting to the chief: 0.9 s (was 0.75)
  [1350, 1200],
  // "The chief" lands (1.9 s old)
  [2050, 1900],
  // he reads the bins card while his name is read; thrown to Sanitation (0.95 s); its name lands
  [3550, 2250], [4500, 2900], [4720, 3120],
  // the jam's card read while that name is read; thrown to Traffic (0.9 s); its name lands
  [5920, 3330], [6820, 3620], [7040, 3840],
  // the dark road's card read and torn; the halves thrown (0.9 s); the two names land on a still frame
  [8240, 4600], [9140, 5050], [9360, 5270],
  // their acts (a torch, a bulb), a pause on the still frame, then the pull back to the whole flow: the four that wait
  // and the agents' label land together (old 6750)
  [9800, 5710], [9830, 5740], [10560, 5750], [11560, 6750],
  // a pause for those 13 words, then the others step back and "We follow this one." lands (old 7550); 2 s of rest
  [16110, 6850], [18810, 9550],
]
/** The old clock's last moment (the camera and every pose are at rest well before it). */
export const OLD_END = WARP[WARP.length - 1][1]

/** Round 3's ms for a ms of the step's clock. */
export function oldOf(ms: number): number {
  if (ms <= 0) return ms
  for (let i = 1; i < WARP.length; i++) {
    const [n1, o1] = WARP[i], [n0, o0] = WARP[i - 1]
    if (ms <= n1) return o0 + ((o1 - o0) * (ms - n0)) / (n1 - n0)
  }
  return OLD_END + (ms - WARP[WARP.length - 1][0])
}
/** The step's ms for a ms of round 3's clock (for the sheet). */
export function newOf(old: number): number {
  for (let i = 1; i < WARP.length; i++) {
    const [n1, o1] = WARP[i], [n0, o0] = WARP[i - 1]
    if (old <= o1 && o1 > o0) return n0 + ((n1 - n0) * (old - o0)) / (o1 - o0)
  }
  return WARP[WARP.length - 1][0]
}

/** 1.1, on its own clock (unchanged choreography; only its length and two labels' times changed). */
export const CUES_11: CueSheet = {
  id: '1.1',
  len: 10000,
  cues: [
    { at: 1350, dur: 450, words: 'BCC, summit night 14 Dec 2026 Sample reports', kind: 'text', note: 'the place, the date and the sample tag, together' },
    { at: 1080, dur: 710, words: '', kind: 'shape', off: true, note: "the bins report leaves the phone and opens (the citizen's words)" },
    { at: 3030, dur: 610, words: '', kind: 'shape', off: true, note: "the jam's report" },
    { at: 6130, dur: 680, words: '', kind: 'shape', off: true, note: "the dark road's report" },
    { at: 7590, dur: 400, words: 'Bins overflowing Jam at Gate 2 Dark road', kind: 'text', note: 'the hold: the three, over their places' },
  ],
}

/** 1.2, on the step's clock (newOf the old landings). */
export const CUES_12: CueSheet = {
  id: '1.2',
  len: WARP[WARP.length - 1][0],
  cues: [
    { at: newOf(450), dur: newOf(1200) - newOf(450), words: '', kind: 'travel', note: 'the three cards rise to the chief' },
    { at: newOf(1500), dur: newOf(1900) - newOf(1500), words: 'The chief', kind: 'text' },
    { at: newOf(2250), dur: newOf(2900) - newOf(2250), words: '', kind: 'travel', note: 'the bins card to Sanitation' },
    { at: newOf(2900), dur: newOf(3120) - newOf(2900), words: 'Sanitation', kind: 'text' },
    { at: newOf(3330), dur: newOf(3620) - newOf(3330), words: '', kind: 'travel', note: "the jam's card to Traffic" },
    { at: newOf(3620), dur: newOf(3840) - newOf(3620), words: 'Traffic', kind: 'text' },
    { at: newOf(4600), dur: newOf(5050) - newOf(4600), words: '', kind: 'travel', note: "the dark road's halves to Women safety and Streetlights" },
    { at: newOf(5050), dur: newOf(5270) - newOf(5050), words: 'Women safety Streetlights', kind: 'text' },
    { at: newOf(6350), dur: newOf(6750) - newOf(6350), words: "Water Roads Emergency Event ops Eight AI agents · Four on tonight's reports", kind: 'text', note: 'the four that wait and the label, together' },
    { at: newOf(7100), dur: newOf(7550) - newOf(7100), words: 'We follow this one.', kind: 'text' },
  ],
}

if (import.meta.env?.DEV) { for (const s of [CUES_11, CUES_12]) { const p = paceOf(s); if (p.length) console.warn(`[pace ${s.id}]`, p) } }
