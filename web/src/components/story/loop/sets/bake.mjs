// SETS (B14): bakes BCC's ground plan for the set from web/public/3d/bcc.json (OpenStreetMap, fetched 27 Nov 2026), read only.
// Vite will not import a file under public/ from code, so this writes the fields the set draws, rounded to 0.1 m, beside it.
// Run from the repo:  node web/src/components/story/loop/sets/bake.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const src = resolve(here, '../../../../../public/3d/bcc.json')
const d = JSON.parse(readFileSync(src, 'utf8'))
const r = (v) => Math.round(v * 10) / 10
const pt = ([x, y]) => [r(x), r(y)]
const out = {
  _note: "Baked by sets/bake.mjs from web/public/3d/bcc.json. Metres from BCC's places.json point: x east, y north.",
  source: d.source,
  outline: d.landmark.map(pt),
  labels: Object.fromEntries(Object.entries(d.labels).map(([k, v]) => [k, pt(v)])),
  gate2: pt(d.gate2),
  buildings: d.buildings.map((b) => ({ p: b.p.map(pt), h: r(b.h) })),
  roads: d.roads.map((w) => ({ k: w.k, w: w.w, p: w.p.map(pt) })),
}
writeFileSync(resolve(here, 'bcc.data.json'), JSON.stringify(out))
console.log(`bcc.data.json: outline ${out.outline.length} points, ${out.buildings.length} buildings, ${out.roads.length} roads`)
