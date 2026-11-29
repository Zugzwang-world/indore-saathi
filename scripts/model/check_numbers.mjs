// Runs the real web/server/memory/check.ts (Node's type stripping) on the cases the Python port is tested on.
// Usage: node scripts/model/check_numbers.mjs '<json: [[text, [sources...]], ...]>'  ->  prints a JSON array of results.
import { pathToFileURL } from 'node:url'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const check = await import(pathToFileURL(resolve(here, '../../web/server/memory/check.ts')).href)
const cases = JSON.parse(process.argv[2] ?? '[]')
const out = cases.map(([text, sources]) => {
  const allowed = check.allowedRuns(sources)
  const c = check.checkNumbers(text, allowed)
  return { ok: c.ok, bad_numbers: c.bad_numbers, number_words: c.number_words }
})
console.log(JSON.stringify(out))
