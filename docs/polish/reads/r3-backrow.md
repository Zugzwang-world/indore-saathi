# Round 3: the back row

Reader: back row of the hall. Ten slides, each 1280x720 shown at half scale (640 wide), read as they are with no zoom. For each slide: every word and number I could read, then what I could not. Strict rule: a word I could only guess from context counts as not read.

## 02 b1s2: Summit night at BCC

Read: "Summit night at BCC". "We follow one: the bins." "The chief". Background agents: "Water", "Roads", "Emergency", "Event ops". "We follow this one." Left label "Sample reports". Cards: "Dark road: unsafe to walk", "Bins overflowing", "Jam at Gate 2", "Dark road: lights off". Agent names: "Women safety", "Sanitation", "Traffic", "Streetlights". Bottom: "Eight AI agents · Four on tonight's reports".

Could not read: nothing. Hardest: "Dark road: unsafe to walk" and "Women safety" are dim grey on a dark card, and "Sample reports" is small. I read all three, but only just.

## 09 b2s7: Each report becomes signals

Read: "Each report becomes signals". "Claude reads it. The city adds context." Report card: "19:10", "The bins at the BCC food court are overflowing." Captions: "Sample report", "Sample photo", "Brilliant Convention Centre". Map label "food court". "Where BCC Food Court", "When 18:00 to 21:00, Monday", "What Bins overflowing".
Recent reports, "Reporting here lately?": "Reports here at this time, since yesterday 1", "Reports here at this time, last 7 days 1", "Reports here at this time, last 14 days 3", "Reports here at this time, last 28 days 4", "Reports here at any hour, last 7 days 2", "Reports at neighbouring places, last 7 days 3".
"Yellow: what the models get". "18 signals for the models".
Time, "When is it?": "Time slot 18:00 to 21:00", "Day of the week Monday", "Weekend no".
Calendar, "What is on tonight?": "Festival day no", "Event at or next to this place yes", "Expected crowd medium".
Weather, "What is the weather doing?": "Monsoon season no", "Rain yesterday no", "Rainy days, last 7 days 0".
Right now, "What is already open here?": "Open issues here 1", "Share of reports here verified, last 28 days 40%", "Street lights out nearby 0".

Could not read: none of the words or numbers. The map tile shows no other street names, only "food court". This is the densest slide. The grey sub-questions ("Reporting here lately?", "When is it?" and the rest) and the table rows are the smallest text in the set. I read them, but slowly.

## 13 b3s4: Six months of Indore, simulated

Read: "Six months of Indore, simulated". "One row, one report." Headers: "Report", "Where", "When", "Event", "Weather", "Reports, last 7 days", "Reports that night", "Hours to fix".
Row 1: "Bins overflowing at the food court." "BCC Food Court", "Tue 9 Jun 18:00 to 21:00", "Nothing on", "Dry", "0", "2", "2.8".
Row 2: "Dustbin bhar gaye, kachra bahar." "BCC Food Court", "Sat 18 Jul 18:00 to 21:00", "Event at BCC", "Monsoon, rain the day before", "0", "1", "5.6".
Row 3: "Garbage piling up behind the stalls." "BCC Food Court", "Fri 18 Sep 18:00 to 21:00", "Ganesh Chaturthi", "Monsoon, rain the day before", "0", "1", "5.4".
(Then faded placeholder rows: grey bars, no text.)
"180 days", "56 places", "20,155 reports".
"Tonight": "The bins at the BCC food court are overflowing." "BCC Food Court", "Mon 14 Dec 18:00 to 21:00", "Summit at BCC", "Dry", "1", "?", "?". "Reports tonight?", "Hours to fix?".
"Highlighted: real places and dates. Reports simulated."
Footer: "Simulated history, a real model: it proves the method, not the city's numbers".

Could not read: nothing. The grey footer line is small and faint but readable.

## 19 b4s6: Decision trees learn the patterns

Read: "Decision trees learn the patterns". "A tree asks plain questions about tonight." Tree: nodes "1" to "5", branch labels "No", "No", "No", "Yes", "No". (The other nodes and leaves are blank boxes.)
Questions:
1 "More than 9 reports here at this time of day, last 7 days?" "Tonight: 1" "No".
2 "More than 10 reports here at this time of day, last 28 days?" "Tonight: 4" "No".
3 "More than 10 reports here at any hour, last 7 days?" "Tonight: 2" "No".
4 "More than 2 reports here at this time of day, last 28 days?" "Tonight: 4" "Yes".
5 "More than 4 reports here at any hour, last 7 days?" "Tonight: 2" "No".
"0.203", "reports expected tonight", "bins · BCC Food Court · 18:00 to 21:00", "0.180 without tonight's report".

