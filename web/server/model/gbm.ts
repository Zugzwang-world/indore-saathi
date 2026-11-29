// B9 LEARN: the evaluator for the exported gradient-boosted trees (GbmModel; docs/story/MODEL-SPEC.md, sections 7 and 8).
// No dependencies and no runtime imports, so scripts/model/parity.mjs runs this very file under Node's type stripping
// and checks it against Python's predictions (web/content/model/parity.json).
// At node i: a leaf when f[i] < 0 (value v[i]); else go to l[i] when x[f[i]] <= t[i], otherwise r[i] (every feature is
// numeric with no missing values, so this is LightGBM's own rule). raw = base + the sum of each tree's leaf.
import type { GbmModel } from '../../shared/types.js'

/** The raw score: base plus one leaf per tree. */
export function rawScore(m: GbmModel, x: ArrayLike<number>): number {
  let s = m.base
  for (const t of m.trees) {
    const f = t.f
    let i = 0
    while (f[i] >= 0) i = x[f[i]] <= t.t[i] ? t.l[i] : t.r[i]
    s += t.v[i]
  }
  return s
}

/** The prediction: poisson and log_ttf give exp(raw) (reports, hours), binary gives the sigmoid (a probability). */
export function predict(m: GbmModel, x: ArrayLike<number>): number {
  const r = rawScore(m, x)
  return m.objective === 'binary' ? 1 / (1 + Math.exp(-r)) : Math.exp(r)
}

