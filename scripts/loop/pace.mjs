// The pacing probe (B18, the lead; docs/briefs/B18-final-polish.md, rule 1 "One block, one press"). It measures the real
// thing: each block (engine step) of chapter 6 opened on the dev page under the capture clock, the life clock held at 0,
// `t` stepped by --every ms (100) across the block, and the scene's SVG compared frame to frame. The block's last motion is
// the last frame that differs from the one before. It fails a block whose motion runs past 4,000 ms at its rate, or that
// ends more than 300 ms after its last motion (one sampling step of slack). It reports each screen's presses and seconds
// and the chapter's (the read-time rule of B16 is retired inside a block).
//
// Start the dev page first (cd web && npx vite --config src/components/story/loop/dev/vite.config.ts --port 5700), then:
//   node scripts/loop/pace.mjs [--port 5700] [--steps all|2.1,4.6,...] [--every 100] [--json FILE]
// Exit 1 when any block fails.
import { readFileSync, writeFileSync } from 'node:fs'
import { launch, REPO } from '../reel/paths.mjs'

const argv = process.argv.slice(2)
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); if (i < 0) return d; const v = argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v }
const port = opt('port', '5700')
const BASE = String(opt('url', `http://localhost:${port}/`))
const EVERY = Number(opt('every', 100))
const JSON_OUT = opt('json', undefined)
const STEPS = String(opt('steps', 'all'))
const MAX_BLOCK = 4000
const TAIL = 300

const words = JSON.parse(readFileSync(`${REPO}/web/content/story/loop.json`, 'utf8'))
const screenOf = (n, k) => words.beats?.[n - 1]?.steps?.[k]?.screen ?? `${n}.${k + 1}`

const browser = await launch({ args: ['--disable-partial-raster'] })
async function open(query) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(`${BASE}?${query}`, { waitUntil: 'networkidle' })
  await page.evaluate(() => Promise.all([window.__ready, document.fonts?.ready]))
  await page.waitForTimeout(150)
  return { ctx, page, errors }
}

/** The scene's drawing now, as one string (its SVG markup, numbers rounded to 0.1 so sub-pixel noise is not motion). */
const drawingNow = (page) => page.evaluate(() => {
  const root = document.querySelector('.lp-scenebox svg') ?? document.querySelector('svg')
  return root ? root.outerHTML.replace(/(\d+\.\d)\d+/g, '$1') : ''
})

async function probeBeat(n, ks) {
  const { ctx, page, errors } = await open(`beat=${n}&step=1&capture`)
  const info = await page.evaluate(() => ({ steps: window.__scene?.steps ?? [], rate: window.__scene?.rate ?? 1 }))
  const out = []
  for (const k of ks) {
    if (!info.steps[k]) continue
    const start = k > 0 ? info.steps[k - 1].end : 0
    const end = info.steps[k].end
    let prev = null
    let last = start
    for (let ms = start; ms <= end + 1; ms += EVERY) {
      const t = Math.min(ms, end)
      await page.evaluate(([tt, st]) => window.__seek(tt, 0, st), [t, k])
      const d = await drawingNow(page)
      if (prev !== null && d !== prev) last = t
      prev = d
    }
    const len = end - start
    const motion = last - start
    const tail = end - last
    const fails = []
    if (motion / info.rate > MAX_BLOCK) fails.push(`motion ${motion} ms > ${MAX_BLOCK}`)
    if (tail > TAIL + EVERY) fails.push(`ends ${tail} ms after its last motion (> ${TAIL})`)
    out.push({ step: `${n}.${k + 1}`, id: info.steps[k].id, screen: screenOf(n, k), len, motion, tail, rate: info.rate, fails, errors: [...errors] })
  }
  await ctx.close()
  return out
}

const results = []
for (let n = 1; n <= 6; n++) {
  const { ctx, page } = await open(`beat=${n}&capture`)
  const steps = await page.evaluate(() => window.__scene?.steps ?? [])
  await ctx.close()
  const ks = steps.map((_, k) => k).filter((k) => STEPS === 'all' || STEPS.split(',').includes(`${n}.${k + 1}`))
  if (!ks.length) continue
  for (const r of await probeBeat(n, ks)) {
    results.push(r)
    console.log(`${r.step.padEnd(5)} ${r.id.padEnd(18)} ${(r.len / 1000).toFixed(2)} s  last motion ${(r.motion / 1000).toFixed(2)} s  tail ${r.tail} ms  ${r.fails.length ? `FAIL: ${r.fails.join('; ')}` : 'pass'}`)
    if (r.errors.length) console.log(`      page errors: ${r.errors.slice(0, 2).join(' | ')}`)
  }
}
await browser.close()

const screens = []
for (const r of results) {
  const s = screens[screens.length - 1]
  if (s && s.screen === r.screen) { s.presses++; s.ms += r.len / r.rate }
  else screens.push({ screen: r.screen, presses: 1, ms: r.len / r.rate })
}
console.log('\nscreen        presses  seconds of motion')
for (const s of screens) console.log(`${s.screen.padEnd(14)}${String(s.presses).padStart(5)}  ${(s.ms / 1000).toFixed(1)}`)
const total = results.reduce((a, r) => a + r.len / r.rate, 0)
console.log(`chapter: ${results.length} presses, ${(total / 1000).toFixed(1)} s of motion tapped straight through; with "Do it for me" (1.6 s a hold) ${((total + results.length * 1600) / 1000).toFixed(1)} s.`)
if (JSON_OUT) writeFileSync(String(JSON_OUT), JSON.stringify({ results, screens, total }, null, 1))
const failed = results.filter((r) => r.fails.length)
if (failed.length) { console.log(`\n${failed.length} block(s) fail rule 1.`); process.exit(1) }
