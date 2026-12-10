// Press 8's cue sheet through the kit's paceOf, from the shell (CLOSE's own check; never part of the build):
//   cd web && node src/components/story/loop/scenes/b6/closes/pace.dev.mjs
// Prints the sheet and paceOf's problems ([] passes).
import { createServer } from 'vite'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '../../../../../../..')
const s = await createServer({ root, configFile: false, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' })
try {
  const m = await s.ssrLoadModule('/src/components/story/loop/scenes/b6/closes/cues.ts')
  console.log('len', m.LEN, 'figureAt', m.FIGURE_AT, 'pops', m.POPS.join(','), 'home', m.HOME)
  for (const c of m.SHEET.cues) console.log(String(c.at).padStart(6), String(c.dur).padStart(5), c.kind.padEnd(6), JSON.stringify(c.words))
  console.log('paceOf:', JSON.stringify(m.PACE))
} finally {
  await s.close()
}