Could not read: nothing. Hardest is the small grey line "bins · BCC Food Court · 18:00 to 21:00".

## 23 b4s10: The forecast moves the chief's list

Read: "The forecast moves the chief's list". "0.203 × 2 × 1.2 = 0.49", "reports expected", "severity", "open here", "priority". "before the report: 0.180 × 2 × 1.0 = 0.36". "(up 24 places, rank 69 → 45)".
Severity list: "Emergency 5", "Officials only", "Women safety 4", "Traffic 3", "Water 3", "Sanitation 2", "Roads 2", "Streetlights 2", "Event ops 2".
"The chief's list":
"43 Traffic, Yashwant Niwas Road, 06:00 to 10:00, 0.50"
"44 Roads, Brilliant Convention Centre · parking road, 10:00 to 14:00, 0.50"
"45 Sanitation, Brilliant Convention Centre · food court, 18:00 to 21:00, 0.49"
"46 Streetlights, Yashwant Niwas Road, 21:00 to 24:00, 0.48"
"47 Women safety, Tilak Nagar, 21:00 to 24:00, 0.48"
(gap dots)
"67 Roads, Super Corridor, 18:00 to 21:00, 0.36"
"68 Streetlights, Tilak Nagar, 21:00 to 24:00, 0.36"
"69 Traffic, Rajwada food stalls, 18:00 to 21:00, 0.36"
"70 Traffic, Brilliant Convention Centre · parking road, 06:00 to 10:00, 0.35"

Could not read: the tiny marks inside the round department badges, both in the severity list and in the chief's list. They look like letters or icons, and I cannot tell which. Every word and number is read.

## 27 b5s4: Two answers for every place tonight

Read: "Two answers for every place tonight". "Each department's model answers both questions." "Red: Brilliant Convention Centre". Headers: "Reports tonight?", "Hours to fix?", "Priority", "expected × severity × open here".
"Traffic 18:00 to 21:00, Rajendra Nagar, 1.578, 2.1 h, 1.578 × 3 × 1.0 = 4.73"
"Event ops 18:00 to 21:00, Brilliant Convention Centre, 2.331, 2.9 h, 2.331 × 2 × 1.0 = 4.66"
"Sanitation 21:00 to 24:00, Rajwada food stalls, 1.853, 7.2 h, 1.853 × 2 × 1.2 = 4.45"
"Streetlights 21:00 to 24:00, Bengali Square, 1.285, 8.2 h, 1.285 × 2 × 1.2 = 3.08"
"Women safety 21:00 to 24:00, Yashwant Niwas Road, 0.277, 2.1 h, 0.277 × 4 × 1.0 = 1.11"
"Water 18:00 to 21:00, Chhatri Bagh, 0.223, 4.1 h, 0.223 × 3 × 1.0 = 0.67"
"Sanitation 18:00 to 21:00, Brilliant Convention Centre food court, Looks real, 0.203, 7.2 h, 0.203 × 2 × 1.2 = 0.49"
"Women safety 18:00 to 21:00, Brilliant Convention Centre food court, 0.105, 2.1 h, 0.105 × 4 × 1.0 = 0.42"
"Roads 18:00 to 21:00, Super Corridor, 0.181, 7.5 h, 0.181 × 2 × 1.0 = 0.36"
"Traffic 18:00 to 21:00, Brilliant Convention Centre parking road, 0.113, 2.1 h, 0.113 × 3 × 1.0 = 0.34"
"Emergency", "Officials only".

Could not read: none of the words or numbers. The small icons (the one after "open here", the ones under Rajwada food stalls and Bengali Square, and the one before "Looks real") carry no text I could make out. The formula column and the grey time lines under each department are small, and next to 09 this is the hardest slide to read. I read them, but only just.

## 30 b5s7: Crews go out before the complaints

