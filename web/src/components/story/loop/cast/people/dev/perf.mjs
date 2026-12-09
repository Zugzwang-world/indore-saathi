// CAST-P: the walking crowd's frame budget (40 people walking in at 1920x1080), as SETS's perf.mjs measures a set.
// Build and serve the people page (from web/):
//   npx vite build src/components/story/loop/cast/people/dev --config src/components/story/loop/dev/vite.config.ts --outDir ../out/loop/people-dist --emptyOutDir
//   npx vite preview src/components/story/loop/cast/people/dev --config src/components/story/loop/dev/vite.config.ts --outDir ../out/loop/people-dist --port 5418 --strictPort
//   node web/src/components/story/loop/cast/people/dev/perf.mjs [--url http://localhost:5418/] [--frames 360] [--gpu]
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(HERE, '../../../../../../../..')
const { launch } = await import(join(REPO, 'scripts/reel/paths.mjs'))
const argv = process.argv.slice(2)
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1] }
const BASE = opt('url', 'http://localhost:5418/')
const FRAMES = Number(opt('frames', 360))
const GPU = argv.includes('--gpu')
const browser = await launch(GPU ? { args: ['--use-angle=metal', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] } : {})
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
page.on('pageerror', (e) => console.log('page error:', String(e)))
await page.goto(`${BASE}?page=acting&act=perf`, { waitUntil: 'networkidle' })
await page.waitForFunction(() => window.__ready === true && typeof window.__kperf === 'function', null, { timeout: 30000 })
await page.waitForTimeout(400)
const r = await page.evaluate((n) => window.__kperf(n), FRAMES)
console.log(`40 walking in${GPU ? ' (gpu flags)' : ''} at 1920x1080, ${r.nodes} SVG nodes: work median ${r.work.median} ms, p95 ${r.work.p95}, worst ${r.work.worst}; gaps median ${r.gaps.median}, worst ${r.gaps.worst}, ${r.over33} over 33 ms of ${r.frames}`)
await browser.close()
