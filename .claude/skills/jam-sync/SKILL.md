---
name: jam-sync
description: Sync with the team before doing anything — pull main, rebase the current branch, and re-read JAM.md, TASKS.md and DECISIONS.md so this agent knows what the other two teammates' agents did. Use at the start of every session, before claiming a task, and whenever the SessionStart note says you are behind origin/main.
---

# Jam sync

The other two teammates' agents can't see your memory and you can't see theirs. The repo is the
only shared state, so read it before acting.

1. `git fetch origin` then `git status -sb`. If there are uncommitted changes, stop and ask the
   user whether to commit or stash them first.
2. If on `main`: `git pull --rebase origin main`. If on a task branch: `git rebase origin/main`.
   On conflict in a file your lane doesn't own (see CLAUDE.md lanes), take theirs; in a file you
   own, merge by hand and tell the user. Never force-push `main`.
3. Read `JAM.md`, `TASKS.md`, the last 15 lines of `DECISIONS.md`, and `src/core/events.js` if it exists.
4. Report to the user in at most 8 lines:
   - what changed on main since their last sync (from `git log --oneline ORIG_HEAD..HEAD` or the last ~10 commits),
   - who is doing what (TASKS.md `doing`/`review` rows),
   - any request addressed to their lane in "Requests to other lanes",
   - any new decision that affects their current work,
   - time left until feature freeze (Sun 29 Nov 10:30 KL) and submission (13:00 KL).
5. Suggest the next task for their lane from TASKS.md. Don't start it until they agree.
