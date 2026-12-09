// B14 KIT: what each component draws, for the frame budget's per-lane lists. On the dev page under `vite dev` (the
// component names survive), seeks each step to a few moments and walks React's fiber tree: every SVG element is counted
// against the nearest component above it (self count), with its filters, gradients and blend modes, and how many
// elements of each component changed between two frames 1/60 s apart (a MutationObserver). Development only.
//   node web/src/components/story/loop/kit/dev/census.mjs --steps 6.1,6.2 [--url http://localhost:5402/] [--top 12]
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
const TOP = Number(opt('top', 12))
const OUT2 = process.env.OUT2 ?? '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop2/out/loop-2'
const OUT = resolve(opt('out', join(OUT2, 'kit', 'perf2')))
mkdirSync(OUT, { recursive: true })

const browser = await launch({ args: [] })
const report = {}
for (const [n, k] of STEPS) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  await page.goto(`${BASE}?beat=${n}&step=${k}&capture`, { waitUntil: 'networkidle' })
  await page.evaluate(() => Promise.all([window.__ready, document.fonts?.ready]))
  const r = await page.evaluate(async (kk) => {
    const s = window.__scene
    const start = kk > 0 ? s.steps[kk - 1].end : 0
    const end = s.steps[kk].end
    const nameOf = (f) => {
      const t = f.type
      if (!t || typeof t === 'string') return null
      const fn = typeof t === 'function' ? t : t.type ?? t.render
      return fn?.displayName || fn?.name || null
    }
    const rootEl = document.getElementById('root')
    const key = Object.keys(rootEl).find((x) => x.startsWith('__reactContainer'))
    const all = {}
    const changed = {}
    const add = (m, name, field, v = 1) => { const o = (m[name] ??= { els: 0, inst: 0, filters: 0, grads: 0, blend: 0, changed: 0 }); o[field] += v }
    const owner = new Map()
    // one walk: each host element against the nearest named component above it
    const walk = (fiber, comp) => {
      for (let f = fiber; f; f = f.sibling) {
        const nm = nameOf(f)
        let c = comp
        if (nm && !/^(Fragment|Suspense|StrictMode|Provider|Consumer)$/.test(nm)) { c = nm; add(all, nm, 'inst') }
        if (typeof f.type === 'string' && f.stateNode instanceof Element && f.stateNode.closest('svg')) {
          add(all, c, 'els')
          owner.set(f.stateNode, c)
          const el = f.stateNode
          if (el.getAttribute('filter')) add(all, c, 'filters')
          if (/Gradient$/.test(el.tagName)) add(all, c, 'grads')
          if (el.style?.mixBlendMode && el.style.mixBlendMode !== 'normal') add(all, c, 'blend')
        }
        if (f.child) walk(f.child, c)
      }
    }
    const moments = [0.25, 0.5, 0.75].map((u) => Math.round(start + u * (end - start)))
    let frames = 0
    for (const at of moments) {
      window.__seek(at, 20000, kk)
      await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d)))
      walk(rootEl[key].stateNode?.current ?? rootEl[key], '(root)')
      const seen = new Set()
      const mo = new MutationObserver((list) => { for (const m of list) seen.add(m.target) })
      mo.observe(rootEl, { subtree: true, attributes: true, childList: true, characterData: true })
      window.__tick(1000 / 60)
      await new Promise((d) => requestAnimationFrame(() => setTimeout(d, 0)))
      for (const m of mo.takeRecords()) seen.add(m.target)
      mo.disconnect()
      for (const el of seen) {
        let e = el
        while (e && !owner.has(e)) e = e.parentNode
        add(changed, e ? owner.get(e) : '(other)', 'changed')
      }
      frames++
    }
    const rows = Object.entries(all).map(([name, o]) => ({ name, els: Math.round(o.els / frames), inst: Math.round(o.inst / frames), filters: Math.round(o.filters / frames), grads: Math.round(o.grads / frames), blend: Math.round(o.blend / frames), changed: Math.round((changed[name]?.changed ?? 0) / frames) }))
    const total = rows.reduce((a, b) => a + b.els, 0)
    return { total, rows: rows.filter((x) => x.els > 0).sort((a, b) => b.els - a.els) }
  }, k - 1)
  report[`${n}.${k}`] = r
  const fmt = (x) => `${String(x.els).padStart(5)} els  ${String(x.changed).padStart(4)} changed  ${String(x.inst).padStart(3)}x  ${x.filters ? x.filters + ' filters ' : ''}${x.grads ? x.grads + ' grads ' : ''}${x.blend ? x.blend + ' blend ' : ''} ${x.name}`
  console.log(`\n== ${n}.${k}: ${r.total} SVG elements drawn by React\n${r.rows.slice(0, TOP).map(fmt).join('\n')}`)
  await page.close()
}
await browser.close()
writeFileSync(join(OUT, `census-${STEPS.map((s) => s.join('.')).join('_')}.json`), JSON.stringify(report, null, 1))
