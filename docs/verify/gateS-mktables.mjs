#!/usr/bin/env node
// Builds the "every check" tables and counts of the gate S part A report from the gateS-A-20261129-1855-*.json run files (the latest run of each check).
//   node docs/verify/gateS-mktables.mjs > /tmp/tables.md
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const runs = readdirSync(dir).filter((f) => /^gateS-A-20261129-1855-(desktop|phone)-.*\.json$/.test(f)).map((f) => ({ f, d: JSON.parse(readFileSync(join(dir, f), 'utf8')) })).filter((r) => r.d.checks).sort((a, b) => a.d.finished.localeCompare(b.d.finished));
const cap = JSON.parse(readFileSync(join(dir, 'gateS-A-20261129-1855-cap-local.json'), 'utf8'));
const trim = (v) => { const s = (typeof v === 'string' ? v : JSON.stringify(v)).replace(/\s+/g, ' ').replace(/\|/g, '/'); return s.length > 190 ? s.slice(0, 187) + '...' : s; };
const order = ['G1', 'G2', 'G3', '5', '7', '6', 'O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'Hindi', '12', '13', 'S7', 'final', 'setup'];
for (const size of ['desktop', 'phone']) {
  const latest = new Map();
  for (const r of runs.filter((x) => x.d.label === size)) for (const c of r.d.checks) latest.set(`${c.line}|${c.id}`, { ...c, f: r.f.replace('gateS-A-20261129-1855-', '') });
  const rows = [...latest.values()].sort((a, b) => order.indexOf(a.line) - order.indexOf(b.line));
  const pass = rows.filter((r) => r.status === 'pass').length;
  console.log(`\n### ${size === 'desktop' ? '1440x900 (desktop)' : '390x844 (phone)'}: ${pass} of ${rows.length} checks pass\n`);
  console.log('| Line | Check | Result | Evidence seen | Run file |\n| --- | --- | --- | --- | --- |');
  for (const r of rows) console.log(`| ${r.line} | ${trim(r.id).slice(0, 150)} | ${r.status === 'pass' ? 'PASS' : 'FAIL'} | ${trim(r.detail)} | ${r.f} |`);
}
console.log('\n### Line 14 and S7 cap (local, one run, size independent)\n');
console.log('| Line | Check | Result | Evidence seen | Run file |\n| --- | --- | --- | --- | --- |');
console.log(`| 14 / S7 | at the forced cap a typed report still makes a pin and the reply says Saathi "has used its demo budget"; no audio, no model step | ${cap.cases.report.pass ? 'PASS' : 'FAIL'} | pin ${cap.cases.report.pin_kind} at ${cap.cases.report.pin_place}; said: "${cap.cases.report.said}" | cap-local.json |`);
console.log(`| 14 / S7 | an emergency at the cap still gets the fixed 112 reply with its tel:112 button, no pin, no audio, no model step | ${cap.cases.emergency.pass ? 'PASS' : 'FAIL'} | said: "${cap.cases.emergency.said.slice(0, 60)}..."; action ${cap.cases.emergency.actions.map((a) => a.label + ' ' + a.href).join(', ')}; events ${cap.cases.emergency.types.join(',')} | cap-local.json |`);
