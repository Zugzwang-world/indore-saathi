#!/usr/bin/env node
// Gate O: the judges' tour in a fresh sandbox: DEMO lines 1 to 4 (chapters 1 to 3), chapter 4 = City Ops (O7), chapter 5 (lines 8, 9
// and the chief's plan and lessons), chapter 6 (lines 10, 11). Typed: chapter 2 taps the first suggested line; chapter 4 uses the tour's
// own "say" button for the approve line (typed to the chief, spoken reply plays) and the crew's two sample photos.
//   vercel env run -- node docs/verify/gateO-tour.mjs --size 1440x900 --label desktop --phase tour
//   vercel env run -- node docs/verify/gateO-tour.mjs --size 390x844  --label phone   --phase tour
import { createHash } from 'node:crypto';
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, pj, mapState, W, H, phone, arg, since, overflow, note, LABEL, REPO, readFileSync, join } from './gateO-lib.mjs';

const NUMBERS = JSON.parse(readFileSync(join(REPO, 'web', 'content', 'numbers.json'), 'utf8'));
const FOOD = { lat: 22.76305, lon: 75.88275 };
const dist = (a, b) => Math.hypot((a.lat - b.lat) * 110574, (a.lon - b.lon) * 111320 * Math.cos((a.lat * Math.PI) / 180));
const snap = async (room) => {
  const { body } = await pj(`/api/map?room=${room}&cb=${Date.now()}`);
  const pins = ((body && body.pins) || []).map((p) => [p.id, p.count, p.status, p.last_at, p.kind, !!p.simulated]).sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  return { room, pins: pins.length, sig: createHash('sha1').update(JSON.stringify(pins)).digest('hex').slice(0, 10) };
};
const liveFood = (pins) => (pins || []).filter((p) => !p.simulated && /Food Court/i.test(p.place_name) && p.kind === 'garbage');
const sandboxMap = async (room) => (await pj(`/api/map?room=${room}&cb=${Date.now()}`)).body || { pins: [] };
const txt = async (loc) => (await loc.first().innerText().catch(() => '')).replace(/\s+/g, ' ');

