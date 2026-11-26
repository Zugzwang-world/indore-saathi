# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 26 Nov 2026, 16:48 IST, after the folder trust

## Stage

Kickoff done. Next come the Claude Project steps, then office hours. Tempo **marathon**: lanes push their branches and the Coordinator merges to main. Submissions close Mon 30 Nov 2026, 11:59 PM IST.

## What exists

- Repo https://github.com/Zugzwang-world/indore-saathi, private until just before submission (CHECKLIST 5).
- Modules wired: web-vercel, supabase, elevenlabs, fal, blender, video and deck-template. Smoke tests: web-vercel pass (local build and preview), video pass, deck-template pass, blender pass (GPU render on Metal), fal pass (one image, about 0.003 USD), elevenlabs pass (one line). Supabase was not run because there is no project yet (OPEN 9).
- Vercel project `indore-saathi` (team hrizzup, beside kit-smoke): root `web/`, linked to this repo, so every push to main deploys and every branch gets a preview. Production https://indore-saathi.vercel.app is live with the starter page (200, 26 Nov 2026).
- Keys in `.env` (gitignored): ELEVENLABS_API_KEY and FAL_KEY. The Supabase keys wait on OPEN 9.
- The carry-in (`build2036-carry-in-v2.md`) is routed: RESEARCH.md holds it verbatim; problem.md, OPEN.md (9 rows), BRIEF.md, CHECKLIST.md (11 rows) and the headings in `docs/submission.md` are filled. BRIEF's concept is leaning, not decided.
- The organizers' deck template is at `docs/deck/template.pptx`: 15 example slides on a blank layout, so the deck uses `base: N`.
- The kit loads in Desktop sessions from `.claude/skills/kit`, a link to the kit that every lane worktree has too (DECISIONS 10). The folder is now trusted, so `kit@skills-dir` loads with its 9 skills (DECISIONS 12). The expert agent is at `.claude/agents/expert.md`.

## Next

1. The founder follows `project/FOUNDER_STEPS.md`: create the Project, paste `project/PROJECT_INSTRUCTIONS.md`, add the GitHub sync for docs/ and CLAUDE.md, then tap Sync now.
2. Office hours, in a Desktop session on `~/code/indore-saathi` (`/kit:office-hours`).
3. After office hours: the Supabase question (OPEN 9), the WhatsApp route (OPEN 2), the challenge (OPEN 7), then /kit:scope.

## Blockers

The live shared map has no Supabase project (OPEN 9; no money, no pausing or deleting existing projects).

## Founder asks

- Follow `project/FOUNDER_STEPS.md` for the new Claude Project. The Project instructions changed after kickoff (founder steps as numbered blocks with the paste text, no Terminal steps): if they were already pasted, paste `project/PROJECT_INSTRUCTIONS.md` again.
- Close the "trust folder" tab in the Terminal panel; it only held the trust question.
