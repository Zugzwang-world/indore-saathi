# r1 stranger read

## Slide 1 (r1-screen-1920-02-b1s2.png)

It is summit night at "BCC", and a row of cartoon characters stands for city departments (Water, Roads, Emergency, Event ops, Women safety, Sanitation, Traffic, Streetlights) under a glowing "The chief". Four of them hold sample reports, and we are told we will follow one, "Bins overflowing".

Could not make sense of:
- "BCC" and "Summit": which summit, and what is BCC? Neither is spelled out here.
- "We follow the first: the bins." The bins card is the second card from the left, not the first. The first of what?
- "Eight AI agents": I count nine figures, the eight departments plus the chief. Is the chief an agent or not?
- "Dark road" appears twice ("Dark road: unsafe to walk" and "Dark road: lights off"). Is it the same road with two reports? It looks like a repeat.
- The "Sample reports" label hangs to the left of the first card, squeezed against it. It reads as a fifth label rather than a caption for all four cards.
- The report cards cover the characters' bodies, so the Women safety and Streetlights figures are mostly hidden. "We follow this one." sits on top of the Traffic figure.
- I can't tell what the big arcs over the scene, the dotted circle logo top left or the two dots top right mean.
- Nothing says who sends these reports or how (an app? a call?).

## Slide 2 (r1-screen-1920-09-b2s7.png)

A citizen's report at 19:10 ("The bins at the BCC food court are overflowing", with a photo) is read by Claude into where, when and what, and pinned to the Brilliant Convention Centre food court. The city then adds 18 numbers about that place and time slot (recent reports, time, weather, events, open issues) as "signals for the models".

Could not make sense of:
- "the models": plural and never introduced. Which models, predicting what?
- "When: 18:00 to 21:00, Monday", while the report says 19:10: the time turns into a slot without saying so. There is no date anywhere.
- "Reports here at this time, since yesterday: 1" and "Open issues here: 1": is that 1 tonight's own report, or an earlier one?
- "Share of reports here verified, last 28 days: 40%": 40% of what? If it means the 4 reports at this time, that is 1.6 reports.
- "Street lights out nearby: 0", while slide 1 had a "Dark road: lights off" report. Is that a different place, or a contradiction?
- "Expected crowd: medium" sounds low for a summit night with an event next door.
- "Sample report" and "Sample photo": is any of this real?
- The map pin sits on the corner of the outlined building rather than inside it (minor).

## Slide 3 (r1-screen-1920-13-b3s4.png)

The team simulated six months of reports for Indore (180 days, 56 places, 20,155 reports), one row per report, with real places and dates but made-up reports, including three past bin reports at the same food court with their report counts and fix times. Tonight's row leaves two unknowns, reports tonight and hours to fix, as red question marks.

Could not make sense of:
- The "Last 7 days" column: last 7 days of what? Every row says 0. If it means reports, it contradicts slide 2 (1 at this time, 2 at any hour). If it means rainy days, the header doesn't say so.
- "Dustbin bhar gaye, kachra bahar." has no translation, so anyone who doesn't speak Hindi loses it (I guess it means "bins full, garbage outside").
- "Monsoon Rain the day before": two facts jammed into one cell with no separator, so it reads as one odd phrase.
- Past rows say "Reports that night" and tonight's says "Reports tonight?". Does tonight's count include the report already in hand?
- The highlight rule says "Highlighted: real places and dates.", but in "Event at BCC" only "BCC" is highlighted. Was the event real? Is the weather real? Neither is highlighted.
- The "180 days / 56 places / 20,155 reports" line sits inside the table grid between broken lines, so it looks like a table row, not a summary.
- The footnote at the bottom ("Simulated history, a real model...") is too small to read in ten seconds.

## Slide 4 (r1-screen-1920-19-b4s6.png)

A decision tree asks five yes/no questions about recent report counts at this place, and tonight's answers walk a highlighted path down to one leaf. The result is 0.203 reports expected tonight for bins at the BCC food court, 18:00 to 21:00, and 0.180 without tonight's report.

Could not make sense of:
- "0.203 reports expected tonight": a report already arrived tonight at 19:10, so why expect a fifth of one? Does it mean extra reports? A probability?
- "0.180 without tonight's report": without it as an input? The difference (0.023) is tiny, so why should I care?
- The title says "Decision trees" (plural) but only one tree is shown. Does 0.203 come from this one tree or from many?
- The thresholds "More than 9" and "More than 10" in questions 1 to 3, then "More than 2" in question 4 on the same kind of count as question 2, are odd numbers with no explanation.
- Yes and No are marked only on the lit path. The rest of the tree has no labels, and the leaves are blank grey pills with no values.
- "Tonight: 1" on one line and "No" on the next can be read as "1 No".
- Tonight's counts here (1, 4, 2) disagree with slide 3's "Last 7 days: 0".

## Slide 5 (r1-screen-1920-23-b4s10.png)

Priority is reports expected (0.203) × severity (2 for Sanitation) × "open here" (1.2) = 0.49. The report moved the bins up the chief's list from rank 69 to 45, shown next to the neighbouring rows and a severity scale for each department.

