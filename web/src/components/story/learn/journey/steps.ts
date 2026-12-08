// R16 (B11): one report's journey, the Rajwada bins report, step by step. Every model id and effort below is the one
// the server code calls today (read-only): web/server/eleven.ts (scribe_v2 and eleven_v4_turbo through fal since 8 Dec
// 2026, DECISIONS 246; frame 8 reads the running names from /api/health, learn/tech/models.ts), web/server/claude.ts
// (claude-sonnet-5-5, medium to understand, low for the spoken reply), web/server/crew/check.ts (photo check,
// medium), web/server/ops/chief.ts (the chief: medium, high when it edits the plan; the agents' lines are templates),
// web/server/model and web/content/model (gradient-boosted trees trained offline, run live in TypeScript).
import { EVAL } from '../../../model/files'
import type { GlyphName } from '../../glyphs'
import numbersRaw from '../../../../../content/numbers.json'

const NUM = numbersRaw as unknown as Record<string, string | undefined>

export type StepId = 'heard' | 'understood' | 'photo' | 'scrub' | 'placed' | 'merged' | 'routed' | 'card' | 'store' | 'chief' | 'model' | 'forecast'

export interface JourneyStep {
  id: StepId
  /** The glyph name in ../../glyphs. */
  icon: GlyphName
  title: string
  /** One plain line on what happens here (at most about 70 characters). */
  line: string
  /** 'ai' when a model runs, 'code' when plain code does the step. */
  kind: 'ai' | 'code'
  /** What runs it, in plain words ("Claude Sonnet 5.5" or "code"). */
  who: string
  effort?: string
  /** The exact model ids, for the hover. */
  ids?: string
  /** A second line for the hover: a model that runs alongside. */
  also?: string
}

export const STEPS: JourneyStep[] = [
  { id: 'heard', icon: 'mic', title: 'Heard', kind: 'ai', who: 'ElevenLabs Scribe v2, through fal', ids: 'scribe_v2',
    line: 'Your voice note becomes text: Hindi, Hinglish or English.' },
  { id: 'understood', icon: 'spark', title: 'Understood and sorted', kind: 'ai', who: 'Claude Sonnet 5.5', effort: 'medium', ids: 'claude-sonnet-5-5',
    line: 'It reads what you mean: full bins, garbage, near Rajwada.' },
  { id: 'photo', icon: 'camera', title: 'Photo checked', kind: 'ai', who: 'Claude Sonnet 5.5', effort: 'medium', ids: 'claude-sonnet-5-5',
    line: 'AI checks your photo shows the problem, with no face or number plate.' },
  { id: 'scrub', icon: 'lock', title: 'Scrubbed', kind: 'code', who: 'code',
    line: 'Names and phone numbers come out before anything is kept.' },
  { id: 'placed', icon: 'pin', title: 'Placed', kind: 'code', who: 'code',
    line: 'The place is found and pinned on the map, by the food stalls.',
    also: 'Then Saathi answers you: Claude Sonnet 5.5 (low) words it, Eleven v4 Turbo speaks it.' },
  { id: 'merged', icon: 'merge', title: 'Merged', kind: 'code', who: 'code',
    line: 'Same kind, close by, same day: neighbours’ reports join one pin.' },
  { id: 'routed', icon: 'agents', title: 'Routed', kind: 'code', who: 'code',
    line: 'The pin goes to the agent that owns it: Sanitation.' },
  { id: 'card', icon: 'cards', title: 'The card', kind: 'code', who: 'code',
    line: 'One card sums it up: what, where, how many reports.' },
  { id: 'store', icon: 'store', title: 'Stored', kind: 'code', who: 'code',
    line: 'Kept anonymously in one shared table; every map updates.' },
  { id: 'chief', icon: 'chief', title: 'The chief and the agents', kind: 'ai', who: 'Claude Sonnet 5.5', effort: 'medium, high to edit the plan', ids: 'claude-sonnet-5-5',
    line: 'The chief plans the work; the Sanitation agent proposes a crew.',
    also: 'The department agents’ own lines are templates: code.' },
  { id: 'model', icon: 'chart', title: 'The model', kind: 'code', who: 'code: trained trees',
    ids: `LightGBM, trained offline on ${EVAL.history.days} simulated days, run live in TypeScript`,
    line: 'Your report becomes one more input to Sanitation’s model.' },
  { id: 'forecast', icon: 'moon', title: 'The forecast', kind: 'code', who: 'code',
    line: 'Tonight’s forecast updates and goes back to the chief.' },
]

/** The beat id each step's element carries (data-beat) and the journey awaits (B11 contract: c6-j-<step>). */
export const beatId = (s: StepId) => `c6-j-${s}`

/** The report that travels (the story's English line, web/src/lib/story.ts). */
export const REPORT_LINE = 'The bins by the food stalls near Rajwada are overflowing'

/** The measured times, read from web/content/numbers.json (the benchmark; never typed): null when a number is missing. */
export const MEASURED = NUM.BENCH_N && NUM.BENCH_DATE === '27 Nov 2026' && NUM.TIME_TO_PIN_MEDIAN_S && NUM.TIME_TO_FIRST_AUDIO_MEDIAN_S
  ? `Measured on ${NUM.BENCH_N} synthetic-voice notes (${NUM.BENCH_DATE}, ElevenLabs direct): a median ${NUM.TIME_TO_PIN_MEDIAN_S} s from voice note to pin, ${NUM.TIME_TO_FIRST_AUDIO_MEDIAN_S} s to Saathi’s spoken reply.`
  : null
