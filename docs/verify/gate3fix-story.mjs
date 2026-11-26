#!/usr/bin/env node
// Re-walk of the gate 3 fixes: a copy of gate3-tours-and-story.mjs run with --part story at DESKTOP only (1 text turn): the 44 px Rajwada landmark opens its popup and
// "Hear its story" still plays the sourced story. Output names gate3fixs-*.
// Gate 3, the two checks the main walks did not cover, on the live production URL. Report-only.
//
//  Part 1: two tours at once, in two separate browser contexts (A: 1440x900 laptop, B: 390x844 touch phone), opened together.
//          Each makes its own t-* sandbox room. A reports the bins first (first suggested line), B has reported nothing,
//          then B reports the same bins. If the rooms were shared, B's report would merge into A's pin (count 2, "2 people
//          reported this"). The check is: each room has exactly one live pin with count 1, the pin ids differ, each page
//          only ever asked for its own room, and demo and city keep the same signature. 2 text turns.
//  Part 2: "Hear its story" for Rajwada from the live map `/` at both sizes: tap the landmark, tap the button, the chat sends
//          the ask, and the reply must equal places.json story_en word for word; /how shows the turn from content. 1 text turn per size.
//
//   node gate3-tours-and-story.mjs --stamp 20261127-0330 [--part tours|story|both]
//
// Writes docs/verify/gate3fixs-<stamp>.json and JPGs docs/verify/img/gate3fixs-<stamp>-*.jpg
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const STAMP = arg('stamp', '20261127-0400');
const PART = arg('part', 'story');
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
const IMG = join(OUT, 'img');
mkdirSync(IMG, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const places = JSON.parse(readFileSync('/Users/hrishikesh/code/indore-saathi/web/content/places.json', 'utf8'));
const raj = places.find((p) => p.id === 'rajwada');
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();

const res = { url: BASE, started: new Date().toISOString(), checks: [], issues: { console: [], failed: [] }, sampleDataNote: [] };
const check = (id, ok, detail) => { res.checks.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`); };
const shot = async (page, name, opts = {}) => {
  const rel = `img/gate3fixs-${STAMP}-${name}.jpg`;
  try { await page.screenshot({ path: join(OUT, rel), type: 'jpeg', quality: 70, ...opts }); } catch (e) { console.log('shot failed', name, String(e).slice(0, 100)); }
  return rel;
};
const watch = (page, tag) => {
  page.on('console', (m) => { if (m.type() === 'error') res.issues.console.push(`${tag}: ${m.text().slice(0, 200)}`); });
  page.on('pageerror', (e) => res.issues.console.push(`${tag} uncaught: ${String(e.message).slice(0, 200)}`));
  page.on('response', (r) => { if (r.status() >= 400) res.issues.failed.push(`${tag}: HTTP ${r.status()} ${r.url().slice(0, 140)}`); });
};
const sampleNote = async (page, tag) => {
  const txt = await page.evaluate(() => document.body.innerText);
  const hit = /Sample data|played from sample data|No turn from this browser yet/i.exec(txt);
  res.sampleDataNote.push({ page: tag, hit: hit ? hit[0] : null });
};
const overflow = async (page, tag) => {
  const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  res.overflow = res.overflow || {}; res.overflow[tag] = o;
  return o.sw <= o.iw + 1;
};

// Page-side instrumentation: the /api/turn stream (teed), audio element events, DOM arrivals.
const INSTRUMENT = () => {
  window.__ev = []; window.__aud = []; window.__dom = [];
  const of = window.fetch;
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : input.url;
    const isTurn = url.includes('/api/turn') && ((init && init.method) || 'GET') === 'POST';
    if (isTurn) window.__ev.push({ t: Date.now(), type: 'fetch-start' });
    const r = await of.apply(this, arguments);
    if (isTurn) {
      const c = r.clone();
      (async () => {
        const rd = c.body.getReader(); const dec = new TextDecoder(); let buf = '';
        for (;;) {
          const { done, value } = await rd.read(); if (done) break;
          buf += dec.decode(value, { stream: true });
          let i;
          while ((i = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, i); buf = buf.slice(i + 1);
            if (!line.trim()) continue;
            try {
              const e = JSON.parse(line);
              window.__ev.push({ t: Date.now(), type: e.type, step: e.step && e.step.step, ms: e.step && e.step.ms, model: e.step && e.step.model, detail: e.step && e.step.detail, count: e.pin && e.pin.count, merged: e.merged, text: e.message && e.message.text, timings: e.timings });
            } catch { /* partial line */ }
          }
        }
        window.__ev.push({ t: Date.now(), type: 'stream-closed' });
      })();
    }
    return r;
  };
  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    const el = this;
    if (!el.__hooked) {
      el.__hooked = true;
      for (const ev of ['playing', 'ended', 'error', 'loadedmetadata']) {
        el.addEventListener(ev, () => {
          const src = el.getAttribute('src') || el.currentSrc || '';
          if (src.startsWith('data:audio/wav')) return; // the silent unlock clip
          window.__aud.push({ t: Date.now(), ev, src: src.slice(0, 90), dur: isFinite(el.duration) ? Math.round(el.duration * 100) / 100 : null });
        });
      }
    }
    return origPlay.apply(this, arguments);
  };
};

const mapJson = async (room) => {
  const r = await fetch(`${BASE}/api/map?room=${room}&cb=${Date.now()}`);
  const j = await r.json();
  const pins = j.pins || [];
  const live = pins.filter((p) => !p.simulated);
  const sig = pins.map((p) => `${p.id}:${p.count}:${p.status}`).sort().join('|');
  let h = 0; for (let i = 0; i < sig.length; i++) h = (h * 31 + sig.charCodeAt(i)) >>> 0;
  return { total: pins.length, live: live.map((p) => ({ id: p.id, kind: p.kind, place: p.place_name, count: p.count, status: p.status })), sig: h.toString(16) };
};

const browser = await launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const mk = async (w, h, mobile, lastHeard) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  await ctx.addInitScript(INSTRUMENT);
  if (lastHeard) await ctx.addInitScript((l) => { try { localStorage.setItem('saathi.last_heard', JSON.stringify(l)); } catch { /* none */ } }, lastHeard);
  return ctx;
};

try {
  const before = { demo: await mapJson('demo'), city: await mapJson('city') };
  res.signatures_before = { demo: before.demo.sig, city: before.city.sig, demo_live: before.demo.live.length, city_live: before.city.live.length };

  // =============================================================== Part 1: two tours at once
  if (PART === 'tours' || PART === 'both') {
    const ctxA = await mk(1440, 900, false);
    const ctxB = await mk(390, 844, true);
    const A = await ctxA.newPage(); const B = await ctxB.newPage();
    watch(A, 'tourA'); watch(B, 'tourB');
    const roomsAsked = { A: new Set(), B: new Set() };
    const posts = { A: [], B: [] };
    const track = (page, key) => page.on('request', (r) => {
      const u = new URL(r.url());
      if (!u.pathname.startsWith('/api/')) return;
      let room = u.searchParams.get('room');
      if (!room && r.method() === 'POST') { const body = r.postData() || ''; const mm = /name="room"\r?\n\r?\n([^\r\n]+)/.exec(body); if (mm) room = mm[1]; else { try { room = JSON.parse(body).room || null; } catch { /* binary */ } } }
      if (room) roomsAsked[key].add(room);
      if (r.method() === 'POST') posts[key].push({ path: u.pathname, room });
    });
    track(A, 'A'); track(B, 'B');
    const nextBtn = (p) => p.locator('.tc-nav').getByRole('button', { name: /^Next/ }).first();

    // opened together
    await Promise.all([A.goto(`${BASE}/tour`, { waitUntil: 'commit' }), B.goto(`${BASE}/tour`, { waitUntil: 'commit' })]);
    await Promise.all([nextBtn(A).waitFor({ state: 'visible', timeout: 20000 }), nextBtn(B).waitFor({ state: 'visible', timeout: 20000 })]);
    await sleep(1500);
    const store = (p) => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/room|user|uid/i.test(k) && !/state/.test(k)) o[k] = localStorage.getItem(k); } return o; });
    const sA = await store(A); const sB = await store(B);
    const roomA = JSON.parse(sA['saathi.tour.room'] || 'null'); const roomB = JSON.parse(sB['saathi.tour.room'] || 'null');
    res.tours = { roomA, roomB, storageKeysA: Object.keys(sA), storageKeysB: Object.keys(sB) };
    console.log('rooms', roomA, roomB);
    await shot(A, 'two-tours-A-ch1'); await shot(B, 'two-tours-B-ch1');
    check('two tours: each browser made its own t- sandbox room, and they differ', /^t-[a-z0-9]{6}$/.test(roomA) && /^t-[a-z0-9]{6}$/.test(roomB) && roomA !== roomB, { roomA, roomB });
    const userIds = (s) => Object.entries(s).filter(([k]) => /user|uid/i.test(k)).map(([, v]) => v);
    res.tours.userA = userIds(sA); res.tours.userB = userIds(sB);

    // chapter 2 in both
    await Promise.all([nextBtn(A).click(), nextBtn(B).click()]);
    await Promise.all([A.getByRole('button', { name: 'Hold to talk' }).waitFor({ state: 'visible', timeout: 10000 }), B.getByRole('button', { name: 'Hold to talk' }).waitFor({ state: 'visible', timeout: 10000 })]);
    await sleep(1000);
    const chipsA = await A.locator('.suggest button').allInnerTexts().catch(() => []);
    const chipsB = await B.locator('.suggest button').allInnerTexts().catch(() => []);
    res.tours.chips = { A: chipsA, B: chipsB };
    // B has reported nothing yet
    const noneYet = await mapJson(roomB);
    // A reports first (the first suggested line)
    const tA = Date.now();
    await A.locator('.suggest button').first().click();
    await A.locator('.tour-chat .pin-card').first().waitFor({ state: 'attached', timeout: 45000 }).catch(() => {});
    await sleep(2500);
    const cardA = norm(await A.locator('.tour-chat .pin-card').last().innerText().catch(() => ''));
    await shot(A, 'two-tours-A-after-own-report');
    const mapA1 = await mapJson(roomA); const mapB1 = await mapJson(roomB);
    const domLive = (p) => p.evaluate(() => [...document.querySelectorAll('.tour-map .pin.live')].map((e) => ({ label: (e.querySelector('.pin-dot') || {}).getAttribute?.('aria-label'), count: Number((e.querySelector('.pin-count') || {}).textContent || 1) })));
    const domA1 = await domLive(A); const domB1 = await domLive(B);
    await shot(B, 'two-tours-B-while-A-has-reported');
    check('two tours: after A reports, A has one live pin (count 1) and B, which reported nothing, has none, in the API and on its map',
      mapA1.live.length === 1 && mapA1.live[0].count === 1 && noneYet.live.length === 0 && mapB1.live.length === 0 && domA1.length === 1 && domB1.length === 0,
      { A_api: mapA1.live, B_api_before: noneYet.live, B_api_after: mapB1.live, A_dom: domA1, B_dom: domB1, cardA: cardA.slice(0, 200), ms_to_pin: Date.now() - tA });

    // B reports the same bins
    const tB = Date.now();
    await B.locator('.suggest button').first().click();
    await B.locator('.tour-chat .pin-card').first().waitFor({ state: 'attached', timeout: 45000 }).catch(() => {});
    await sleep(3500);
    const cardB = norm(await B.locator('.tour-chat .pin-card').last().innerText().catch(() => ''));
    await shot(B, 'two-tours-B-after-own-report');
    await sleep(5000); // let A's page poll a couple of times
    const mapA2 = await mapJson(roomA); const mapB2 = await mapJson(roomB);
    const domA2 = await domLive(A); const domB2 = await domLive(B);
    await shot(A, 'two-tours-A-after-B-reported');
    check('two tours: B\'s report made its own pin (first to report, not merged into A\'s): count 1 in each room, different pin ids',
      mapA2.live.length === 1 && mapB2.live.length === 1 && mapA2.live[0].count === 1 && mapB2.live[0].count === 1 && mapA2.live[0].id !== mapB2.live[0].id && /first to report/i.test(cardB) && !/2 people/i.test(cardB),
      { A_api: mapA2.live, B_api: mapB2.live, cardB: cardB.slice(0, 200), ms_to_pin: Date.now() - tB });
    check('two tours: neither map shows the other\'s report (each page: one live pin, count 1, after both have reported)',
      domA2.length === 1 && domA2[0].count === 1 && domB2.length === 1 && domB2[0].count === 1, { A_dom: domA2, B_dom: domB2 });
    check('two tours: each page only ever asked the API for its own room',
      [...roomsAsked.A].every((r) => r === roomA) && [...roomsAsked.B].every((r) => r === roomB) && roomsAsked.A.size >= 1 && roomsAsked.B.size >= 1,
      { A_asked: [...roomsAsked.A], B_asked: [...roomsAsked.B], posts_A: posts.A.map((p) => `${p.path} ${p.room}`), posts_B: posts.B.map((p) => `${p.path} ${p.room}`) });
    check('two tours: the two browsers use different citizen ids (so "Fixed" would go to the right thread)', res.tours.userA.length > 0 && res.tours.userB.length > 0 && JSON.stringify(res.tours.userA) !== JSON.stringify(res.tours.userB), { A: res.tours.userA.map((u) => String(u).slice(0, 8) + '…'), B: res.tours.userB.map((u) => String(u).slice(0, 8) + '…'), keys: res.tours.storageKeysA });
    await sampleNote(A, 'tourA'); await sampleNote(B, 'tourB');
    check('two tours: no horizontal scroll at either size', (await overflow(A, 'tourA-1440')) && (await overflow(B, 'tourB-390')), res.overflow);
    await ctxA.close(); await ctxB.close();
  }

  // =============================================================== Part 2: Hear its story (Rajwada)
  if (PART === 'story' || PART === 'both') {
    for (const [label, W, H, mobile, lang] of [['desktop', 1440, 900, false, 'en']]) {
      // the phone browser has last heard a Hindi voice note (localStorage saathi.last_heard), so "Hear its story" asks in Hindi
      const ctx = await mk(W, H, mobile, lang === 'hi' ? 'hi' : undefined);
      const expected = lang === 'hi' ? raj.story_hi : raj.story_en;
      const map = await ctx.newPage();
      watch(map, `${label}-map`);
      await map.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
      await map.locator('.story-mark .sm-btn').first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => {});
      await sleep(2500);
      const marks = await map.evaluate(() => [...document.querySelectorAll('.story-mark .sm-btn')].map((b) => { const r = b.getBoundingClientRect(); return { label: b.getAttribute('aria-label'), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), inView: r.x >= 0 && r.y >= 0 && r.x + r.width <= window.innerWidth && r.y + r.height <= window.innerHeight }; }));
      await shot(map, `story-${label}-1-map`);
      const rajBtn = map.locator('.story-mark .sm-btn', { hasText: 'Rajwada' }).first();
      let clickNote = 'plain click';
      try { await rajBtn.click({ timeout: 6000 }); } catch (e) { clickNote = 'plain click failed (' + String(e).split('\n')[0].slice(0, 120) + '), forced'; await rajBtn.click({ force: true }); }
      await map.locator('.pp-story').first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
      await sleep(900);
      const popupText = norm(await map.locator('.story-popup').first().innerText().catch(() => ''));
      await shot(map, `story-${label}-2-popup`);
      check(`story ${label}: the Rajwada landmark is on the map and its popup offers "Hear its story"`, marks.some((m) => /Rajwada/.test(m.label || '')) && /Hear its story/i.test(popupText), { marks, popup: popupText.slice(0, 200), click: clickNote });

      // tap "Hear its story": a new tab on a desktop, the same tab on a phone
      let chat = map;
      const tTap = Date.now();
      if (!mobile) {
        const [pg] = await Promise.all([ctx.waitForEvent('page', { timeout: 10000 }), map.locator('.pp-story').first().click()]);
        chat = pg; watch(chat, `${label}-chat`);
      } else {
        await Promise.all([map.waitForURL(/\/chat\?/, { timeout: 10000 }), map.locator('.pp-story').first().tap()]);
        watch(chat, `${label}-chat`);
      }
      const url = chat.url();
      res[`story_${label}`] = { chat_url: url.replace(BASE, '') };
      await chat.waitForLoadState('domcontentloaded');
      // the ask is sent by the chat itself; wait for its stream to finish and the audio to start
      await chat.waitForFunction(() => window.__ev && window.__ev.some((e) => e.type === 'done'), null, { timeout: 60000 }).catch(() => {});
      await chat.waitForFunction(() => window.__aud && window.__aud.some((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/')), null, { timeout: 30000 }).catch(() => {});
      await sleep(800);
      await shot(chat, `story-${label}-3-chat-reply`);
      const d = await chat.evaluate(() => ({ ev: window.__ev, aud: window.__aud }));
      const t0 = (d.ev.find((e) => e.type === 'fetch-start') || {}).t;
      const since = (x) => (x == null || t0 == null ? null : x - t0);
      const citizen = norm(await chat.locator('.row.citizen .bubble').last().innerText().catch(() => ''));
      const bubbles = (await chat.locator('.bubble.saathi').allInnerTexts().catch(() => [])).map(norm);
      const replyEv = d.ev.find((e) => e.type === 'reply');
      const understand = d.ev.find((e) => e.type === 'step' && e.step === 'understand');
      const replyStep = d.ev.find((e) => e.type === 'step' && e.step === 'reply');
      const voiceStep = d.ev.find((e) => e.type === 'step' && e.step === 'voice');
      const fillerPlay = d.aud.find((a) => a.ev === 'playing' && a.src.includes('/audio/fillers/'));
      const replyPlay = d.aud.find((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/'));
      const replyMeta = d.aud.find((a) => a.ev === 'loadedmetadata' && !a.src.includes('/audio/fillers/'));
      const pinEv = d.ev.find((e) => e.type === 'pin');
      const sameAsContent = norm(replyEv && replyEv.text) === norm(expected);
      const inBubble = bubbles.some((b) => b.includes(norm(expected).slice(0, 60)));
      Object.assign(res[`story_${label}`], {
        citizen_bubble: citizen, reply_text: replyEv && replyEv.text, reply_equals_places_json_story_en: sameAsContent, reply_in_chat_bubble: inBubble,
        understand: understand && { ms: understand.ms, model: understand.model, detail: understand.detail }, reply_step: replyStep && { ms: replyStep.ms, model: replyStep.model || null, detail: replyStep.detail }, voice_step: voiceStep && { ms: voiceStep.ms, model: voiceStep.model },
        pin_event_made: Boolean(pinEv), from_ask_sent_ms: { filler_playing: since(fillerPlay && fillerPlay.t), reply_text: since(replyEv && replyEv.t), reply_audio_playing: since(replyPlay && replyPlay.t), done: since((d.ev.find((e) => e.type === 'done') || {}).t) }, reply_audio_duration_s: replyMeta && replyMeta.dur, from_tap_ms: Date.now() - tTap,
        event_types: d.ev.map((e) => e.type + (e.step ? `:${e.step}` : '')),
      });
      console.log(`story ${label}`, JSON.stringify(res[`story_${label}`]).slice(0, 900));
      check(`story ${label}: the chat sent the ask for Rajwada`, (lang === 'hi' ? /राजवाड़ा के बारे में बताइए/ : /Tell me about Rajwada/i).test(citizen), { citizen, url: url.replace(BASE, '') });
      check(`story ${label}: the understand step says it is not a report, intent place_story, place rajwada, language ${lang} (no AI-made history)`, Boolean(understand && understand.detail && understand.detail.intent === 'place_story' && understand.detail.place_id === 'rajwada' && understand.detail.is_report === false), understand && understand.detail);
      check(`story ${label}: the reply is the sourced story_${lang === 'hi' ? 'hi' : 'en'} from places.json, word for word; no pin was made`, sameAsContent && !pinEv, { lang, equals: sameAsContent, pin_made: Boolean(pinEv), reply_text: (replyEv && replyEv.text || '').slice(0, 120) });
      check(`story ${label}: the story is spoken (the reply audio plays; its length is over 5 s)`, Boolean(replyPlay) && Boolean(replyMeta) && replyMeta.dur > 5, { reply_audio_playing_ms_from_ask: since(replyPlay && replyPlay.t), duration_s: replyMeta && replyMeta.dur, voice: voiceStep && voiceStep.model });
      await sampleNote(chat, `${label}-chat`);

      // /how in the same browser: the trace says the reply came from content
      const how = await ctx.newPage();
      watch(how, `${label}-how`);
      await how.goto(`${BASE}/how?room=demo`, { waitUntil: 'load' });
      await how.locator('.trace-steps .step').first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
      const steps = await how.evaluate(() => [...document.querySelectorAll('.how-turn .trace-steps .step')].map((li) => li.innerText.replace(/\s+/g, ' ').trim()));
      const head = norm(await how.locator('.turn-card').first().innerText().catch(() => ''));
      await shot(how, `story-${label}-4-how`);
      res[`story_${label}`].how = { head: head.slice(0, 500), steps };
      const fromContent = /content|places\.json|sourced|story/i.test(steps.join(' ') + ' ' + head);
      check(`story ${label}: /how shows the turn with the reply taken from content, not written by a model`, fromContent && steps.length > 0 && !(replyStep && replyStep.model), { steps, head: head.slice(0, 300) });
      await sampleNote(how, `${label}-how`);
      check(`story ${label}: no horizontal scroll (map, chat, how)`, (await overflow(map, `${label}-map`)) && (await overflow(chat, `${label}-chat`)) && (await overflow(how, `${label}-how`)), res.overflow);
      await ctx.close();
    }
  }

  const after = { demo: await mapJson('demo'), city: await mapJson('city') };
  res.signatures_after = { demo: after.demo.sig, city: after.city.sig };
  check('city untouched: same signature before and after', before.city.sig === after.city.sig, { before: before.city.sig, after: after.city.sig });
  check('demo: story asks make no pin (the room is unchanged by Part 2 unless Part 1 ran)', PART === 'tours' || before.demo.sig === after.demo.sig, { before: before.demo.sig, after: after.demo.sig });
} catch (e) {
  check('script error', false, String(e.stack || e).slice(0, 700));
} finally {
  await browser.close();
  res.finished = new Date().toISOString();
  res.issues.console = [...new Set(res.issues.console)];
  res.issues.failed = [...new Set(res.issues.failed)];
  const p = join(OUT, `gate3fixs-${STAMP}.json`);
  writeFileSync(p, JSON.stringify(res, null, 2) + '\n');
  console.log(`gate3x: ${res.checks.filter((c) => c.ok).length}/${res.checks.length} checks pass; data ${p}`);
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'sample-data note:', JSON.stringify(res.sampleDataNote));
}
