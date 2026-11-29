// B9 LEARN: the model's exported files, read once per instance (docs/story/MODEL-SPEC.md, section 7). MODEL writes them
// in web/content/model/; the runtime reads the live bundle and tonight's state, and the evaluation for the B8
// `backtest` field. One model only: B8's history.json and backtest.json are no longer read.
// MODEL's export (web/content/model/, pulled from b9-model). `fixture` marks a stand-in file (none ships).
import bundleJson from '../../content/model/bundle.json' with { type: 'json' }
import stateJson from '../../content/model/state.json' with { type: 'json' }
import evalJson from '../../content/model/eval.json' with { type: 'json' }
import type { AgentId, GbmModel, HourBand, ModelBundle, ModelEval, ModelState, ModelStateRow } from '../../shared/types.js'

export const BUNDLE = bundleJson as unknown as ModelBundle & { fixture?: boolean }
export const STATE = stateJson as unknown as ModelState & { fixture?: boolean }
export const EVAL = evalJson as unknown as ModelEval & { fixture?: boolean }
/** True while the files are LEARN's stand-in (never shipped as the model's numbers). */
export const FIXTURE = Boolean(BUNDLE.fixture || STATE.fixture || EVAL.fixture)

const MODELS = new Map<string, GbmModel>(BUNDLE.models.map((m) => [m.id, m]))
export function modelOf(id: string): GbmModel | undefined {
  return MODELS.get(id)
}

export const rowKey = (agent: AgentId, place: string, slot: HourBand) => `${agent}|${place}|${slot}`
export const ROWS: ModelStateRow[] = STATE.rows
export const ROW_BY_KEY = new Map(ROWS.map((r) => [rowKey(r.agent, r.place_id, r.slot), r]))
export const TTF_BY_KEY = new Map(STATE.ttf_rows.map((r) => [`${r.agent}|${r.place_id}`, r]))
export const STATE_PLACES = new Set(ROWS.map((r) => r.place_id))

/** Feature name → its index in the demand rows and the time-to-fix rows (by name, never by position). */
const index = (names: string[]) => (n: string) => names.indexOf(n)
export const DI = index(STATE.demand_features)
export const TI = index(STATE.ttf_features)
