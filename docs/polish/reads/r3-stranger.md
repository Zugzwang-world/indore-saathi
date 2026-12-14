# Round 3: the stranger

A cold read of ten slides at 1920 wide (`out/polish/r3/1920/`), opened one at a time, in order, with nothing else read first. For each: what a stranger takes away in ten seconds, then what did not make sense. I formed each slide's read before opening the next one, but wrote this file only after seeing all ten. Comparisons with earlier slides are what a viewer gets when the slides are shown in order. One note borrows from a later slide (BCC is spelled out on slide 2) and says so.

## 1. r3-screen-1920-02-b1s2: "Summit night at BCC"

A cartoon "chief" with a lantern stands over eight AI agents, one per city department (water, roads, emergency, event ops, women safety, sanitation, traffic, streetlights). Four of them hold tonight's sample reports, and the slide picks one to follow: the Sanitation agent's "Bins overflowing".

Could not make sense of:
- What BCC stands for. It is not spelled out here; I only learned it was Brilliant Convention Centre on the next slide.
- Who or what "the chief" is: a human official, or another AI above the eight agents?
- Two cards both say "Dark road" (under Women safety and Streetlights). Is that one report going to two departments, or two separate reports?
- What the arcs over the scene mean, and what the ring icon at top left and the dots at top right are for. The dots look like a progress counter, but the count changes from slide to slide.

## 2. r3-screen-1920-09-b2s7: "Each report becomes signals"

A citizen's 19:10 message about overflowing bins at the BCC food court, with a photo and a map pin, is turned into where, when and what. The city then adds 18 numbers and yes/no facts (recent reports, time, weather, calendar, what is already open) that are fed to "the models".

Could not make sense of:
- Which models, and what they predict. Nothing on this slide says.
- "Yellow: what the models get". Every value is yellow, so the legend doesn't tell me anything. Does it mean the white labels are not given to the models?
- Does "Reports here at this time, since yesterday: 1" count tonight's report, or an older one?
- "Share of reports here verified: 40%". Verified by whom, and how?

## 3. r3-screen-1920-13-b3s4: "Six months of Indore, simulated"

A table of simulated past reports (180 days, 56 places, 20,155 reports, with the three rows shown all at the BCC food court), each with its event, weather, recent report counts and how many hours the fix took. Tonight's report is the last row, and its two blanks ("Reports tonight?" and "Hours to fix?") are what the system has to predict.

Could not make sense of:
- The subtitle says "One row, one report", but a column says "Reports that night: 2". Is a row a report or a night?
- The last slide listed 18 signals, but this table shows about six columns. Where are the rest?
- The highlighting that marks real places and dates is faint. I had to hunt for which cells count as "highlighted".
- The Hindi row ("Dustbin bhar gaye, kachra bahar") gets no gloss. I guessed it is there to show mixed-language input, but a non-Hindi reader can't tell.

## 4. r3-screen-1920-19-b4s6: "Decision trees learn the patterns"

A decision tree runs tonight's bins report through five yes/no questions about recent report counts, and a path lights up down to one leaf. The leaf says 0.203 reports expected tonight, against 0.180 without tonight's report.

Could not make sense of:
- How can 0.203 reports be "expected tonight" when one report has already arrived? I could not tell whether this means more reports, a chance, or something else.
- Tonight's report only moves the number from 0.180 to 0.203. Is that a lot or nothing?
- All five questions are about report counts. After the 18 signals (weather, events, crowd), I expected the tree to use some of them.
- The thresholds look arbitrary ("more than 9" when the value is 1). Fine for a machine, but nobody tells me where they come from.
- The title says "trees", plural, but there is one tree. How many are there?
- This answers "Reports tonight?" from the last slide, but "Hours to fix?" isn't mentioned.

## 5. r3-screen-1920-23-b4s10: "The forecast moves the chief's list"

The forecast is turned into a priority: 0.203 reports expected × 2 for sanitation's severity × 1.2 for "open here" = 0.49, up from 0.36 before the report. That lifts the BCC food court bins from rank 69 to 45 on the chief's ranked list of places and time slots.

Could not make sense of:
- "Officials only" next to Emergency. Does it mean emergency reports go only to officials, or that only officials can see this severity scale?
- What "open here" means, and why it is 1.2 now and 1.0 before. I guessed it means an unresolved report at this place, but the slide doesn't say.
- Whether rank 45 is good. I can't see how far down the list the chief acts, or out of how many slots, so the move from 69 to 45 has no stakes.
- The arrow starts at rank 69, which now shows a different item (Traffic, Rajwada). That made me reread it.
- It is not clear whether the chief's list is ranked by a human or by the machine.