res.spend_start = await spend();
const browser = await startBrowser();
try {
  const snapA = { demo: await snap('demo'), city: await snap('city') };
  const ctx = await newCtx(browser);
  const tp = await ctx.newPage();
  watch(tp, 'tour');
  const reqs = [];
  tp.on('request', (r) => {
    const u = r.url();
    if (!u.startsWith(BASE + '/api/')) return;
    const q = /[?&]room=([^&]+)/.exec(u);
    let room = q ? decodeURIComponent(q[1]) : null;
    let body = null;
    try { const b = r.postDataBuffer(); body = b ? b.toString('latin1') : null; } catch { body = r.postData() || null; }
    if (!room && body) { const mm = /name="room"\r?\n\r?\n([^\r\n]+)/.exec(body); if (mm) room = mm[1]; else { try { room = JSON.parse(body).room || null; } catch { /* no */ } } }
    reqs.push({ method: r.method(), path: u.replace(BASE, '').split('?')[0], room });
  });
  const nextBtn = () => tp.locator('.tc-nav').getByRole('button', { name: /^Next/ }).first();
  const stageNext = () => tp.locator('.sb-actions').getByRole('button', { name: /^Next/ }).first();
  const sandbox = () => ((reqs.find((r) => r.path === '/api/reset') || {}).room) || null;

  // ------------------------------------------------ line 1 (chapter 1)
  const t0 = Date.now();
  await tp.goto(`${BASE}/tour`, { waitUntil: 'commit' });
  await nextBtn().waitFor({ state: 'visible', timeout: 15000 });
  const tCard = Date.now() - t0;
  const w2 = 2000 - (Date.now() - t0); if (w2 > 0) await sleep(w2);
  await shot(tp, '1-card-at-2s');
  const cardText = await txt(tp.locator('.tour-card'));
  await tp.locator('.tour-map .pin.sim .pin-dot').first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
  await sleep(Math.max(0, 5000 - (Date.now() - t0)));
  const nSim = await tp.locator('.tour-map .pin.sim').count();
  const hollow = await tp.evaluate(() => { const e = document.querySelector('.tour-map .pin.sim .pin-dot'); if (!e) return null; const cs = getComputedStyle(e); return { bg: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth + ' ' + cs.borderTopStyle }; });
  await shot(tp, '1-map-settled-5s');
  check('1', 'within 2 s: a card states the problem in two lines with a Next button; the map is behind it with hollow simulated pins', ok(tCard <= 2000 && /private/i.test(cardText) && /nobody sees/i.test(cardText) && /nothing is learned/i.test(cardText) && nSim > 0), { ms_to_card_and_next: tCard, sim_pins: nSim, dot: hollow, card: cardText.slice(0, 260) });
  await overflow(tp, 'ch1');

  // ------------------------------------------------ lines 2, 3 (chapter 2), typed: the first suggested line
  await nextBtn().click();
  await tp.locator('.tour-chat .suggest button').first().waitFor({ state: 'visible', timeout: 15000 });
  await sleep(700);
  await shot(tp, '2-chat-opens');
  const layout = await tp.evaluate(() => { const f = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }; return { chat: f('.tour-chat'), map: f('.tour-map') }; });
  check('2', phone ? 'the Saathi chat opens (full screen on a phone)' : 'the Saathi chat opens beside the map in a phone frame', ok(!!layout.chat && layout.chat.w > 300 && (phone || layout.chat.x > W * 0.5)), layout);
  const sugg = await tp.locator('.tour-chat .suggest button').allInnerTexts();
  const tSend = Date.now();
  await tp.locator('.tour-chat .suggest button').first().click();
  await tp.locator('.tour-chat .pin-card').first().waitFor({ state: 'attached', timeout: 45000 }).catch(() => {});
  await tp.waitForFunction((t) => window.__ev.some((e) => e.url === '/api/turn' && e.type === 'done' && e.t >= t), tSend, { timeout: 45000 }).catch(() => {});
  await tp.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= t), tSend, { timeout: 15000 }).catch(() => {});
  await sleep(800);
  const d2 = await tp.evaluate(() => ({ ev: window.__ev, aud: window.__aud, dom: window.__dom }));
  const e2 = d2.ev.filter((e) => e.t >= tSend && e.url === '/api/turn');
  const pinEv = e2.find((e) => e.type === 'pin');
  const replyPlay = d2.aud.find((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= tSend);
  const bub = d2.dom.filter((x) => x.kind === 'saathi-bubble' && x.t >= tSend);
  const lastBub = (await txt(tp.locator('.tour-chat .bubble.saathi').last()));
  await shot(tp, '2-reply');
  check('2', 'a tapped suggested line: the reply comes in the same language, spoken within about 5 s', ok(replyPlay && replyPlay.t - tSend <= 6500), { suggested: sugg[0], pin_event_ms: pinEv ? pinEv.t - tSend : null, reply_text_ms: bub.length ? bub[bub.length - 1].t - tSend : null, reply_audio_playing_ms: replyPlay ? replyPlay.t - tSend : null, reply: lastBub.slice(0, 200) });
  await sleep(2600);
  const room = sandbox();
  res.timings.sandbox_room = room;
  const sbm = await sandboxMap(room);
  const fp = liveFood(sbm.pins);
  const metres = fp[0] ? Math.round(dist(fp[0], FOOD)) : null;
  await shot(tp, '3-pin-on-map');
  const liveLabel = await tp.evaluate(() => { const d = document.querySelector('.tour-map .pin.live .pin-dot'); return d ? d.getAttribute('aria-label') : null; });
  check('3', 'the new pin is on the map at the food court (within 120 m), garbage, live (not hollow)', ok(fp.length === 1 && metres !== null && metres <= 120 && /Garbage/i.test(liveLabel || '')), { api_pin: fp.map((p) => ({ place: p.place_name, count: p.count })), metres_from_food_court: metres, label: liveLabel });
  await overflow(tp, 'ch2');

  // ------------------------------------------------ line 4 (chapter 3)
  await nextBtn().click();
  await sleep(900);
  await shot(tp, '4-before-watch');
  await tp.evaluate(() => { window.__mc = []; setInterval(() => { const e = document.querySelector('.merge-count .mc-n'); const v = e && e.textContent.trim(); const l = window.__mc[window.__mc.length - 1]; if (v && (!l || l.v !== v)) window.__mc.push({ t: Date.now(), v }); }, 40); });
  const tW = Date.now();
  await tp.locator('.tc-nav button:text-is("Watch")').click();
  await tp.locator('.merge-count .mc-n:text-is("4")').waitFor({ state: 'attached', timeout: 90000 }).catch(() => {});
  await sleep(1200);
  const series = (await tp.evaluate(() => window.__mc)).map((s) => ({ at: s.t - tW, n: Number(s.v) }));
  await shot(tp, '4-count-4');
  const cap = await txt(tp.locator('.tour-card'));
  const fp2 = liveFood((await sandboxMap(room)).pins);
  check('4', 'Watch: three more reports; the count goes 1, 2, 3, 4 on one pin (not four pins)', ok(series.length >= 4 && series.slice(-4).every((s, i) => s.n === i + 1) && fp2.length === 1 && fp2[0].count === 4), { series: series.map((s) => `${s.n}@${s.at}ms`).join(', '), live_pins: fp2.length, count: fp2[0] && fp2[0].count });
  check('4', 'a caption says merging is code: same kind, within 120 metres and 12 hours', ok(/merging is code/i.test(cap) && /120 m/i.test(cap) && /12 hours/i.test(cap)), cap.slice(0, 300));
  await overflow(tp, 'ch3');

  // ------------------------------------------------ chapter 4 = City Ops (O7)
  const tNext4 = Date.now();
  await nextBtn().click();
  const planIn = async () => tp.evaluate(() => /Plan, counted|PLAN, COUNTED|योजना/i.test(document.body.innerText) && !!document.querySelector('.oc-prop'));
  await tp.waitForFunction(() => !!document.querySelector('.tour-ops:not([hidden]) .oc-prop'), null, { timeout: 30000 }).catch(() => {});
  const opsOpenMs = Date.now() - tNext4;
  await sleep(1500);
  await shot(tp, '5a-ch4-opens');
  const brief = await tp.evaluate(() => { const s = document.querySelector('.tour-ops section.oc'); return s ? s.innerText.replace(/\s+/g, ' ') : ''; });
  check('O7', 'chapter 4 "You\'re the official": City Ops opens in the sandbox; the chief posts the brief, the plan card and the lessons unasked', ok(/Your top 3/i.test(brief) && /4 extra sweepers/i.test(brief) && /Two lessons/i.test(brief) && /Dustbins|Bins overflowing|food court|BCC Food Court/i.test(brief)), { ms_to_plan_card: opsOpenMs, brief: (/Your top 3[^]{0,300}/i.exec(brief) || [''])[0] });
  await overflow(tp, 'ch4-open');
  if (phone) await shot(tp, '5a-ch4-opens-phone-full', { fullPage: true });

  // approve with one edit (the tour's own button: the line typed to the chief)
  const tSay = Date.now();
  await (phone ? tp.locator('.ops-strip .os-say') : tp.locator('.ops-steps .os-say')).first().click();
  await tp.waitForFunction(() => /Sanitation: on it|Women safety: on it|Traffic: on it/.test(document.body.innerText), null, { timeout: 90000 }).catch(() => {});
  const ackMs = Date.now() - tSay;
  await sleep(1500);
  await shot(tp, '5b-ch4-approved');
  const opsTxt = await tp.evaluate(() => { const s = document.querySelector('.tour-ops section.oc'); return s ? s.innerText.replace(/\s+/g, ' ') : ''; });
  const st = await pj(`/api/ops/state?room=${room}`);
  const tasks = ((st.body || {}).tasks || []);
  const sw = tasks.find((t) => t.agent === 'sanitation');
  check('O7', 'approve with one edit (5 sweepers, counted 4); Sanitation, Women safety and Traffic acknowledge', ok(!!sw && sw.crew_size === 5 && sw.edited_by_official && /Sanitation: on it/.test(opsTxt) && /Women safety: on it/.test(opsTxt) && /Traffic: on it/.test(opsTxt) && /edited by the official/i.test(opsTxt)), { ms_to_acks: ackMs, sanitation: sw && { n: sw.crew_size, counted: sw.counted_size, status: sw.status }, acks: ['Sanitation', 'Women safety', 'Traffic'].map((a) => new RegExp(a + ': on it').test(opsTxt)) });
  await overflow(tp, 'ch4-approved');

  // switch to the crew
  await (phone ? tp.locator('.ops-strip') : tp.locator('.ops-steps')).getByRole('button', { name: /Switch to the crew/ }).first().click().catch(async () => { await tp.getByRole('tab', { name: /crew/i }).first().click(); });
  await sleep(1500);
  await shot(tp, '5c-ch4-crew');
  const crewCard = await tp.evaluate(() => { const c = document.querySelector('.tour-ops .cc-task'); return c ? c.innerText.replace(/\s+/g, ' ') : ''; });
  const sendSample = async (idx, tag) => {
    await tp.locator('.tour-ops .cc-q.main:visible, .cc-q.main:visible').first().click();
    await sleep(700);
    await shot(tp, `${tag}-sheet`);
    const tc = Date.now();
    await tp.locator('.cc-sample:visible').nth(idx).click();
    await tp.waitForFunction((t) => window.__ev.some((e) => e.url === '/api/crew/turn' && e.type === 'stream-closed' && e.t >= t), tc, { timeout: 60000 }).catch(() => {});
    const ms = Date.now() - tc;
    await sleep(1500);
    await shot(tp, `${tag}-verdict`);
    return ms;
  };
  const rejMs = await sendSample(0, '5d-ch4-overflowing');
  const crewTxt1 = await tp.evaluate(() => { const c = document.querySelector('.tour-ops .cc-list'); return c ? c.innerText.replace(/\s+/g, ' ') : ''; });
  const turnedDown = await txt(tp.locator('.os-bad'));
  const labels1 = { sim: /simulated/i.test(crewTxt1), sample: /sample photo/i.test(crewTxt1) };
  check('O7', 'switch to the crew: the task card with its place; the overflowing sample photo is rejected with a reason; the chief flags it', ok(/Food Court/i.test(crewCard) && /Not fixed|not fixed/i.test(crewTxt1) && labels1.sim && labels1.sample), { crew_card: crewCard.slice(0, 160), verdict_ms: rejMs, turned_down: turnedDown.slice(0, 220), simulated_label: labels1.sim, sample_photo_label: labels1.sample });
  const verMs = await sendSample(1, '5e-ch4-cleared');
  await sleep(2500);
  const sbm4 = await sandboxMap(room);
  const f4 = (sbm4.pins || []).filter((p) => !p.simulated && /Food Court/i.test(p.place_name) && p.kind === 'garbage');
  const finale = await txt(tp.locator('.tc-result'));
  const strip = phone ? await txt(tp.locator('.ops-strip')) : '';
  await shot(tp, '5f-ch4-verified');
  // the judge's own chat opens on "Fixed" by itself (peek)
  await sleep(phone ? 3200 : 2200);
  await shot(tp, '5g-ch4-fixed-in-own-chat');
  const fixedChat = await tp.evaluate(() => {
    const lists = [...document.querySelectorAll('.chat-list')].filter((l) => l.offsetParent !== null);
    const l = lists.find((x) => /Fixed/.test(x.innerText)) || lists[lists.length - 1];
    if (!l) return null;
    const imgs = [...l.querySelectorAll('.bubble-img img')].map((i) => ({ w: i.naturalWidth }));
    const r = l.querySelector('.bubble-img') ? l.querySelector('.bubble-img').getBoundingClientRect() : null;
    return { text: l.innerText.replace(/\s+/g, ' ').slice(-300), imgs, in_view: r ? r.top >= 0 && r.bottom <= innerHeight : null };
  });
  const crewTxt2 = await tp.evaluate(() => { const c = document.querySelector('.tour-ops .cc-list'); return c ? c.innerText.replace(/\s+/g, ' ') : ''; });
  const st4 = await pj(`/api/ops/state?room=${room}`);
  const sw4 = ((st4.body || {}).tasks || []).find((t) => t.agent === 'sanitation');
  check('O7', 'the cleared sample photo is verified and closes the pin; the finale says so; the judge\'s own chat shows "Fixed" with the photo', ok(f4.length === 1 && f4[0].status === 'closed' && /Fixed/.test(fixedChat ? fixedChat.text : '') && fixedChat.imgs.some((i) => i.w > 0)), { verdict_ms: verMs, task: sw4 && sw4.status, pin: f4[0] && f4[0].status, finale: finale.slice(0, 200), strip: strip.slice(0, 160), fixed_chat: fixedChat });
  await overflow(tp, 'ch4-verified');

  // ------------------------------------------------ chapter 5: lines 8, 9 and the chief's plan and lessons
  await sleep(500);
  const hide = tp.locator('.tour-bar button.restart:visible').first();
  if (await hide.isVisible().catch(() => false)) await hide.click().catch(() => {});
  await sleep(500);
  const tCh5 = Date.now();
  await nextBtn().click().catch(async () => { await tp.getByRole('button', { name: /Next: the city remembers/ }).first().click(); });
  await tp.locator('.mv-clock .mv-time').first().waitFor({ state: 'attached', timeout: 40000 }).catch(() => {});
  const ch5ClockMs = Date.now() - tCh5;
  await shot(tp, '8-ch5-opens');
  const hm = (s) => { const m = /(\d\d):(\d\d)/.exec(s || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const series8 = [];
  const t8 = Date.now();
  while (Date.now() - t8 < 45000) {
    const clock = await tp.locator('.mv-time').first().innerText().catch(() => null);
    const tally = (await tp.locator('.mv-tally').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const pins = await tp.locator('.mv-stage .rm-pin').count().catch(() => 0);
    const replayBtn = await tp.getByRole('button', { name: 'Replay', exact: true }).isVisible().catch(() => false);
    series8.push({ at: Date.now() - t8, clock, pins, tally: tally.slice(0, 200), replayBtn });
    if (replayBtn && series8.length > 25) break;
    await sleep(300);
  }
  await shot(tp, '8-replay-end');
  const clocks = series8.map((s) => hm(s.clock)).filter((x) => x != null);
  const monotone = clocks.every((c, i) => i === 0 || c >= clocks[i - 1]);
  const tallyNum = (s) => { const m = /Garbage at BCC Food Court\s*(\d+)/i.exec(s.tally || ''); return m ? Number(m[1]) : null; };
  const before22 = [...series8].reverse().find((s) => hm(s.clock) != null && hm(s.clock) < 22 * 60 && tallyNum(s) != null);
  const endT = [...series8].reverse().find((s) => tallyNum(s) != null);
  const pinsGrow = series8.map((s) => s.pins);
  check('8', 'Replay: the past event\'s reports appear on the map in time order, with a clock; garbage bunches at the food court after 22:00', ok(clocks.length > 15 && monotone && Math.max(...pinsGrow) > Math.min(...pinsGrow) && !!before22 && !!endT && tallyNum(endT) >= 20 && tallyNum(endT) > tallyNum(before22) * 2), { ms_to_clock: ch5ClockMs, clock: `${clocks[0]} to ${clocks[clocks.length - 1]} (min of day)`, tally_before_22: before22 && tallyNum(before22), tally_end: endT && tallyNum(endT), replay_button: series8.some((s) => s.replayBtn) });
  let replayOk = null;
  const rb = tp.getByRole('button', { name: 'Replay', exact: true });
  if (await rb.isVisible().catch(() => false)) { await rb.scrollIntoViewIfNeeded().catch(() => {}); await rb.click(); await sleep(2500); const c2 = await tp.locator('.mv-time').first().innerText().catch(() => null); replayOk = hm(c2); await shot(tp, '8-replay-pressed'); const sk = tp.getByRole('button', { name: 'Skip to the plan' }); if (await sk.isVisible().catch(() => false)) await sk.click().catch(() => {}); }
  check('8', 'press Replay: the clock restarts', ok(replayOk != null && replayOk < 22 * 60), { clock_2_5s_after_press_min: replayOk });
  await tp.getByRole('button', { name: 'Accept the plan' }).waitFor({ state: 'visible', timeout: 60000 }).catch(() => {});
  await tp.locator('.plan').first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(600);
  await shot(tp, '9-plan');
  const plan = await tp.evaluate(() => ({ items: [...document.querySelectorAll('.plan-item')].map((li) => ({ num: (li.querySelector('.plan-num') || {}).innerText, line: (li.querySelector('.plan-line') || {}).innerText, evidence: (li.querySelector('.plan-evidence') || {}).innerText })), tag: (document.querySelector('.plan-tag') || {}).innerText }));
  const lines = plan.items.map((it) => `${it.num} ${it.line}`.replace(/\s+/g, ' '));
  check('9', 'the plan appears unasked: each line has a number and the count it rests on; 4 extra sweepers at the food court from 22:00', ok(lines.some((l) => /4.*sweepers?.*BCC Food Court.*22:00/i.test(l)) && plan.items.every((it) => it.num && it.evidence && /\d/.test(it.evidence))), { lines, evidence: plan.items.map((i) => i.evidence), tag: plan.tag });
  await tp.getByRole('button', { name: 'Accept the plan' }).click();
  await tp.getByText('Accepted at', { exact: false }).first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await sleep(500);
  const accText = await txt(tp.locator('.plan-accepted'));
  await shot(tp, '9-accepted');
  check('9', 'Accept: the plan shows accepted', ok(/Accepted at/i.test(accText) && (await tp.locator('.plan-ok').count()) === plan.items.length), { text: accText, tags: await tp.locator('.plan-ok').count() });
  // the chief's plan and lessons (opens by itself once accepted)
  await tp.locator('.chief-memo').first().waitFor({ state: 'attached', timeout: 20000 }).catch(() => {});
  if (!(await tp.locator('.chief-memo').count())) await tp.getByRole('button', { name: /See the chief/ }).first().click().catch(() => {});
  await tp.locator('.chief-memo .cm-plan li').first().waitFor({ state: 'attached', timeout: 20000 }).catch(() => {});
  await tp.locator('.chief-memo').first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(700);
  await shot(tp, '9b-chief-memo');
  const memo = await txt(tp.locator('.chief-memo'));
  check('O7', 'chapter 5, second part: the chief\'s plan and lessons: the sweepers "edited by the official, counted 4", the lessons, "verified and closed"', ok(/5/.test(memo) && /edited by the official/i.test(memo) && /counted 4/i.test(memo) && /Two lessons|lesson/i.test(memo) && /reported on \d+ of the last \d+ days/i.test(memo)), { memo: memo.slice(0, 700) });
  await overflow(tp, 'ch5');

  // ------------------------------------------------ chapter 6: lines 10 and 11
  await stageNext().click().catch(async () => { await tp.getByRole('button', { name: /^Next/ }).last().click(); });
  await tp.locator('.trace-steps .step').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await sleep(1200);
  await shot(tp, '10-hood');
  const hood = await tp.evaluate(() => ({
    head: (document.querySelector('#hood-turn') || {}).innerText,
    steps: [...document.querySelectorAll('.trace-steps .step')].map((li) => ({ step: (li.querySelector('.step-name code') || {}).textContent || '', model: (li.querySelector('.step-model code') || {}).textContent || (li.querySelector('.is-code') ? 'code' : ''), effort: (li.querySelector('.effort') || {}).textContent || '', ms: ((li.querySelector('.step-ms') || {}).textContent || '').trim() })),
    moments: ((document.querySelector('.trace-moments') || {}).innerText || '').replace(/\s+/g, ' '), sample: !!document.querySelector('.sample-note'),
  }));
  const have = hood.steps.map((s) => s.step);
  const want = ['understand', 'scrub', 'place', 'merge', 'store', 'reply', 'voice'];
  check('10', 'the judge\'s own report is shown step by step: model, effort, milliseconds; time to pin and to first audio', ok(/Your report, step by step/i.test(hood.head || '') && !hood.sample && want.every((w) => have.includes(w)) && hood.steps.every((s) => /\d/.test(s.ms)) && /pin was on the map/i.test(hood.moments) && /first spoken word/i.test(hood.moments)), { head: hood.head, steps: hood.steps.map((s) => `${s.step}:${s.model}:${s.effort}:${s.ms}`).join(' | '), moments: hood.moments });
  await tp.locator('.arch').first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(500);
  await shot(tp, '11-arch');
  const arch = await txt(tp.locator('.arch'));
  const bench = await txt(tp.locator('.bench'));
  const nm = NUMBERS;
  const wantNums = [nm.TIME_TO_PIN_MEDIAN_S, nm.TIME_TO_FIRST_AUDIO_MEDIAN_S, nm.SORT_ACCURACY_PCT, nm.PLACE_ACCURACY_PCT, nm.MERGE_ACCURACY_PCT, nm.COST_PER_REPORT_USD, nm.BENCH_N].filter(Boolean);
  check('11', 'the architecture card (channels, one core, AI steps, code steps, store) and the benchmark numbers equal web/content/numbers.json', ok(/Saathi chat/.test(arch) && /WhatsApp/.test(arch) && /One assistant core/.test(arch) && /AI steps/.test(arch) && /Code steps/.test(arch) && /The store/.test(arch) && wantNums.length >= 6 && wantNums.every((n) => bench.includes(String(n)))), { arch: arch.slice(0, 260), bench: bench.slice(0, 300), expected: wantNums });
  await overflow(tp, 'ch6');

  // ------------------------------------------------ the tour wrote only to its sandbox
  const posts = reqs.filter((r) => r.method !== 'GET');
  const snapB = { demo: await snap('demo'), city: await snap('city') };
  check('always', 'the tour wrote only to its own sandbox (every POST carried the t- room); demo and city are unchanged', ok(posts.length > 0 && posts.every((p) => (p.room && p.room.startsWith('t-')) || (!p.room && /\/api\/(official\/action|crew\/turn)/.test(p.path))) && snapA.demo.sig === snapB.demo.sig && snapA.city.sig === snapB.city.sig), { rooms: [...new Set(posts.map((p) => p.room))], paths: [...new Set(posts.map((p) => `${p.method} ${p.path}`))] });
  await ctx.close();
} catch (e) {
  check('script', 'error', 'fail', String(e.stack || e).slice(0, 900));
} finally {
  await browser.close().catch(() => {});
  res.spend_end = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), '| failed:', JSON.stringify(res.issues.failed), '| pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('overflow:', JSON.stringify(Object.entries(res.timings).filter(([k, v]) => k.startsWith('overflow') && v !== 'none')));
  console.log('spend start/end:', JSON.stringify(res.spend_start), JSON.stringify(res.spend_end));
}
