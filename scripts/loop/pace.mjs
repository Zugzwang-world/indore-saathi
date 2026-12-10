// The pacing probe (B16, the lead; docs/briefs/B16-loop-round-4.md, "Pacing"). It measures the real thing: each step of
// chapter 6 opened on the dev page under the capture clock, `t` stepped by 100 ms, and every text run of the scene's SVG
// recorded when it first lands (reaches 95% of its own brightest opacity, whole, not clipped by a write, and at rest).
// Runs that land within 150 ms are one landing. It fails any gap shorter than the read time of the landing before it
// (0.9 s + 0.3 s a word; numbers count as words), rows of one table (data-pace="row") closer than 1.4 s once the first
// row had its read time, and a last landing less than 2 s before the step's end. data-pace="off" (the band, the footer, the
// sample words) is not read. A run shown for less than 400 ms in all (a counter ticking past) is not a landing.
//
// Start the dev page first (cd web && npx vite --config src/components/story/loop/dev/vite.config.ts --port 5600), then:
//   node scripts/loop/pace.mjs [--port 5600] [--steps all|1.1,4.1,...] [--every 100] [--json FILE]
//   node scripts/loop/pace.mjs --fit 140      the pace that brings the chapter to 140 s on stage, and the steps whose gaps
//                                             would then break the read time (the measured gaps divided by that pace)
// Exit 1 when any step fails (without --fit).
import { writeFileSync } from 'node:fs'
import { launch } from '../reel/paths.mjs'

const argv = process.argv.slice(2)
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); if (i < 0) return d; const v = argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v }
const port = opt('port', '5600')
const BASE = String(opt('url', `http://localhost:${port}/`))
const EVERY = Number(opt('every', 100))
const FIT = opt('fit', undefined)
const JSON_OUT = opt('json', undefined)
const STEPS = String(opt('steps', 'all'))

/** A step's opening: text carried from the previous end frame, whole within this many ms of the start, is not a landing. */
const OPENING = 600
/** Read time: 0.9 s + 0.3 s a word; numbers count as words, signs (× = · → ÷ + −) do not (the lead, 11 Dec 00:40 [D];
 *  KIT's readMs counts the same way). */
const readMs = (text) => { const n = (text.match(/\S+/g) ?? []).filter((w) => /[\p{L}\p{N}]/u.test(w)).length; return n ? 900 + 300 * n : 0 }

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

/** Every visible text run of the scene's SVG right now: its words, where it sits, how opaque it is, written whole or not,
 *  and its data-pace. */
const runsNow = (page) => page.evaluate(() => {
  const root = document.querySelector('.lp-scenebox') ?? document.body
  const out = []
  for (const el of root.querySelectorAll('svg text')) {
    const words = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (!words) continue
    let o = 1, pace = null, hidden = false, clipped = false
    const r = el.getBoundingClientRect()
    if (r.width <= 0 || r.height <= 0) continue
    for (let n = el; n && n !== root; n = n.parentElement) {
      const cs = getComputedStyle(n)
      if (cs.display === 'none' || cs.visibility === 'hidden') { hidden = true; break }
      o *= parseFloat(cs.opacity || '1')
      const dp = n.getAttribute?.('data-pace')
      if (dp && !pace) pace = dp
      if (n !== el && n.tagName?.toLowerCase() === 'svg' && n.parentElement?.closest('svg')) {
        const cr = n.getBoundingClientRect()
        if (cr.right < r.right - 1 || cr.left > r.left + 1) clipped = true
      }
    }
    if (hidden || o <= 0.02) continue
    out.push({ words, x: Math.round(r.left / 6), y: Math.round(r.top / 6), o, pace, clipped })
  }
  return out
})

/** The words on the end frame the presenter pressed on: the step before, or the last step of the beat before. */
async function prevEndWords(n, k) {
  if (k === 0 && n === 1) return new Set()
  const { ctx, page } = await open(k > 0 ? `beat=${n}&step=${k}&capture` : `beat=${n - 1}&capture`)
  const steps = await page.evaluate(() => window.__scene?.steps ?? [])
  const kk = k > 0 ? k - 1 : steps.length - 1
  if (!steps[kk]) { await ctx.close(); return new Set() }
  await page.evaluate(([tt, st]) => window.__seek(tt, 0, st), [steps[kk].end, kk])
  const set = new Set((await runsNow(page)).map((r) => r.words))
  await ctx.close()
  return set
}

