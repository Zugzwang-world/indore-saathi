#!/usr/bin/env node
// design/look.json -> the generated blocks in web/src/styles.css (CSS custom properties) and web/src/lib/look.ts (LOOK).
// The UI bundle builds from web/ alone (Vercel's root), so the tokens are mirrored here instead of read at build time.
// Run from anywhere after look.json changes:  node web/src/lib/look-sync.mjs   (--check: exit 1 when out of step)
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repo = join(here, '..', '..', '..')
const look = JSON.parse(readFileSync(join(repo, 'design', 'look.json'), 'utf8'))
const check = process.argv.includes('--check')

const kebab = (k) => k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
const lines = []
const put = (prefix, obj, keep = () => true) => {
  for (const [k, v] of Object.entries(obj)) {
    if (!keep(k, v)) continue
    lines.push(`  --${prefix}${kebab(k)}: ${typeof v === 'number' ? `${v}px` : v};`)
  }
}
put('', look.colors)
put('kind-', look.kind)
put('map-', look.map, (_, v) => typeof v === 'string' && v.startsWith('#'))
const deva = `"${look.fonts.devanagari}"`
lines.push(`  --font-display: "${look.fonts.display}", ${deva}, ui-rounded, system-ui, sans-serif;`)
lines.push(`  --font-text: "${look.fonts.text}", ${deva}, ui-rounded, system-ui, sans-serif;`)
lines.push(`  --font-hi: ${deva}, "${look.fonts.text}", system-ui, sans-serif;`)
lines.push(`  --font-mono: ${look.fonts.mono}, SFMono-Regular, Menlo, monospace;`)
put('type-', look.type)
put('radius-', look.radius)
put('space-', look.space)
put('shadow-', look.shadow)
put('motion-', look.motion)

const BEGIN_CSS = '/* look:begin, generated from design/look.json by web/src/lib/look-sync.mjs: edit look.json, then run it */'
const END_CSS = '/* look:end */'
const css = `${BEGIN_CSS}\n:root {\n${lines.join('\n')}\n}\n${END_CSS}`

const { notes: _notes, _source, ...tokens } = look
const BEGIN_TS = '// look:begin, generated from design/look.json by web/src/lib/look-sync.mjs: edit look.json, then run it'
const END_TS = '// look:end'
const ts = `${BEGIN_TS}\nexport const LOOK = ${JSON.stringify(tokens, null, 2).replace(/"([A-Za-z_][A-Za-z0-9_]*)":/g, '$1:')} as const\n${END_TS}`

let stale = false
function splice(file, begin, end, block) {
  const path = join(here, '..', file)
  const text = readFileSync(path, 'utf8')
  const a = text.indexOf(begin), b = text.indexOf(end)
  if (a < 0 || b < a) throw new Error(`${file}: no generated block (${begin.slice(0, 16)}... ${end})`)
  const next = text.slice(0, a) + block + text.slice(b + end.length)
  if (next === text) return console.log(`look-sync: ${file} is in step`)
  stale = true
  if (check) return console.log(`look-sync: ${file} is out of step with design/look.json`)
  writeFileSync(path, next)
  console.log(`look-sync: wrote ${file}`)
}
splice('styles.css', BEGIN_CSS, END_CSS, css)
splice(join('lib', 'look.ts'), BEGIN_TS, END_TS, ts)
if (check && stale) process.exit(1)
