# B10 secrets scan

Run by the B10 lead on 30 Nov 2026, 19:03 IST, over the whole history of Zugzwang-world/indore-saathi (docs/briefs/B10-core-freeze.md, "The secrets scan").

**Result: clean.** No leak found in any commit, on any branch or tag, nor in the checked-out tree.

## What ran

- **Tool:** gitleaks 8.30.1 (Homebrew, `/opt/homebrew/bin/gitleaks`), its default rule set, `--redact`.
- **Scope:** every ref after `git fetch origin --tags`: 148 local and remote branches, 3 tags (`gate3-freeze`, `ops-freeze`, `final-freeze`), 521 commits in all (414 ordinary commits and 107 merges).
- **Pass 1:** `gitleaks git . --log-opts="--all"`: 412 commits scanned (gitleaks reads each commit's patch; merges have none by default), 27.95 MB, no leaks.
- **Pass 2, merges included:** `gitleaks git . --log-opts="--all -m"` (each merge diffed against each parent, so a change made only inside a merge is read too): 520 commits scanned, 85.02 MB, no leaks.
- **Pass 3, the tree:** `gitleaks dir .` on `b10` at c9a5e27: 48.83 MB, no leaks.

## Other checks

- **Commit identities:** every commit is authored and committed as `Chrollo` or `verifier` with GitHub's noreply address (`…+Zugzwang-world@users.noreply.github.com`); no personal email in any author or committer field.
- **Personal email in content:** none in any commit's patch.
- **Phone numbers:** no Indian mobile number pattern (`+91` followed by ten digits) in the tracked files.
- **`inbox/` and `private/`:** only `.gitkeep` is tracked in each; both are gitignored, and so are `.env`, `.env.*` (except `.env.example`, which holds names only), `.vercel/` and `out/`.
- **Agrees with the thinking partner's pattern scan** of 519 commits on 30 Nov (no Anthropic, ElevenLabs, fal, Meta, Supabase, Vercel, GitHub or Twilio key, token or private key; its only matches were image data and a third party's public Sentry key inside two verify reports, which gitleaks does not flag).

Nothing was found, so no key needs replacing and history is not rewritten. The repo stays private in this run; the founder makes it public when he submits.

## Rerun before the tag

30 Nov 2026, 21:34 IST, on `b10` with the gate reports committed: `gitleaks git . --log-opts="--all -m"` over every ref, 582 commits (579 with a patch), 89.9 MB: **no leaks**. `gitleaks dir .` over the tree, including the 359 new gate files in docs/verify (scripts, results and reports): **no leaks**.