Read: "Crews go out before the complaints". "Highest priority first." "Red: Brilliant Convention Centre". "Priority". Rows, read on this slide:
"Traffic 18:00 to 21:00, Rajendra Nagar, 4.73"
"Event ops 18:00 to 21:00, Brilliant Convention Centre, 4.66"
"Sanitation 21:00 to 24:00, Rajwada food stalls, 4.45"
"Streetlights 21:00 to 24:00, Bengali Square, 3.08"
"Women safety 21:00 to 24:00, Yashwant Niwas Road, 1.11"
"Water 18:00 to 21:00, Chhatri Bagh, 0.67"
"Sanitation 18:00 to 21:00, Brilliant Convention Centre food court, Looks real, 0.49"
"Women safety 18:00 to 21:00, Brilliant Convention Centre food court, 0.42"
"Roads 18:00 to 21:00, Super Corridor, 0.36"
"Traffic 18:00 to 21:00, Brilliant Convention Centre parking road, 0.34"
"Placed ahead": "marshals 18:00 · 2.1 h to fix", "volunteers for the crowd 18:00 · 2.9 h to fix", "an extra bin and a sweep 21:00 · 7.2 h to fix".
"A citizen reported": "an extra bin and a sweep 18:00 · 7.2 h to fix".
Map: "Crews simulated", "volunteers", "sweeper", "sweeper", "marshal", "The chief".

Could not read: none of the words or numbers. The small icons under Rajwada food stalls and Bengali Square, the one before "Looks real" and the tiny dots on the map carry no text I could make out. Hardest is "Crews simulated", which is dim grey, along with the grey time lines under each department.

## 36 b6s6: The loop closes

Read: "The loop closes". Report: "Sample report", "19:10", "The bins at the BCC food court are overflowing." Signals: "Where BCC Food Court", "When 18:00 to 21:00, Monday", "What Bins overflowing". Forecast: "Rajendra Nagar Traffic", "Brilliant Convention Centre Event ops", "Rajwada food stalls Sanitation", "Brilliant Convention Centre Sanitation · food court". Models: "0.203", "reports expected tonight". History: "Sample reports", "Fixed tonight", "Bins overflowing", "Jam at Gate 2", "Dark road". Centre: "The loop, closed."

Could not read: no text, but the ring's icons hold tiny marks. The right-hand one looks like a mini table with figures, and I cannot read it as text.

## 40 b6s10: The economics of the model

Read: "The economics of the model". "₹1.32", "per query". "AI cost. Measured on 30 test reports." "0.01427 USD × 92.70 ₹ per USD (13 Dec)". "Hears", "Scribe v2", "₹0.07", "voice note to pin: 3.3 s". "Understands and replies", "Claude Sonnet 5.5", "₹0.90". "Speaks", "Eleven v4 Turbo", "₹0.35".

Could not read: nothing. Hardest is the small line "0.01427 USD × 92.70 ₹ per USD (13 Dec)". I read the digits directly.

## 43 b6s13: By 2036

Read: "By 2036". "Our aim". "2026", "2036". "Simulated reports → each city's own reports". "180 days of history → 10 years of history". "Indore → every Indian city".

Could not read: nothing in the content. The background street scene has no legible text.

## The list

Each "only just" note names text I did read, at the edge of what I can read. Each "icons" note names marks I could not read, where I cannot tell whether they are meant to be read.

- 02 b1s2: all read. Only just: "Dark road: unsafe to walk", "Women safety", "Sample reports"
- 09 b2s7: all read. Only just: the grey sub-questions and the table rows, the smallest text in the set
- 13 b3s4: all read. Only just: the grey footer line
- 19 b4s6: all read. Only just: "bins · BCC Food Court · 18:00 to 21:00"
- 23 b4s10: all words and numbers read. Only just: "before the report: 0.180 × 2 × 1.0 = 0.36". Icons: could not read the marks inside the round department badges
- 27 b5s4: all words and numbers read. Only just: the formula column and the grey time lines. Icons: could not read the small icons after "open here", under Rajwada food stalls and Bengali Square, and before "Looks real"
- 30 b5s7: all words and numbers read. Only just: "Crews simulated" and the grey time lines. Icons: could not read the small icons in the table (same as 27)
- 36 b6s6: all words and numbers read. Icons: could not read the tiny marks in the ring's icons (one looks like a mini table)
- 40 b6s10: all read. Only just: "0.01427 USD × 92.70 ₹ per USD (13 Dec)"
- 43 b6s13: all read
