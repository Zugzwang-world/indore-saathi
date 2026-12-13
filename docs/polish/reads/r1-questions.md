# Round 1: eight questions, read cold from the 1920 screens

Answered only from the slide images. Where a slide does not answer, this says so.

## 1. Signals: "Each report becomes signals" (r1-screen-1920-09-b2s7.png)

Which words are highlighted? In this screenshot, none of the words in the citizen's sentence are highlighted: the card is plain, with no tint or underline. The orange items are the report's time (19:10), the "food court" pin on the map, and every value in the five signal tables: the report counts (1, 1, 3, 4, 2, 3), the time (18:00 to 21:00, Monday, weekend no), the weather (no, no, 0), the calendar (festival no, event yes, crowd medium) and "right now" (1 open issue, 40% verified, 0 street lights out). The Where/When/What read from the report (BCC Food Court; 18:00 to 21:00, Monday; Bins overflowing) is plain white, not highlighted. The "18 signals" do add up: 6 + 3 + 3 + 3 + 3.

Why those? The slide does not show this: it has no key for the orange. My guess from the pattern is that orange marks the values the models are given, and the white text is the question each value answers.

What does the picture at the top show? Left to right:
- a sample message sent at 19:10 saying the bins at the BCC food court are overflowing;
- a sample night photo of two green wheelie bins spilling over with cups, plates and bags;
- a dark street map with one block outlined and a pin labelled "food court", captioned Brilliant Convention Centre;
- what was read from the report: where, when (the three-hour slot that contains 19:10) and what.

Hard to tell: the slide never says that BCC means Brilliant Convention Centre; only the map caption hints at it. "Claude reads it. The city adds context." is not tied to which parts Claude read and which parts the city added. "Sample report" and "Sample photo" leave it unclear whether this is the demo's real report or a stand-in. The event behind "Event at or next to this place: yes" is not named. The slide does not say whether tonight's own report is counted in "since yesterday 1" and "Open issues here 1". The Loop slide shows Where/When/What in orange, but here they are white.

## 2. History: "Six months of Indore, simulated" (r1-screen-1920-13-b3s4.png)

Where does each column begin and end? Left to right, the columns are:
1. Report: the words, one row per report.
2. Where.
3. When: the date and the three-hour slot.
4. Event: what was on there.
5. Weather.
6. Last 7 days: a bare count.
7. Reports that night.
8. Hours to fix.

Thin vertical lines mark each column from the header down. They break at a band in the middle ("180 days, 56 places, 20,155 reports"), which sits between triple lines that suggest rows were left out. The lines pick up again for the Tonight row.

In meaning, the first six columns hold what is known when a report comes in. The last two hold what happened afterwards. Only the Tonight row shows this split, with red boxes over the last two. In time, the earliest row shown is Tue 9 Jun; where the history starts and ends, the slide does not show.

What is being asked about tonight? Tonight's report says the bins at the BCC food court are overflowing: BCC Food Court, Mon 14 Dec, 18:00 to 21:00, Summit at BCC, dry weather, 0 in the last 7 days. Two things are asked: how many reports will come in there tonight ("Reports tonight?"), and how many hours the fix will take ("Hours to fix?").

Hard to tell: "Last 7 days" has no unit. It reads 0 for tonight, while the Signals and Tree slides give 1 (this time of day) and 2 (any hour) for the last 7 days. The band figures sit across column lines ("56 places" over When and Event, "20,155 reports" over three columns), so they belong to no column. The header says "Reports that night" but the question says "Reports tonight?". The highlight rule covers places and dates, so the slide does not say whether the weather is real. Ganesh Chaturthi is highlighted as real, but the word "Summit" is not. "Dustbin bhar gaye, kachra bahar." is not translated. If 9 Jun is the first day of the history, 9 Jun to 14 Dec is about 188 days, not 180, so tonight may fall outside the 180 days; the slide does not say.

## 3. Tree: "Decision trees learn the patterns" (r1-screen-1920-19-b4s6.png)

What is the tree doing at each step? At each step the tree asks one yes/no question about recent reports at this place. It compares tonight's count with a cut-off and follows the answer down; in this drawing, No goes right and Yes goes left.
1. More than 9 reports here at this time of day in the last 7 days? Tonight's count is 1, so No.
2. More than 10 at this time of day in the last 28 days? Tonight 4, so No.
3. More than 10 at any hour in the last 7 days? Tonight 2, so No.
4. More than 2 at this time of day in the last 28 days? Tonight 4, so Yes.
5. More than 4 at any hour in the last 7 days? Tonight 2, so No.

