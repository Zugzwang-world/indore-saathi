# Shotgun brief: B6 J2, the tour's first screen and the map with its chat panel (27 Nov 2026)

One self-contained HTML file per direction: design/shotgun/2026-11-27-tour/<LETTER>.html, in the exact file shape of
.claude/skills/kit/skills/shotgun/reference/directions.md (meta direction and rationale, the `look` JSON with every token group,
CSS custom properties read from the tokens). 1440x900 first; must hold up at 390 wide (stack: card on top, map below, chat as a sheet).

## What the screen shows (real words, no lorem ipsum)

The page is the judges' tour, chapter 1 and chapter 2 together on one screen so the look shows both:
- Behind everything: a map of Indore, tilted. Use MapLibre GL JS 4 or 5 from unpkg with an OpenFreeMap style
  (https://tiles.openfreemap.org/styles/positron, .../bright or .../liberty; restyle layer colours in JS to fit the direction),
  centred on 22.7445, 75.8700, zoom 12.6, pitch 45. Pins as HTML markers: at BCC Food Court 22.7631, 75.8817 a LIVE garbage pin
  with a count badge "4" (the hero of the screen); simulated pins drawn hollow with a tiny "simulated" label at Rajwada 22.7180, 75.8548
  (garbage, 3), Palasia 22.7244, 75.8839 (road, 2), Vijay Nagar 22.7516, 75.8937 (safety, 1), 56 Dukan 22.7240, 75.8830 (crowd, 2).
  Kind colours are yours to choose per direction, but garbage, safety, water, road, crowd, event, place must stay distinct.
  If the map fails to load, the page still looks right (a fallback background in the direction's map colour).
- The chapter card (chapter 1 of 6): small label "The judges' tour · 1 of 6"; headline "Every complaint in Indore goes into a private chat.";
  two lines: "People report overflowing bins, dark roads and crowds one to one, to a bot or a helpline. Nobody sees the city's picture, and nothing is learned for the next event.";
  one cited line in small type: "Indore's own WhatsApp complaint bot (July 2026) sends each report into a private chat. Source: patrika.com";
  six progress dots (first active), buttons "Next" (primary, the one primary action) and "Skip", a quiet "Start over".
- The Saathi chat panel (chapter 2), in a phone frame on desktop: header "Saathi" with "Indore · speaks Hindi, English, Hinglish";
  NOT WhatsApp's look (no WhatsApp green, logo or layout). Three suggestion chips: "Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain",
  "कन्वेंशन सेंटर की पार्किंग वाली सड़क पर अंधेरा है", "Gate 2 is very crowded". A citizen bubble (heard, with a small mic icon drawn in CSS or inline SVG, no emoji):
  "Brilliant Convention Center के food court के पास dustbin भर गए हैं।". A pin card: "Garbage · BCC Food Court · 4 people reported this · Open · See it on the map".
  Saathi's reply bubble with a small play control: "धन्यवाद! अब 4 लोगों ने BCC Food Court के भरे dustbin की रिपोर्ट की है, टीम को बता दिया है।".
  At the bottom: a big round "Hold to talk" button and a text box "Type a report".
- A tiny caption somewhere: "2.6 s from voice note to pin · first spoken word 4.1 s" (these are the measured numbers).

## Rules
- Hindi must render well: include Noto Sans Devanagari (or the direction's Devanagari face) in fonts.import.
- Contrast readable on a projector (body 4.5:1 or better). One focal point: the live pin with its "4" and the chapter headline.
- No emoji as icons, no gradient blobs, no three identical cards. Motion: a subtle pulse on the live pin, a pin-drop on load (CSS).
- Write only your one file. Do not commit. Check it renders: `node /Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/shot.mjs design/shotgun/2026-11-27-tour/<LETTER>.html out/shotgun/<LETTER>-1440.png --size 1440x900`
  and at 390x844 to out/shotgun/<LETTER>-390.png, Read both PNGs, fix what looks wrong, then reply with the file path and two lines on the idea.
