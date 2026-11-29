#!/usr/bin/env node
// Prints a signature of /api/map?room=city's pins (same function as the tour script's snapshot) and appends it to out/gateS-citysig.jsonl.
//   node docs/verify/gateS-citysig.mjs <tag>
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { pj, REPO, join } from './gateS-lib.mjs';
const { status, body } = await pj(`/api/map?room=city&cb=${Date.now()}`);
const pins = ((body && body.pins) || []).map((p) => [p.id, p.count, p.status, p.last_at, p.kind, !!p.simulated]).sort((a, b) => String(a[0]).localeCompare(String(b[0])));
const out = { tag: process.argv[2] || 'x', at: new Date().toISOString(), status, pins: pins.length, live: pins.filter((p) => !p[5]).length, sig: createHash('sha1').update(JSON.stringify(pins)).digest('hex').slice(0, 12) };
appendFileSync(join(REPO, 'out', 'gateS-citysig.jsonl'), JSON.stringify(out) + '\n');
console.log(JSON.stringify(out));