That lands on one end box, lit at the bottom, which gives the forecast. The unlit boxes are questions that tonight never reaches.

What is 0.203, in plain words? The model expects about 0.2 reports about the bins at BCC Food Court between 18:00 and 21:00 tonight. That is roughly one report for every five nights like this one. Without tonight's report the figure would have been 0.180, so the report nudged it up a little.

Numbers I cannot explain (for each, the slide does not show this):
- The cut-offs 9, 10, 10, 2 and 4. The slide only implies they were learned.
- 0.180. The slide names it but does not show how it was worked out. If tonight's report is in these counts, taking it out (1 becomes 0, 4 becomes 3, 2 becomes 1) still gives the same five answers and the same end box, yet the number differs.
- Whether 0.203 comes from this one end box or is an average of several trees. The title says "trees", and the end box shows no number.

Hard to tell: the numbered badges 1 to 5 sit next to "Tonight: 1, 4, 2, 4, 2" and are easy to mix up. "Tonight" here means tonight's count of past reports, not reports tonight. The rule that No goes right and Yes goes left is never stated. A citizen already reported tonight (at 19:10, from the Signals slide), yet only 0.203 reports are "expected tonight", and every past row on the History slide had at least 1 report that night. So it is unclear whether 0.203 includes this report or counts only further ones.

## 4. List: "The forecast moves the chief's list" (r1-screen-1920-23-b4s10.png)

Where does 0.49 come from, part by part? 0.49 = 0.203 × 2 × 1.2.
- 0.203 is the number of reports expected tonight, from the tree.
- 2 is the severity of Sanitation on the department scale at top right, which is highlighted. The scale gives Emergency 5, Women safety 4, Traffic and Water 3, and Sanitation, Roads, Streetlights and Event ops 2.
- 1.2 is "open here", shown with a document icon. It reads as an extra weight because a report is already open at this place; the slide does not show the rule behind it.

0.203 × 2 × 1.2 = 0.487, which rounds to the priority of 0.49.

What changed because of the report? Before the report the priority was 0.36, at rank 69. Now it is 0.49, at rank 45, up 24 places. The Tree slide's 0.180 fits: 0.36 = 0.180 × 2 × 1.0. So the report did two things: it raised the forecast from 0.180 to 0.203, and it switched on the 1.2 for an open report. The 1.2 did most of the climb. This slide shows only the 0.36, not that breakdown.

Hard to tell: ranks 67, 68 and 69 all read 0.36, and rank 69 now belongs to a different row (Traffic, Rajwada food stalls), so you cannot see why the old place was 69. The orange "69" sits outside the list next to row 69 and at first reads like that row's own label. The list mixes morning slots (06:00 to 10:00) with evening ones, so it is not tonight only. On the Answers slide the same row is seventh, not 45th. "Officials only" beside Emergency is not explained, and the "chief" is not named.

## 5. Answers: "Two answers for every place tonight" (r1-screen-1920-27-b5s4.png)

Why are some rows red? The slide does not show this: it has no key for red. What it does show is that the four rows with a red edge and a red place name are all at the Brilliant Convention Centre: Event ops, Sanitation at the food court, Women safety at the food court, and Traffic on the parking road. So red seems to mark that place, where the citizen's report is (and, from the History slide, tonight's summit). It does not mark urgency, since those rows range from 4.66 down to 0.34.

Which is most urgent tonight? Traffic at Rajendra Nagar, 18:00 to 21:00, with a priority of 4.73 (1.578 reports expected × 3 × 1.0) and 2.1 hours to fix. Event ops at the Brilliant Convention Centre is a close second at 4.66.

Where are the citizen's bins? In the seventh row: Sanitation, Brilliant Convention Centre food court, 18:00 to 21:00, with a document icon and "Looks real". It shows 0.203 reports expected, 7.2 hours to fix, and a priority of 0.203 × 2 × 1.2 = 0.49. All ten sums on the slide check out.

Hard to tell: red has no key and reads as danger. The ×2, ×3 and ×4 badges next to each department are the severity, but they carry no label and look like counts or crew sizes. "Looks real" is not explained. The document icon also appears at Rajwada food stalls and Bengali Square, but without "Looks real". The title promises "every place tonight" but shows ten rows. The List slide put this row at rank 45 and listed tonight's rows at 0.48 (Streetlights at Yashwant Niwas Road, Women safety at Tilak Nagar) that are missing here, so the slide does not show whether these ten are all. Hours to fix plays no part in the priority.

