// B8 MODEL: writes web/content/model/history.json, the pre-aggregated SIMULATED history the server's model reads.
//   node scripts/model/generate.mjs
// Fixed seed: the same places.json gives the same file, byte for byte. The aggregate is counted by the server's own
// code (web/server/model/core.ts, through Node's type stripping), so what ships is what the backtest tests.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { aggregate, eventGroups, LABEL } from '../../web/server/model/core.ts'
import { DAYS, FIRST_DATE, SEED, simulate } from './sim.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const places = JSON.parse(readFileSync(join(ROOT, 'web/content/places.json'), 'utf8'))

export function buildHistory() {
  const sim = simulate(places, SEED)
  const events = sim.events.map((e) => ({ ...e, groups: eventGroups(sim.reports.filter((r) => r.event_id === e.id)) }))
  const agg = aggregate(sim.reports, sim.days, sim.spots, { lastDay: DAYS, events })
  return {
    sim,
    file: {
      label: LABEL,
      note: 'SIMULATED history for central Indore (90 days, fixed seed), pre-aggregated: counts per spot, kind, hour band and day type, recency-weighted, plus time-to-fix histograms and simulated event nights. Plausible planted patterns, not measured data. Never trained on citizens\' data.',
      seed: SEED,
      generator: 'scripts/model/generate.mjs',
      first_date: FIRST_DATE,
      last_date: sim.days[sim.days.length - 1].date,
      ...agg,
    },
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { file } = buildHistory()
  const out = join(ROOT, 'web/content/model/history.json')
  mkdirSync(dirname(out), { recursive: true })
  // Innermost arrays and objects on one line: one slot, one event group per line keeps the file small and its diffs
  // readable.
  const text = JSON.stringify(file, null, 1).replace(/[[{][^[\]{}]*[\]}]/g, (m) => m.replace(/\n\s*/g, ' ').replace(/([[{]) /g, '$1').replace(/ ([\]}])/g, '$1'))
  writeFileSync(out, text + '\n')
  const kb = Math.round(Buffer.byteLength(text) / 1024)
  console.log(`history.json: ${file.reports} simulated reports, ${file.slots.length} slots, ${file.spots.length} spots, ${file.events.length} events, ${kb} KB`)
}
