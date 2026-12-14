# Final: his questions, read cold from the 1920 screens as shipped

I looked only at the eight 1920 frames in `out/polish/live-frames/`, and opened no code, docs or briefs. Every answer below comes from what the pictures show.

## 1. Signals (live-screen-1920-09-b2s7.png)

**Which words are highlighted, and why those?**
The highlighted words are the values at the right end of each signal row, shown in yellow:
- The six report counts: 1, 1, 3, 4, 2, 3.
- Time: "18:00 to 21:00", "Monday", and "no" for weekend.
- Weather: "no", "no", "0".
- Calendar: "no", "yes", "medium".
- Right now: "1", "40%", "0".

The legend gives the reason: "Yellow: what the models get". These values are the model inputs. Counting them gives 6 + 3 + 3 + 3 + 3 = 18, which matches the line "18 signals for the models". The row labels stay white. Claude's own Where, When and What at the top right also stay white. So yellow means only "this goes into the models".

**What does the picture at the top show?**
The top strip shows the report and what Claude read from it. From left to right:
- The report card: "19:10. The bins at the BCC food court are overflowing." It is labelled Sample report.
- A photo of two green wheelie bins spilling over, with bags, cups and plates on the ground. It is labelled Sample photo, so it stands in for the citizen's photo rather than being the real one.
- A map tile with a "food court" pin on the outlined Brilliant Convention Centre building. The caption under it is also how you learn that BCC means Brilliant Convention Centre.
- Claude's reading: Where BCC Food Court; When 18:00 to 21:00, Monday; What Bins overflowing.

If "the picture at the top" means the small ring in the top-left corner instead: it is five dots on a circle with the right-hand dot lit. Nothing on this screen says what it is. Only the Loop screen later places five stations in the same positions, with Signals on the right. After that, the ring reads as "you are at Signals".

A small thing: the "food court" pin label on the map is the same yellow as the model values, and the 19:10 is a darker orange. Neither is one of the 18, and the count settles that, but at first glance both look like part of the yellow code.

## 2. History (live-screen-1920-13-b3s4.png)

**Where does each column begin and end?**
Thin vertical rules mark every column. They run from the header row down through the three written rows and the faded grey rows under them. From left to right, with rough x-positions at 1920 wide:
- **Report**, from the table's left edge (about 170) to the first rule (about 453): the report in the citizen's words.
- **Where**, from about 453 to 630: BCC Food Court in every row.
- **When**, from about 630 to 855: a date over a time slot (Tue 9 Jun, Sat 18 Jul, Fri 18 Sep, all 18:00 to 21:00).
- **Event**, from about 855 to 1030: Nothing on, Event at BCC, Ganesh Chaturthi.
- **Weather**, from about 1030 to 1315: Dry, or Monsoon with rain the day before.
- **Reports, last 7 days**, from about 1315 to 1493: 0, 0, 0.
- **Reports that night**, from about 1493 to 1655: 2, 1, 1.
- **Hours to fix**, from about 1655 to the right edge (about 1762): 2.8, 5.6, 5.4.

The rules stop where the history fades out, above the strip that reads "180 days, 56 places, 20,155 reports". The Tonight row is a separate box below, with its rules in the same places, so each of its cells sits under the right heading. No text crosses a rule. The two red question-mark boxes sit exactly in the last two columns, with their red labels underneath.

**What is being asked about tonight?**
Two things, one for each red question mark:
- How many reports will come in at BCC Food Court tonight (Mon 14 Dec, 18:00 to 21:00)?
- How many hours will the fix take?

Everything else in tonight's row is already known: the report, the place, the time, "Summit at BCC", dry weather, and 1 report in the last 7 days. The footer says the underlined places and dates are real and the reports are simulated. The small print adds that the history is simulated but the model is real.

A side note, which I found only by counting days: if the 180 days end tonight, they begin around 17 June. The Tue 9 Jun row would then sit about a week outside them. The screen does not say when the 180 days run.

## 3. Tree (live-screen-1920-19-b4s6.png)

**What is the tree doing at each step?**
At each numbered box, the tree asks one yes-or-no question about tonight's report counts. It compares tonight's number with a cut-off and follows the answer down; No goes right and Yes goes left.
1. More than 9 reports here at this time of day, last 7 days? Tonight it is 1, so No.
2. More than 10 at this time of day, last 28 days? Tonight it is 4, so No.
3. More than 10 at any hour, last 7 days? Tonight it is 2, so No.
4. More than 2 at this time of day, last 28 days? Tonight it is 4, so Yes.
5. More than 4 at any hour, last 7 days? Tonight it is 2, so No.

