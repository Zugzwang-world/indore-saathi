// SETS: each set's frame budget, as KIT's dev/perf.mjs measures ?busy. Opens the look-at page's ?perf for every set at
// 1920x1080 (the camera moving through its shots, the set's own props running: BCC dusk into night as one OKLab blend,
// or the time held with &still; the machine's pan through its three bays) and steps 360 frames. Measure on a production build:
//   cd web && npx vite build --config src/components/story/loop/sets/dev/vite.config.ts --outDir ../out/loop/sets-dist --emptyOutDir
//   npx vite preview --config src/components/story/loop/sets/dev/vite.config.ts --outDir ../out/loop/sets-dist --port 5417 --strictPort
//   node web/src/components/story/loop/sets/dev/perf.mjs [--url http://localhost:5417/] [--frames 360] [--gpu] [--only bcc]
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(HERE, '../../../../../../..')
const { launch } = await import(join(REPO, 'scripts/reel/paths.mjs'))
const argv = process.argv.slice(2)
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1] }
const BASE = opt('url', 'http://localhost:5417/')
const FRAMES = Number(opt('frames', 360))
const GPU = argv.includes('--gpu')
const ONLY = opt('only', '')
const OUT2 = process.env.OUT2 ?? '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop2/out/loop-2'
const OUT = join(OUT2, 'sets')
mkdirSync(OUT, { recursive: true })

const RUNS = [
  ['bcc (dusk into night, lamp, calm)', 'set=bcc&time=dusk'],
  ['bcc night (still time)', 'set=bcc&time=night&lamp=1&still'],
  ['city', 'set=city'],
  ['machine (pan through three bays)', 'set=machine&part=buckets'],
]
const browser = await launch(GPU ? { args: ['--use-angle=metal', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] } : {})
const res = []
for (const [name, query] of RUNS) {
  if (ONLY && !name.startsWith(ONLY)) continue
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(`${BASE}?${query}&perf`, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__ready === true && typeof window.__kperf === 'function', null, { timeout: 30000 })
  await page.waitForTimeout(400)
  const r = await page.evaluate((n) => window.__kperf(n), FRAMES)
  const line = `${name}${GPU ? ' (gpu flags)' : ''} at 1920x1080, ${r.nodes} SVG nodes: work median ${r.work.median} ms, p95 ${r.work.p95}, worst ${r.work.worst}; gaps median ${r.gaps.median}, worst ${r.gaps.worst}, ${r.over33} over 33 ms of ${r.frames}`
  console.log(line)
  res.push({ name, ...r, line, errors })
  await ctx.close()
}
await browser.close()
writeFileSync(join(OUT, `perf${GPU ? '-gpu' : ''}.json`), JSON.stringify({ when: new Date().toISOString(), runs: res }, null, 1))
console.log(join(OUT, `perf${GPU ? '-gpu' : ''}.json`))
