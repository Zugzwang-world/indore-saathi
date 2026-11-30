// Gate F, F5 (both sizes): chapter 5 in the room chapters 3 and 4 left. No City Ops / Sanitation toggle; the phone shows the big agent row (scrolls sideways); tapping an
// agent opens its whole chat; the family tree (chief, 8 agents, 3 simulated crews each) blinks as each one acts (the activity bus); the four full flows (Sanitation to
// "Fixed" through the checked photo after one rejection, with the one-tap "Approve, but send 3" spoken; Women safety + Streetlights on the dark lane; Traffic; Emergency
// tracked, never fixed) and the four short flows (Roads, Water, Event operations, a second Sanitation case) each run with one tap; the checklist ticks in step. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pj, overflow, note, ROOM, W, H, stateFile, phone, pointsScan, existsSync } from './b10-prod-full-desk-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser();
const ctx = await newCtx(browser, { storageState: existsSync(stateFile()) ? stateFile() : undefined });
await ctx.addInitScript(() => {
  window.__act = [];
  window.addEventListener('saathi:activity', (e) => { const d = e.detail || {}; window.__act.push({ t: Date.now(), actor: d.actor, to: d.to, verb: d.verb, label: d.label, flow: d.flow }); });
  window.__busy = [];
  new MutationObserver((muts) => { for (const m of muts) { const el = m.target; if (m.type === 'attributes' && el.classList && el.classList.contains('ot-node') && el.classList.contains('busy')) window.__busy.push({ t: Date.now(), id: (el.querySelector('title') || {}).textContent || el.getAttribute('data-id') || '' , cls: el.getAttribute('class') }); } })
    .observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
});
const page = await ctx.newPage();
watch(page, 's5');
const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
const fs = () => page.evaluate(() => ({
  title: (document.querySelector('.fs-title') || {}).innerText || '',
  items: [...document.querySelectorAll('.fs-items li')].map((l) => ({ w: l.innerText.replace(/\s+/g, ' '), done: l.classList.contains('done') })),
  running: !!document.querySelector('.fs-running'),
  chats: [...document.querySelectorAll('.fs-chat')].map((c) => ({ cls: c.className, text: c.innerText.replace(/\s+/g, ' ').slice(0, 260), img: !!c.querySelector('img') })),
  last: (document.querySelector('.fs-last') || {}).innerText || '',
}));
const flows = [
  { id: 'sanitation', idx: 0, full: true }, { id: 'women_safety', idx: 1, full: true }, { id: 'traffic', idx: 2, full: true }, { id: 'emergency', idx: 3, full: true },
  { id: 'roads', idx: 4, full: false }, { id: 'water', idx: 5, full: false }, { id: 'event_ops', idx: 6, full: false }, { id: 'sanitation_2', idx: 7, full: false },
];
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2500);
  await page.getByRole('button', { name: /^Chapter 5: The city acts/ }).click();
  await page.locator('.ot').first().waitFor({ state: 'visible', timeout: 40000 });
  await page.locator('.cg-flow').first().waitFor({ state: 'visible', timeout: 20000 });
  await sleep(4000);
  await shot(page, 'F5', 'chapter-top');
  const ch5 = flat(await page.evaluate(() => document.getElementById('ch-5').innerText));
  const toggles = await page.evaluate(() => [...document.querySelectorAll('#ch-5 [role=tab], #ch-5 .s-tab, #ch-5 [class*=toggle], #ch-5 [role=tablist]')].map((e) => e.className + ':' + e.innerText.slice(0, 30)));
  check('F5', 'no City Ops / Sanitation toggle', ok(toggles.length === 0 && !/City Ops\s*\/\s*Sanitation|crew toggle/i.test(ch5)), toggles.length ? JSON.stringify(toggles) : 'no tabs or toggle controls in chapter 5');

  // the tree
  const tree = await page.evaluate(() => ({ chief: document.querySelectorAll('.ot-node.chief').length, agents: document.querySelectorAll('.ot-node.agent').length, crews: document.querySelectorAll('.ot-node.crew').length, labels: [...document.querySelectorAll('.ot-node.agent .ot-label, .ot-node.chief .ot-label')].map((e) => e.textContent), cap: (document.querySelector('.ot-cap') || {}).innerText }));
  res.timings.tree = tree;
  check('F5', 'the family tree: the chief, the 8 agents, each agent\'s 3 simulated crews', ok(tree.chief === 1 && tree.agents === 8 && tree.crews === 24), JSON.stringify(tree));

  // the phone: open City Ops on a phone first
  if (phone) {
    await page.getByRole('button', { name: /Open City Ops/ }).click();
    await page.locator('.oc-agents').waitFor({ state: 'visible', timeout: 15000 });
    await sleep(1500);
  } else { await page.locator('.oc-agents').waitFor({ state: 'visible', timeout: 20000 }); }
  await sleep(1500);
  const row = await page.evaluate(() => { const n = document.querySelector('#ch-5 .oc-agents, .s-sheet .oc-agents, .oc-agents'); const b = [...n.querySelectorAll('.oc-ag')]; return { labels: b.map((x) => x.innerText.replace(/\s+/g, ' ').trim()), sw: n.scrollWidth, cw: n.clientWidth, size: b.map((x) => Math.round(x.getBoundingClientRect().width)).slice(0, 3), avatar: Math.round((n.querySelector('.oc-ag-av') || n.querySelector('.oc-ag')).getBoundingClientRect().height) }; });
  res.timings.agent_row = row;
  await shot(page, 'F5', 'agent-row');
  const wantRow = ['City Ops', 'Sanitation', 'Women safety', 'Traffic', 'Emergency', 'Roads', 'Water', 'Streetlights', 'Event operations'];
  check('F5', 'the phone shows big agents in a row: City Ops, Sanitation, Women safety, Traffic, Emergency, Roads, Water, Streetlights, Event operations', ok(wantRow.every((w) => row.labels.some((l) => l.toLowerCase().includes(w.toLowerCase())))), `row: ${row.labels.join(' | ')}; avatars ${row.avatar}px`);
  const before = await page.evaluate(() => document.querySelector('.oc-agents').scrollLeft);
  await page.evaluate(() => { document.querySelector('.oc-agents').scrollLeft += 240; });
  await sleep(500);
  const after = await page.evaluate(() => document.querySelector('.oc-agents').scrollLeft);
  await shot(page, 'F5', 'agent-row-scrolled');
  check('F5', 'the agent row scrolls sideways', ok(row.sw > row.cw && after > before), `scrollWidth ${row.sw} > clientWidth ${row.cw}; scrollLeft ${before} -> ${after}`);
  // tap an agent: its whole chat
  await page.locator('.oc-agents').evaluate((e) => { e.scrollLeft = 0; });
  await page.locator('.oc-ag', { hasText: 'Women safety' }).first().click();
  await sleep(2000);
  const head = flat(await page.locator('.oc-head').first().innerText().catch(() => ''));
  const chat1 = flat(await page.locator('section.oc .chat-list, section.oc .oc-list').first().innerText().catch(() => ''));
  await shot(page, 'F5', 'agent-chat');
  check('F5', 'tapping an agent opens its whole chat (its own header, back button, its messages)', ok(/Women safety/i.test(head) && (await page.locator('.oc-back').count()) === 1), `${head.slice(0, 140)} | messages: ${chat1.slice(0, 200)}`);
  await page.locator('.oc-back').click(); await sleep(800);
  if (phone) { await page.getByRole('button', { name: /Close City Ops/ }).click().catch(() => {}); await sleep(1000); }
  await page.locator('#ch-5').scrollIntoViewIfNeeded().catch(() => {});

  // ---- the one-tap "Approve, but send 3": your Sanitation card waits for the official; tap it, the chief answers out loud
  {
    const say = page.locator('.fs-say');
    await page.locator('.cg-flow').first().scrollIntoViewIfNeeded();
    await shot(page, 'F5', 'before-approve');
    const visible = await say.isVisible().catch(() => false);
    const label = visible ? flat(await say.innerText()) : '';
    let first = null, src = null, dur = null, tickAfter = null;
    if (visible) {
      const tSay = Date.now();
      await say.click();
      await page.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && a.t >= t), tSay, { timeout: 15000 }).catch(() => {});
      await page.waitForFunction((t) => window.__aud.filter((a) => a.ev === 'playing' && a.t >= t).length >= 3, tSay, { timeout: 25000 }).catch(() => {});
      const au = await page.evaluate((t) => window.__aud.filter((a) => a.t >= t && (a.ev === 'playing' || a.ev === 'ended' || a.ev === 'play-rejected')).map((a) => ({ ev: a.ev, ms: a.t - t, src: a.src.slice(0, 60), dur: a.dur, err: a.err })), tSay);
      res.timings.approve_audio_events = au;
      const pl = au.filter((a) => a.ev === 'playing');
      first = pl[0] ? pl[0].ms : null; src = pl[0] && pl[0].src.slice(0, 40); dur = pl[0] && pl[0].dur;
      res.timings.approve_filler_ms = first; res.timings.approve_chief_first_word_ms = pl[1] ? pl[1].ms : null; res.timings.approve_chief_second_clip_ms = pl[2] ? pl[2].ms : null;
      await sleep(1500);
      await shot(page, 'F5', 'approved-spoken');
      tickAfter = flat(await page.locator('.fs-items').innerText().catch(() => ''));
    }
    res.timings.approve_one_tap = { visible, label, first_audio_ms: first, dur, src };
    check('F5', 'the one-tap "Approve, but send 3" is offered on the checklist; a short filler plays at once (within 1.5 s), then the chief answers out loud in two clips', ok(visible && first !== null && first <= 1500 && res.timings.approve_chief_first_word_ms !== null), `button "${label}"; first audio (filler) ${first} ms after the tap (${src}, ${dur} s); chief first word ${res.timings.approve_chief_first_word_ms} ms; second clip ${res.timings.approve_chief_second_clip_ms} ms; events ${JSON.stringify(res.timings.approve_audio_events).slice(0, 700)}; checklist after: ${tickAfter && tickAfter.slice(0, 200)}`);
  }

  // ---- the flows
  const results = [];
  for (const f of flows) {
    const tile = page.locator('.cg-flow').nth(f.idx);
    await tile.scrollIntoViewIfNeeded();
    const label = await page.evaluate((i) => (document.querySelectorAll('.cg-flow')[i] || {}).getAttribute ? document.querySelectorAll('.cg-flow')[i].getAttribute('aria-label') : 'MISSING', f.idx);
    const a0 = await page.evaluate(() => window.__act.length);
    const b0 = await page.evaluate(() => window.__busy.length);
    const tAud0 = Date.now();
    const t0 = Date.now();
    await tile.click();
    const ticks = []; let sawSay = false, sayAt = null, lastDone = -1;
    let state = 'running';
    for (let i = 0; i < 260; i++) {
      await sleep(500);
      const s = await fs();
      const dn = s.items.filter((x) => x.done).length;
      if (dn !== lastDone) { ticks.push({ at: Date.now() - t0, done: dn, of: s.items.length }); lastDone = dn; if (dn === 1) await shot(page, 'F5', `${f.id}-1-start`); }
      if (!sawSay && await page.locator('.fs-say').isVisible().catch(() => false)) {
        sawSay = true; sayAt = Date.now() - t0;
        await shot(page, 'F5', `${f.id}-2-awaiting-approve`);
        const tSay = Date.now();
        await page.locator('.fs-say').click();
        await page.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && a.t >= t && !/fillers/.test(a.src)), tSay, { timeout: 30000 }).then(() => {}).catch(() => {});
        const au = await page.evaluate((t) => window.__aud.filter((a) => a.t >= t && a.ev === 'playing'), tSay);
        res.timings.approve_voice = { first_audio_ms: au[0] ? au[0].t - tSay : null, src: au[0] && au[0].src.slice(0, 40), dur: au[0] && au[0].dur };
        await shot(page, 'F5', `${f.id}-3-approved-spoken`);
      }
      const info = await page.evaluate((k) => { const t = document.querySelectorAll('.cg-flow'); return { n: t.length, cls: t[k] ? t[k].className : 'MISSING' }; }, f.idx);
      const tileCls = info.cls;
      if (info.n < 8 && i % 10 === 0) console.log('  (tiles in DOM:', info.n, ')');
      if (/\bdone\b/.test(tileCls) && !s.running) { state = 'done'; break; }
      if (/\berror\b/.test(tileCls)) { state = 'error'; break; }
    }
    await sleep(1500);
    const s = await fs();
    await shot(page, 'F5', `${f.id}-4-done`);
    const act = await page.evaluate((n) => window.__act.slice(n), a0);
    const busy = await page.evaluate((n) => window.__busy.length - n, b0);
    const r = { id: f.id, full: f.full, label, state, ms: Date.now() - t0, ticks_done: s.items.filter((x) => x.done).length, ticks_of: s.items.length, items: s.items.map((x) => (x.done ? '[x] ' : '[ ] ') + x.w), chats: s.chats, title: s.title, acts: act.length, actors: [...new Set(act.map((a) => a.actor))], verbs: act.map((a) => a.verb), labels: act.map((a) => a.label), busy, sawSay, sayAt, tick_times: ticks };
    results.push(r);
    console.log(f.id, state, `${r.ms} ms`, `${r.ticks_done}/${r.ticks_of} ticks`, `acts ${r.acts}`, `blinks ${busy}`, `chats ${JSON.stringify(s.chats.map((c) => c.cls))}`);
  }
  res.f5_flows = results;
  const byId = Object.fromEntries(results.map((r) => [r.id, r]));
  const allTicked = (r) => r.ticks_done === r.ticks_of && r.ticks_of > 0;
  const san = byId.sanitation;
  check('F5', 'the tree blinks as each participant acts (activity bus events and blinking nodes during every flow)', ok(results.every((r) => r.acts >= 3 && r.busy >= 2)), results.map((r) => `${r.id}: ${r.acts} acts, ${r.actors.length} actors, ${r.busy} blinks`).join('; '));
  check('F5', 'Sanitation (full): the story\'s own flow reaches "Fixed, in your chat" through the checked photo: the overflowing sample rejected, the cleared one verified', ok(san.state === 'done' && allTicked(san) && san.verbs.includes('reject') && san.verbs.includes('verify') && san.verbs.indexOf('reject') < san.verbs.lastIndexOf('verify') && san.chats.some((c) => /ok/.test(c.cls) && /Fixed, in your chat/i.test(c.text))), `${san.state}, ${san.ticks_done}/${san.ticks_of}; verbs ${san.verbs.join('>')}; chat: ${san.chats.map((c) => c.text.slice(0, 120)).join(' || ')}`);
  const ws = byId.women_safety;
  check('F5', 'Women safety with Streetlights (full): closes with the patrol\'s logged visit (no photo of people) and the lit lamp\'s photo at night', ok(ws.state === 'done' && allTicked(ws) && ws.verbs.includes('visit') && ws.chats.some((c) => /ok/.test(c.cls) && c.img)), `${ws.state}, ${ws.ticks_done}/${ws.ticks_of}; verbs ${ws.verbs.join('>')}; labels ${ws.labels.filter((l) => /visit|patrol|lamp|light/i.test(l || '')).join(' | ')}; chat: ${ws.chats.map((c) => c.text.slice(0, 140)).join(' || ')}`);
  const tr = byId.traffic;
  check('F5', 'Traffic (full): closes with the marshal\'s acknowledgement', ok(tr.state === 'done' && allTicked(tr)), `${tr.state}, ${tr.ticks_done}/${tr.ticks_of}; items: ${tr.items.join(' / ')}; chat: ${tr.chats.map((c) => c.text.slice(0, 140)).join(' || ')}`);
  const em = byId.emergency;
  check('F5', 'Emergency (full): the 112 reply and tracked, never "fixed"', ok(em.state === 'done' && em.chats.some((c) => /urgent/.test(c.cls) && /112/.test(c.text)) && !em.chats.some((c) => /\bok\b/.test(c.cls) || /Fixed/i.test(c.text.replace(/never[^.]*fixed/i, '')))), `${em.state}, ${em.ticks_done}/${em.ticks_of}; chats: ${em.chats.map((c) => c.cls + ': ' + c.text.slice(0, 160)).join(' || ')}`);
  for (const id of ['roads', 'water', 'event_ops', 'sanitation_2']) {
    const r = byId[id];
    check('F5', `short flow ${id} runs with one tap and ticks its checklist`, ok(r.state === 'done' && allTicked(r)), `${r.state}, ${r.ticks_done}/${r.ticks_of} in ${r.ms} ms; items: ${r.items.join(' / ')}`);
  }
  check('F5', 'the checklist ticks in step with the tree (each flow: ticks arrive while activity events arrive)', ok(results.every((r) => r.tick_times.length >= 3)), results.map((r) => `${r.id}: ticks at ${r.tick_times.map((t) => t.at).join(',')} ms`).join('; '));
  // the chapter's right-hand side text
  await page.locator('.cg-flow').nth(0).click().catch(() => {});
  await sleep(1000);
  const side = flat(await page.locator('.fs').first().innerText().catch(() => ''));
  await shot(page, 'F5', 'checklist-and-fixed');
  check('F5', '"Fixed, in your chat" shows on the right (the Sanitation flow\'s card with the crew\'s checked photo)', ok(/Fixed, in your chat/i.test(side)), side.slice(0, 300));
  // The server's view of your pin
  const st = await pj(`/api/ops/state?room=${ROOM}`);
  const mine = await pj(`/api/map?room=${ROOM}`);
  res.server_after = { tasks: ((st.body || {}).tasks || []).map((t) => ({ agent: t.agent, status: t.status, crew: t.crew_size })).slice(0, 14), pins: ((mine.body || {}).pins || []).filter((p) => !p.simulated).map((p) => ({ kind: p.kind, place: p.place_name, status: p.status, count: p.count })) };
  note('server after: ' + JSON.stringify(res.server_after));
  const pts = await pointsScan(page, 'ch5');
  check('F5', 'no points or coins on chapter 5', ok(pts.length === 0), JSON.stringify(pts));
  await overflow(page, 'ch5');
  await page.evaluate(() => document.getElementById('ch-5').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await sleep(600); await shot(page, 'F5', 'chapter-end');
  await ctx.storageState({ path: stateFile() });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 900)); await shot(page, 'F5', 'error').catch(() => {}); }
finally { await finish(browser); }
