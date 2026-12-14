# Round 3: the number check

Reader: images only, 1920 cut, files r3-screen-1920-13-b3s4 and 14-b4s1 to 36-b6s6, plus 40-b6s10 (25 screens). No code or docs opened. One `ls` of the folder was run, only to get the file names. I judged bar lengths by eye, not with a measuring tool.

## Where each number comes from (as the screens show it)

### 13-b3s4, the history table
- 180 days, 56 places, 20,155 reports: stated as the simulated history ("Reports simulated", footer "Simulated history"). These numbers have no further origin on screen, which is fine for a headline.
- History rows (Tue 9 Jun, Sat 18 Jul, Fri 18 Sep): Reports last 7 days 0 / 0 / 0, Reports that night 2 / 1 / 1, Hours to fix 2.8 / 5.6 / 5.4. These are given as simulated data. The weekdays match the dates (2026), and so does Mon 14 Dec.
- Tonight row: Reports last 7 days 1, with Reports tonight and Hours to fix left as "?".
- In the history rows, "Reports, last 7 days" is 0 on nights that had 1 or 2 reports, so that count seems to leave out the same night. On the tonight row it is 1.
- Date span: 9 Jun to 14 Dec is 188 days. A 180-day window ending 13 Dec starts 17 Jun, so the first row sits outside "180 days" unless the window ends earlier. The screen doesn't say which 180 days.

### 14-b4s1 to 19-b4s6, the tree
- Q1 "More than 9 reports here at this time of day, last 7 days?" Tonight 1, so No.
- Q2 "More than 10 ... at this time of day, last 28 days?" Tonight 4, so No.
- Q3 "More than 10 ... at any hour, last 7 days?" Tonight 2, so No.
- Q4 "More than 2 ... at this time of day, last 28 days?" Tonight 4, so Yes.
- Q5 "More than 4 ... at any hour, last 7 days?" Tonight 2, so No.
- Every Yes/No answer is right for its threshold. Q2 and Q4 ask about the same count and both show 4; Q3 and Q5 ask about the same count and both show 2. The values stay the same from press to press. Only Q1's 1 can be traced to an earlier screen (b3s4's "Reports, last 7 days: 1"). The 4 and the 2 have no source on screen (the history table has no 28-day or any-hour column), which is acceptable for model inputs.
- 19-b4s6: 0.203 "reports expected tonight · bins · BCC Food Court · 18:00 to 21:00", and 0.180 "without tonight's report". Neither number has an origin on screen, and the leaf the path reaches shows no value.
  - If the counts leave out tonight's report (as the b3s4 history rows suggest), no input shown changes at all without it.
  - If the counts include it, taking one away (1 to 0, 4 to 3, 2 to 1) crosses none of the thresholds (9, 10, 10, 2, 4).
  - Either way, the one tree shown lands on the same leaf with or without tonight's report, so it cannot give two different numbers. The title says "Decision trees" (plural), but how many trees there are, and how they combine into 0.203, is never shown.

### 20-b4s7 to 23-b4s10, the priority sum
- 20-b4s7 shows only 0.203 "reports expected", with the other boxes still empty.
- 0.203 x 2 x 1.2 = 0.4872, shown as 0.49. Correct.
- Before: 0.180 x 2 x 1.0 = 0.36. Correct.
- Severity 2 comes from the severity table (Sanitation 2). The table: Emergency 5 (Officials only), Women safety 4, Traffic 3, Water 3, Sanitation 2, Roads 2, Streetlights 2, Event ops 2. Each bar count matches its number.
- 1.2 "open here": the only origin is a file icon above it. The rule (1.0 with no open report, 1.2 with one?) is never stated.
- "up 24 places, rank 69 to 45": 69 - 45 = 24. Correct. The order fits the list: 0.4872 sits below the two 0.50 rows at ranks 43 and 44, and the old 0.360 sits below Super Corridor's 0.362 among the 0.36 ties.
- Chief's list rank 67, Roads, Super Corridor 18:00 to 21:00, 0.36: matches b5 (0.181 x 2 x 1.0 = 0.362). The other rows on the list (ranks 43, 44, 46, 47, 68, 69, 70) show no breakdown, so their origin isn't shown. Ranks 1 to 42 and 48 to 66 are hidden.

