// B14 KIT: the frame budget, one thing removed at a time. For each step, back to back in one browser (GPU flags, as
// `capture.mjs perf --gpu`), plays the step on ENGINE's dev page under the capture clocks and measures every frame as
// capture.mjs does, split in two: `js` (the tick: React's render and commit) and `paint` (style, layout, paint, to the
// task after it). Variants are ?kitoff= switches (kit/diag.ts) or other query: base runs first and last, for the noise.
//   node web/src/components/story/loop/kit/dev/ablate.mjs --steps 6.1,6.2 [--variants base,lights,glow,filters,blend,still,motes,all,noskin] [--url http://localhost:5402/]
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
const VARIANTS = String(opt('variants', 'base,lights,glow,filters,blend,still,all,base')).split(',')
const OUT2 = process.env.OUT2 ?? '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop2/out/loop-2'
const OUT = resolve(opt('out', join(OUT2, 'kit', 'perf2')))
mkdirSync(OUT, { recursive: true })
const QUERY = {
  base: '',
  lights: 'kitoff=lights',
  glow: 'kitoff=glow',
  filters: 'kitoff=filters',
  blend: 'kitoff=blend',
  still: 'kitoff=still',
  motes: 'kitoff=motes',
  oldglow: 'kitoff=sharedglow',
  noskin: 'noskin',
  all: 'kitoff=lights,glow,filters,blend,motes&noskin',
}

const browser = await launch({ args: ['--use-angle=metal', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] })
const rows = []
for (const [n, k] of STEPS) {
  for (const v of VARIANTS) {
    const q = QUERY[v] ?? v
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    await page.goto(`${BASE}?beat=${n}&step=${k}&capture${q ? '&' + q : ''}`, { waitUntil: 'networkidle' })
    await page.evaluate(() => Promise.all([window.__ready, document.fonts?.ready]))
    await page.waitForTimeout(200)
    await page.evaluate(() => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = 5000 } })
    const r = await page.evaluate(async ([kk, fr]) => {
      const s = window.__scene
      const start = kk > 0 ? s.steps[kk - 1].end : 0
      const end = s.steps[kk].end
      window.__seek(start, 20000, kk)
      const work = [], js = [], gaps = []
      let last = 0
      for (let i = 0; i < 3000 && window.__loop.snap().t < end && window.__loop.snap().state === 'playing'; i++) {
        await new Promise((done) => {
          requestAnimationFrame((ts) => {
            if (last) gaps.push(ts - last)
            last = ts
            const t0 = performance.now()
            window.__tick(fr)
            const t1 = performance.now()
            const ch = new MessageChannel()
            ch.port1.onmessage = () => { const t2 = performance.now(); work.push(t2 - t0); js.push(t1 - t0); done() }
            ch.port2.postMessage(0)
          })
        })
      }
      const stat = (a) => {
        const b = a.slice(5).sort((x, y) => x - y)
        if (!b.length) return { median: 0, worst: 0 }
        return { median: +b[Math.floor(b.length / 2)].toFixed(1), p95: +b[Math.floor(b.length * 0.95)].toFixed(1), worst: +b[b.length - 1].toFixed(1) }
      }
      return { frames: work.length, work: stat(work), js: stat(js), paint: stat(work.map((w, i) => w - js[i])), over33: gaps.slice(5).filter((g) => g > 33.4).length,
        nodes: document.querySelector('.lp-scenebox svg, .dv-svg')?.querySelectorAll('*').length ?? 0,
        filters: document.querySelectorAll('svg [filter]').length, grads: document.querySelectorAll('svg radialGradient, svg linearGradient').length }
    }, [k - 1, 1000 / 60])
    const line = `${n}.${k} ${v.padEnd(8)} work ${r.work.median}/${r.work.worst}  js ${r.js.median}/${r.js.worst}  paint ${r.paint.median}/${r.paint.worst}  drops ${r.over33}/${r.frames}  nodes ${r.nodes} filters ${r.filters} grads ${r.grads}${errors.length ? '  ERR ' + errors[0].slice(0, 80) : ''}`
    console.log(line)
    rows.push({ step: `${n}.${k}`, variant: v, ...r, errors })
    await ctx.close()
  }
}
await browser.close()
writeFileSync(join(OUT, `ablate-${STEPS.map((s) => s.join('.')).join('_')}.json`), JSON.stringify({ when: new Date().toISOString(), rows }, null, 1))
