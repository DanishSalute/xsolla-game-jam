---
name: jam-ship
description: Commit, push and open a PR for the lead to review (agents never merge) after /jam-test PASS and /jam-review 0🔴 on the same diff-id — rebase, stage only the card's files, one-line commit message, PR, hand off to the lead. Use when the user says ship, commit, push, merge or "send it".
---

# Jam ship (commit)

1. **Gate:** `node scripts/check.mjs` PASS, and its `diff-id` equals the one on the card's
   `test: PASS` and `review: 0🔴` Log lines. Mismatch → re-run the stale stage on changed files only.
   (Infra/doc-only changes with no card: check.mjs PASS + user OK is enough.)
2. `git fetch origin && git rebase origin/main`. Conflict in a file you don't own → stop, name the
   owner from TASKS.md. If the rebase pulled new commits, reload the game once (console errors only).
3. Stage the card's `Files` + the card + TASKS.md by name. Never `git add -A`; never `.env`, zips, `dist/`.
4. Commit message (caveman-commit style, plain English):
   - Subject ≤60 chars: `<lane>: <what changed>` — `fx: hit-stop + white flash on enemy:hit`
   - Body ≤3 lines: why · how to test (card #N) · 🟡 left open, if any. Then the harness trailer.
5. Show `git diff --cached --stat` + the message. **Ask before pushing.**
6. `git push -u origin HEAD` → `gh pr create --base main --title "<subject>" --body "<card goal> · Test: tasks/<N>-<slug>.md · test PASS / review 0🔴 @<diff-id>"`.
7. **Stop here. Never merge.** No `gh pr merge`, no push to `main`, no force push (CONTRACT rule 8).
   Card Log `ship: PR <url> awaiting lead review`, TASKS.md → `review`. One line to the user: the PR
   link + "waiting for lead review". If the PR touches `src/core/events.js` or `config.js`, say so
   in the PR body so the lead pings the lane owners.
8. After the lead merges: `git switch main && git pull --rebase`, TASKS.md → `done`, card Log
   `ship: merged <PR url>`, and put that bookkeeping in your next task's PR (not a direct push).
