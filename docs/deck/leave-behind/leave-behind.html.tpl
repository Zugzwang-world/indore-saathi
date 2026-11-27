<!doctype html>
<!-- The one-page leave-behind (A4). Source of out/deck/leave-behind.pdf; built by `uv run scripts/deck/leave_behind.py pdf`.
     Every double-brace key is filled from web/content/numbers.json (the one source of every number); the colour list comes
     from design/look.json; the QR code and the links from the script. Never type a measured number here. -->
<html lang="en">
<head>
<meta charset="utf-8">
<title>Indore Saathi: leave-behind</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;800&family=Noto+Sans+Devanagari:wght@400;600&family=JetBrains+Mono:wght@500&display=block">
<style>
:root {
{{COLORS}}
}
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: var(--paper); }
body {
  font-family: 'Noto Sans', 'Noto Sans Devanagari', sans-serif;
  color: var(--ink);
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
.page {
  position: relative; width: 210mm; height: 297mm; overflow: hidden;
  background: var(--paper);
  padding: 11mm 14mm 9mm;
  display: flex; flex-direction: column; gap: 5mm;
}
.hi { font-family: 'Noto Sans Devanagari', 'Noto Sans', sans-serif; }
.mono { font-family: 'JetBrains Mono', ui-monospace, monospace; font-weight: 500; }
.label { font-size: 8.5pt; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--accent); }

/* header */
header { display: flex; align-items: flex-start; justify-content: space-between; gap: 8mm; }
.brand { display: flex; align-items: center; gap: 4mm; }
.mark { width: 14mm; height: 14mm; flex: none; }
h1 { font-size: 28pt; line-height: 1; font-weight: 800; letter-spacing: -.01em; }
.tag { font-size: 12.5pt; margin-top: 1.6mm; color: var(--ink); }
.tag-hi { font-size: 10.5pt; margin-top: .8mm; color: var(--muted); }
.event { text-align: right; font-size: 8.5pt; line-height: 1.5; color: var(--muted); padding-top: 1mm; }
.event b { color: var(--ink); font-weight: 700; }

/* the problem */
.problem {
  background: var(--card); border: .3mm solid var(--line); border-radius: 4.5mm;
  padding: 4.5mm 7mm 4mm; border-left: 2mm solid var(--accent);
}
.problem .big { font-size: 16pt; line-height: 1.28; font-weight: 700; margin-top: 1.4mm; }
.problem .big span { display: block; }
.problem .src { font-size: 8.4pt; color: var(--muted); margin-top: 1.8mm; }

