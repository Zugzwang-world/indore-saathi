// Gate F, F2 (desktop 1440x900): chapter 2 in a fresh room: Rajwada in frame from the arrival and in the default camera, "Stylised 3D, not to scale",
// Space opens the hero's phone (the guide): the five tappable questions (with voice), a typed off-sheet question, the stall's menu and plain offer,
// the slider of four infographics, no how-to-play, no complaint UI, the mission marker moves the page to chapter 3. Report-only.
import { arg, BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pj, overflow, note, ROOM, W, H, pointsScan, stateFile } from './b10-prev-full-desk-lib.mjs';
res.spend_before = await spend();
const PART = arg('part', 'all'); // 'all' | 'stall' (skips the guide's five voiced questions)
const browser = await startBrowser();
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'f2d');
const dbg = (f, a) => page.evaluate(f, a).catch((e) => `ERR ${String(e).slice(0, 80)}`);
const state = () => dbg(() => { const d = window.__rajwada; if (!d) return null; const h = d.world.hero; return { ...d.state(), hero: [Math.round(h.position.x * 100) / 100, Math.round(h.position.z * 100) / 100], heroVisible: h.visible }; });
const txt = (sel) => page.locator(sel).first().innerText().then((t) => t.replace(/\s+/g, ' ')).catch(() => '');
try {
  await page.goto(`${BASE}/?room=${ROOM}&debug`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2500);
  await page.evaluate(() => document.getElementById('ch-2').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.locator('.rajwada-scene canvas').waitFor({ state: 'visible', timeout: 40000 });
  const tLoad = Date.now();
  await page.waitForFunction(() => !!window.__rajwada, null, { timeout: 60000 });
  await page.waitForFunction(() => document.querySelector('.rz-load') === null, null, { timeout: 90000 }).catch(() => {});
  res.timings.scene_ready_ms = Date.now() - tLoad;
  const err = await page.evaluate(() => !!document.querySelector('.rz-error'));
  check('F2', '3D scene rendered (no error card)', ok(!err), `ready ${res.timings.scene_ready_ms} ms after the canvas`);
  // Arrival frames
  await sleep(600);
  const s0 = await state();
  await shot(page, 'F2', 'arrival-1');
  await sleep(2500);
  await shot(page, 'F2', 'arrival-2');
  note('arrival state ' + JSON.stringify(s0));
  for (let i = 0; i < 30; i++) { const s = await state(); if (s && s.mode === 'free') break; await sleep(500); }
  const sFree = await state();
  await sleep(800);
  await shot(page, 'F2', 'default-camera');
  note('free-mode state ' + JSON.stringify(sFree));
  res.timings.fps = sFree && sFree.fps;
  const hud = await txt('.rz-hud');
  check('F2', '"Stylised 3D, not to scale" is visible', ok(/Stylised 3D, not to scale/i.test(hud)), hud);
  const sceneText = await page.evaluate(() => document.querySelector('.rajwada-scene').innerText.replace(/\s+/g, ' '));
  check('F2', 'no complaints, pins or counts inside 3D', ok(!/(complaint|pin\b|\bcount|people reported|reports?\b)/i.test(sceneText.replace(/Register a complaint/i, ''))), sceneText.slice(0, 400));
  await shot(page, 'F2', 'hud-full');

  if (PART === 'all') {
  // Space opens the guide phone
  const play = page.getByRole('button', { name: 'Click to play' });
  if (await play.isVisible().catch(() => false)) await play.click();
  await sleep(500);
  await page.keyboard.press('Space');
  await page.locator('.gp').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  const gpOpen = await page.locator('.gp').isVisible().catch(() => false);
  check('F2', 'Space opens the hero\'s phone (Saathi, tour guide)', ok(gpOpen), gpOpen ? await txt('.gp-top') : 'phone not visible');
  await shot(page, 'F2', 'guide-open');
  const chips = await page.locator('.gp-chip').allInnerTexts();
  const WANT = ["What's the history?", "What's good to eat here?", 'Where can I buy a souvenir or a saree near here?', 'When is it open?', "What's happening here tonight?"];
  const norm = (s) => s.replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  check('F2', 'five tappable questions, word for word', ok(chips.length === 5 && WANT.every((w, i) => norm(chips[i]) === w)), JSON.stringify(chips));
  // each tappable question
  const answers = [];
  for (let i = 0; i < 5; i++) {
    const tTap = Date.now();
    await page.locator('.gp-chip').nth(i).click();
    await sleep(500);
    const ans = (await page.locator('.gp-b.saathi').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    // wait for voice to start (a fetch to /api/guide for the clip)
    const played = await page.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && a.t >= t && !/fillers/.test(a.src)), tTap, { timeout: 14000 }).then(() => true).catch(() => false);
    const aud = await page.evaluate((t) => window.__aud.filter((a) => a.t >= t).map((a) => ({ ev: a.ev, src: a.src, dur: a.dur, dt: a.t - t })), tTap);
    const meta = (await page.locator('.gp-meta').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    answers.push({ q: norm(chips[i]), ans: ans.slice(0, 260), meta, voice: played, audio: aud.filter((a) => a.ev === 'playing').slice(0, 1) });
    await shot(page, 'F2', `guide-q${i + 1}`);
    check('F2', `guide answers "${norm(chips[i])}" from the fact sheet, with voice`, ok(ans.length > 25 && !/don.t know/i.test(ans) && played), `${ans.slice(0, 200)} | meta: ${meta} | voice ${played} ${JSON.stringify(aud.filter((a) => a.ev === 'playing').slice(0, 1))}`);
    // let the voice finish or stop it before next
    await page.evaluate(() => document.querySelectorAll('audio').forEach((a) => { try { a.pause(); } catch {} }));
    await sleep(300);
  }
  res.guide_answers = answers;
  // typed off-sheet question
  const inp = page.getByLabel('Ask Saathi anything about Rajwada');
  await inp.fill('Who designed the metro?');
  const tAsk = Date.now();
  await page.locator('.gp-send').click();
  await page.waitForFunction(() => { const b = [...document.querySelectorAll('.gp-b.saathi')].pop(); return b && !b.classList.contains('wait') && b.innerText.length > 5; }, null, { timeout: 25000 }).catch(() => {});
  await sleep(1500);
  const offAns = (await page.locator('.gp-b.saathi').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  res.timings.guide_offsheet_ms = Date.now() - tAsk;
  await shot(page, 'F2', 'guide-offsheet');
  check('F2', 'typed off-sheet question ("Who designed the metro?") gets "I don\'t know"', ok(/(don.t know|do not know|not sure|can.t say|cannot say)/i.test(offAns)), offAns.slice(0, 300));
  await page.evaluate(() => document.querySelectorAll('audio').forEach((a) => { try { a.pause(); } catch {} }));
  // free in-sheet typed question as a bonus: "When is it open?" typed would be grounded

  }
  // The stall: walk to it and talk (E)
  if (PART === 'all') {
    await page.getByRole('button', { name: 'Close the phone' }).click().catch(() => {});
    await sleep(700);
    await shot(page, 'F2', 'guide-closed');
    const pillAfter = await page.getByRole('button', { name: 'Click to play' }).isVisible().catch(() => false);
    res.timings.click_to_play_pill_visible_after_guide_closed = pillAfter;
  }
  { const pl = page.getByRole('button', { name: 'Click to play' }); if (await pl.isVisible().catch(() => false)) await pl.click(); await sleep(500); }
  await dbg(() => window.__rajwada.world.walkToSpot('stall'));
  for (let i = 0; i < 30; i++) { const s = await state(); if (s && s.near === 'stall') break; await sleep(500); }
  const sNear = await state();
  await page.keyboard.press('KeyE');
  let viaKey = await page.locator('.rz-talk').waitFor({ state: 'visible', timeout: 4000 }).then(() => true).catch(() => false);
  if (!viaKey) { await page.locator('.rz-prompt').click().catch(() => {}); await page.locator('.rz-talk').waitFor({ state: 'visible', timeout: 6000 }).catch(() => {}); }
  res.timings.stall_opened_by_key_E = viaKey;
  await sleep(1200);
  const talk = await txt('.rz-talk');
  await shot(page, 'F2', 'stall-talk');
  const hasMenu = /Poha/i.test(talk) && /₹\s?\d+/.test(talk);
  check('F2', 'the stall shows its menu (₹ prices) and a plain offer labelled simulated, with no points', ok(hasMenu && /offer/i.test(talk) && /simulated/i.test(talk) && !/point|coin|unlock|locked/i.test(talk)), talk.slice(0, 600));
  res.stall_near = sNear && sNear.near;
  await page.locator('.rz-talk .rz-close').click().catch(() => {}); await sleep(700);
  if (await page.locator('.rz-talk').isVisible().catch(() => false)) { await page.keyboard.press('KeyE'); await sleep(500); }

  // The mission marker
  await dbg(() => window.__rajwada.world.walkToSpot('marker'));
  await page.locator('.rz-card').waitFor({ state: 'visible', timeout: 40000 }).catch(() => {});
  await sleep(800);
  const cardTxt = await txt('.rz-card');
  await shot(page, 'F2', 'mission-card');
  check('F2', 'the yellow mission marker shows its card ("Register a complaint")', ok(/Mission/i.test(cardTxt) && /Register a complaint/i.test(cardTxt)), cardTxt);
  await page.locator('.rz-go').first().click().catch(() => {});
  await sleep(2500);
  const top3 = await page.evaluate(() => document.getElementById('ch-3').getBoundingClientRect().top);
  const chip = await txt('.place-chip');
  await shot(page, 'F2', 'moved-to-ch3');
  check('F2', 'the mission marker moves the page to chapter 3 with the place set', ok(Math.abs(top3) < 120 && /Rajwada/i.test(chip)), `chapter 3 top ${Math.round(top3)}px; chip "${chip}"`);

  // Slider and how-to-play
  await page.evaluate(() => document.getElementById('ch-2').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await sleep(800);
  const slides = await page.locator('.gs-slide').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  check('F2', 'the slider of four motion infographics', ok(slides.length === 4), JSON.stringify(slides));
  const seen = [];
  for (let i = 0; i < 4; i++) {
    await page.locator('.gs-dots button').nth(i).click();
    await sleep(1200);
    seen.push((await page.locator('.gs-slide.on').innerText().catch(() => '')).replace(/\s+/g, ' '));
    await shot(page, 'F2', `slider-${i + 1}`, { clip: await page.locator('.gs').boundingBox().catch(() => undefined) || undefined });
  }
  res.slider_text = seen;
  check('F2', 'slider copy: tourism you can walk; ask the place anything; shops, offers, events; fun to civic duty', ok(/walk/i.test(seen[0]) && /ask the place/i.test(seen[1]) && /(shops|offers|events)/i.test(seen[2]) && /(civic|report)/i.test(seen[3])), JSON.stringify(seen));
  // does it advance on its own? move the mouse away, wait one period
  await page.mouse.move(5, 5);
  await page.locator('.gs-dots button').nth(0).click(); await page.mouse.move(5, 5);
  await sleep(7600);
  const adv = await page.locator('.gs-dots button[aria-selected="true"]').getAttribute('aria-label');
  check('F2', 'the slider plays on its own', ok(adv && !/walk/i.test(adv)), `after 7.6 s with the pointer away the open slide is "${adv}"`);
  const ch2 = await page.evaluate(() => document.getElementById('ch-2').innerText.replace(/\s+/g, ' '));
  check('F2', 'no how-to-play infographic', ok(!/how to play|how-to-play/i.test(ch2) && !/\bplan\b.*walk.*talk/i.test(ch2)), ch2.slice(0, 300));
  const pts = await pointsScan(page, 'ch2');
  check('F2', 'no points or coins on chapter 2', ok(pts.length === 0), JSON.stringify(pts));
  await shot(page, 'F2', 'chapter-top');
  await overflow(page, 'ch2');
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 900)); await shot(page, 'F2', 'error').catch(() => {}); }
finally { await finish(browser); }
