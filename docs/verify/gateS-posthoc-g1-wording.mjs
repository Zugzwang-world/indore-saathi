#!/usr/bin/env node
// A finding made while reading the G1 screenshots: n02's spoken (and written) reply says two people ("2 लोग" / "दो लोग") while the pin card beside it says
// "2 reports, 1 person" (n01 and n02 go from one chat). B8 decided that "people" means distinct reporters (LOG S-25, S-27). This adds that comparison to
// the three G1 run files as a check, from their recorded reply text and card text. No network, no page.
import { readFileSync, writeFileSync } from 'node:fs';
for (const p of ['desktop-g1g3', 'desktop-g1g3b', 'phone-g1g3']) {
  const f = new URL(`./gateS-A-20261129-1855-${p}.json`, import.meta.url).pathname;
  const d = JSON.parse(readFileSync(f, 'utf8'));
  if (d.checks.some((c) => /reply wording/.test(c.id))) continue;
  const reply = (d.n02.bubbles || []).filter((b) => !/Listening/.test(b)).join(' ');
  const saysTwoPeople = /(2|दो|२)\s*(लोग|लोगों)|two people|2 people/i.test(reply);
  const cardOnePerson = /2 reports, 1 person/.test(d.n02.card);
  d.checks.push({ line: 'G1', id: 'n02 reply wording agrees with the card: it must not say two people while the card says "2 reports, 1 person"', status: saysTwoPeople && cardOnePerson ? 'fail' : 'pass', detail: `reply: "${reply.slice(0, 160)}" | card: "${(d.n02.card.match(/\d reports?, \d persons?/) || [''])[0]}" (REPORT: web/server/assistant/turn.ts fills the {count} of the reply with pin.count, the number of reports, and the reply says people)` });
  writeFileSync(f, JSON.stringify(d, null, 1));
  console.log(p, d.checks[d.checks.length - 1].status);
}
