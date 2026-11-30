# docs: an index

Indore Saathi was built in five days (26 to 30 November 2026) by one person with Claude Code, and these folders are the paper trail: what was decided, how it was checked and how the submission was made. The product's own description is the [README at the repo root](../README.md).

## Read first

1. [../README.md](../README.md): what it is, how to try it, the architecture, the learning model, the working proof, how to run it.
2. [../contract/README.md](../contract/README.md): the architecture rules and every route, in words (the types are in `web/shared/types.ts`).
3. [thinking-partner/BRIEF.md](thinking-partner/BRIEF.md): the agreed concept and its Decided table.
4. [thinking-partner/DEMO.md](thinking-partner/DEMO.md): the demo path, line by line, what must be visible; the lines every gate walks.
5. [../model/NOTES.md](../model/NOTES.md): the learning model, and what was decided after seeing its results.

## The folders

| Path | What it is |
| --- | --- |
| [thinking-partner/](thinking-partner/) | The project's working memory. [BRIEF.md](thinking-partner/BRIEF.md) the concept and the Decided table; [NOW.md](thinking-partner/NOW.md) where things stand; [DECISIONS.md](thinking-partner/DECISIONS.md) every decision with its date and source, numbered; [OPEN.md](thinking-partner/OPEN.md) the open questions; [DEMO.md](thinking-partner/DEMO.md) the demo path; [CHECKLIST.md](thinking-partner/CHECKLIST.md) what the organisers' form and rules need; [PLAN.md](thinking-partner/PLAN.md) the plan; [RESEARCH.md](thinking-partner/RESEARCH.md) and [problem.md](thinking-partner/problem.md) the research behind the problem, with sources |
| [briefs/](briefs/) | One brief for each run of the build (the first night run, close the loop, judge-ready, the 3D layer, City Ops, the story site, the final build, the core code freeze), listed in [briefs/README.md](briefs/README.md) |
| [story/](story/) | The story site's and the learning model's specification and log: [MODEL-SPEC.md](story/MODEL-SPEC.md) is what the model was built to, [LOG.md](story/LOG.md) the decisions of those runs, [DEMO-F.md](story/DEMO-F.md) the final build's gate lines, and `lanes/` each lane's own log |
| [ops/](ops/) | The City Ops build (the chief agent, the department agents, the crews): its [log](ops/LOG.md) and its [gate lines](ops/DEMO-O.md) |
| [b10/](b10/) | The core code freeze, the last run: [LOG.md](b10/LOG.md), the gate's lines in [DEMO-C.md](b10/DEMO-C.md), and `lanes/` with the rules every lane followed and each lane's log |
| [verify/](verify/) | The verifier's walks of the live site, with scripts and raw results; [verify/README.md](verify/README.md) says which reports are the final gates and that the rest is the working record |
| [deck/](deck/) | The submission deck on the organisers' template (`template.pptx`, `deck.yaml`), the sources this README and the form are generated from (`readme.md.tpl`, `form.md.tpl`) and the one file of plain facts they read (`facts.json`), the deck's pictures (`art/`, `shots/`) and the leave-behind |
| [readme/](readme/) | The six snapshots the README shows, one for each chapter of the story, taken from the live site by `scripts/reel/shots.mjs --readme` |
| [video/](video/) | The demo video's edit list, script, shot list and captions |
| [DEMO-DAY.md](DEMO-DAY.md) | The runbook for the in-person Demo Day on 14 December (generated from `deck/leave-behind/demo-day.md.tpl`) |
| [submission.md](submission.md) | The text pasted into the Hack2skill form, field by field (generated from `deck/form.md.tpl`) |

## Generated files

[../README.md](../README.md), [submission.md](submission.md) and [DEMO-DAY.md](DEMO-DAY.md) are generated from templates under `deck/`, with every measured number read from `web/content/numbers.json` (the benchmark and the model write it) and `deck/facts.json`. Edit the template, then run `uv run scripts/deck/fill.py` (and `uv run scripts/deck/leave_behind.py` for the runbook); never edit the generated file by hand.