/* the loop and the numbers */
.mid { display: grid; grid-template-columns: 1fr 63mm; gap: 7mm; flex: 1 1 auto; min-height: 0; }
.loop { display: flex; flex-direction: column; }
.steps { list-style: none; margin-top: 2.6mm; display: flex; flex-direction: column; flex: 1 1 auto; justify-content: space-between; }
.step { position: relative; display: grid; grid-template-columns: 12mm 1fr; gap: 4mm; align-items: start; }
.step:not(:last-child)::after {
  content: ''; position: absolute; left: 5.75mm; top: 12.5mm; bottom: -3.5mm; width: .6mm; background: var(--line);
}
.ico {
  width: 12mm; height: 12mm; border-radius: 50%; background: var(--accent); color: var(--accent_ink);
  display: grid; place-items: center; position: relative; z-index: 1;
}
.ico svg { width: 6.6mm; height: 6.6mm; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.step h2 { font-size: 13.5pt; line-height: 1.2; font-weight: 700; }
.step h2 i { font-style: normal; color: var(--accent); margin-right: 1.6mm; }
.step p { font-size: 9.8pt; line-height: 1.38; color: #3a4252; margin-top: .8mm; }

.nums { display: flex; flex-direction: column; gap: 2.6mm; }
.stat {
  background: var(--card); border: .3mm solid var(--line); border-radius: 4mm; padding: 3mm 4.5mm 2.8mm; flex: none;
}
.stat .v { font-size: 25pt; font-weight: 800; line-height: 1.05; color: var(--ink); letter-spacing: -.01em; }
.stat .v small { font-size: 12pt; font-weight: 700; color: var(--accent); margin-left: 1.2mm; letter-spacing: 0; }
.stat .k { font-size: 9.4pt; line-height: 1.3; margin-top: .6mm; color: #3a4252; }
.now { margin-top: auto; border: .3mm dashed #c9c1b2; border-radius: 3.5mm; padding: 2.6mm 3.6mm; font-size: 8.4pt; line-height: 1.42; color: #3a4252; }
.now b { color: var(--ink); }
.cap { font-size: 7.4pt; line-height: 1.42; color: var(--muted); margin-top: .5mm; }

/* the way in */
.cta {
  background: var(--ink); color: var(--paper); border-radius: 5mm; padding: 4.2mm 6mm;
  display: grid; grid-template-columns: 33mm 1fr; gap: 6.5mm; align-items: center; flex: none;
}
.qr { background: #fff; border-radius: 3mm; padding: 2.2mm; width: 33mm; height: 33mm; }
.qr svg { display: block; width: 100%; height: 100%; }
.cta h3 { font-size: 15pt; line-height: 1.2; font-weight: 800; }
.cta h3 em { font-style: normal; color: #f4a36b; }
.cta .sub { font-size: 9.6pt; line-height: 1.38; margin-top: 1.2mm; color: #d8dce6; }
.links { margin-top: 2.6mm; display: grid; grid-template-columns: auto 1fr; gap: 1.2mm 3.2mm; font-size: 9.4pt; align-items: baseline; }
.links .w { color: #aeb5c4; font-size: 8pt; letter-spacing: .1em; text-transform: uppercase; font-weight: 700; font-family: 'Noto Sans', sans-serif; }
.links .mono { color: #fff; font-size: 9.4pt; }

footer { font-size: 7.6pt; line-height: 1.5; color: var(--muted); flex: none; display: flex; justify-content: space-between; gap: 6mm; border-top: .3mm solid var(--line); padding-top: 2.2mm; }
</style>
</head>
<body>
<div class="page" id="page">

  <header>
    <div class="brand">
      <svg class="mark" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="24" fill="var(--accent)"/>
        <path d="M24 9.5c-5.5 0-9.7 4.2-9.7 9.5 0 6.7 7.6 13.6 9 15 .4.4 1 .4 1.4 0 1.4-1.4 9-8.3 9-15 0-5.3-4.2-9.5-9.7-9.5z" fill="#fff"/>
        <circle cx="24" cy="19" r="3.6" fill="var(--accent)"/>
      </svg>
      <div>
        <h1>Indore Saathi</h1>
        <div class="tag">One voice assistant for every citizen of Indore</div>
        <div class="tag-hi hi">हिंदी, English या Hinglish में बोलिए।</div>
      </div>
    </div>
    <div class="event"><b>Build 2036</b>, 11th TiE Global Summit 2026<br>The Rise of New India<br>Team Indore Saathi</div>
  </header>

  <section class="problem">
    <div class="label">The problem</div>
    <div class="big"><span>Every complaint goes into a private chat.</span><span>Nobody sees the city. The next event starts from zero.</span></div>
    <div class="src">Indore's own corporation announced a WhatsApp complaint bot in July 2026 (patrika.com, 27 Jul 2026). Saathi is the layer on top of it.</div>
  </section>

  <div class="mid">
    <section class="loop">
      <div class="label">The loop</div>
      <ol class="steps">
        <li class="step">
          <div class="ico"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></div>
          <div><h2><i>1</i>A citizen sends a voice note</h2><p>In Hindi, English or Hinglish, in a chat. No app to learn, no form to fill.</p></div>
        </li>
        <li class="step">
          <div class="ico"><svg viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg></div>
          <div><h2><i>2</i>It lands on a live, shared map</h2><p>Sorted, placed and merged by code: the same problem is one pin with a count.</p></div>
        </li>
        <li class="step">
          <div class="ico"><svg viewBox="0 0 24 24"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.4-2h5.2L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.2"/></svg></div>
          <div><h2><i>3</i>An official closes it with a photo</h2><p>The dashboard shows one problem, not ten messages. The photo goes to officials only.</p></div>
        </li>
        <li class="step">
          <div class="ico"><svg viewBox="0 0 24 24"><path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z"/><path d="M8.5 11l2.2 2.2 4.3-4.4"/></svg></div>
          <div><h2><i>4</i>The reporter is told</h2><p>Everyone who reported it gets "Fixed", with the photo, in their own language.</p></div>
        </li>
        <li class="step">
          <div class="ico"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/><path d="M8 16l2.6-2.4 2 1.8 3.4-3.4"/></svg></div>
          <div><h2><i>5</i>The city remembers, and plans</h2><p>Numbers counted in code from stored reports set the plan for the next event. The AI only words it.</p></div>
        </li>
      </ol>
    </section>

    <section class="nums">
      <div class="label">Three numbers</div>
      <div class="stat"><div class="v">{{TIME_TO_PIN_MEDIAN_S}}<small>seconds</small></div><div class="k">from the note arriving to the pin on the map</div></div>
      <div class="stat"><div class="v">{{TIME_TO_FIRST_AUDIO_MEDIAN_S}}<small>seconds</small></div><div class="k">to the first spoken word of the reply</div></div>
      <div class="stat"><div class="v">{{COST_PER_REPORT_USD}}<small>USD</small></div><div class="k">per report, hearing, thinking and speaking included</div></div>
      <p class="cap">Median of {{BENCH_N}} labelled test notes (Hindi, English, Hinglish) on the live site, {{BENCH_DATE}}. The test voices are synthetic, so read these as a best case. At an assumed {{COST_VOLUME_REPORTS_PER_MONTH}} reports a month: about ₹{{COST_MONTHLY_INR}} (USD {{COST_MONTHLY_USD}}) a month.</p>
      <p class="now"><b>Where it stands.</b> Live on the web, no login. WhatsApp runs on Meta's test number only; the browser chat is the same assistant.</p>
    </section>
  </div>

  <section class="cta">
    <div class="qr" aria-label="QR code for {{TOUR_URL}}">{{QR_SVG}}</div>
    <div>
      <h3>Scan to walk the whole loop <em>in your own sandbox.</em></h3>
      <p class="sub">Six short steps, on your phone, no login: report by voice, watch the map merge, act as the official, see the city remember.</p>
      <div class="links">
        <span class="w">Live</span><span class="mono">{{LIVE_SHORT}}</span>
        <span class="w">Tour</span><span class="mono">{{TOUR_SHORT}}</span>
        <span class="w">Code</span><span class="mono">{{REPO_SHORT}}</span>
      </div>
    </div>
  </section>

  <footer>
    <span>Claude Sonnet 5.5 · ElevenLabs Scribe v3 and Eleven v4 · Vercel (Mumbai) · Supabase · MapLibre</span>
    <span>A prototype. The background pins on the map are simulated and labelled so.</span>
  </footer>
</div>
</body>
</html>
