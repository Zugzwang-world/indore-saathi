# The reads (B18): the prompts, word for word

Each reader is a fresh Opus 5.5 agent at xhigh (at max for "his questions" in the final round) that sees only the images named, never the code, the brief or the other reads. A reader answers in plain words; the lead files the answer here per round.

1. **The stranger** (1920x1080, each screen's last block): "A presenter shows you this slide for ten seconds. What is happening on it? Two sentences. Then name anything you could not make sense of."
2. **His questions** (1920x1080, each screen's last block):
   - Signals: "Which words are highlighted, and why those? What does the picture at the top show?"
   - History: "Where does each column begin and end? What is being asked about tonight?"
   - Tree: "What is the tree doing at each step? What is 0.203, in plain words? Name any number you cannot explain."
   - List: "Where does 0.49 come from, part by part? What changed because of the report?"
   - Answers: "Why are some rows red? Which is most urgent tonight, and where are the citizen's bins?"
   - Crews: "How does this screen follow from the one before?"
   - Loop: "Say what belongs to each of the five stations."
   - Economics: "What does one query cost, and what are its parts?"
3. **The back row** (1280x720, shown at half scale): "Read out every word and number you can read. Which could you not?"
4. **The number check** (the tree, list, answers, crews and loop frames together): "For each number, say where it came from, using only what the screens showed. Is any figure written two ways across these screens?"
5. **The press read** (a screen's film as frames at half-second steps, with the press times marked): "Between two presses, how many separate things appeared? Did anything move without a press?"

Compromise [D], logged: one fresh agent per read covers all ten screens in order (fifty agents a round would not fit the ten-agent ceiling); the stranger sees one screen at a time and answers before the next is shown.