### 24-b5s1 to 27-b5s4, two answers and priority
Every product checks out to two decimals:
- Rajwada food stalls, Sanitation: 1.853 x 2 x 1.2 = 4.447, shown 4.45.
- BCC food court, Sanitation: 0.203 x 2 x 1.2 = 0.487, shown 0.49.
- Yashwant Niwas Road, Women safety: 0.277 x 4 x 1.0 = 1.108, shown 1.11.
- BCC food court, Women safety: 0.105 x 4 x 1.0 = 0.42, shown 0.42.
- Rajendra Nagar, Traffic: 1.578 x 3 x 1.0 = 4.734, shown 4.73.
- BCC parking road, Traffic: 0.113 x 3 x 1.0 = 0.339, shown 0.34.
- Super Corridor, Roads: 0.181 x 2 x 1.0 = 0.362, shown 0.36.
- Chhatri Bagh, Water: 0.223 x 3 x 1.0 = 0.669, shown 0.67.
- Bengali Square, Streetlights: 1.285 x 2 x 1.2 = 3.084, shown 3.08.
- BCC, Event ops: 2.331 x 2 x 1.0 = 4.662, shown 4.66.

The rest of these screens:
- Each severity matches the b4s8 table. Every 1.2 sits on a row with an open-report icon and every 1.0 on a row without one. The BCC food court row's icon is a different one (a magnifier, "Looks real"), but it still gets 1.2.
- By eye, the bars for reports, hours and priority are in proportion to their numbers.
- The b5s4 sort is strictly descending (4.73, 4.66, 4.45, 3.08, 1.11, 0.67, 0.49, 0.42, 0.36, 0.34).
- Hours to fix (7.2, 7.2, 2.1, 2.1, 2.1, 2.1, 7.5, 4.1, 8.2, 2.9 h) have no origin on screen: no tree or path is shown for the second answer. The values repeat within each department (both Sanitation rows 7.2; both Women safety and both Traffic rows 2.1), so they read as one figure per department, not per place, even though the title says "Two answers for every place". The 7.2 h for the BCC food court is higher than all three history values for that same place on b3s4 (2.8, 5.6, 5.4).

### 28-b5s5 to 30-b5s7, crews
- Priorities are carried over unchanged from b5s4.
- "Placed ahead" items: marshals 18:00 with 2.1 h (Rajendra Nagar Traffic, 2.1 h), volunteers 18:00 with 2.9 h (Event ops, 2.9 h), extra bin and sweep 21:00 with 7.2 h (Rajwada Sanitation, 21:00 to 24:00, 7.2 h). Each one matches its row.
- "A citizen reported": an extra bin and a sweep, 18:00 with 7.2 h to fix, on the BCC food court row. The hours match. The time does not fit, though: the report is stamped 19:10 on every loop screen (b6s1 to b6s6), so a crew that answers the report cannot be at "18:00". It is the window start, but on screen it reads as a dispatch time.

### 31-b6s1 to 36-b6s6, the loop
- 19:10: the sample report's time, the same on all six screens.
- Signals: "18:00 to 21:00, Monday" matches Mon 14 Dec and the window used throughout.
- Models: 0.203 "reports expected tonight", the same as b4s6 and b5.
- Forecast panel: four bars with no numbers (Rajendra Nagar Traffic, BCC Event ops, Rajwada Sanitation, BCC food court Sanitation). By eye, the Rajendra Nagar and Event ops bars are about equal, with Rajwada a little shorter and the BCC food court a dot. That fits the priorities (4.73, 4.66, 4.45, 0.49). It does not fit the forecast reports (1.578, 2.331, 1.853, 0.203), where Event ops would be about 1.5 times Rajendra Nagar. So the panel called "Forecast" is drawing priority. It also drops ranks 4 to 6 (3.08, 1.11, 0.67) without marking the gap.
- History, "Fixed tonight" (Bins overflowing, Jam at Gate 2, Dark road): "Gate 2" has no origin. Neither "Dark road" nor "Jam at Gate 2" had a crew placed on b5s6 or b5s7. And 7.2 h from 18:00 or 19:10 runs to about 01:12 to 02:22, past midnight.

### 40-b6s10, the cost
- 0.01427 USD x 92.70 = 1.3228, shown as ₹1.32. Correct.
- Parts: ₹0.07 + ₹0.90 + ₹0.35 = ₹1.32. Correct exactly. In USD the parts are about 0.00076 + 0.00971 + 0.00378 = 0.01424, close to 0.01427.
- By eye, the segments of the bar fit the three parts.
- Origins as stated: "Measured on 30 test reports", and the rate is "92.70 ₹ per USD (13 Dec)" (dated, with no source named).
- "voice note to pin: 3.3 s" sits inside the Hears (Scribe v2) box. The screen doesn't say whether it is the whole pipeline or Scribe alone, or whether it comes from the same 30 reports.
- The rupee sign is written before the number in "₹1.32" and after it in "92.70 ₹ per USD".
- Units: the cost is "per query" but was measured on "test reports", and the title says "The economics of the model". On the earlier screens "model" meant the decision trees ("Each department's model", "Models 0.203"), but this cost is the voice and chat pipeline (Scribe, Claude Sonnet 5.5, Eleven v4 Turbo).

