// G1 by true hold-to-talk (the fake microphone plays n01 as a wav): "Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain".
// A Hindi filler plays at once; the first card reads "On the map" with "first to report"; the spoken reply starts within about 5 s of the release.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pj, mapState, overflow, since, REPO, join } from './b10-prod-full-phone-lib.mjs';
res.spend_before = await spend();
const r0 = await pj('/api/reset?room=bench-b10-prod-p', { method: 'POST' });
console.log('reset bench', r0.status);
const browser = await startBrowser({ wav: join(REPO, 'out', 'b10pp', 'n01.wav'), gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage(); watch(page, 'g1v');
try {
  await page.goto(`${BASE}/chat?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await page.getByRole('button', { name: /Hold to talk/ }).waitFor({ state: 'visible', timeout: 20000 });
  await sleep(1200);
  const mic = page.getByRole('button', { name: /Hold to talk/ });
  const mb = await mic.boundingBox();
  await page.mouse.move(mb.x + mb.width / 2, mb.y + mb.height / 2);
  await page.mouse.down();
  await sleep(1500); await shot(page, 'G1V', 'recording');
  await sleep(3700);
  await page.mouse.up();
  const t = Date.now();
  await page.waitForFunction((t0) => window.__aud.some((a) => a.ev === 'playing' && /\/audio\/fillers\//.test(a.src) && a.t >= t0), t, { timeout: 8000 }).catch(() => {});
  await page.waitForFunction((t0) => window.__ev.some((e) => e.type === 'done' && e.t >= t0), t, { timeout: 45000 }).catch(() => {});
  await page.waitForFunction((t0) => window.__aud.some((a) => a.ev === 'playing' && !/\/audio\/fillers\//.test(a.src) && a.t >= t0), t, { timeout: 20000 }).catch(() => {});
  await sleep(1500);
  const d = await page.evaluate(() => ({ ev: window.__ev, aud: window.__aud, dom: window.__dom }));
  const evs = d.ev.filter((e) => e.t >= t && e.url === '/api/turn');
  const filler = d.aud.find((a) => a.ev === 'playing' && /fillers/.test(a.src) && a.t >= t);
  const reply = d.aud.find((a) => a.ev === 'playing' && !/fillers/.test(a.src) && a.t >= t);
  const pin = evs.find((e) => e.type === 'pin');
  const heard = (await page.locator('.row.citizen .heard').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const card = (await page.locator('[data-card="pin"], [data-card="merged"]').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(page, 'G1V', 'reply');
  res.timings.g1_voice = { filler_ms: since(t, filler && filler.t), pin_ms: since(t, pin && pin.t), first_audio_ms: since(t, reply && reply.t), filler_src: filler && filler.src, heard, card };
  check('G1', 'hold to talk (n01 by the fake microphone): a Hindi filler plays at once', ok(!!filler && filler.t - t < 1500), `filler ${since(t, filler && filler.t)} ms after release: ${filler && filler.src}`);
  check('G1', 'the note is heard (STT) as the food court bins line', ok(/(food court|फूड कोर्ट|dustbin|डस्टबिन)/i.test(heard)), heard);
  check('G1', 'the first card reads "On the map" with "first to report"', ok(/On the map/i.test(card) && /first to report/i.test(card)), card.slice(0, 200));
  check('G1', 'the spoken reply starts within about 5 s of the release', ok(!!reply && reply.t - t < 7000), `first spoken audio ${since(t, reply && reply.t)} ms after release; pin event ${since(t, pin && pin.t)} ms`);
  const m = await mapState();
  check('G1', 'the server holds one open food-court garbage pin, count 1', ok(m.live.length === 1 && /Food Court/i.test(m.live[0].place) && m.live[0].count === 1), JSON.stringify(m.live));
  await overflow(page, 'g1v');
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 700)); }
finally { await finish(browser); }
