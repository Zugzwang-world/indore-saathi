#!/usr/bin/env node
// The desktop O1/O2 run (gateS-A-20261129-1855-desktop-o12.json) was made before two checks were added to gateS-ops12.mjs (the B8 fourth post, and the three
// acknowledgements as a check). This reads the same run's recorded screen text (o1_text) and message stream (o2_stream) and adds the same two checks, so the
// desktop table has them too. No network, no page.
import { readFileSync, writeFileSync } from 'node:fs';
const f = new URL('./gateS-A-20261129-1855-desktop-o12.json', import.meta.url).pathname;
const d = JSON.parse(readFileSync(f, 'utf8'));
if (d.checks.some((c) => /B8: a fourth post/.test(c.id))) { console.log('already added'); process.exit(0); }
const text1 = d.o1_text;
const m = (re) => text1.search(re);
const fourth = /TONIGHT'S ACTIONS|Tonight.s actions/i;
const approveBtns = (text1.match(/Approve\n/g) || []).length;
d.checks.push({ line: 'O1', id: `B8: a fourth post, "Tonight's risk" (tonight's actions from simulated history), follows the brief, the plan and the lessons, with three decision cards`, status: fourth.test(text1) && m(/Two lessons/i) < m(fourth) && approveBtns >= 3 ? 'pass' : 'fail', detail: `post present: ${fourth.test(text1)}, after the lessons: ${m(/Two lessons/i) < m(fourth)}, Approve buttons on screen: ${approveBtns} (added after the run from its recorded text)` });
const stream = d.o2_stream;
const ack = (w) => stream.find((e) => e.type === 'message' && e.who === w && /on it/i.test(e.text || ''));
d.checks.push({ line: 'O2', id: 'Sanitation, Women safety and Traffic each post their acknowledgement in City Ops', status: ack('sanitation') && ack('women_safety') && ack('traffic') && /Sanitation: on it/i.test(d.o2_text) && /Women safety: on it/i.test(d.o2_text) && /Traffic: on it/i.test(d.o2_text) ? 'pass' : 'fail', detail: `${['sanitation', 'women_safety', 'traffic'].map((w) => (ack(w) || { text: 'none' }).text).join(' | ')} (in the stream at ${(ack('sanitation') || {}).at} ms after the send; added after the run from its recorded stream)` });
d.notes.push('Two checks were added after the run by gateS-posthoc-desktop-o12.mjs from the run\'s recorded text and stream.');
writeFileSync(f, JSON.stringify(d, null, 1));
console.log(d.checks.slice(-2).map((c) => `${c.status} ${c.id.slice(0, 60)}`).join('\n'));
