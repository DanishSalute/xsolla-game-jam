---
name: jam-ship
description: Commit, push and merge the current task to main on GitHub after /jam-qc passes — rebase on main, commit with a clear message, open a PR, squash-merge it, and mark the task done in TASKS.md. Use when the user says ship, commit, push, merge or "send it".
---

# Jam ship

1. Require a `QC: PASS` from `/jam-qc` in this session for the current diff. If the diff changed
   since, run QC again.
2. `git fetch origin && git rebase origin/main`. On conflict: resolve only in files you own;
   otherwise stop and tell the user who owns the file (TASKS.md) so they can talk.
   After a rebase that pulled in new commits, reload the game once to confirm it still runs.
3. Stage specific files (never `git add -A` blindly — check for `.env`, zips, stray assets).
   Commit message: `<lane>: <what changed>` e.g. `fx: hit-stop and white flash on enemy:hit`.
   Body: why + how to test. End with the attribution trailer required by the harness.
4. Show the user the commit summary and ask before pushing.
5. `git push -u origin HEAD`, then
   `gh pr create --base main --title "<commit title>" --body "<what, how to test, QC result>"`.
6. Merge: `gh pr merge --squash --delete-branch`. (Jam speed: the author merges after QC PASS;
   if the PR touches `src/core/events.js` or `config.js`, ask the user to ping a teammate first.)
7. `git switch main && git pull --rebase`. Set the task to `done` in TASKS.md, add any decision
   to DECISIONS.md, commit `tasks: done #N` and push.
8. Tell the user in one line what landed on main and suggest the next task from TASKS.md.
