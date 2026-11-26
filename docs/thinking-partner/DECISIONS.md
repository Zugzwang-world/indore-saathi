# Decisions

<!-- One line of context, the decision, and the source when it rests on a fact. Newest last. -->

| # | Date | Decision | Why / source |
| --- | --- | --- | --- |
| 1 | 26 Nov 2026 | Idea name Indore Saathi, repo `indore-saathi` (OPEN 1: the gender-neutral name the carry-in recommended). | Founder, kickoff. |
| 2 | 26 Nov 2026 | Tempo marathon: lanes push branches, the Coordinator merges to main. It overrides the carry-in's sprint (OPEN 5). | Founder, kickoff. |
| 3 | 26 Nov 2026 | Modules: web-vercel, supabase, elevenlabs, fal, blender, video, deck-template, as the carry-in's kit notes list them. | Founder, kickoff. |
| 4 | 26 Nov 2026 | Repo private now, public before submission (OPEN 6, CHECKLIST 5). | Founder, kickoff; the form requires a public repo. |
| 5 | 26 Nov 2026 | The expert agent's domain is voice agents on WhatsApp feeding a live city map (`.claude/agents/expert.md`, advisory, no worktree). | Founder, kickoff. |
| 6 | 26 Nov 2026 | This repo's local git email is the GitHub no-reply address, the one the kit uses. The first push was refused (GH007, the commit carried a private email), so the first commit was amended and pushed again. | GitHub's push protection, 26 Nov 2026. |
| 7 | 26 Nov 2026 | The organizers' template is committed at `docs/deck/template.pptx` (1.8 MB), so every lane worktree has it. It has 15 example slides, all on the BLANK layout, so the deck uses `base: N`; CHECKLIST 11 lists its sections. | deck-template README; `build_deck.py --list-layouts`. |
| 8 | 26 Nov 2026 | Vercel project `indore-saathi`, linked at the repo root with root directory `web/`; `vercel link` also connected the GitHub repo, so every push to main deploys. It appended `.vercel` and `.env*` to `.gitignore`, which were removed: both were already covered, and `.env*` would have hidden `.env.example`. | vercel 66.6.0, 26 Nov 2026. |
| 9 | 26 Nov 2026 | No Supabase project at kickoff: the account already has three active projects and the free limit is two across all orgs. The founder's rule: spend no money, and do not pause or delete an existing project. The module's files are in, its smoke test is not run, and the choice waits until after office hours (OPEN 9). | supabase.com/docs/guides/platform/billing-on-supabase (26 Nov 2026); founder, in chat. |
| 10 | 26 Nov 2026 | The kit loads in Desktop sessions as a skills-directory plugin: `.claude/skills/kit` is a symlink to `~/code/hrishikesh-kit/plugins/kit`, committed so every lane worktree has it too. Nothing under `~/.claude` changes. Checked with Claude Code 2.1.332 (`claude plugin list --json`, `claude plugin details kit@skills-dir`, scratch config): `kit@skills-dir` is enabled with 9 skills, 7 agents and the PreToolUse hooks. In a `git worktree add` worktree it loaded only with the link present, and an untrusted folder loads nothing, so the folder must be trusted once in Desktop. A link loads, so no copy is needed. The link is absolute, so it dangles in other clones (harmless). | code.claude.com/docs/en/skills.md ("Skill folder as a plugin"), plugins/loading.md, worktrees.md, read 26 Nov 2026. |
| 11 | 26 Nov 2026 | Missing keys go in through `machine/key-ask NAME` from the kit, a hidden macOS input box piped into `machine/key-add`: never Terminal, never chat. Tested with a dummy key, which was then removed from the keys file. | Founder, in chat. |
