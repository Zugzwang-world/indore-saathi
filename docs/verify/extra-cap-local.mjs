#!/usr/bin/env node
// Demo line 14 cannot be reached on the live URL without spending the whole day's budget. This runs main's own
// /api/turn handler (web/api/turn.ts) in this process with SAATHI_FORCE_CAP=all, the code's switch for "act as if at
// the cap", and sends one typed report to a throwaway t-* room. No paid call is made (the cap blocks them); the
// report goes to the shared store like any turn. Not the live URL: local evidence only. Keys are read from .env and
// never printed.
//
//   node docs/verify/extra-cap-local.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = '/Users/hrishikesh/code/indore-saathi';
process.loadEnvFile(join(ROOT, '.env'));
process.env.SAATHI_FORCE_CAP = 'all';
const { createServer } = await import(join(ROOT, 'web/node_modules/vite/dist/node/index.js'));
const vite = await createServer({
  root: join(ROOT, 'web'), configFile: false, appType: 'custom', logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null },
});
const room = 't-vcap01';
const out = { when: new Date().toISOString(), room, note: 'local run of web/api/turn.ts with SAATHI_FORCE_CAP=all', events: [] };
try {
  const mod = await vite.ssrLoadModule('/api/turn.ts');
  const run = async (text, voice) => {
    const fd = new FormData();
    fd.set('room', room); fd.set('user', 'u-verifycap01'); fd.set('text', text); if (voice) fd.set('voice', '1');
    const t0 = Date.now();
    const res = await mod.default.fetch(new Request('http://local.test/api/turn', { method: 'POST', body: fd }));
    const body = await res.text();
    const events = body.split('\n').filter(Boolean).map((l) => JSON.parse(l));
    return { ms: Date.now() - t0, events };
  };
  const r = await run('Bhawarkua chowk par pani ki pipeline foot gayi hai, sadak par pani beh raha hai', true);
  out.ms = r.ms;
  out.events = r.events.map((e) => (e.type === 'done' ? { type: 'done', steps: (e.trace || []).map((s) => `${s.step}${s.model ? `(${s.model})` : ''}`), timings: e.timings } : e));
  const types = r.events.map((e) => e.type);
  const pin = r.events.find((e) => e.type === 'pin');
  const reply = r.events.find((e) => e.type === 'reply');
  const cap = r.events.find((e) => e.type === 'cap');
  const said = [cap?.message?.text, reply?.message?.text].filter(Boolean).join(' | ');
  out.checks = {
    pin_made: Boolean(pin),
    pin_kind: pin?.pin?.kind,
    pin_place: pin?.pin?.place_name,
    reply_says_budget: /used today's demo budget/i.test(said),
    said,
    no_voice_event: !types.includes('audio'),
    no_model_step: !r.events.flatMap((e) => (e.type === 'step' ? [e.step] : e.type === 'done' ? e.trace || [] : [])).some((s) => s.model),
  };
  console.log(JSON.stringify(out.checks, null, 1));
  console.log('event types:', types.join(', '));
} catch (e) {
  out.error = String(e.stack || e).slice(0, 600);
  console.log('error', out.error);
} finally {
  await vite.close();
  const dir = join(ROOT, 'docs/verify');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${new Date().toISOString().slice(0, 10)}-cap-local.json`), JSON.stringify(out, null, 2) + '\n');
  process.exit(0);
}