The path ends at the highlighted leaf, and the box beside it gives the result. Tonight's numbers match the Signals screen: 1 at this time in the last 7 days, 4 at this time in the last 28 days, and 2 at any hour in the last 7 days. All five questions are about recent reports. None of the time, weather, calendar or Right now signals come up on this path.

**What is 0.203, in plain words?**
It is the forecast for the bins at BCC Food Court between 18:00 and 21:00 tonight: about 0.2 reports expected. Put another way, roughly one report every five evenings like this one. Before tonight's report was counted, the forecast was 0.180.

**Numbers I cannot explain**
- **0.180.** Taking tonight's one report away changes none of the five answers: 1 becomes 0, 4 becomes 3, and 2 becomes 1, and 3 is still more than 2 at step 4. So this tree would end on the same leaf and give the same number. Whatever moves the forecast from 0.180 to 0.203 is not on this screen. The title says "trees", so perhaps several trees are averaged, but the screen does not say so.
- **0.203, in one sense.** It reads as "reports expected tonight", yet a report already came in at 19:10, inside tonight's 18:00 to 21:00 slot. So I expected a number of at least 1. The screen does not say whether 0.203 counts only reports still to come.
- **The leaf's value.** The leaf has no number on it. I take 0.203 to be its value only because the box sits beside it.
- **The cut-offs 9, 10, 10, 2 and 4.** I can explain them only as "learned from the history", which is what the title says.

## 4. List (live-screen-1920-23-b4s10.png)

**Where does 0.49 come from, part by part?**
0.203 × 2 × 1.2 = 0.49.
- **0.203, reports expected:** the tree's forecast from the screen before.
- **2, severity:** Sanitation's level on the department scale at the right. That scale reads Emergency 5; Women safety 4; Traffic and Water 3; Sanitation, Roads, Streetlights and Event ops 2. Sanitation is highlighted, and a line runs from the 2 to the scale.
- **1.2, open here:** a report is open at this place, shown by the report icon above the 1.2. With nothing open, this part is 1.0.

The arithmetic checks: 0.203 × 2 = 0.406, and 0.406 × 1.2 = 0.487, which rounds to 0.49.

**What changed because of the report?**
Two of the three parts changed. Reports expected went from 0.180 to 0.203, and open here went from 1.0 to 1.2. Severity stayed at 2. The priority went from 0.36 (0.180 × 2 × 1.0) to 0.49. That moved the food court's bins 24 places up the chief's list, from 69th to 45th, shown by the arrow from 69 up to the highlighted row 45. The row now at 69 is Traffic at Rajwada food stalls, because the list is shown after the move.

## 5. Answers (live-screen-1920-27-b5s4.png)

**Why are some rows red?**
The legend at the top says "Red: Brilliant Convention Centre". The four red rows are the ones at the Brilliant Convention Centre: Event ops, Sanitation at the food court, Women safety at the food court, and Traffic on the parking road. Red marks the place, not urgency. This screen does not say why BCC is singled out. From the earlier screens, it is where the citizen's bins are and where tonight's Summit is.

**Which is most urgent tonight?**
The table runs from highest priority down. The top row is Traffic at Rajendra Nagar, 18:00 to 21:00: 1.578 reports expected × severity 3 × 1.0 = 4.73. Event ops at BCC is close behind at 4.66, then Sanitation at the Rajwada food stalls (21:00 to 24:00) at 4.45. Emergency is greyed out at the bottom as "Officials only", so emergencies are not ranked here.

**Where are the citizen's bins?**
In the seventh row: Sanitation, 18:00 to 21:00, Brilliant Convention Centre food court, in red, with the report icon and "Looks real". It shows 0.203 reports expected, 7.2 hours to fix, and a priority of 0.203 × 2 × 1.2 = 0.49. The word "bins" is not on this screen. You find the row by Sanitation, food court, the report icon and "Looks real".

**What confused me:** the title says "every place tonight", but the table has only ten rows and nothing says rows were left out. The bins sit 7th here, yet they were 45th on the chief's list on the List screen. Two 21:00 to 24:00 rows at 0.48 from that list are also missing here. So I cannot tell whether this table is the whole night or a cut, and calling the top row "most urgent tonight" assumes it is the whole night.

## 6. Crews (live-screen-1920-30-b5s7.png, after live-screen-1920-27-b5s4.png)

**How does this screen follow from the one before?**
It is the same table: the same ten rows in the same order, the same red BCC rows and the same priorities, from 4.73 down to 0.34. The two answer columns (Reports tonight? and Hours to fix?) are gone. The priority stays, and the subtitle says "Highest priority first".

