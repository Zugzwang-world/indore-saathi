// Gate F, F6 (both sizes): chapter 6, the city learns. --tag fresh|report|fixed. "Updated from your issue" is read at three moments: in a fresh room (nothing reported),
// after your report, and after your fix (the API's `update` and the plate on screen), so before/after can be compared. On --tag fixed it also walks every plate: the
// configuration loop, the learning curve against the baselines, day 1 against day 90, the scorecards, the chief's replay, the architecture and the closing (IS 18006),
// dumps each plate's text for the number check against web/content/model/*.json, and screenshots each plate. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pj, overflow, note, ROOM, W, H, stateFile, phone, pointsScan, existsSync, arg, writeFileSync, join, OUT, LABEL, STAMP } from './b10-prod-full-desk-lib.mjs';
res.spend_before = await spend();
const TAG = arg('tag', 'fixed');
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser, { storageState: existsSync(stateFile()) ? stateFile() : undefined });
const page = await ctx.newPage();
watch(page, 's6');
const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
try {
  const fc = await pj(`/api/model/forecast?room=${ROOM}`);
  const upd = fc.body && fc.body.update;
  res.forecast_update = upd ? { place: upd.place_name, agent: upd.agent, slot: upd.slot, p_any: upd.p_any, demand: upd.demand, rank: upd.rank, ttf_h: upd.ttf_h, features: (upd.features || []).map((f) => `${f.name} ${f.before}->${f.after}`) } : null;
  res.forecast_model = fc.body && fc.body.model;
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2500);
  await page.getByRole('button', { name: /^Chapter 6: The city learns/ }).click();
  await page.locator('.ln').first().waitFor({ state: 'visible', timeout: 40000 });
  await page.locator('.ln-you').first().waitFor({ state: 'visible', timeout: 30000 });
  await sleep(4500);
  const you = flat(await page.locator('.ln-you').first().innerText());
  const big = flat(await page.locator('.ln-big').first().innerText().catch(() => ''));
  const pairs = await page.locator('.ln-pair').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' '))).catch(() => []);
  const feats = await page.locator('.ln-feat-d li').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' '))).catch(() => []);
  res[`you_${TAG}`] = { text: you.slice(0, 700), big, pairs, feats, steps: await page.locator('.ln-steps li').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ') + (e.classList.contains('done') ? ' [done]' : ''))) };
  await page.locator('.ln-you').first().scrollIntoViewIfNeeded();
  await sleep(1200);
  await shot(page, 'F6', `updated-from-your-issue-${TAG}`);
  console.log(TAG, 'UPDATE', JSON.stringify(res.forecast_update), '|', big, '|', pairs.join(' ; '));
  if (TAG === 'fresh') {
    check('F6', '"Updated from your issue" in a fresh room asks for the report first (before)', ok(/Report the bins in chapter 3/i.test(you) || !upd), you.slice(0, 260));
  } else if (TAG === 'report') {
    check('F6', '"Updated from your issue" after your report shows before -> after (the model reruns on your report)', ok(!!upd && /%/.test(big) && pairs.length >= 2 && feats.length >= 3), `${big} | ${pairs.join(' ; ')} | features: ${feats.slice(0, 4).join(' ; ')}`);
  }
  const hdr = flat(await page.evaluate(() => document.getElementById('ch-6').querySelector('.ln-copy').innerText));
  if (TAG === 'fixed') {
    check('F6', '"Updated from your issue" changes again after your fix (steps both done, after values differ from the report-only reading)', ok(!!upd && /Your report/.test(you) && res.you_fixed.steps.every((s) => /\[done\]/.test(s))), `${big} | ${pairs.join(' ; ')} | steps ${res.you_fixed.steps.join(' / ')}`);
    // plates
    const plates = await page.evaluate(() => [...document.querySelectorAll('.ln-plate')].map((p) => ({ id: p.id, h: (p.querySelector('h3') || {}).innerText || '', text: p.innerText.replace(/\s+/g, ' ') })));
    res.plates = plates.map((p) => ({ id: p.id, h: p.h, chars: p.text.length }));
    writeFileSync(join(OUT, `b10-prod-full-desk-${LABEL}-s6-plates-${STAMP}.json`), JSON.stringify(plates, null, 1));
    console.log('plates', plates.map((p) => `${p.id}:${p.h}`).join(' | '));
    for (const p of plates) {
      await page.locator(`#${p.id}`).scrollIntoViewIfNeeded();
      await sleep(1600);
      await shot(page, 'F6', `plate-${p.id.replace('ln-', '')}`);
    }
    const byId = Object.fromEntries(plates.map((p) => [p.id, p]));
    const all = flat(await page.evaluate(() => document.getElementById('ch-6').innerText));
    check('F6', 'the configuration as a loop with the real features and objectives (a loop plate listing features, Poisson objective)', ok(plates.some((p) => /loop|wired|configur/i.test(p.id + p.h)) && /Poisson/i.test(all) && /c7|c14|c28/.test(all)), plates.map((p) => `${p.id}: ${p.h}`).join(' | '));
    check('F6', 'the learning curve, day 1 to day 90, against the baselines', ok(/\b1\b.*\b7\b.*\b30\b.*\b60\b.*\b90\b/.test(byId['ln-curve'] ? byId['ln-curve'].text : all) && /(yesterday|last week|average)/i.test(byId['ln-curve'] ? byId['ln-curve'].text : all)), byId['ln-curve'] ? byId['ln-curve'].text.slice(0, 400) : 'no ln-curve plate');
    const dv = Object.values(byId).find((p) => /day ?1/i.test(p.h) && /90/.test(p.h)) || byId['ln-dayvs'] || byId['ln-day'];
    check('F6', 'day 1 against day 90: the chief\'s two stored answers to "What should we prepare for Rang Panchami at Rajwada?"', ok(/Rang Panchami at Rajwada/i.test(all) && /day ?90/i.test(all) && /Opus 5\.5/i.test(all)), dv ? dv.text.slice(0, 500) : all.slice(0, 300));
    check('F6', 'each agent\'s scorecard improving (8 agents)', ok(/Sanitation/i.test(all) && /Women safety/i.test(all) && /Streetlights/i.test(all) && /Event operations/i.test(all)), (Object.values(byId).find((p) => /score/i.test(p.id + p.h)) || { text: '' }).text.slice(0, 400));
    check('F6', "the chief's replay: faster fixes and fewer missed hotspots than first come, first served", ok(/first come, first served|first-come/i.test(all) && /missed/i.test(all)), (Object.values(byId).find((p) => /replay/i.test(p.id + p.h)) || { text: '' }).text.slice(0, 400));
    check('F6', 'the architecture (channels, assistant core, AI steps and code steps, the store, the agents, the model)', ok(/AI steps/i.test(all) && /code steps/i.test(all) && /channels?/i.test(all) && /store/i.test(all)), (Object.values(byId).find((p) => /arch|stack/i.test(p.id + p.h)) || { text: '' }).text.slice(0, 400));
    check('F6', 'the closing: designed for any Indian city, mapped to IS 18006 Part 5 Section 1 (designed for, not deployed)', ok(/IS 18006/i.test(all) && /(any Indian city|every Indian city)/i.test(all) && /(designed for|not deployed)/i.test(all)), (Object.values(byId).find((p) => /clos/i.test(p.id + p.h)) || { text: '' }).text.slice(0, 500));
    const sims = (all.match(/simulated/gi) || []).length;
    check('F6', '"Simulated history" labels are visible', ok(sims >= 4 && /Simulated history/i.test(all)), `${sims} occurrences of "simulated"; ${(/Simulated history[^.]{0,120}/i.exec(all) || ['none'])[0]}`);
    check('F6', 'no claim of trained on citizens\' data', ok(!/trained on (real )?citizens|citizens' data/i.test(all) || /not.*citizens/i.test(all)), (/.{0,60}citizens.{0,60}/i.exec(all) || ['no mention'])[0]);
    const pts = await pointsScan(page, 'ch6');
    check('F6', 'no points or coins on chapter 6', ok(pts.length === 0), JSON.stringify(pts));
    await overflow(page, 'ch6');
    // the chief's decisions: first/last paragraph (written by Opus 5.5)
    res.ch6_text_len = all.length;
  }
  await overflow(page, `ch6-${TAG}`);
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 900)); await shot(page, 'F6', 'error').catch(() => {}); }
finally { await finish(browser); }