## 6. r3-screen-1920-27-b5s4: "Two answers for every place tonight"

Each department's model predicts, for each place and time slot tonight, how many reports to expect and how many hours a fix takes, and the priority formula ranks them (top: Traffic at Rajendra Nagar, 4.73). Rows at the convention centre are marked red, and our bins row (0.203, 7.2 h, 0.49) is tagged "Looks real".

Could not make sense of:
- On the last slide 0.49 was rank 45, but here it looks like the 7th row. Nothing says rows were skipped.
- "Looks real". Who judged that, and from what (the photo, the text, Claude)?
- The small document icons at Rajwada and Bengali Square. Do they mean an open report there?
- Hours to fix is computed but plays no part in the priority. Why show it?
- Hours to fix looks the same for every row of a department (every Traffic row is 2.1 h, both Sanitation rows are 7.2 h). Is it really per place?
- "Emergency: Officials only" at the bottom is still unexplained.

## 7. r3-screen-1920-30-b5s7: "Crews go out before the complaints"

Simulated crews are sent out in priority order: marshals, crowd volunteers and an extra bin with a sweep go to the top three slots before anyone complains. Further down, the BCC food court bins also get an extra bin and a sweep, because a citizen actually reported them.

Could not make sense of:
- Why only the top three get crews. Is there a fixed number of crews?
- Why Streetlights at Bengali Square (3.08, with the same document icon as a report) gets nothing, while the bins at 0.49 get a crew. If the icon means a citizen reported it, the rule seems broken.
- The bins crew is marked "18:00", but the report came in at 19:10. A crew can't go out before the report it answers.
- The title says crews go out before the complaints, but the case we have followed is a crew going out after one.
- "7.2 h to fix" an overflowing bin sounds very long.
- The map on the right is a tangle of lines. I can't tell where these places are relative to each other.

## 8. r3-screen-1920-36-b6s6: "The loop closes"

A ring recaps the whole cycle: the report becomes signals, signals and history feed the models, the models make a forecast, and the reports fixed tonight (bins, jam at Gate 2, dark road) go back into history. In short, tonight's outcome becomes tomorrow's training data.

Could not make sense of:
- The crews, the step where something actually happens, are missing from the ring. The arrow goes from forecast straight back to report, which reads as if the forecast creates reports.
- The forecast bars are not labelled (priority, I assume), and the red bar for Event ops is not explained.
- "Fixed tonight": fixed by whom, and how do we know? Which of the two dark roads?
- The spotlight icon on the left of the ring: is it forecast or crews?

## 9. r3-screen-1920-40-b6s10: "The economics of the model"

Handling one citizen query costs ₹1.32 in AI fees (0.01427 USD at ₹92.70 to the dollar), measured on 30 test reports. That breaks down into hearing the voice note (Scribe v2, ₹0.07), understanding and replying (Claude Sonnet 5.5, ₹0.90) and speaking the answer (Eleven v4 Turbo, ₹0.35).

Could not make sense of:
- The title says "the model", but until now "the model" meant the decision trees. These costs are for the voice and chat assistant, and the trees' cost is not shown.
- "Per query" against "test reports": are a query and a report the same thing?
- No comparison point, so I can't tell if ₹1.32 is cheap (next to a call-centre minute or a crew visit, say).
- "Voice note to pin: 3.3 s" is a speed, sitting in a cost slide, and "pin" isn't defined here.
- A stranger won't know Scribe or Eleven are speech products.

## 10. r3-screen-1920-43-b6s13: "By 2036"

The team's aim for 2036: move from simulated reports to each city's own reports, from 180 days of history to 10 years, and from Indore to every Indian city. It is a clear closing vision.

Could not make sense of:
- Nothing major. It doesn't say what the first real step is (which city, or what data it would need to start).

## The three I understood least

1. **Slide 4, the decision tree (b4s6).** What would help most: one plain sentence reading 0.203 for me, e.g. "0.203 more reports expected in this slot: low, so this looks like a one-off". As it stands, "0.203 reports expected" next to a report that has already arrived reads as a contradiction.
2. **Slide 7, the crews (b5s7).** What would help most: state the dispatch rule on the slide, e.g. "Three crews tonight: the top three, plus every place a citizen has reported". That would explain why the 0.49 bins get a crew and 3.08 Bengali Square does not.
3. **Slide 5, the chief's list (b4s10).** What would help most: a line on the list showing how far down the chief's crews reach tonight. Without that cut-off, the jump from rank 69 to 45 carries no stakes.
