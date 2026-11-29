// Gate S part B, S3 (desktop): chapter 3 in the same room as S2: the chip, the three lines, the labelled sample photo plus the Hinglish
// suggested line SPOKEN (the chat's real hold-to-talk, fed by Chromium's fake microphone playing a TTS rendering of that exact line).
import { BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, pj, pf, overflow, note, join, ROOM, W, H, LABEL, REPO, stateFile, since } from './gateSB-lib.mjs';
const WAV = join(REPO, 'out', 'tts', 'story-hinglish.wav');
res.spend_before = await spend();
const browser = await startBrowser({ wav: WAV });
const ctx = await newCtx(browser, { storageState: stateFile() });
const page = await ctx.newPage();
watch(page, 's3');
const evSince = (t) => page.evaluate((t0) => window.__ev.filter((e) => e.t >= t0), t);
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  await page.getByRole('button', { name: /^Chapter 3: Report/ }).click();
  await page.locator('.chat .composer').waitFor({ state: 'visible', timeout: 20000 });
  await sleep(1500);
  const chip = (await page.locator('.place-chip').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const sugg = await page.locator('.suggest .sg').evaluateAll((els) => els.map((e) => ({ text: e.innerText.replace(/\s+/g, ' '), lang: e.getAttribute('lang') })));
  check('S3', 'chapter 3: the chat shows the chip "You\'re at Rajwada, by the food stalls"', ok(/You.re at Rajwada, by the food stalls/.test(chip)), chip);
  check('S3', 'chapter 3: three suggested lines (Hinglish, Hindi, English)', ok(sugg.length === 3 && /Rajwada ke paas khaane ke thelon/.test(sugg[0].text) && /राजवाड़ा/.test(sugg[1].text) && /Rajwada are overflowing/.test(sugg[2].text)), JSON.stringify(sugg));
  const hasCam = await page.getByRole('button', { name: 'Add a photo' }).count();
  const sampleBtn = page.getByRole('button', { name: /Sample photo/ });
  check('S3', 'chat has the camera button and a labelled "Sample photo" button (laptop sandbox)', ok(hasCam === 1 && await sampleBtn.isVisible()), `camera buttons ${hasCam}; sample button visible ${await sampleBtn.isVisible()}`);
  await shot(page, 's3-chat-before');
  await sampleBtn.click();
  await page.locator('.staged').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  const staged = (await page.locator('.staged').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(page, 's3-photo-staged');

  // Hold to talk for the Hinglish line
  const mic = page.getByRole('button', { name: /Hold to talk/ });
  const mb = await mic.boundingBox();
  await page.mouse.move(mb.x + mb.width / 2, mb.y + mb.height / 2);
  await page.mouse.down();
  const tDown = Date.now();
  await sleep(1200);
  await shot(page, 's3-recording');
  await sleep(2900); // the line is 3.25 s long
  await page.mouse.up();
  const tSend = Date.now();
  note(`held the mic ${tSend - tDown} ms (fake microphone playing the Hinglish suggested line; the sample photo staged)`);
  const wait = (fn, ms) => page.waitForFunction(fn, tSend, { timeout: ms }).catch(() => {});
  await wait((t) => window.__aud.some((a) => a.ev === 'playing' && /\/audio\/fillers\//.test(a.src) && a.t >= t), 8000);
  await wait((t) => window.__ev.some((e) => e.type === 'pin' && e.t >= t), 30000);
  await wait((t) => window.__ev.some((e) => e.type === 'photo' && e.t >= t), 30000);
  await wait((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), 40000);
  await sleep(1500);
  const ev = await evSince(tSend);
  const aud = await page.evaluate((t) => window.__aud.filter((a) => a.t >= t), tSend);
  const filler = aud.find((a) => a.ev === 'playing' && /fillers/.test(a.src));
  const reply = aud.find((a) => a.ev === 'playing' && !/fillers/.test(a.src));
  const pinEv = ev.find((e) => e.type === 'pin'), photoEv = ev.find((e) => e.type === 'photo'), doneEv = ev.find((e) => e.type === 'done'), heardEv = ev.find((e) => e.type === 'heard');
  const timing = { filler_ms: since(tSend, filler && filler.t), heard_ms: since(tSend, heardEv && heardEv.t), pin_ms: since(tSend, pinEv && pinEv.t), photo_check_ms: since(tSend, photoEv && photoEv.t), done_ms: since(tSend, doneEv && doneEv.t), reply_audio_ms: since(tSend, reply && reply.t), server_pin_ms: pinEv && pinEv.ems };
  res.timings.s3 = timing;
  const heard = (await page.locator('.row.citizen .heard').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const card = (await page.locator('.pin-card').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const bubble = (await page.locator('.bubble-photo').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const saathi = await page.evaluate((t) => window.__dom.filter((x) => x.kind === 'saathi-bubble' && x.t >= t).map((x) => x.text), tSend);
  const noticeTexts = await page.locator('.chat-list .note').allInnerTexts();
  check('S3', 'staged photo is labelled sample', ok(/sample/i.test(staged)), staged);
  check('S3', 'the filler plays at once', ok(timing.filler_ms !== null && timing.filler_ms < 1500), `${filler ? filler.src : 'none'} at ${timing.filler_ms} ms after release`);
  check('S3', 'the spoken Hinglish line was heard (transcribed)', ok(/(rajwada|राजवाड)/i.test(heard) && /(dustbin|thelo|khaane|bhar|भर)/i.test(heard)), `heard: "${heard}" (${timing.heard_ms} ms)`);
  check('S3', 'the pin lands at the Rajwada stalls', ok(/garbage/i.test(card) && /Rajwada/i.test(card)), `${card} | pin event ${timing.pin_ms} ms after release (server says ${timing.server_pin_ms} ms)`);
  check('S3', 'the photo is then marked verified, "taken live, hh:mm"', ok(/taken live, \d\d:\d\d/.test(bubble) && /verified/i.test(bubble) && photoEv && photoEv.photo === 'yes'), `${bubble} | photo check "${photoEv && photoEv.photo}" ${timing.photo_check_ms} ms after release; pin card: ${card}`);
  check('S3', 'the photo check lands after the pin (never delays it)', ok(timing.pin_ms !== null && timing.photo_check_ms !== null && timing.pin_ms < timing.photo_check_ms), `${timing.pin_ms} then ${timing.photo_check_ms} ms`);
  check('S3', 'points: +10 simulated notice in the chat', ok(noticeTexts.some((t) => /\+10/.test(t) && /simulated/i.test(t))), noticeTexts.join(' | '));
  check('S3', 'the reply is spoken', ok(!!reply), `reply audio ${reply ? reply.src : 'none'} at ${timing.reply_audio_ms} ms; replies: ${saathi.join(' || ')}`);
  await shot(page, 's3-chat-after');

  // The report's path infographic shows measured times
  const pathTxt = (await page.locator('#ch-3 .sg-path').innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('S3', "the report's path infographic shows measured times", ok(/\d(\.\d)? s|\d+ ms/.test(pathTxt) && /photo matches: verified/i.test(pathTxt)), pathTxt.slice(0, 500));

  // The photo is public on the issue page (read as an anonymous visitor: no user id)
  const story = await page.evaluate((r) => JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}'), ROOM);
  const pinId = story.report && story.report.pin && story.report.pin.id;
  const issue = await pj(`/api/issue/pin?room=${ROOM}&id=${pinId}`);
  const photos = (issue.body && issue.body.photos) || [];
  res.s3_issue = { pinId, status: issue.status, people: issue.body && issue.body.people, verified: issue.body && issue.body.pin && issue.body.pin.verified, photos: photos.map((p) => ({ badge: p.badge, source: p.source, sample: p.sample })), stages: issue.body && issue.body.timeline && issue.body.timeline.map((s) => `${s.stage}:${s.done}`) };
  check('S3', 'the photo is public on the issue page (read with no user id)', ok(issue.status === 200 && photos.length >= 1 && /taken live, \d\d:\d\d/.test(photos[0].badge || '')), JSON.stringify(res.s3_issue));
  await overflow(page, 's3');
  await ctx.storageState({ path: stateFile() });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 's3-error').catch(() => {}); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