async function probeStep(n, k) {
  const carried = await prevEndWords(n, k)
  const { ctx, page, errors } = await open(`beat=${n}&step=${k + 1}&capture`)
  const info = await page.evaluate(() => ({ steps: window.__scene?.steps ?? [], rate: window.__scene?.rate ?? 1 }))
  if (!info.steps[k]) { await ctx.close(); return null }
  const start = k > 0 ? info.steps[k - 1].end : 0
  const end = info.steps[k].end
  /** key -> { words, pace, frames: [{ t, o, clipped }] } */
  const seen = new Map()
  for (let ms = start; ms <= end + 1; ms += EVERY) {
    const t = Math.min(ms, end)
    await page.evaluate(([tt, st]) => window.__seek(tt, 0, st), [t, k])
    for (const r of await runsNow(page)) {
      const key = `${r.words}@${r.x},${r.y}`
      if (!seen.has(key)) seen.set(key, { words: r.words, pace: r.pace, frames: [] })
      seen.get(key).frames.push({ t, o: r.o, clipped: r.clipped, pace: r.pace })
    }
  }
  await ctx.close()
  // Landings: the first frame a run is at 95% of its own brightest, whole and at rest (same place next frame: a moving run
  // gets a new key each frame, so it never lands until it stops). Runs shown under 400 ms in all are passing counters.
  const landings = []
  // A run's pace is read on the frames it shows, not fixed at first sight (B16, 01:16, from RESULT): KIT's Tile marks its
  // words "off" while it rises and lets them be read once whole, so the frames marked "off" are skipped, not the run.
  for (const s of seen.values()) {
    const live = s.frames.filter((f) => f.pace !== 'off')
    if (!live.length) continue
    const max = Math.max(...live.map((f) => f.o))
    const good = live.filter((f) => !f.clipped && f.o >= 0.95 * max)
    if (good.length * EVERY < 400) continue
    const first = good[0].t
    // The opening (the lead's reading of the rule, 11 Dec 00:40 [D]): text carried from the end frame he pressed on,
    // whole again within the step's first 600 ms, was read there and owes no read time. New text in the opening is a
    // landing like any other.
    if (first <= start + OPENING && carried.has(s.words)) continue
    landings.push({ t: first, words: s.words, row: good[0].pace === 'row' })
  }
  landings.sort((a, b) => a.t - b.t)
  const groups = []
  for (const l of landings) {
    const g = groups[groups.length - 1]
    if (g && l.t - g.t <= 150) { g.words.push(l.words); g.row = g.row && l.row }
    else groups.push({ t: l.t, words: [l.words], row: l.row })
  }
  const fails = []
  let fastest = null
  // The row rule, as KIT's paceOf has it: a table's first row needs its full read time; every later row of that table
  // needs 1.4 s before whatever lands next.
  let rowsSeen = 0
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i]
    const words = g.words.join(' ')
    if (i + 1 < groups.length) {
      const nx = groups[i + 1]
      const gap = Math.round((nx.t - g.t) / info.rate) // wall ms on stage
      const need = g.row && rowsSeen > 0 ? 1400 : readMs(words)
      if (g.row) rowsSeen++
      const slack = gap - need
      if (fastest === null || slack < fastest.slack) fastest = { at: g.t - start, gap, need, slack, words: words.slice(0, 60) }
      if (gap < need) fails.push(`${(g.t - start) / 1000}s "${words.slice(0, 70)}" → ${(nx.t - start) / 1000}s "${nx.words.join(' ').slice(0, 50)}": ${gap} ms < ${need} ms`)
    }
  }
  const last = groups.length ? groups[groups.length - 1].t : start
  if (groups.length && (end - last) / info.rate < 2000) fails.push(`last landing at ${(last - start) / 1000}s, ${end - last} ms before the end (< 2000)`)
  return { step: `${n}.${k + 1}`, len: end - start, rate: info.rate, landings: groups.length, fastest, fails, errors }
}

async function stepList() {
  const all = []
  for (let n = 1; n <= 6; n++) {
    const { ctx, page } = await open(`beat=${n}&capture`)
    const steps = await page.evaluate(() => window.__scene?.steps ?? [])
    await ctx.close()
    steps.forEach((s, k) => all.push({ n, k, len: s.end - (k > 0 ? steps[k - 1].end : 0) }))
  }
  return all
}

const list = await stepList()
const want = STEPS === 'all' ? list : list.filter((s) => STEPS.split(',').includes(`${s.n}.${s.k + 1}`))
const results = []
for (const s of want) {
  const r = await probeStep(s.n, s.k)
  if (!r) continue
  results.push(r)
  const f = r.fastest
  console.log(`${r.step}  ${(r.len / 1000).toFixed(1)} s at rate ${r.rate}  ${r.landings} landings  fastest gap: ${f ? `${f.gap} ms (needs ${f.need}) at ${(f.at / 1000).toFixed(1)}s "${f.words}"` : '-'}  ${r.fails.length ? `FAIL ${r.fails.length}` : 'pass'}`)
  for (const x of r.fails) console.log(`    ${x}`)
  if (r.errors.length) console.log(`    page errors: ${r.errors.slice(0, 3).join(' | ')}`)
}
await browser.close()

if (FIT) {
  const target = Number(FIT) * 1000
  const total = results.reduce((s, r) => s + r.len / r.rate, 0)
  const pace = total / target
  console.log(`\nchapter's steps on stage now: ${(total / 1000).toFixed(1)} s. To fit ${FIT} s: pace ${pace.toFixed(3)} (every step ${pace > 1 ? 'faster' : 'slower'} by ${Math.abs((pace - 1) * 100).toFixed(1)}%).`)
  const broken = results.filter((r) => r.fastest && r.fastest.gap / pace < r.fastest.need)
  console.log(broken.length ? `steps whose gaps would then break the read time: ${broken.map((r) => `${r.step} (fastest ${Math.round(r.fastest.gap / pace)} ms < ${r.fastest.need})`).join(', ')}` : 'no step would break the read time.')
}
if (JSON_OUT) writeFileSync(String(JSON_OUT), JSON.stringify(results, null, 1))
const failed = results.filter((r) => r.fails.length)
if (!FIT && failed.length) { console.log(`\n${failed.length} step(s) fail the pacing rule.`); process.exit(1) }
