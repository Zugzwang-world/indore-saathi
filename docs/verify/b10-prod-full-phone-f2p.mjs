// Gate F, F2 (phone 390x844): chapter 2 shows the recorded loop (plays muted), the slider, the stall card, "Ask Saathi about Rajwada" (the guide as a sheet)
// and "Start the mission" moves to chapter 3 with the place set. No 3D (three.js, glb) downloaded on a phone. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, overflow, note, ROOM, W, H, pointsScan } from './b10-prod-full-phone-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'f2p');
const txt = (sel) => page.locator(sel).first().innerText().then((t) => t.replace(/\s+/g, ' ')).catch(() => '');
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2000);
  await page.evaluate(() => document.getElementById('ch-2').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await sleep(1500);
  await shot(page, 'F2', 'chapter-top');
  const vid = page.locator('.s-loop-video');
  await vid.waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
  const v1 = await page.evaluate(() => { const v = document.querySelector('.s-loop-video'); return v ? { t: v.currentTime, paused: v.paused, muted: v.muted, ready: v.readyState, w: v.videoWidth, h: v.videoHeight, dur: v.duration } : null; });
  await sleep(2500);
  const v2 = await page.evaluate(() => { const v = document.querySelector('.s-loop-video'); return v ? { t: v.currentTime, paused: v.paused } : null; });
  await shot(page, 'F2', 'loop-playing');
  check('F2', '(phone) the recorded loop plays (muted, advancing)', ok(v1 && v2 && !v2.paused && v2.t > v1.t && v1.muted), JSON.stringify({ v1, v2 }));
  const reqs = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name.replace(location.origin, '')));
  check('F2', '(phone) no 3D downloaded on a phone (no three.js chunk, glb, draco)', ok(!reqs.some((n) => /circle-|RajwadaScene-|\.glb|draco/.test(n))), reqs.filter((n) => /circle|Rajwada|glb|draco|story-loop/.test(n)).join(', '));
  const ch2 = await page.evaluate(() => document.getElementById('ch-2').innerText.replace(/\s+/g, ' '));
  check('F2', '(phone) "Stylised 3D, not to scale" shows', ok(/Stylised 3D, not to scale/i.test(ch2)), ch2.slice(0, 200));
  const slides = await page.locator('.gs-slide').count();
  await page.locator('.gs').scrollIntoViewIfNeeded();
  await sleep(500);
  const seen = [];
  for (let i = 0; i < 4; i++) { await page.locator('.gs-dots button').nth(i).click(); await sleep(1100); seen.push((await page.locator('.gs-slide.on').innerText().catch(() => '')).replace(/\s+/g, ' ')); await shot(page, 'F2', `slider-${i + 1}`, { clip: await page.locator('.gs').boundingBox() || undefined }); }
  res.slider_text = seen;
  check('F2', '(phone) the slider of four infographics shows', ok(slides === 4 && /walk/i.test(seen[0]) && /ask the place/i.test(seen[1])), JSON.stringify(seen));
  check('F2', 'no how-to-play infographic', ok(!/how to play|how-to-play/i.test(ch2)), 'none in chapter 2 text');
  // the stall card and the guide sheet
  const stall = await txt('.s-stall, .stall-card, [class*=stall]');
  check('F2', '(phone) the stall card: menu and a plain offer, simulated, no points', ok(/Poha/i.test(ch2) && /simulated/i.test(ch2) && !/point|coin|unlock/i.test(ch2)), ch2.slice(0, 400));
  await page.getByRole('button', { name: /Ask Saathi about Rajwada/ }).scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: /Ask Saathi about Rajwada/ }).click();
  await page.locator('.gp').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  await sleep(800);
  await shot(page, 'F2', 'guide-sheet');
  const chips = await page.locator('.gp-chip').count();
  const tTap = Date.now();
  await page.locator('.gp-chip').nth(3).click(); // "When is it open?"
  await sleep(700);
  const ans = (await page.locator('.gp-b.saathi').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const played = await page.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && a.t >= t), tTap, { timeout: 14000 }).then(() => true).catch(() => false);
  await shot(page, 'F2', 'guide-sheet-answer');
  check('F2', '(phone) the guide sheet opens, five questions, a tapped one answers (with voice)', ok(chips === 5 && ans.length > 25 && played), `${chips} chips; "${ans.slice(0, 160)}"; voice ${played}`);
  await page.evaluate(() => document.querySelectorAll('audio').forEach((a) => { try { a.pause(); } catch {} }));
  await page.keyboard.press('Escape').catch(() => {});
  await page.getByRole('button', { name: 'Close the phone' }).click().catch(() => {});
  await sleep(500);
  const pts = await pointsScan(page, 'ch2');
  check('F2', 'no points or coins on chapter 2 (phone)', ok(pts.length === 0), JSON.stringify(pts));
  await overflow(page, 'ch2');
  // Start the mission
  const btn = page.getByRole('button', { name: 'Start the mission' }).last();
  await btn.scrollIntoViewIfNeeded();
  await shot(page, 'F2', 'start-mission');
  await btn.click();
  await sleep(2500);
  const top3 = await page.evaluate(() => document.getElementById('ch-3').getBoundingClientRect().top);
  const chip = await page.locator('.place-chip').first().innerText().catch(() => '');
  await shot(page, 'F2', 'moved-to-ch3');
  check('F2', '(phone) "Start the mission" moves to chapter 3 with the place set', ok(Math.abs(top3) < 150 && /Rajwada/i.test(chip + (await page.locator('.cz-status').innerText().catch(() => '')))), `chapter 3 top ${Math.round(top3)}px; chip "${chip.replace(/\s+/g, ' ')}"`);
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 900)); await shot(page, 'F2', 'error').catch(() => {}); }
finally { await finish(browser); }
