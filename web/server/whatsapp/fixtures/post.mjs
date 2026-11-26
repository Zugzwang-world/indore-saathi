#!/usr/bin/env node
// Post the inbound fixtures (Meta's documented webhook shapes) to a deployment's /api/whatsapp in dry-run mode.
//   node web/server/whatsapp/fixtures/post.mjs <deployment-url> [--room bench-api2] [--run <id>] [--nowait] [name ...]
// Names: text location image audio audio-duplicate status sticker (default: text location image status sticker).
// Each message id gets the run id appended (a fresh run is not taken for a repeat delivery); the duplicate shares the
// audio's id. Timestamps are set to now. Requests go through `vercel curl` (protected previews) with ?wait=1, so each
// answer says what happened: turn, duplicate, polite, ignored, with the pin and the outbox ids. --nowait posts as Meta
// does: the 200 comes back at once and the work runs after it (waitUntil); read the outbox to see it.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const base = args.shift()
if (!base || !/^https:\/\//.test(base)) {
  console.error('usage: post.mjs <https://deployment-url> [--room bench-api2] [--run id] [name ...]')
  process.exit(2)
}
let room = 'bench-api2'
let run = Date.now().toString(36)
let wait = true
const names = []
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--room') room = args[++i]
  else if (args[i] === '--run') run = args[++i]
  else if (args[i] === '--nowait') wait = false
  else names.push(args[i])
}
if (!names.length) names.push('text', 'location', 'image', 'status', 'sticker')

const dir = mkdtempSync(join(tmpdir(), 'wa-fixtures-'))
const now = String(Math.floor(Date.now() / 1000))
for (const name of names) {
  const body = JSON.parse(readFileSync(join(here, `${name}.json`), 'utf8'))
  delete body._fixture
  for (const e of body.entry) {
    for (const c of e.changes) {
      for (const m of c.value.messages ?? []) {
        m.id = `${m.id}-${run}`
        m.timestamp = now
      }
      for (const s of c.value.statuses ?? []) s.timestamp = now
    }
  }
  const file = join(dir, `${name}.json`)
  writeFileSync(file, JSON.stringify(body))
  const url = `${base.replace(/\/$/, '')}/api/whatsapp?room=${encodeURIComponent(room)}${wait ? '&wait=1' : ''}`
  const t = Date.now()
  let out
  try {
    out = execFileSync('vercel', ['curl', url, '--', '-s', '-X', 'POST', '-H', 'Content-Type: application/json', '--data-binary', `@${file}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (e) {
    out = `${e.stdout ?? ''}${e.stderr ?? ''}`
  }
  console.log(`== ${name} (${Date.now() - t} ms)`)
  console.log(out.trim())
}
