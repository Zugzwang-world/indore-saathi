// Press 9's cue sheet, "The result, today" (B16 RESULT; beat 6 step 2, `result`). Written before the scene (C79): every
// landing and every travel in order. The times are not typed: `lay` places each cue after the one before has had its
// read time (0.9 s + 0.3 s a word, numbers count; kit/info.tsx readMs), so paceOf() passes by construction and the
// scene reads every time from here (one source). The words are the screen's own strings (loop.json beat 6 through
// say(), round4.result from data.ts), so the read times follow the file when a word changes.
import { PACE, readMs, type Cue, type CueSheet } from '../../../kit/info'
import { round4 } from '../../../data'
import { say } from '../../../figs'

/** One cue with an id the scene looks it up by. `gap`: extra rest before it (ms). */
export interface Item extends Cue { id: string; gap?: number }
type Draft = Omit<Item, 'at'>

/** Room for the probe's 100 ms frames and its 95%-opacity landing (pace.mjs measures the drawn thing). */
const MARGIN = 200

/** Lays cues end to end under the pacing rule as kit/info.tsx's paceOf reads it: gaps are landing to landing (a cue lands
 *  at at + dur); each cue starts once the one before has landed (one thing at a time) and lands once that one has had its
 *  read time (rows of one table: the first row its read time, later rows 1.4 s; a travel carries, it starts none). */
export function lay(start: number, drafts: Draft[], margin = MARGIN): Item[] {
  const out: Item[] = []
  const seen = new Set<string>()
  let land = start, need = 0
  for (const d of drafts) {
    const at = Math.max(land, land + need - d.dur) + (d.gap ?? 0)
    out.push({ ...d, at })
    land = at + d.dur
    const laterRow = d.kind === 'row' && !!d.table && seen.has(d.table)
    need = d.off || d.kind === 'travel' ? 0 : (laterRow ? PACE.row : readMs(bare(d.words))) + margin
    if (d.kind === 'row' && d.table) seen.add(d.table)
  }
  return out
}
/** Signs are not words (the probe since 00:25, KIT's readMs from 01:05): × = · → ÷ + − are read with their numbers. */
export const bare = (w: string) => w.replace(/[×=·→÷+−]/g, ' ')
/** When the last arrival ends (ms). */
export const lastOf = (cues: Cue[]) => cues.reduce((m, c) => Math.max(m, c.at + c.dur), 0)

const safe = (f: () => string) => { try { return f() } catch { return '' } }
const s6 = (k: string) => safe(() => say(6, k))

// ---- words this step needs that loop.json does not hold yet (constants until FIGS adds them) ----------------------------
// WORDS-TODO beat 6 bar_model
export const BAR_MODEL = 'the model'
// WORDS-TODO beat 6 bar_rule
export const BAR_RULE = 'best simple rule'
// WORDS-TODO beat 6 bar_fcfs
export const BAR_FCFS = 'first come, first served'
// WORDS-TODO beat 6 bar_chief
export const BAR_CHIEF = "the chief's plan"
// WORDS-TODO beat 6 cost_rate ("× 92.48" then this, then the rate's date as round4.result.cost.rate_date holds it; ₹ is not a word)
export const COST_RATE = '₹ per USD'

const R = round4.result
/** The three tiles as the screen writes them: the figure from round4.result.tiles (FIGS's string, a pair as "222 against
 *  174"), the label, origin and mark from loop.json beat 6 (say). `bars`: the pair's two bars in the figure's order, each
 *  its value (in proportion), its name and whether it is ours (the model, the chief's plan). */
export interface TileBar { value: number; name: string; ours: boolean }
export interface TileWords { id: 'pin' | 'named' | 'fix'; figure: string; label: string; origin: string; mark: string; bars?: [TileBar, TileBar] }
const mk = (m: string | undefined) => (m === 'Measured' ? s6('measured') : s6('simulated'))
export const TILES: TileWords[] = (['pin', 'named', 'fix'] as const).flatMap((id): TileWords[] => {
  const x = R.tiles.find((y) => y.id === id)
  if (!x) return []
  const base = { id, figure: x.figure, label: s6(`tile_${id}`) || x.label, origin: s6(`tile_${id}_origin`) || x.origin, mark: mk(x.mark) }
  if (id === 'pin' || !x.values) return [base]
  // the figure's order: the model's 222, then the best simple rule's 174; first come first served's 4.41 h, then the chief's plan's 4.01 h
  const bars: [TileBar, TileBar] = id === 'named'
    ? [{ value: x.values[0], name: BAR_MODEL, ours: true }, { value: x.values[1], name: BAR_RULE, ours: false }]
    : [{ value: x.values[0], name: BAR_FCFS, ours: false }, { value: x.values[1], name: BAR_CHIEF, ours: true }]
  return [{ ...base, bars }]
})
const tileWords = (id: TileWords['id']) => {
  const x = TILES.find((y) => y.id === id)
  return x ? [x.mark, x.figure, x.label, ...(x.bars ?? []).map((b) => b.name), x.origin].join(' ') : ''
}
const c = R.cost.s

