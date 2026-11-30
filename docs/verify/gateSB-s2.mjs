// Gate S part B, S2 (desktop): chapter 2's 3D scene in the story at 1440x900. Uses `?debug` for the scene's own debug handle
// (window.__rajwada: walkToSpot is the click-to-walk the scene itself offers) plus real key presses (W, E). Saves the browser state so
// the next phases carry on in the same room as the same visitor. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, pj, overflow, note, join, ROOM, W, H, LABEL, REPO } from './gateSB-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser();
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 's2');
const dbg = (f) => page.evaluate(f).catch((e) => `ERR ${String(e).slice(0, 80)}`);
const state = () => dbg(() => { const d = window.__rajwada; if (!d) return null; const h = d.world.hero; return { ...d.state(), hero: [Math.round(h.position.x * 100) / 100, Math.round(h.position.z * 100) / 100], heroVisible: h.visible }; });
const resNames = () => page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name.replace(location.origin, '')));
try {
  await page.goto(`${BASE}/?room=${ROOM}&debug`, { waitUntil: 'load' });
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(2500); // the room's first-open reset finishes
  const first = await resNames();
  check('S2', 'nothing of 3D at first open (before scrolling)', ok(!first.some((n) => /circle-|\.glb|story-loop/.test(n))), `${first.length} requests, no circle/glb/loop`);

  // Scroll toward chapter 2 in small wheel steps; note the chapter's top (as a fraction of the screen) when circle-*.js first appears.
  await page.mouse.move(W / 2, H / 2);
  const trace = []; const scrollLog = [];
  let firstSeen = null, lastAbsent = null;
  for (let i = 0; i < 80 && !firstSeen; i++) {
    await page.mouse.wheel(0, 100);
    await sleep(120);
    const t = await page.evaluate(() => ({ now: performance.now(), top: document.getElementById('ch-2').getBoundingClientRect().top / innerHeight, circle: performance.getEntriesByType('resource').some((e) => /circle-/.test(e.name)) }));
    scrollLog.push(t);
    trace.push(Math.round(t.top * 100) / 100);
    if (t.circle) firstSeen = t.top; else lastAbsent = t.top;
  }
  res.timings.circle_trace = trace.join(' ');
  const rt = await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => /RajwadaScene-|circle-|rajwada_circle\.glb|hero\.glb|auto\.glb|draco_decoder/.test(e.name)).map((e) => ({ n: e.name.split('/').pop(), start: Math.round(e.startTime) })));
  const topAt = (ms) => { const a = scrollLog.filter((x) => x.now <= ms).pop(); return a ? Math.round(a.top * 100) : null; };
  res.timings.scene_requests_vs_scroll = rt.map((r) => ({ ...r, chapter_top_pct_of_screen: topAt(r.start) }));
  note('3D requests with the chapter top (% of screen height) at the time: ' + JSON.stringify(res.timings.scene_requests_vs_scroll));
  check('S2', 'chapter 2 loads the Rajwada circle only as it nears (not at first open)', ok(firstSeen !== null && firstSeen <= 0.9 && lastAbsent !== null), `circle-*.js absent while chapter 2's top was at ${Math.round(lastAbsent * 100)}% of the screen height, requested once it reached ${Math.round(firstSeen * 100)}%; steps: ${trace.join(' ')}`);
  // Keep scrolling until the chapter is at the top
  await page.evaluate(() => document.getElementById('ch-2').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.locator('.rajwada-scene canvas').waitFor({ state: 'visible', timeout: 30000 });
  const tLoad = Date.now();
  await page.waitForFunction(() => !!window.__rajwada, null, { timeout: 40000 });
  const ready = await page.waitForFunction(() => document.querySelector('.rz-load') === null, null, { timeout: 60000 }).then(() => true).catch(() => false);
  res.timings.scene_ready_ms = Date.now() - tLoad;
  const rz = await page.evaluate(() => ({ err: !!document.querySelector('.rz-error'), fallback: document.querySelector('.s-scene-wait') ? document.querySelector('.s-scene-wait').innerText : '' }));
  check('S2', '3D scene rendered (not the "could not load" fallback)', ok(ready && !rz.err), `ready=${ready} error=${rz.err}; load ${res.timings.scene_ready_ms} ms after the canvas mounted`);
  const reqs = await resNames();
  res.timings.scene_requests = reqs.filter((n) => /circle-|\.glb|\.js$|draco|\.wasm|story-loop/.test(n) && !/index-|StoryPage/.test(n)).slice(0, 30);
  note(`scene requests after load: ${JSON.stringify(res.timings.scene_requests)}`);

  // Arrival: the auto drops the hero off
  const timeline = [];
  for (let i = 0; i < 40; i++) {
    const s = await state();
    if (s && typeof s === 'object') timeline.push({ i, mode: s.mode, near: s.near, hero: s.hero, vis: s.heroVisible, fps: s.fps });
    if (i === 1) await shot(page, 's2-arrival-1');
    if (i === 6) await shot(page, 's2-arrival-2');
    if (s && s.mode === 'free') break;
    await sleep(700);
  }
  res.timings.arrival = timeline;
  const modes = [...new Set(timeline.map((t) => t.mode))];
  const sawHide = timeline.some((t) => t.vis === false), sawShow = timeline.some((t) => t.vis === true);
  check('S2', 'the auto arrives and drops the hero off (arrival mode, then the hero steps out and the scene is free)', ok(modes.includes('arrival') && modes.includes('free')), `modes ${modes.join(' -> ')}; hero hidden during arrival ${sawHide}, visible after ${sawShow}; fps ${timeline.map((t) => t.fps).filter(Boolean).slice(-1)[0]}`);
  const box = await page.locator('.s-scene-box').boundingBox();
  const sceneBadge = await page.locator('#ch-2').evaluate((el) => ({ badges: el.querySelectorAll('.rz-badge, .honest-tag.over').length, occurrences: (el.innerText.match(/Stylised 3D, not to scale/g) || []).length }));
  check('S2', '"Stylised 3D, not to scale" shown once', ok(sceneBadge.occurrences === 1), `${sceneBadge.occurrences} occurrence(s) in chapter 2's text; scene box ${Math.round(box.width)}x${Math.round(box.height)} px`);
  await sleep(1500);
  await shot(page, 's2-hero-large');
  // the hero's apparent size: from the screenshot only (visual); record the canvas size
  note(`scene box ${Math.round(box.width)}x${Math.round(box.height)} at (${Math.round(box.x)}, ${Math.round(box.y)})`);

  // Click to play, then a real W key: the hero moves
  const play = page.getByRole('button', { name: 'Click to play' });
  const hadPlay = await play.isVisible().catch(() => false);
  if (hadPlay) await play.click();
  await sleep(500);
  const s0 = await state();
  await page.keyboard.down('KeyW'); await sleep(900); await page.keyboard.up('KeyW');
  const s1 = await state();
  const moved = s0 && s1 && (Math.abs(s0.hero[0] - s1.hero[0]) + Math.abs(s0.hero[1] - s1.hero[1])) > 0.3;
  check('S2', 'Click to play, then W walks the hero (real key presses)', ok(hadPlay && moved), `"Click to play" shown ${hadPlay}; hero ${JSON.stringify(s0 && s0.hero)} -> ${JSON.stringify(s1 && s1.hero)} after holding W 0.9 s`);

  const sceneText = async () => (await page.locator('.rajwada-scene').innerText()).replace(/\s+/g, ' ');
  const noComplaint = (t) => !/\b(pins?|reports?|reported|complaints? (count|queue)|\d+ people|verified)\b/i.test(t.replace(/MISSION[: ]*Register a complaint/gi, '').replace(/Register a complaint/gi, ''));
  const t0 = await sceneText();
  check('S2', 'no pin, count or complaint UI in the 3D scene (walking)', ok(noComplaint(t0)), t0.slice(0, 260));

  // The stall: E: Talk
  await page.evaluate(() => window.__rajwada.world.walkToSpot('stall'));
  let near = null;
  for (let i = 0; i < 40 && near !== 'stall'; i++) { await sleep(500); const s = await state(); near = s && s.near; }
  await sleep(400);
  const prompt = (await page.locator('.rz-prompt').innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('S2', '"E: Talk" prompt at the stall', ok(near === 'stall' && /E\s*Talk/i.test(prompt)), `near=${near}; prompt "${prompt}"`);
  await shot(page, 's2-stall-prompt');
  const tTalk = Date.now();
  await page.keyboard.press('KeyE');
  await page.locator('.rz-talk').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  await sleep(1800);
  const talk = (await page.locator('.rz-talk').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const aud = await page.evaluate((t) => window.__aud.filter((a) => a.t >= t), tTalk);
  const owner = aud.find((a) => a.ev === 'playing' && /owner-/.test(a.src));
  check('S2', 'E opens the owner\'s talk panel: the line with voice', ok(/Vitthal Kaka/i.test(talk) && /Aaiye aaiye/.test(talk) && !!owner), `voice playing: ${owner ? owner.src + ' dur ' + owner.dur : 'none'}; panel: ${talk.slice(0, 220)}`);
  check('S2', 'talk panel: the menu with ₹ prices', ok(/Poha\s*₹30/.test(talk) && /Jalebi\s*₹40/.test(talk) && /₹60/.test(talk) && /₹50/.test(talk)), (talk.match(/[A-Za-z ]+₹\d+/g) || []).join(' | '));
  check('S2', 'talk panel: the offer (locked before any points) and "Simulated stall and offer"', ok(/Locked/i.test(talk) && /free hot jalebi/i.test(talk) && /Simulated stall and offer/.test(talk)), `${(talk.match(/Locked[^A-Z]*[A-Za-z ]*/i) || [''])[0]} | ${/Simulated stall and offer/.test(talk)} | ${(talk.match(/Synthetic voice[^)]*\)?/) || [''])[0]}`);
  check('S2', 'no pin, count or complaint UI in the talk panel', ok(noComplaint(talk)), talk.slice(0, 120));
  await pack(page, '03-ch2-stall-1440');
  await shot(page, 's2-talk-panel');
  // let the second line play, to see the owner's lines advance
  await sleep(3500);
  await page.keyboard.press('KeyE'); // close
  await sleep(600);
  const closedTalk = await page.locator('.rz-talk').count();
  check('S2', 'E closes the talk panel', ok(closedTalk === 0), `panel count ${closedTalk}`);

  // Rajwada's story at the gate
  await page.evaluate(() => window.__rajwada.world.walkToSpot('gate'));
  near = null;
  for (let i = 0; i < 40 && near !== 'story'; i++) { await sleep(500); const s = await state(); near = s && s.near; }
  await sleep(300);
  const sprompt = (await page.locator('.rz-prompt').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const tStory = Date.now();
  await page.keyboard.press('KeyE');
  await page.locator('.rz-story').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  await sleep(1800);
  const story = (await page.locator('.rz-story').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const aud2 = await page.evaluate((t) => window.__aud.filter((a) => a.t >= t), tStory);
  const sv = aud2.find((a) => a.ev === 'playing' && /rajwada-story/.test(a.src));
  check('S2', "Rajwada's story plays near the gate (prompt, text and voice)", ok(near === 'story' && /Rajwada/i.test(sprompt) && story.length > 150 && !!sv), `prompt "${sprompt}"; voice ${sv ? sv.src + ' dur ' + sv.dur : 'none'}; text: ${story.slice(0, 160)}`);
  await shot(page, 's2-story-panel');
  await page.keyboard.press('KeyE');
  await sleep(600);

  // The yellow marker
  await page.evaluate(() => window.__rajwada.world.walkToSpot('marker'));
  let st = null;
  for (let i = 0; i < 60; i++) { await sleep(400); st = await state(); if (st && (st.card || st.mode === 'mission')) break; }
  await page.locator('.rz-card').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  await sleep(900);
  const card = (await page.locator('.rz-card').innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('S2', 'the yellow marker: title card "MISSION: Register a complaint"', ok(/Mission/i.test(card) && /Register a complaint/i.test(card)), `${card}; scene mode ${st && st.mode}`);
  check('S2', 'no pin or count in the mission card (the card names the mission only)', ok(!/\b(pins?|\d+ reports?|\d+ people)\b/i.test(card)), card);
  await pack(page, '05-ch2-mission-1440');
  await shot(page, 's2-mission-card');
  const y0 = await page.evaluate(() => scrollY);
  await page.getByRole('button', { name: 'Start the mission' }).first().click();
  await sleep(2500);
  const after = await page.evaluate(() => ({ y: scrollY, ch3: Math.round(document.getElementById('ch-3').getBoundingClientRect().top), cur: (document.querySelector('.s-rail li.current .sr-name') || {}).textContent, chip: (document.querySelector('.place-chip') || {}).innerText }));
  check('S2', 'the mission moves the page to chapter 3, with the chip "You\'re at Rajwada, by the food stalls"', ok(Math.abs(after.ch3) < 120 && /Rajwada, by the food stalls/.test(after.chip || '')), JSON.stringify(after));
  await shot(page, 's2-after-mission');
  await overflow(page, 's2');
  await ctx.storageState({ path: join(REPO, 'out', `gateSB-${LABEL}-${ROOM}-state.json`) });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 's2-error').catch(() => {}); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
