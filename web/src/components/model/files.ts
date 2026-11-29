// B9 LEARN: the model's evaluation files for chapter 6 and /memory (docs/story/MODEL-SPEC.md, section 7). Every number
// the deck shows is read from these three files or from the live forecast, never typed. They load with chapter 6's
// own chunk, not with the page.
// FIXTURE until MODEL's first run lands: then these three read '../../../content/model/*.json' (one line each).
import evalJson from '../../../server/model/fixture/eval.json'
import cardsJson from '../../../server/model/fixture/cards.json'
import decisionsJson from '../../../server/model/fixture/decisions.json'
import type { BaselineId, Checkpoint, CurvePoint, DecisionsFile, MetricSet, ModelCard, ModelEval } from '../../../shared/types'

export const EVAL = evalJson as unknown as ModelEval & { fixture?: boolean }
export const CARDS = cardsJson as unknown as ModelCard[]
export const DECISIONS = decisionsJson as unknown as DecisionsFile & { fixture?: boolean }
/** True while these are LEARN's stand-in numbers: the page then says so in a banner. */
export const FIXTURE = Boolean(EVAL.fixture || DECISIONS.fixture)

export const SIM_LABEL = EVAL.label || "Simulated history, a real model: trained and validated for real on 180 simulated days of Indore. It proves the method, not the city's numbers."
export const BASELINES: BaselineId[] = ['yesterday', 'last_week', 'average']
export const BASELINE_NAME: Record<BaselineId, string> = { yesterday: 'Yesterday', last_week: 'Last week', average: 'Average so far' }

/** The baseline with the lowest error on a checkpoint's test days. */
export function bestBaseline(p: CurvePoint): { id: BaselineId; m: MetricSet } {
  const id = BASELINES.slice().sort((a, b) => p.baselines[a].mae - p.baselines[b].mae)[0]
  return { id, m: p.baselines[id] }
}
export const pointAt = (curve: CurvePoint[], c: Checkpoint) => curve.find((p) => p.checkpoint === c)
export const lastPoint = (curve: CurvePoint[]) => curve[curve.length - 1]

/** "2 Nov" from "2026-11-02". */
export const dayMonth = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
export const pct0 = (x: number) => `${Math.round(x * 100)}%`
export const fix1 = (x: number) => (Math.round(x * 10) / 10).toFixed(1)
export const fix2 = (x: number) => (Math.round(x * 100) / 100).toFixed(2)
/** Thousands with commas, as numbers.json prints them. */
export const int = (x: number) => Math.round(x).toLocaleString('en-IN')
