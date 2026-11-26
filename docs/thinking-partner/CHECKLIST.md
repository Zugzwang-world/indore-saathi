# Checklist

<!-- Every requirement the organisers state, with the evidence that will prove it (a file, URL or command); Status is open, done or unclear. Kept in a sprint too when the rules state requirements. No event: replace the table with the line "No event: no organiser requirements." -->

| # | Requirement (organisers' words) | Where stated | Evidence it is met | Lane | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Submissions close Mon 30 Nov 2026, 11:59 PM IST | Event dates (RESEARCH.md 8) | The submitted form, screenshot in `private/` | Coordinator | open |
| 2 | Challenge: one of six | Submission form | `docs/submission.md` Challenge; OPEN.md 7 | Coordinator | open |
| 3 | Prototype Brief, 1,024 characters | Submission form | `docs/submission.md`, `check_form.py` passes | Coordinator | open |
| 4 | Tech stack, 1,024 characters | Submission form | `docs/submission.md`, `check_form.py` passes | Coordinator | open |
| 5 | GitHub repository link, must be public | Submission form | `gh repo view Zugzwang-world/indore-saathi --json visibility` says PUBLIC before 30 Nov, 11:59 PM IST (private until then) | Coordinator | open |
| 6 | Demo video link, length not stated | Submission form | `out/video/demo.mp4` uploaded; the link opens without a login | Media | unclear |
| 7 | Deployed link (optional) | Submission form | Vercel production URL opens without a login (Deployment Protection off) | Web | open |
| 8 | Deck on the organizers' template | Submission form; `Build 2036 _ Prototype Submission Deck Template.pptx` | `out/deck/deck.pptx` built from `docs/deck/template.pptx` | Media | open |
| 9 | Deck PDF, at most 5 MB | Submission form | `render_deck.py --max-mb 5`; `ls -l out/deck/*.pdf` | Media | open |
| 10 | Top 10: induction Mon 7 Dec, Demo Day in person Mon 14 Dec at the Brilliant Convention Centre, finale Tue 15 Dec | Event dates (RESEARCH.md 8) | DEMO.md walked on the live URL the day before | Coordinator | open |
| 11 | The deck's slides follow the template's sections: Team Name, Problem Statement, Team Leader Name; Brief about the Prototype; Opportunity; List of features; Process flow or use-case diagram; Wireframes or mock diagrams; Architecture diagram; Technologies; Estimated implementation cost (optional); Snapshots of the prototype; Performance report or benchmarking; Additional details or future development; GitHub & Demo video URL | `docs/deck/template.pptx`, example slides 1 to 14 (`build_deck.py --list-layouts`) | One slide per section in `docs/deck/deck.yaml` (`base: N`) | Media | open |
| 12 | A README.md at the repo root that states the problem, the fit with The Rise of New India, the architecture and the working proof (premise 5, for the AI Evaluation Score) | Office hours, 26 Nov 2026 (the score reads words) | `README.md` at the root has the four headings and the live URL | Coordinator | open |