## 6. Crews: "Crews go out before the complaints" (r1-screen-1920-30-b5s7.png), read after the Answers slide (r1-screen-1920-27-b5s4.png)

How does this screen follow from the one before? It keeps the Answers slide's ten rows in the same order, drops the two forecast columns and the sum, and keeps only the priority. A new column, "Placed ahead", gives a crew to the top three:
- marshals for Traffic at Rajendra Nagar (18:00, 2.1 h to fix);
- volunteers for the crowd at the Brilliant Convention Centre (18:00, 2.9 h);
- an extra bin and a sweep at Rajwada food stalls (21:00, 7.2 h).

The start times are each row's slot start, and the hours are the Answers slide's "Hours to fix". Rows four to six get nothing. The citizen's bins (seventh, at 0.49) also get an extra bin and a sweep (18:00, 7.2 h), shown in orange and labelled "A citizen reported". They get a crew because of the report, not because of their rank. After a gap, the last three rows get nothing. Lines run from each crew to small figures on a dark map at right, labelled "Crews simulated".

Hard to tell: why the cut is at three, and how many crews there are, the slide does not show, so Streetlights at 3.08 is passed over while 0.49 is served. The title says crews go out before the complaints, but the bins crew goes out because of one. That crew is timed 18:00, although the report came at 19:10. "7.2 h to fix" under "Placed ahead" could mean how long the crew will take or the model's fix-time answer, and 18:00 plus 7.2 hours runs well past the 21:00 slot. "Looks real" becomes "A citizen reported" without saying why. I compared this slide with the Answers slide named in the task (27). If screens 28 and 29 add a step between them, I did not see it.

## 7. Loop: "The loop closes" (r1-screen-1920-36-b6s6.png)

Say what belongs to each of the five stations. The five stations sit on a ring, joined by small arrows that appear to run clockwise: Report at the top, Signals at upper right, History at lower right, Models at lower left, Forecast at upper left, then back to Report. The centre says "The loop, closed."
- Report (phone icon): the sample report at 19:10 saying the bins at the BCC food court are overflowing.
- Signals (board icon): Where, BCC Food Court; When, 18:00 to 21:00, Monday; What, bins overflowing.
- History (grid icon): sample reports under "Fixed tonight", each ticked: Bins overflowing, Jam at Gate 2, Dark road. Why tonight's fixes sit under History, the slide does not show; my guess is that they go back into the history for the next forecast.
- Models (tree icon): a small tree with one path lit, and 0.203 reports expected tonight.
- Forecast (lamp icon): four places with bars: Rajendra Nagar, Brilliant Convention Centre (red outline), Rajwada food stalls, and Brilliant Convention Centre food court (red). These are the same four places that got crews on the Crews slide.

Hard to tell: on the left, the Forecast box sits above Models, but the loop runs from Models to Forecast, so reading top to bottom goes against the flow. The Forecast box gives names only, with no department, number or time. Brilliant Convention Centre appears twice there, with "food court" wrapped onto a faint second line, so the two entries look nearly the same. "Jam at Gate 2" and "Dark road" appear on no other slide I saw. The crews have no station of their own. The History box is labelled "Sample reports" but holds "Fixed tonight". The arrows on the ring are small.

## 8. Economics: "The economics of the model" (r1-screen-1920-40-b6s10.png)

What does one query cost, and what are its parts? One query costs ₹1.32 in AI cost, measured on 30 test reports: 0.01427 US dollars at 92.70 rupees to the dollar on 13 Dec. It has three parts, which add up exactly (0.07 + 0.90 + 0.35 = 1.32) and are drawn to scale on the bar:
- Hears (turning the voice note into words), Scribe v2: ₹0.07.
- Understands and replies, Claude Sonnet 5.5: ₹0.90, about two thirds of the total.
- Speaks, Eleven v4 Turbo: ₹0.35.

Under Hears, "voice note to pin: 3.3 s" is a time, not a cost.

Hard to tell: the cost is "per query" but was measured on "test reports", and the slide does not say they are the same thing. "3.3 s" sits under a price and does not say whether it covers only the hearing or the whole trip to the map pin. The title says "the model", but these are the costs of the AI conversation, not of the forecasting trees on the earlier slides. The slide does not say whether a typed report skips Hears and Speaks. The exchange rate has a date but no source. Only the total is given in dollars; the parts are in rupees only.