/** Every string the step lands, as the screen writes it (the scene draws these, the sheet times them). */
export const W = {
  basis: s6('basis'),
  pin: tileWords('pin'),
  named: tileWords('named'),
  fix: tileWords('fix'),
  reports: `${c.n_reports} ${s6('cost_reports')}`,
  ledger: s6('cost_ledger'),
  usd: `÷ ${c.n_reports} = ${c.per_report_usd} ${s6('cost_usd')}`,
  /** line 2, as it lands: the carried 0.0132, × the rate, = ₹1.22 per query (the rate's date and the note under ₹1.22
   *  land with the last line, on the hold) */
  inr: `${c.per_report_usd} × ${c.rate} = ₹${c.per_report_inr} ${s6('cost_per_query')}`,
  rate: `${COST_RATE}, ${R.cost.rate_date}`,
  under: s6('cost_under'),
  month: `₹${c.per_report_inr} × ${c.volume} ${s6('cost_month')} = ${s6('cost_about')} ₹${c.monthly_inr} ${s6('cost_a_month')}`,
}

/** A tile's drawing first (the voice note travels phone to pin; the two bars grow), then KIT's Tile lands whole over its
 *  last 500 ms (figure, label, mark and origin together: Tile with dur 0), so its words are one landing at at + dur. */
export const TILE_PRE = 900
export const TILE_DUR = TILE_PRE + 500

/** The step's cues, in order (budget, lead 00:28: 6.2 at most 17 s at rate 1). The three tiles are rows of one table
 *  (lead 00:34): tile 1 is read in full, tiles 2 and 3 land 1.4 s apart. Each line of the cost sum has its full read time;
 *  the strip, the rate's date and the note under ₹1.22 land with the last line, so the 2 s rest follows them. */
export const ITEMS: Item[] = lay(0, [
  // the calm street comes up behind, dimmed (a shape; tile 1's drawing starts with it)
  { id: 'street', kind: 'shape', dur: 0, words: '' },
  // tile 1: a voice note travels from the phone along the line to the pin; the tile lands whole as it arrives
  { id: 'pin', kind: 'row', table: 'tiles', dur: TILE_DUR, words: W.pin },
  // tile 2: two bars grow in proportion, then the tile lands
  { id: 'named', kind: 'row', table: 'tiles', dur: TILE_DUR, words: W.named },
  // tile 3: the same, first come first served against the chief's plan
  { id: 'fix', kind: 'row', table: 'tiles', dur: TILE_DUR, words: W.fix },
  // cost line 1: thirty slips stream through the three marks into the ledger (a 900 ms travel inside the cue), then
  // "30 test reports", "spend ledger" and "÷ 30 = 0.0132 USD" land together
  { id: 'usd', kind: 'number', dur: 1600, words: `${W.reports} ${W.ledger} ${W.usd}` },
  // cost line 2: 0.0132 × 92.48 = ₹1.22 per query, the largest figure on the screen
  { id: 'inr', kind: 'number', dur: 800, words: W.inr },
  // cost line 3 with the hold's small print: the month, the rate's date, the note under ₹1.22, the strip
  { id: 'month', kind: 'number', dur: 700, words: [W.month, W.rate, W.under, W.basis].join(' ') },
])

export const AT: Record<string, number> = Object.fromEntries(ITEMS.map((x) => [x.id, x.at]))
export const DUR: Record<string, number> = Object.fromEntries(ITEMS.map((x) => [x.id, x.dur]))

/** The sheet: its length is the last arrival plus the 2 s rest (rounded up to 100 ms). */
export const SHEET: CueSheet = {
  id: 'result',
  len: Math.ceil((lastOf(ITEMS) + 2000) / 100) * 100,
  // the words as the rule reads them: signs are not words (bare), so paceOf agrees with pace.mjs before KIT matches it
  cues: ITEMS.map(({ id: _id, gap: _gap, ...cue }) => ({ ...cue, words: bare(cue.words).replace(/\s+/g, " ").trim(), note: _id })),
}