The top three rows get a crew "Placed ahead", before any complaint:
- Traffic, Rajendra Nagar: marshals, 18:00, 2.1 h to fix.
- Event ops, BCC: volunteers for the crowd, 18:00, 2.9 h to fix.
- Sanitation, Rajwada food stalls: an extra bin and a sweep, 21:00, 7.2 h to fix.

Each start time is the start of that row's slot. Each "hours to fix" is that row's answer from the screen before.

Separately, under "A citizen reported", the citizen's bins at the BCC food court also get an extra bin and a sweep, at 18:00, 7.2 h to fix. That row is seventh at 0.49, so the crew comes from the citizen's report, not from the rank. Lines run from each crew card to figures on a map labelled "Crews simulated": a marshal, volunteers and two sweepers, with "The chief" below.

**What confused me:**
- **The cut at three.** Nothing says why only three rows get crews ahead. Streetlights at Bengali Square is fourth at 3.08 and also has a report icon, yet gets no crew, while the bins at 0.49 do.
- **The 18:00 time.** The citizen's crew is listed at 18:00, but the report came in at 19:10, according to the Signals and Loop screens. If 18:00 means when the crew goes, it is before the report was made.
- **The map.** The places are not named on it, so you can tell the crew types apart but not which spot is which.

## 7. Loop (live-screen-1920-36-b6s6.png)

**Say what belongs to each of the five stations.**
Arrows run clockwise around the ring. Each station has an icon, and a line ties it to its panel:
1. **Report** (top, a phone): the sample report, "19:10. The bins at the BCC food court are overflowing."
2. **Signals** (right, a board): what was read from the report, in yellow: Where BCC Food Court; When 18:00 to 21:00, Monday; What Bins overflowing.
3. **History** (bottom right, a grid): "Fixed tonight", with ticks next to Bins overflowing, Jam at Gate 2 and Dark road, labelled Sample reports. Tonight's fixed reports go back into the history.
4. **Models** (bottom left, a tree): a small tree with its path lit, and "0.203 reports expected tonight".
5. **Forecast** (left, a spotlight on dots): places in priority order: Rajendra Nagar Traffic, Brilliant Convention Centre Event ops (red bar), Rajwada food stalls Sanitation, then the citizen's BCC Sanitation food court row in orange, with its bar nearly empty.

From Forecast, the arrow returns to Report. The centre of the ring reads "The loop, closed."

**Small things:**
- "Jam at Gate 2" and "Dark road" are not on any of the eight screens I was shown. They do not match the crews on the Crews screen (marshals at Rajendra Nagar, volunteers at BCC, a bin at Rajwada).
- The Forecast bars have no numbers.
- The spotlight icon reads more like crews than a forecast until you follow its line to the panel.

## 8. Economics (live-screen-1920-40-b6s10.png)

**What does one query cost, and what are its parts?**
One query costs ₹1.32. This is the AI cost, measured on 30 test reports: 0.01427 USD at 92.70 ₹ per USD on 13 Dec (0.01427 × 92.70 = 1.3228). It has three parts, and a bar split into three shows them:
- **Hears**, Scribe v2: ₹0.07. Under it, "voice note to pin: 3.3 s" is a time, not a cost.
- **Understands and replies**, Claude Sonnet 5.5: ₹0.90.
- **Speaks**, Eleven v4 Turbo: ₹0.35.

0.07 + 0.90 + 0.35 = 1.32, and the three pieces of the bar are about those sizes.

**Small things:**
- The big number says "per query" while the line under it says "test reports", so you have to assume one query is one report.
- The title says "the model", but the parts are the voice and chat steps. The forecast trees' own cost is not shown.

## Verdict, slide by slide

1. **Signals:** PASS.
2. **History:** PASS.
3. **Tree:** The steps and 0.203 are clear, but 0.180 cannot be explained from the picture: taking tonight's report away flips none of the five answers, so this tree would give the same number; also, 0.203 "reports expected tonight" is below one, though a report already came in at 19:10.
4. **List:** PASS.
5. **Answers:** All three questions are answered, but the "every place tonight" table shows ten rows with no sign that any are missing. The bins are 7th here and 45th on the chief's list.
6. **Crews:** The link to the screen before is clear, but nothing says why only the top three get crews; Bengali Square is 4th, has a report icon, and gets none; the citizen's crew is also listed at 18:00 for a report made at 19:10.
7. **Loop:** PASS. Small things: "Jam at Gate 2" and "Dark road" are not on any of the eight screens I was shown, and the Forecast bars have no numbers.
8. **Economics:** PASS.