Could not make sense of:
- "open here" 1.2 with a small document icon: what is open, and why 1.2? It isn't explained.
- The "69" and its arrow in the left margin point at the row "69 Traffic, Rajwada food stalls", so it looks as if the bins were never at 69.
- Rank 45 out of how many? Is rank 45 high enough for anyone to act on? The move sounds small.
- "Officials only" next to Emergency: only officials can report? Only officials can see it?
- Severity: why are bins a 2 and Women safety a 4? Who set these numbers?
- The bars for 0.50, 0.49 and 0.48 look the same, so they add nothing.
- This slide has no subtitle, unlike the four before it.
- "(0.36 before the report)": slide 4 said 0.180 without the report, and 0.180 × 2 × 1.2 = 0.43, not 0.36. It only works if "open here" was 1.0 before, which the slide doesn't say. I did the sum and got a different number.

## Slide 6 (r1-screen-1920-27-b5s4.png)

Each department's model predicts two things for each place and time slot tonight: how many reports to expect and how many hours a fix takes. The places are ranked by priority (expected × severity × open here), with Traffic at Rajendra Nagar top at 4.73, our bins at 0.49 and the BCC rows marked red.

Could not make sense of:
- The "×3", "×2" and "×4" badges read like "three crews" or "three reports". I only matched them to severity by checking the sums.
- "Looks real", with a small icon, on the bins row: looks real to whom? Is it a photo check? It isn't explained.
- Why are the BCC rows red: danger, the summit venue, or just "ours"?
- "Hours to fix?" is predicted but not used in the priority sum. What is it for?
- "Emergency: Officials only" appears again with no explanation.
- The same puzzle as slide 4: 0.203 expected reports at a place that already has one.
- On slide 5 the bins were rank 45, with ranks 43 and 44 at 0.50. Here the bins are 7th, right under Water at 0.67. Dozens of rows are missing with no gap marker, even though the title says "every place tonight".

## Slide 7 (r1-screen-1920-30-b5s7.png)

On the same ranked list, the top three places get crews sent ahead of time (marshals, volunteers for the crowd, an extra bin and a sweep), drawn as lines to little workers on a dark map. The bins at the BCC food court (0.49) also get an extra bin and a sweep because "A citizen reported", and the crews are labelled as simulated.

Could not make sense of:
- The title says "Crews go out before the complaints", but the one report we followed gets a crew because of a complaint. So the ranking didn't decide our bins at all. Why did slides 4 to 6 matter for it?
- The bins crew time is "18:00", but the report came in at 19:10. A crew can't go out before the report that triggered it.
- "7.2 h to fix" for emptying bins at a summit means the fix lands after 01:00, which seems very slow. The same 7.2 h appears for Rajwada.
- Why stop at three? Streetlights at Bengali Square (3.08) gets nothing, and no budget or crew count is shown.
- "2.1 h to fix" for marshals: what is being fixed?
- The lines end in a tiny cluster of figures on the right, and I can't tell which figure is which crew.
- The chief figure in the corner has no label this time.

## Slide 8 (r1-screen-1920-36-b6s6.png)

A recap wheel shows the loop: the report becomes signals, signals join the history, history trains the models, the models make a forecast, and "The loop, closed." sits in the middle. The history box says tonight's bins, Jam at Gate 2 and Dark road were fixed, so tonight feeds the next forecast.

Could not make sense of:
- The crews, the subject of all of slide 7, are missing from the loop. How does a forecast lead back to a report?
- The direction of the loop is unclear. The small arrowheads on the ring are hard to see, so I had to guess the order.
- "Dark road": slide 1 had two dark-road reports. Which one was fixed?
- "Fixed tonight" clashes with "18:00 · 7.2 h to fix" on slide 7, which finishes after midnight.
- In Forecast, the second "Brilliant Convention Centre" bar is shorter than its text, and "food court" hangs on a grey line below it, outside the bar. It looks broken. The forecast bars have no numbers.
- The "Sample report" and "Sample reports" tags appear again: what in this loop is real?
- The five icons on the ring are too small to read.
- The title and the centre say the same thing ("The loop closes" and "The loop, closed.").

## Slide 9 (r1-screen-1920-40-b6s10.png)

The AI cost per query is ₹1.32, measured on 30 test reports: speech-to-text (Scribe v2, ₹0.07), understanding and replying (Claude Sonnet 5.5, ₹0.90) and text-to-speech (Eleven v4 Turbo, ₹0.35). The parts add up and the dollar conversion checks out.

Could not make sense of:
- The title "The economics of the model": which model? This is the cost of the voice assistant, not of the decision trees on slides 4 to 6. What do the forecasts cost?
- "per query" against "30 test reports": is a query the same as a report?
- "voice note to pin: 3.3 s": a speed figure sits under a cost, and only in the first box. This slide doesn't say which pin it means.
- This is the first sign that the product hears and speaks. Slides 1 to 8 only showed typed text reports.
- "Scribe v2" and "Eleven v4 Turbo" are not explained (I guess ElevenLabs).
- There is no yardstick. Is ₹1.32 cheap next to a call-centre call or a field visit?
- The middle box sits lower than the two side boxes, which looks misaligned.

## Slide 10 (r1-screen-1920-43-b6s13.png)

The aim for 2036: go from simulated reports to each city's own reports, from 180 days of history to 10 years, and from Indore to every Indian city. It is the closing vision slide.

Could not make sense of:
- It doesn't say how: who runs it, who pays, or what has to happen next year.
- Ten years of history by 2036 means real reports have to start now, yet nothing in the deck says it is live with real citizens today.
- The right column starts in lowercase ("each city's own reports", "every Indian city") while the left column is capitalised.
- The dim street scene behind the card is cut off at both edges and reads as clutter.
- In all ten slides I never saw the product's name, or how a citizen actually sends a report.
