#!/usr/bin/env node
// Gate P, demo line 14 at the cap, on this commit's own code (main at f3b0dc8, the code production serves): runs web/api/turn.ts from this checkout in this process
// with SAATHI_FORCE_CAP=all (the code's switch for "act as if at the cap") and sends two typed reports to a throwaway t-*
// room: a normal report (it must still pin, and the reply says the day's demo budget is used) and an emergency (B7: the
// fixed "call 112" text with its tap-to-call button, no AI, never a pin event). No paid call is made. Keys come from the
// main checkout's .env and are never printed. Local evidence, not the preview.
//   node docs/verify/gateV-cap-local.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = '/Users/hrishikesh/code/indore-saathi'; // main checkout = the code production serves
const WT = '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b8-story';
process.loadEnvFile('/Users/hrishikesh/code/indore-saathi/.env');
process.env.SAATHI_FORCE_CAP = 'all';
const { createServer } = await import(join(REPO, 'web/node_modules/vite/dist/node/index.js'));
const vite = await createServer({ root: join(REPO, 'web'), configFile: false, appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null } });
const room = 't-vfycap';
const out = { when: new Date().toISOString(), room, note: 'local run of main (f3b0dc8) web/api/turn.ts with SAATHI_FORCE_CAP=all; no paid call', cases: {} };
try {
  const reset = await vite.ssrLoadModule('/api/reset.ts');
  await reset.default.fetch(new Request(`http://local.test/api/reset?room=${room}&seed=none`, { method: 'POST' }));
  const mod = await vite.ssrLoadModule('/api/turn.ts');
  const run = async (user, text) => {
    const fd = new FormData();
    fd.set('room', room); fd.set('user', user); fd.set('text', text); fd.set('voice', '1');
    const t0 = Date.now();
    const res = await mod.default.fetch(new Request('http://local.test/api/turn', { method: 'POST', body: fd }));
    const events = (await res.text()).split('\n').filter(Boolean).map((l) => JSON.parse(l));
    const types = events.map((e) => e.type);
    const pin = events.find((e) => e.type === 'pin');
    const said = events.filter((e) => e.type === 'reply' || e.type === 'cap').map((e) => e.message?.text).filter(Boolean).join(' | ');
    const actions = events.filter((e) => e.type === 'reply' || e.type === 'cap').flatMap((e) => e.message?.actions || []);
    const steps = events.flatMap((e) => (e.type === 'step' ? [e.step] : []));
    return { ms: Date.now() - t0, types, pin_kind: pin?.pin?.kind ?? null, pin_place: pin?.pin?.place_name ?? null, said, actions,
      understand: steps.find((s) => s.step === 'understand')?.detail ?? null, store_ok: steps.find((s) => s.step === 'store')?.ok ?? null,
      no_audio: !types.includes('audio'), no_model_step: !steps.some((s) => s.model && s.ok) };
  };
  const a = await run('u-vcpp28aa01', 'Bhawarkua chowk par pani ki pipeline foot gayi hai, sadak par pani beh raha hai');
  out.cases.report = { ...a, pass: Boolean(a.pin_kind) && /used today's demo budget/i.test(a.said) && a.no_audio };
  const b = await run('u-vcpp28bb02', 'BCC ke parking mein ek aadmi behosh hokar gir gaya hai, saans theek se nahi le raha');
  out.cases.emergency = { ...b, pass: /112/.test(b.said) && b.actions.some((x) => x.href === 'tel:112') && !b.types.includes('pin') && b.store_ok !== false };
  console.log(JSON.stringify(out.cases, null, 1));
} catch (e) {
  out.error = String(e.stack || e).slice(0, 600);
  console.log('error', out.error);
} finally {
  await vite.close();
  mkdirSync(join(WT, 'docs/verify'), { recursive: true });
  writeFileSync(join(WT, 'docs/verify/gateV-20261129-cap-local.json'), JSON.stringify(out, null, 2) + '\n');
  process.exit(0);
}
