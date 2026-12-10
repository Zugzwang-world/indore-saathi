// CAST-P's throwaway filming: each people page at 1280x720 and 1920x1080 into $OUT2/cast-p/.
// node web/src/components/story/loop/cast/people/dev/shoot.mjs [port] [page[.act][:t],...]  (act.bin:2000 = ?page=act&act=bin&t=2000)
import { mkdirSync } from 'node:fs'
import { launch } from '../../../../../../../../scripts/reel/paths.mjs'

const port = process.argv[2] ?? '5405'
const OUT = process.env.OUT2 ? `${process.env.OUT2}/cast-p` : '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop2/out/loop-2/cast-p'
const pages = (process.argv[3] ?? 'woman,man,face,sizes,crews,crowd,read,auto').split(',')
const sizes = (process.env.SIZES ?? '1280x720,1920x1080').split(',').map((s) => s.split('x').map(Number))
mkdirSync(OUT, { recursive: true })
// EXTRA=side=-1 adds a query (and a tag on the file name), e.g. the sheet lit from the left
const EXTRA = process.env.EXTRA ?? ''
const browser = await launch({ args: ['--disable-partial-raster'] })
for (const [w, h] of sizes) {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  page.on('console', (m) => { if (m.type() === 'error') console.log('console error:', m.text()) })
  page.on('pageerror', (e) => console.log('page error:', e.message))
  for (const spec of pages) {
    const [nm, t] = spec.split(':')
    const [name, ...rest] = nm.split('.')
    const sub = rest.join('.')
    await page.goto(`http://localhost:${port}/?page=${name}${sub ? `&act=${sub}` : ''}${t ? `&t=${t}` : ''}${EXTRA ? `&${EXTRA}` : ''}`)
    await page.waitForSelector('svg')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(150)
    const file = `${OUT}/${name}${sub ? `-${sub.replace(/\./g, '-')}` : ''}${t ? `-t${t}` : ''}${EXTRA ? `-${EXTRA.replace(/[=&]/g, '')}` : ''}-${w}.png`
    await page.screenshot({ path: file })
    console.log(file)
  }
  await page.close()
}
await browser.close()
