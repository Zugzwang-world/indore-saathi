#!/usr/bin/env node
// Gate S part A: G1 to G3 on the story preview (B8: the live map is /map, and people means distinct reporters, so n02's card reads "2 reports"), with real audio (notes n01 and n02 through the chat's file button, a real click on the button
// then the file chooser, so the page has a user gesture as in a judge's browser; no autoplay override), as DEMO.md allows.
// Resets only the `demo` room (the call /presenter's button makes). Saves the browser's storage (the citizen's chat identity)
// to out/gateS-<label>-state.json so the O lines can read the same thread later.
//   node docs/verify/gateS-g1g3.mjs --size 1440x900 --label desktop --phase g1g3
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, pj, pf, mapState, W, H, phone, NOTES, join, stateFile, since, overflow, note, LABEL, arg , autoCrew } from './b10-prod-full-phone-lib.mjs';

const NOMAP = arg('nomap', '0') === '1';
res.spend_before = await spend();
res.auto_crew_before = await autoCrew();
const r0 = await pj('/api/reset?room=bench-b10-prod-p', { method: 'POST' });
res.reset = { status: r0.status, body: r0.body, map: await mapState() };
console.log('reset', r0.status, JSON.stringify(res.reset.map.total), 'pins');

const browser = await startBrowser();
const ctx = await newCtx(browser);
try {
  const chat = await ctx.newPage();
  watch(chat, 'chat');
  const tLoad = Date.now();
  await chat.goto(`${BASE}/chat?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await chat.getByRole('button', { name: 'Send an audio file' }).waitFor({ state: 'visible', timeout: 15000 });
  res.timings.chat_load_ms = Date.now() - tLoad;
  await shot(chat, '01-chat-open');
  await overflow(chat, 'chat-open');

  const turn = async (noteId, tag) => {
    const tSend = Date.now();
    const [fc] = await Promise.all([chat.waitForEvent('filechooser'), chat.getByRole('button', { name: 'Send an audio file' }).click()]);
    await fc.setFiles(join(NOTES, `${noteId}.mp3`));
    await sleep(600);
    await shot(chat, `${tag}-a-just-sent`);
    await chat.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tSend, { timeout: 45000 }).catch(() => {});
    await chat.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= t), tSend, { timeout: 25000 }).catch(() => {});
    await sleep(500);
    await shot(chat, `${tag}-b-reply`);
    await chat.waitForFunction((t) => { const p = window.__aud.find((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= t); return !!p && window.__aud.some((a) => (a.ev === 'ended' || a.ev === 'error') && a.t > p.t + 300); }, tSend, { timeout: 25000 }).catch(() => {});
    const d = await chat.evaluate(() => ({ ev: window.__ev, aud: window.__aud, dom: window.__dom }));
    const evs = d.ev.filter((e) => e.t >= tSend);
    const first = (type) => evs.find((e) => e.type === type);
    const rejected = d.aud.filter((a) => a.ev === 'play-rejected' && a.t >= tSend && /NotAllowed|not allowed|gesture/i.test(a.err));
    const interrupted = d.aud.filter((a) => a.ev === 'play-rejected' && a.t >= tSend && !/NotAllowed|not allowed|gesture/i.test(a.err));
    const filler = d.aud.find((a) => a.ev === 'playing' && a.src.includes('/audio/fillers/') && a.t >= tSend);
    const reply = d.aud.find((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= tSend);
    const pinCard = d.dom.find((x) => (x.kind === 'card:pin' || x.kind === 'card:merged') && x.t >= tSend);
    const bubbles = d.dom.filter((x) => x.kind === 'saathi-bubble' && x.t >= tSend);
    const heard = await chat.locator('.row.citizen .heard').last().innerText().catch(() => '');
    // B9: the chat's moments are motion cards (data-card): this turn's understood, placed, pin and merged cards read together
    const turnCards = d.dom.filter((x) => /^card:(understood|placed|pin|merged)$/.test(x.kind) && x.t >= tSend).map((x) => x.text);
    const card = turnCards.join(' | ') || (await chat.locator('[data-card="pin"], [data-card="merged"]').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const done = first('done');
    return {
      noteId, heard, card,
      ms: { filler_playing: since(tSend, filler && filler.t), heard: since(tSend, first('heard') && first('heard').t), pin_event: since(tSend, first('pin') && first('pin').t), pin_card_in_dom: since(tSend, pinCard && pinCard.t), reply_text: since(tSend, bubbles.length ? bubbles[bubbles.length - 1].t : null), reply_audio_playing: since(tSend, reply && reply.t), done: since(tSend, done && done.t) },
      rejected: rejected.map((r) => `${r.src} ${r.err}`), interrupted: interrupted.map((r) => `${r.src} ${r.err}`), ua_at_reply: reply && reply.ua, reply_src: reply && reply.src,
      server_timings: done && done.timings, bubbles: bubbles.map((b) => b.text), filler_src: filler && filler.src, tSend,
    };
  };

  const t1 = await turn('n01', '02-n01');
  const m1 = await mapState();
  console.log('n01', JSON.stringify(t1.ms), '|', t1.heard, '|', t1.card);
  const food = (m) => m.live.find((p) => /Food Court/i.test(p.place) && p.kind === 'garbage');
  check('G1', 'n01 filler plays at once', ok(t1.ms.filler_playing !== null && t1.ms.filler_playing < 1500), `${t1.ms.filler_playing} ms after the file was chosen`);
  check('G1', 'n01 first pin card reads "On the map" with "first to report" (since B9; garbage, BCC food court)', ok(/On the map/i.test(t1.card) && /garbage/i.test(t1.card) && /Food Court/i.test(t1.card) && /first to report/i.test(t1.card)), `${t1.card} | pin card in DOM at ${t1.ms.pin_card_in_dom} ms`);
  check('G1', 'n01 server holds one live food-court garbage pin, count 1', ok(!!food(m1) && food(m1).count === 1), m1.live);
  check('G1', 'n01 spoken reply starts within about 5 s', ok(t1.ms.reply_audio_playing !== null && t1.ms.reply_audio_playing <= 6500), `first audio ${t1.ms.reply_audio_playing} ms (reply text ${t1.ms.reply_text} ms); heard: "${t1.heard}"`);
  check('G1', 'n01: the spoken reply plays with no autoplay override (a real click on the file button was the only gesture); no play() was blocked by the autoplay policy', ok(t1.ms.reply_audio_playing !== null && t1.rejected.length === 0), `reply audio ${t1.reply_src}; user activation ${t1.ua_at_reply}; blocked plays (NotAllowedError): ${JSON.stringify(t1.rejected)}; other play() interruptions (the filler replaced by the reply): ${JSON.stringify(t1.interrupted)}`);
  res.n01 = t1; res.map_after_n01 = m1;

  let mapPage = null, pinInfo = null, tok = null;
  if (!NOMAP) {
  // G2: the second tab, opened before n02
  mapPage = await ctx.newPage();
  if (!phone) await mapPage.setViewportSize({ width: 1440, height: 900 });
  watch(mapPage, 'map');
  await mapPage.goto(`${BASE}/map?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await mapPage.locator('.pin.live .pin-dot').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  await sleep(2500);
  pinInfo = () => mapPage.evaluate(() => ({
    header: (document.querySelector('.map-count') || {}).innerText,
    live: [...document.querySelectorAll('.pin.live')].map((el) => {
      const dot = el.querySelector('.pin-dot'); const cs = getComputedStyle(dot); const r = dot.getBoundingClientRect();
      const cx = r.x + r.width / 2, cy = r.y + r.height / 2; const top = document.elementFromPoint(cx, cy);
      return { cls: el.className, label: dot.getAttribute('aria-label'), count: Number((el.querySelector('.pin-count') || {}).textContent || 1), bg: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth + ' ' + cs.borderTopStyle, hasSimTag: !!el.querySelector('.sim-tag'), topmost: !!top && (dot === top || dot.contains(top) || el.contains(top)), box: { x: r.x, y: r.y } };
    }),
    simCount: document.querySelectorAll('.pin.sim').length,
  }));
  const before = await pinInfo();
  await mapPage.evaluate(() => { window.__tok = Math.random().toString(36).slice(2); window.__seen = []; setInterval(() => { const live = [...document.querySelectorAll('.pin.live')].filter((e) => /Food Court/i.test((e.querySelector('.pin-dot') || {}).getAttribute?.('aria-label') || '')); window.__seen.push({ t: Date.now(), c: live.length ? Number((live[0].querySelector('.pin-count') || {}).textContent || 1) : 0, n: live.length }); }, 250); });
  await shot(mapPage, '03-map-before-n02');
  tok = await mapPage.evaluate(() => window.__tok);
  const bb = before.live.find((l) => /Food Court/i.test(l.label || ''));
  check('G2', 'second tab, opened before n02: live food-court pin at count 1', ok(!!bb && bb.count === 1), bb ? { label: bb.label, count: bb.count, cls: bb.cls } : before.live);

  }
  await chat.bringToFront();
  const t2 = await turn('n02', '04-n02');
  const m2 = await mapState();
  console.log('n02', JSON.stringify(t2.ms), '|', t2.heard, '|', t2.card);
  check('G1', 'n02 same pin: the second card reads "Joined: 2 reports" (since B9; 1 person, since n01 and n02 come from one chat)', ok(/Joined: 2 reports/i.test(t2.card)), `${t2.card} | card at ${t2.ms.pin_card_in_dom} ms`);
  check('G1', 'n02 server holds one live food-court pin, count 2', ok(m2.live.length === 1 && food(m2) && food(m2).count === 2), m2.live);
  check('G1', 'n02 spoken reply starts within about 5 s', ok(t2.ms.reply_audio_playing !== null && t2.ms.reply_audio_playing <= 6500), `first audio ${t2.ms.reply_audio_playing} ms, filler ${t2.ms.filler_playing} ms`);
  res.n02 = t2; res.map_after_n02 = m2;

  if (!NOMAP) {
  await mapPage.waitForFunction(() => window.__seen.some((s) => s.c === 2), null, { timeout: 15000 }).catch(() => {});
  const g2 = await mapPage.evaluate(() => ({ seen: window.__seen, tok: window.__tok, nav: performance.getEntriesByType('navigation').length }));
  const saw2 = g2.seen.find((s) => s.c === 2);
  await sleep(300);
  const after = await pinInfo();
  await shot(mapPage, '05-map-after-n02-count2');
  const ba = after.live.find((l) => /Food Court/i.test(l.label || ''));
  if (ba) await shot(mapPage, '05b-pin-crop', { clip: { x: Math.max(0, ba.box.x - 140), y: Math.max(0, ba.box.y - 110), width: 320, height: 240 } });
  res.g2 = { count2_seen_ms_after_n02_send: saw2 ? saw2.t - t2.tSend : null, same_page: g2.tok === tok, navEntries: g2.nav };
  check('G2', 'badge goes 1 to 2 within a few seconds, no reload', ok(!!saw2 && g2.tok === tok && g2.nav === 1), `2 seen ${res.g2.count2_seen_ms_after_n02_send} ms after n02 was sent (same page, ${g2.nav} navigation)`);
  check('G2', 'still one live pin, drawn filled (live), topmost and readable', ok(after.live.length === 1 && !!ba && /live/.test(ba.cls) && !/sim/.test(ba.cls) && !ba.hasSimTag && ba.topmost), { n: after.live.length, cls: ba && ba.cls, bg: ba && ba.bg, border: ba && ba.border, topmost: ba && ba.topmost, simRings: after.simCount });
  await overflow(mapPage, 'map');

  }
  const how = await ctx.newPage();
  await how.setViewportSize({ width: W, height: H });
  watch(how, 'how');
  await how.goto(`${BASE}/how?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await how.locator('.trace-steps .step').first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  const steps = await how.evaluate(() => [...document.querySelectorAll('.how-turn .trace-steps .step')].map((li) => ({
    step: (li.querySelector('.step-name code') || {}).textContent || '',
    model: (li.querySelector('.step-model code') || {}).textContent || (li.querySelector('.is-code') ? 'code' : ''),
    ms: ((li.querySelector('.step-ms') || {}).textContent || '').trim(),
  })));
  const moments = (await how.locator('.how-turn .trace-moments').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(how, '06-how');
  await overflow(how, 'how');
  const want = ['transcribe', 'understand', 'scrub', 'place', 'merge', 'store', 'reply', 'voice'];
  const have = steps.map((s) => s.step);
  check('G3', '/how last turn lists transcribe, understand, scrub, place, merge, store, reply, voice with model and ms', ok(want.every((w) => have.includes(w)) && steps.every((s) => /\d/.test(s.ms))), steps.map((s) => `${s.step}:${s.model}:${s.ms}`).join(' | '));
  check('G3', 'time to pin and first audio are stated', ok(/pin was on the map/i.test(moments) && /first spoken word|first audio/i.test(moments)), moments);
  res.g3 = { steps, moments };

  await ctx.storageState({ path: stateFile(LABEL) });
} catch (e) {
  check('script', 'error', 'fail', String(e.stack || e).slice(0, 600));
} finally {
  await browser.close();
  res.spend_after = await spend();
  res.auto_crew_after = await autoCrew();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