## Figures written two ways
- Reports in the last 7 days for tonight: b3s4 shows 1 under the unqualified header "Reports, last 7 days". The tree shows 1 for "at this time of day, last 7 days" (Q1) and 2 for "at any hour, last 7 days" (Q3 and Q5, b4s3 to b4s6). These are two different counts, but because the b3s4 header is unqualified they read as one figure with two values.
- The same place goes by "BCC Food Court" (b3s4 Where, b4s6, b6s2 to b6s6 Signals), "BCC food court" (report text on b3s4 and b6), "Brilliant Convention Centre · food court" (b4s10, b6s5 and b6s6) and "Brilliant Convention Centre / food court" (b5). No screen puts "BCC" and "Brilliant Convention Centre" side by side as the same place.
- The forecast quantity has three names: "reports expected" (b4s6 to b4s10, b6s4), "Reports tonight?" (b3s4, b5) and "expected" (b5s3 header). It is the same value (0.203) each time. Minor.
- 0.180 is called "without tonight's report" (b4s6) and "before the report" (b4s9). Same value. Minor.
- The rupee sign comes before the number in one place and after it in another (b6s10).

## Labels that could mislead
- "reports expected tonight 0.203", when the 19:10 report has already arrived and every history row on b3s4 has "Reports that night" of at least 1 (2, 1, 1). A viewer may ask how fewer than one report can be expected when one is already in. The screens don't say whether 0.203 counts further reports or something else.
- "open here" under 1.2 can be read as "1.2 reports open here".
- The rank arrow on b4s10 starts at the rank-69 row, which now holds "Traffic · Rajwada food stalls". It can read as that row having moved.
- The b5 list, headed "Highest priority first", puts the BCC food court 7th of 10. The chief's list on b4s10 ranks it 45th. The b5 list is a selection, but no label says so.
- The chief's list on b4s10 includes 06:00 to 10:00 and 10:00 to 14:00 windows on a 19:10 Monday list. The screen doesn't say whether these are tomorrow's.
- The Forecast panel (b6s5, b6s6) draws priority, not forecast reports (see above).

## Findings, worst first
1. 0.203 and 0.180 have no origin on screen. The one tree shown reaches the same leaf with or without tonight's report: either no input changes, or no threshold is crossed. Its leaf shows no value, so nothing on screen explains the gap between them (19-b4s6, 22-b4s9, 34-b6s4).
2. The unqualified header "Reports, last 7 days: 1" on b3s4 makes two different counts (1 at this time of day, 2 at any hour) read as one figure with two values (13-b3s4, 16-b4s3 to 19-b4s6).
3. "0.203 reports expected tonight" when one report is already in, and every history row shows "Reports that night" of at least 1: the label invites a misread (13-b3s4, 19-b4s6, 24-b5s1, 34-b6s4).
4. The crew for "A citizen reported" is timed 18:00, before the 19:10 report (30-b5s7 against 31-b6s1 to 36-b6s6).
5. Hours to fix have no origin on screen, repeat per department (7.2, 7.2; 2.1 four times) under "every place", and the BCC food court's 7.2 h is above all three of its history values (2.8, 5.6, 5.4) (25-b5s2 to 30-b5s7, 13-b3s4).
6. The 1.2 "open here" rule is never stated, and "open here" can read as a count (22-b4s9, 23-b4s10, 26-b5s3).
7. The chief's list and the b5 list disagree on what they hold. The BCC food court is rank 45 on the chief's list but 7th on "Highest priority first", with no "selected rows" label. The rank arrow starts on a row that now belongs to Rajwada Traffic. Morning windows sit on a 19:10 list with no day given (23-b4s10, 27-b5s4 to 30-b5s7).
8. The "Forecast" panel's unlabelled bars are drawn to priority, not to forecast reports, and skip ranks 4 to 6 (35-b6s5, 36-b6s6).
9. The cost screen mixes its units and labels:
   - ₹1.32 is "per query" but was measured on "30 test reports".
   - The title "The economics of the model" names the trees, but the cost is the voice and chat pipeline.
   - The rupee sign sits before the number in one place and after it in another.
   - Where "3.3 s" comes from is not stated.
   (40-b6s10)
10. The place has four spellings: BCC Food Court, BCC food court, Brilliant Convention Centre · food court, and Brilliant Convention Centre food court (13-b3s4, 19-b4s6, 23-b4s10, b5 screens, 32-b6s2 to 36-b6s6).
11. "180 days" while the dates shown run from 9 Jun to 14 Dec (188 days) (13-b3s4).
12. "Fixed tonight" against 7.2 h to fix from 18:00 or 19:10, which runs past midnight (33-b6s3 to 36-b6s6, 30-b5s7).

Every product and sum shown (twelve products, the rank gap, the rupee conversion and the three-part sum) is correct to the rounding shown.
