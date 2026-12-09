// B14 KIT: where a step's frame time goes. Plays the step under the capture clocks (as ablate.mjs) with Chrome's
// sampling profiler on, then sums self time by function and by source file (the loop's own files only, and React).
//   node web/src/components/story/loop/kit/dev/hot.mjs --steps 6.1,6.2 [--url http://localhost:5402/] [--top 18]
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(HERE, '../../../../../../..')
const { launch } = await import(join(REPO, 'scripts/reel/paths.mjs'))
const argv = process.argv.slice(2)
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1] }
const BASE = opt('url', 'http://localhost:5402/')
const STEPS = String(opt('steps', '6.1')).split(',').map((s) => s.split('.').map(Number))
const TOP = Number(opt('top', 18))
const OUT2 = process.env.OUT2 ?? '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop2/out/loop-2'
const OUT = resolve(opt('out', join(OUT2, 'kit', 'perf2')))
mkdirSync(OUT, { recursive: true })

const browser = await launch({ args: ['--use-angle=metal', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] })
const report = {}
for (const [n, k] of STEPS) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.goto(`${BASE}?beat=${n}&step=${k}&capture`, { waitUntil: 'networkidle' })
  await page.evaluate(() => Promise.all([window.__ready, document.fonts?.ready]))
  await page.waitForTimeout(200)
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Profiler.enable')
  await cdp.send('Profiler.setSamplingInterval', { interval: 200 })
  await cdp.send('Profiler.start')
  const frames = await page.evaluate(async ([kk, fr]) => {
    const s = window.__scene
    window.__seek(kk > 0 ? s.steps[kk - 1].end : 0, 20000, kk)
    const end = s.steps[kk].end
    let i = 0
    for (; i < 3000 && window.__loop.snap().t < end && window.__loop.snap().state === 'playing'; i++) {
      await new Promise((done) => requestAnimationFrame(() => { window.__tick(fr); const ch = new MessageChannel(); ch.port1.onmessage = () => done(); ch.port2.postMessage(0) }))
    }
    return i
  }, [k - 1, 1000 / 60])
  const { profile } = await cdp.send('Profiler.stop')
  const self = new Map()
  const dt = new Map()
  profile.samples.forEach((id, i) => dt.set(id, (dt.get(id) ?? 0) + (profile.timeDeltas[i] ?? 0)))
  const byFn = new Map()
  const byFile = new Map()
  let total = 0
  for (const node of profile.nodes) {
    const us = dt.get(node.id) ?? 0
    if (!us) continue
    total += us
    const cf = node.callFrame
    const file = (cf.url.split('?')[0].split('/src/components/story/')[1] ?? (cf.url.includes('react-dom') ? 'react-dom' : cf.url.includes('/react') ? 'react' : cf.url ? 'other js' : `(${cf.functionName || 'native'})`))
    const fn = `${cf.functionName || '(anon)'} ${file}:${cf.lineNumber + 1}`
    byFn.set(fn, (byFn.get(fn) ?? 0) + us)
    byFile.set(file, (byFile.get(file) ?? 0) + us)
    self.set(node.id, us)
  }
  const top = (m) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, TOP).map(([k2, v]) => `${(v / 1000 / frames).toFixed(2).padStart(6)} ms/frame  ${k2}`)
  const r = { frames, msPerFrame: +(total / 1000 / frames).toFixed(2), byFile: top(byFile), byFn: top(byFn) }
  report[`${n}.${k}`] = r
  console.log(`\n== ${n}.${k}: ${frames} frames, ${r.msPerFrame} ms of samples a frame\n-- by file\n${r.byFile.join('\n')}\n-- by function\n${r.byFn.join('\n')}`)
  await ctx.close()
}
await browser.close()
writeFileSync(join(OUT, `hot-${STEPS.map((s) => s.join('.')).join('_')}.json`), JSON.stringify(report, null, 1))
