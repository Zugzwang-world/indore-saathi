// Gate F, F4 (both sizes): chapter 4 in the room chapter 3 left. "Do it for me" runs the chapter: the others join (the merge as one step: the count rises on
// your pin), the dark-lane report arrives (synthetic voice, labelled) and is sorted into two tags (Streetlights, Women safety, primary first) with
// "Understood by Sonnet 5.5, medium effort" on screen, the parameter card's fields, routing, the agents' priority list (urgency, people, age) and the issue's
// conversation owned by one agent. No flow diagram. Report-only.
import { arg, BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pj, overflow, note, ROOM, W, H, stateFile, phone, pointsScan, existsSync } from './b10-prev-full-phone-lib.mjs';
res.spend_before = await spend();
const EXPECTLOCKED = arg('expectlocked', '0') === '1'; // after chapter 5 closed the pin: the issue's conversation must read Locked
const NORUN = arg('norun', '0') === '1'; // re-read the finished chapter (no Do it for me): used when a first pass read the wrong tab
const browser = await startBrowser();
const ctx = await newCtx(browser, { storageState: existsSync(stateFile()) ? stateFile() : undefined });
const page = await ctx.newPage();
watch(page, 's4');
const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
const trail = () => page.evaluate(() => [...document.querySelectorAll('.cz-trail li')].map((e) => e.innerText.replace(/\s+/g, ' ')));
const snap = () => page.evaluate(() => ({
  count: Number((document.querySelector('.lm-pin:has(.lm-ring) .lm-count') || document.querySelector('.lm-wrap:has(.lm-ring) .lm-count') || {}).textContent || 0),
  joined: (() => { const e = document.querySelector('.cz-feed [data-card="merged"] .mc-title'); const m = e && /(\d+)/.exec(e.textContent); return m ? Number(m[1]) : 0; })(),
  tags: [...document.querySelectorAll('.lm-tags .lm-tag')].map((e) => e.innerText.replace(/\s+/g, ' ')),
  chip: [...document.querySelectorAll('.cz-map-chip')].map((e) => e.innerText.replace(/\s+/g, ' ')).join(' | '),
  cards: [...document.querySelectorAll('.cz-feed [data-card]')].map((e) => e.getAttribute('data-card')),
  notes: [...document.querySelectorAll('.cz-note')].map((e) => e.innerText.replace(/\s+/g, ' ')),
  prio: !!document.querySelector('.cz-prio'),
}));
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2500);
  await page.getByRole('button', { name: /^Chapter 4: Together/ }).click();
  await page.locator('.cz-feed-screen').waitFor({ state: 'visible', timeout: 30000 });
  await page.locator('.lm canvas').first().waitFor({ state: 'attached', timeout: 25000 }).catch(() => {});
  await sleep(3000);
  const ch4 = flat(await page.evaluate(() => document.getElementById('ch-4').innerText));
  await shot(page, 'F4', 'before');
  check('F4', 'chapter 4 shows the same phone and live map, no flow diagram', ok(await page.locator('#ch-4 .cz-phone').count() === 1 && await page.locator('#ch-4 .lm canvas').count() >= 1 && !(await page.locator('#ch-4 .sg-path, #ch-4 [class*=flow]').count())), ch4.slice(0, 260));
  const tapAt = Date.now();
  let tl = []; let lastSig = '';
  if (!NORUN) {
  await page.locator('#ch-4 .s-do-btn').click();
  // sample the chapter as it runs
  for (let i = 0; i < 160; i++) {
    const s = await snap(); const tr = await trail();
    const sig = JSON.stringify([s.count, s.joined, s.cards, s.tags.length, s.notes.length, s.prio, tr.length]);
    if (sig !== lastSig) { tl.push({ at: Date.now() - tapAt, count: s.count, joined: s.joined, cards: s.cards, tags: s.tags, notes: s.notes.length, prio: s.prio, trail: tr }); lastSig = sig; }
    const done = await page.locator('#ch-4 .s-do-btn.done').count();
    if (done) break;
    await sleep(500);
  }
  res.f4_timeline = tl;
  }
  // After "Do it for me" the chapter switches the phone to the conversation tab by itself, a few seconds after the button turns done: wait for that, then read the Reports tab.
  if (!NORUN) { for (let k = 0; k < 30; k++) { const sel = await page.locator('#ch-4 [role=tab][aria-selected=true]').first().innerText().catch(() => ''); if (/Conversation/i.test(sel)) break; await sleep(500); } }
  await sleep(1500);
  const fin = await snap(); const trFin = await trail();
  res.timings.f4_total_ms = Date.now() - tapAt;
  await page.getByRole('tab', { name: 'Reports' }).click().catch(() => {});
  await sleep(1200);
  const mergeStep = tl.find((t) => t.cards.includes('merged'));
  const counts = [...new Set(tl.map((t) => t.count).filter(Boolean))];
  const joinedSeq = [...new Set(tl.map((t) => t.joined).filter(Boolean))];
  await page.locator('.cz-feed').evaluate((e) => e.scrollTo({ top: 0 }));
  await shot(page, 'F4', 'feed-top');
  if (!NORUN) check('F4', 'the others join: the merge plays as one step (a "Joined" card) and the count rises on your pin', ok(!!mergeStep && (counts.length >= 2 || joinedSeq.length >= 2)), `count on your pin over time: ${counts.join(' -> ')}; Joined card: ${joinedSeq.join(' -> ')} reports; merged card at ${mergeStep && mergeStep.at} ms; notes ${fin.notes.join(' | ')}`);
  const feed = flat(await page.locator('.cz-feed').innerText().catch(() => ''));
  check('F4', 'the merged step names the rule (code: same kind, within 120 m and 12 hours)', ok(/120 ?m/.test(ch4 + ' ' + feed + ' ' + trFin.join(' ')) || /merged in code/i.test(feed + trFin.join(' '))), (/merged in code[^|]{0,90}/i.exec(feed + ' ' + trFin.join(' ')) || ['not found'])[0]);
  check('F4', 'the three neighbours are labelled synthetic voices', ok(/synthetic voice/i.test(feed)), (/.{0,40}synthetic voices?.{0,60}/i.exec(feed) || ['not found'])[0]);
  // the dark lane
  const darkTags = fin.tags.length ? fin.tags : [];
  const understood = flat(await page.locator('.cz-feed [data-card="understood"]').last().innerText().catch(() => ''));
  const tagCard = flat(await page.locator('.cz-feed [data-card="category"]').last().innerText().catch(() => ''));
  const tagsOnCard = await page.locator('.cz-feed .mc-tag').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ')));
  await page.locator('.cz-feed').evaluate((e) => e.scrollTo({ top: e.scrollHeight * 0.45 }));
  await sleep(600); await shot(page, 'F4', 'dark-lane-tags');
  check('F4', 'the dark-lane report ("the lane behind Rajwada is dark at night, unsafe for girls") arrives, labelled synthetic voice, simulated neighbour', ok(/dark at night/i.test(feed) && /synthetic voice/i.test(feed) && /simulated neighbour/i.test(feed)), (/.{0,20}dark at night.{0,80}/i.exec(feed) || ['not found'])[0]);
  const catTags = await page.locator('.cz-feed [data-card="category"] .mc-tag').last().evaluate((e) => e.parentElement ? [...e.parentElement.querySelectorAll('.mc-tag')].map((x) => x.innerText.replace(/\s+/g, ' ')) : []).catch(() => []);
  check('F4', 'it is sorted into two tags, Streetlights and Women safety, the primary first (labelled PRIMARY, the other JOINS)', ok(catTags.length === 2 && /PRIMARY/i.test(catTags[0]) && /JOINS/i.test(catTags[1]) && catTags.some((t) => /Streetlights/i.test(t)) && catTags.some((t) => /Women safety/i.test(t))), `category card tags: ${JSON.stringify(catTags)}; on the map: ${JSON.stringify(darkTags)}; card: ${tagCard}`);
  check('F4', '"Understood by Sonnet 5.5, medium effort" is on screen', ok(/Understood by Sonnet 5\.5, medium effort/i.test(understood + ' ' + feed)), understood || feed.slice(0, 200));
  // parameter card
  const params = flat(await page.locator('.cz-feed .mc-params').last().innerText().catch(() => ''));
  await page.locator('.cz-feed .mc-params').last().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(500); await shot(page, 'F4', 'parameter-card');
  const want = [/kind and categories/i, /place/i, /hour/i, /day type/i, /urgency/i, /language/i, /people/i, /photo verified/i, /time to fix/i];
  const miss = want.filter((r) => !r.test(params)).map(String);
  check('F4', 'the parameter card shows the fields the model learns from (kind and categories, place, hour, day type, urgency, language, people, photo verified, time to fix)', ok(miss.length === 0), miss.length ? `missing ${miss.join(', ')}; card: ${params}` : params);
  // routing
  const routed = flat(await page.locator('.cz-feed [data-card="routed"]').last().innerText().catch(() => ''));
  check('F4', 'the report flows to its agents (routed card)', ok(/Streetlights/i.test(routed) && /Women safety/i.test(routed)), routed);
  // priority list
  const prio = flat(await page.locator('.cz-prio').innerText().catch(() => ''));
  const prioRows = await page.locator('.cz-prio li').evaluateAll((els) => els.map((e) => ({ t: e.innerText.replace(/\s+/g, ' ').slice(0, 120), cls: e.className })));
  await page.locator('.cz-prio').scrollIntoViewIfNeeded().catch(() => {});
  await sleep(500); await shot(page, 'F4', 'priority-list');
  const groupEnd = prio.search(/Simulated background/i);
  const urgOf = (t) => (/URGENT/i.test(t) ? 3 : /LOW/i.test(t.slice(-12)) ? 1 : 2);
  const live = prioRows.filter((r) => !/simulated/i.test(r.t)).map((r) => urgOf(r.t));
  const bg = prioRows.filter((r) => /simulated/i.test(r.t)).map((r) => urgOf(r.t));
  const mono = (a) => a.every((u, i) => i === 0 || a[i - 1] >= u);
  check('F4', "the agents' priority list orders urgency, then people, then age (header; yours first by urgency, then the simulated background in the same order)", ok(/urgency, then people, then age/i.test(prio) && live.length >= 2 && mono(live) && mono(bg)), `${prio.slice(0, 100)} | live urgency order ${live.join('>')}, background ${bg.join('>')} | rows: ${prioRows.map((r) => r.t).slice(0, 6).join(' || ')}`);
  // the issue's conversation
  await page.getByRole('button', { name: /Open the issue.s conversation/ }).click().catch(() => page.getByRole('tab', { name: 'Conversation' }).click());
  await sleep(2500);
  const conv = flat(await page.locator('.ic').first().innerText().catch(() => ''));
  await shot(page, 'F4', 'conversation');
  check('F4', "the issue's conversation opens, owned by one agent on the corporation's side, Open", ok(/Open/.test(conv) && /(owned|Sanitation|owner|for the city)/i.test(conv)), conv.slice(0, 320));
  if (EXPECTLOCKED) {
    const st = flat(await page.locator('.ic-state').first().innerText().catch(() => ''));
    const lockedCls = await page.locator('.ic.locked').count();
    const composerGone = await page.locator('.ic input, .ic textarea').count();
    await page.locator('.ic').first().scrollIntoViewIfNeeded().catch(() => {});
    await shot(page, 'F4', 'conversation-locked');
    check('F4', "the issue's conversation locks once the pin is closed (state reads Locked, no composer)", ok(/Locked/i.test(st) && lockedCls === 1 && composerGone === 0), `state "${st}"; .ic.locked ${lockedCls}; inputs in the conversation ${composerGone}; text: ${conv.slice(0, 260)}`);
  }
  const trailTxt = trFin.join(' | ');
  check('F4', 'each step appears beside the phone (trail: Joined, Understood by Sonnet 5.5, categories, the parameter card, routed, queue, conversation)', ok(/Joined/i.test(trailTxt) && /Understood/i.test(trailTxt) && /parameter card/i.test(trailTxt) && /queue/i.test(trailTxt)), trailTxt);
  const pts = await pointsScan(page, 'ch4');
  check('F4', 'no points or coins on chapter 4', ok(pts.length === 0), JSON.stringify(pts));
  await overflow(page, 'ch4');
  await page.evaluate(() => document.getElementById('ch-4').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await sleep(600); await shot(page, 'F4', 'chapter-end');
  const srv = await pj(`/api/map?room=${ROOM}`);
  res.server_pins = ((srv.body || {}).pins || []).filter((p) => !p.simulated).map((p) => ({ kind: p.kind, place: p.place_name, count: p.count, verified: p.verified, urgency: p.urgency }));
  note('server pins: ' + JSON.stringify(res.server_pins));
  await ctx.storageState({ path: stateFile() });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 900)); await shot(page, 'F4', 'error').catch(() => {}); }
finally { await finish(browser); }
